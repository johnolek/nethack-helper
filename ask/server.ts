// Answers questions from the Ask userscript on nethack.app with headless Claude Code.
// Run: npm run ask
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { gameChats, isChatId, newChat, saveChat, savedChat, type Chat } from "./chats.ts";

const PORT = 3590;
const ASK_DIRECTORY = import.meta.dirname;
const ROOT_DIRECTORY = join(ASK_DIRECTORY, "..");
const TOKEN_FILE = join(ASK_DIRECTORY, ".token");
const PROMPT_FILE = join(ASK_DIRECTORY, "answerer.md");
// A worktree links these from the main checkout. Claude Code reads a linked file only when its real folder is added.
const SOURCE_DIRECTORY = realpathSync(join(ROOT_DIRECTORY, "nethack-git"));
const WIKI_FILE = realpathSync(join(ROOT_DIRECTORY, "nethackwiki_current.xml"));

// Leaves out John's CLAUDE.md files, settings, MCP servers and hooks
const CLAUDE_ARGUMENTS = [
  "--print",
  "--output-format",
  "stream-json",
  "--include-partial-messages",
  "--verbose",
  // Default effort took 52 seconds on one broad question. Low effort checked the source only twice.
  "--effort",
  "medium",
  "--tools",
  "Read,Grep,Glob",
  "--strict-mcp-config",
  "--setting-sources",
  "",
  "--system-prompt-file",
  PROMPT_FILE,
  "--add-dir",
  SOURCE_DIRECTORY,
  dirname(WIKI_FILE),
];

// A chat's Claude session this long starts over, since every question carries the whole game again
const CONTEXT_LIMIT_TOKENS = 100_000;
const GAME_LENGTH = 200;

interface Question {
  chatId: string;
  game: string;
  question: string;
  state: string;
}

interface Archiving {
  chatId: string;
  archived: boolean;
}

interface TokenCounts {
  input_tokens: number;
  cache_read_input_tokens: number;
  cache_creation_input_tokens: number;
}

interface ToolUse {
  type: string;
  name?: string;
  input?: Record<string, unknown>;
}

/** One line of Claude Code's stream-json output, with only the fields read here */
interface StreamLine {
  type: string;
  subtype?: string;
  session_id?: string;
  usage?: { iterations?: TokenCounts[] };
  message?: { content?: ToolUse[] };
  event?: { type: string; content_block?: { type: string }; delta?: { type: string; text?: string } };
}

/** What the box shows while an answer comes in. The browser words each one. */
type AnswerEvent =
  | { type: "text"; text: string }
  | { type: "thinking" }
  | { type: "tool"; name: string; input: Record<string, unknown> };

interface AnswerProgress {
  /** The answer's text since Claude's last tool call. Text before a tool call was Claude narrating its search. */
  answer: string;
}

function savedToken(): string {
  const saved = existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, "utf8").trim() : "";
  // An empty token would match a request that sends an empty X-Ask-Token header
  if (saved) return saved;
  const token = randomBytes(24).toString("hex");
  writeFileSync(TOKEN_FILE, `${token}\n`, { mode: 0o600 });
  return token;
}

const TOKEN = savedToken();

async function requestBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

function isGame(game: unknown): game is string {
  return typeof game === "string" && game.length > 0 && game.length <= GAME_LENGTH;
}

function parsedBody(body: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(body);
    return typeof parsed === "object" && parsed !== null ? parsed : null;
  } catch {
    return null;
  }
}

/** Null when the body isn't a question for a chat with its game state */
function parsedQuestion(body: string): Question | null {
  const parsed = parsedBody(body);
  if (!parsed || !isChatId(parsed.chatId) || !isGame(parsed.game)) return null;
  if (typeof parsed.question !== "string" || !parsed.question.trim() || typeof parsed.state !== "string") return null;
  return { chatId: parsed.chatId, game: parsed.game, question: parsed.question, state: parsed.state };
}

function parsedArchiving(body: string): Archiving | null {
  const parsed = parsedBody(body);
  if (!parsed || !isChatId(parsed.chatId) || typeof parsed.archived !== "boolean") return null;
  return { chatId: parsed.chatId, archived: parsed.archived };
}

/** A chat starts its Claude session over once the session gets long */
function resumedSession(chat: Chat): string | null {
  if (chat.contextTokens > CONTEXT_LIMIT_TOKENS) return null;
  return chat.sessionId;
}

function claudeArguments(sessionId: string | null): string[] {
  if (!sessionId) return CLAUDE_ARGUMENTS;
  return ["--resume", sessionId, ...CLAUDE_ARGUMENTS];
}

/** The last request of the turn sent the whole conversation */
function contextTokens(line: StreamLine): number {
  const iterations = line.usage?.iterations ?? [];
  const last = iterations[iterations.length - 1];
  if (!last) return 0;
  return last.input_tokens + last.cache_read_input_tokens + last.cache_creation_input_tokens;
}

/** Keeps the session a finished answer belongs to, or forgets it when Claude Code failed */
function recordSession(line: StreamLine, chat: Chat): void {
  const succeeded = line.subtype === "success" && line.session_id;
  chat.sessionId = succeeded ? (line.session_id ?? null) : null;
  chat.contextTokens = succeeded ? contextTokens(line) : 0;
}

function recordTurn(chat: Chat, question: Question, progress: AnswerProgress): void {
  // The player may have archived or restored the chat while Claude answered
  const saved = savedChat(chat.id);
  if (saved) chat.archived = saved.archived;
  const askedAt = new Date().toISOString();
  chat.turns.push({ question: question.question, answer: progress.answer, failed: !progress.answer.trim(), askedAt });
  chat.updatedAt = askedAt;
  saveChat(chat);
}

function promptText(question: Question): string {
  return `The game right now:\n\n${question.state}\n\nThe question:\n\n${question.question}`;
}

/** Claude Code sends each finished tool call as an assistant line of its own */
function toolEvents(line: StreamLine): AnswerEvent[] {
  const content = line.message?.content ?? [];
  const tools = content.filter((block) => block.type === "tool_use" && block.name);
  return tools.map((block) => ({ type: "tool", name: block.name ?? "", input: block.input ?? {} }));
}

function streamEvents(line: StreamLine, progress: AnswerProgress): AnswerEvent[] {
  const event = line.event;
  if (!event) return [];
  const blockType = event.content_block?.type;
  if (event.type === "content_block_start" && blockType === "thinking") return [{ type: "thinking" }];
  // A text block after earlier text starts a new paragraph
  if (event.type === "content_block_start" && blockType === "text" && progress.answer) return [{ type: "text", text: "\n\n" }];
  if (event.type === "content_block_delta" && event.delta?.type === "text_delta") return [{ type: "text", text: event.delta.text ?? "" }];
  return [];
}

function answerEvents(line: StreamLine, progress: AnswerProgress): AnswerEvent[] {
  if (line.type === "assistant") return toolEvents(line);
  if (line.type === "stream_event") return streamEvents(line, progress);
  return [];
}

function trackProgress(event: AnswerEvent, progress: AnswerProgress): void {
  if (event.type === "text") progress.answer += event.text;
  if (event.type === "tool") progress.answer = "";
}

/** A run that sent nothing is an error the box reports. Claude Code's own output is in this terminal. */
function endAnswer(response: ServerResponse): void {
  if (!response.headersSent) response.writeHead(502);
  response.end();
}

/** Null for a line of Claude Code's output that isn't JSON */
function streamLine(text: string): StreamLine | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function streamAnswer(question: Question, chat: Chat, response: ServerResponse): void {
  const sessionId = resumedSession(chat);
  console.log(sessionId ? `Continuing chat "${chat.title}"` : `Starting Claude for chat "${chat.title}"`);
  const claude = spawn("claude", claudeArguments(sessionId), {
    cwd: ROOT_DIRECTORY,
    env: { ...process.env, CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" },
    stdio: ["pipe", "pipe", "inherit"],
  });
  response.on("close", () => claude.kill());
  const progress: AnswerProgress = { answer: "" };
  createInterface({ input: claude.stdout }).on("line", (text) => {
    const line = streamLine(text);
    if (!line) return;
    if (line.type === "result") recordSession(line, chat);
    for (const event of answerEvents(line, progress)) {
      trackProgress(event, progress);
      if (!response.headersSent) response.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" });
      response.write(`${JSON.stringify(event)}\n`);
    }
  });
  claude.on("error", (error) => {
    console.error(error);
    endAnswer(response);
  });
  claude.on("close", () => {
    recordTurn(chat, question, progress);
    endAnswer(response);
  });
  // Claude Code can exit before it reads the prompt. Unheard, the write's EPIPE error would end this server.
  claude.stdin.on("error", (error) => console.error(error));
  claude.stdin.end(promptText(question));
}

function refuse(response: ServerResponse, status: number): void {
  response.writeHead(status).end();
}

function sendJson(response: ServerResponse, body: unknown): void {
  response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

async function ask(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const question = parsedQuestion(await requestBody(request));
  if (!question) return refuse(response, 400);
  const chat = savedChat(question.chatId) ?? newChat(question.chatId, question.game, question.question);
  // A chat belongs to the game it started in
  if (chat.game !== question.game) return refuse(response, 409);
  streamAnswer(question, chat, response);
}

function listChats(url: URL, response: ServerResponse): void {
  const game = url.searchParams.get("game");
  if (!isGame(game)) return refuse(response, 400);
  sendJson(response, gameChats(game));
}

async function archive(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const archiving = parsedArchiving(await requestBody(request));
  if (!archiving) return refuse(response, 400);
  const chat = savedChat(archiving.chatId);
  if (!chat) return refuse(response, 404);
  chat.archived = archiving.archived;
  saveChat(chat);
  sendJson(response, chat);
}

async function route(request: IncomingMessage, response: ServerResponse): Promise<void> {
  if (request.headers["x-ask-token"] !== TOKEN) return refuse(response, 401);
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  if (request.method === "POST" && url.pathname === "/ask") return ask(request, response);
  if (request.method === "GET" && url.pathname === "/chats") return listChats(url, response);
  if (request.method === "POST" && url.pathname === "/archive") return archive(request, response);
  refuse(response, 404);
}

/** A request whose handling throws gets an error answer, and the server keeps running */
async function answer(request: IncomingMessage, response: ServerResponse): Promise<void> {
  try {
    await route(request, response);
  } catch (error) {
    console.error(error);
    if (!response.headersSent) response.writeHead(500);
    response.end();
  }
}

createServer(answer).listen(PORT, "127.0.0.1", () => {
  console.log(`Answering on http://localhost:${PORT}/ask`);
  console.log(`Token: ${TOKEN}`);
});
