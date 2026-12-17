// Answers questions from the Ask userscript on nethack.app with headless Claude Code.
// Run: npm run ask
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";

const PORT = 3590;
const ASK_DIRECTORY = import.meta.dirname;
const ROOT_DIRECTORY = join(ASK_DIRECTORY, "..");
const TOKEN_FILE = join(ASK_DIRECTORY, ".token");
const PROMPT_FILE = join(ASK_DIRECTORY, "answerer.md");
// Claude Code reads only under the folders it is given. A worktree links these from the main checkout.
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

// A conversation this long starts over, since every question carries the whole game again
const CONTEXT_LIMIT_TOKENS = 100_000;

interface Question {
  question: string;
  state: string;
  /** The hero's name and role: "Tester samurai" */
  character: string;
  /** Null when the status panel doesn't show the turn */
  turn: number | null;
  /** The player pressed New conversation */
  fresh: boolean;
}

interface Conversation {
  sessionId: string;
  character: string;
  turn: number | null;
  contextTokens: number;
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
  /** Text went out since the last tool call, so the next text block starts a new paragraph */
  textSinceTool: boolean;
}

let conversation: Conversation | null = null;

function savedToken(): string {
  if (existsSync(TOKEN_FILE)) return readFileSync(TOKEN_FILE, "utf8").trim();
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

/** Null when the body isn't a question with its game state */
function parsedQuestion(body: string): Question | null {
  try {
    const parsed = JSON.parse(body);
    if (typeof parsed.question !== "string" || typeof parsed.state !== "string") return null;
    if (!parsed.question.trim() || typeof parsed.character !== "string") return null;
    const turn = typeof parsed.turn === "number" ? parsed.turn : null;
    return { question: parsed.question, state: parsed.state, character: parsed.character, turn, fresh: parsed.fresh === true };
  } catch {
    return null;
  }
}

/** A new game shows another character, or the same one back at an earlier turn */
function isNewGame(question: Question, previous: Conversation): boolean {
  if (question.character !== previous.character) return true;
  return question.turn !== null && previous.turn !== null && question.turn < previous.turn;
}

/** @returns Null when the question starts a new conversation */
function resumedConversation(question: Question): Conversation | null {
  if (!conversation || question.fresh || isNewGame(question, conversation)) return null;
  if (conversation.contextTokens > CONTEXT_LIMIT_TOKENS) return null;
  return conversation;
}

function claudeArguments(resumed: Conversation | null): string[] {
  if (!resumed) return CLAUDE_ARGUMENTS;
  return ["--resume", resumed.sessionId, ...CLAUDE_ARGUMENTS];
}

/** The last request of the turn sent the whole conversation */
function contextTokens(line: StreamLine): number {
  const iterations = line.usage?.iterations ?? [];
  const last = iterations[iterations.length - 1];
  if (!last) return 0;
  return last.input_tokens + last.cache_read_input_tokens + last.cache_creation_input_tokens;
}

/** Keeps the conversation a finished answer belongs to, or forgets it when Claude Code failed */
function recordConversation(line: StreamLine, question: Question): void {
  if (line.subtype !== "success" || !line.session_id) {
    conversation = null;
    return;
  }
  conversation = { sessionId: line.session_id, character: question.character, turn: question.turn, contextTokens: contextTokens(line) };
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
  if (event.type === "content_block_start" && blockType === "text" && progress.textSinceTool) return [{ type: "text", text: "\n\n" }];
  if (event.type === "content_block_delta" && event.delta?.type === "text_delta") return [{ type: "text", text: event.delta.text ?? "" }];
  return [];
}

function answerEvents(line: StreamLine, progress: AnswerProgress): AnswerEvent[] {
  if (line.type === "assistant") return toolEvents(line);
  if (line.type === "stream_event") return streamEvents(line, progress);
  return [];
}

function trackProgress(event: AnswerEvent, progress: AnswerProgress): void {
  if (event.type === "text") progress.textSinceTool = true;
  if (event.type === "tool") progress.textSinceTool = false;
}

/** A run that sent nothing is an error the box reports. Claude Code's own output is in this terminal. */
function endAnswer(response: ServerResponse): void {
  if (!response.headersSent) response.writeHead(502);
  response.end();
}

function streamAnswer(question: Question, response: ServerResponse): void {
  const resumed = resumedConversation(question);
  console.log(resumed ? `Continuing conversation ${resumed.sessionId}` : "Starting a new conversation");
  const claude = spawn("claude", claudeArguments(resumed), {
    cwd: ROOT_DIRECTORY,
    env: { ...process.env, CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" },
    stdio: ["pipe", "pipe", "inherit"],
  });
  response.on("close", () => claude.kill());
  const progress: AnswerProgress = { textSinceTool: false };
  createInterface({ input: claude.stdout }).on("line", (text) => {
    const line: StreamLine = JSON.parse(text);
    if (line.type === "result") recordConversation(line, question);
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
  claude.on("close", () => endAnswer(response));
  claude.stdin.end(promptText(question));
}

function refuse(response: ServerResponse, status: number): void {
  response.writeHead(status).end();
}

async function answer(request: IncomingMessage, response: ServerResponse): Promise<void> {
  if (request.method !== "POST" || request.url !== "/ask") return refuse(response, 404);
  if (request.headers["x-ask-token"] !== TOKEN) return refuse(response, 401);
  const question = parsedQuestion(await requestBody(request));
  if (!question) return refuse(response, 400);
  streamAnswer(question, response);
}

createServer(answer).listen(PORT, "127.0.0.1", () => {
  console.log(`Answering on http://localhost:${PORT}/ask`);
  console.log(`Token: ${TOKEN}`);
});
