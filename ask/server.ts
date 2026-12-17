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

interface Question {
  question: string;
  state: string;
}

/** One line of Claude Code's stream-json output, with only the fields read here */
interface StreamLine {
  type: string;
  event?: { type: string; content_block?: { type: string }; delta?: { type: string; text?: string } };
}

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
    if (!parsed.question.trim()) return null;
    return { question: parsed.question, state: parsed.state };
  } catch {
    return null;
  }
}

function promptText(question: Question): string {
  return `The game right now:\n\n${question.state}\n\nThe question:\n\n${question.question}`;
}

/** The text a line adds to the answer: a piece of text, or a blank line before each text block after the first */
function answerText(line: StreamLine, answerStarted: boolean): string {
  if (line.type !== "stream_event" || !line.event) return "";
  const { event } = line;
  if (event.type === "content_block_start" && event.content_block?.type === "text" && answerStarted) return "\n\n";
  if (event.type === "content_block_delta" && event.delta?.type === "text_delta") return event.delta.text ?? "";
  return "";
}

function streamAnswer(question: Question, response: ServerResponse): void {
  const claude = spawn("claude", CLAUDE_ARGUMENTS, {
    cwd: ROOT_DIRECTORY,
    env: { ...process.env, CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" },
    stdio: ["pipe", "pipe", "inherit"],
  });
  response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
  response.on("close", () => claude.kill());
  let answerStarted = false;
  createInterface({ input: claude.stdout }).on("line", (text) => {
    const line: StreamLine = JSON.parse(text);
    const piece = answerText(line, answerStarted);
    if (!piece) return;
    answerStarted = true;
    response.write(piece);
  });
  claude.on("close", () => response.end());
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
