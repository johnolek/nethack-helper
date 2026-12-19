// Checks every Sources reference in the site against the NetHack source and the wiki dump.
// Writes src/data/generated/source-links.json with the line each one points at.
// Writes src/data/generated/wiki-titles.json with the titles of the wiki's articles.
// Run: node scripts/build-sources.ts
import { createReadStream, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { lineHasAnchor } from "./cited-code.ts";
import {
  checkRelease,
  GENERATED_DIRECTORY,
  linePerEntry,
  linePerItem,
  NETHACK_DIRECTORY,
  pageReferences,
  readSourceFile,
  ROOT_DIRECTORY,
  runGit,
  unescapeEntities,
  writeGeneratedFile,
} from "./source-files.ts";
import type { JsonEntry } from "./source-files.ts";
import type { EntrySource, Monster } from "../src/data/game-data.ts";
import { fullName, OBJECTS, type Item } from "../src/lib/objects.ts";
import { isCodeReference, referenceAnchor, referencePath } from "../src/lib/source-reference.ts";

const WIKI_DUMP = join(ROOT_DIRECTORY, "nethackwiki_current.xml");

function repositoryUrl(): string {
  const remote = runGit(["remote", "get-url", "origin"]);
  const match = /^(?:git@|https:\/\/)([^:/]+)[:/](.+?)(?:\.git)?$/.exec(remote);
  if (!match) throw new Error(`the source's origin is not a repository address: ${remote}`);
  return `https://${match[1]}/${match[2]}`;
}

/** The wiki dump a line at a time. At 351 MB it is too big to read whole. */
async function* wikiLines(): AsyncGenerator<string> {
  const dump = createReadStream(WIKI_DUMP, "utf8");
  try {
    yield* createInterface({ input: dump, crlfDelay: Infinity });
  } finally {
    dump.destroy();
  }
}

/** The address every wiki page's address starts with */
async function wikiBase(): Promise<string> {
  for await (const line of wikiLines()) {
    const found = /<base>(.+?)<\/base>/.exec(line);
    if (!found) continue;
    const mainPage = found[1];
    return mainPage.slice(0, mainPage.lastIndexOf("/") + 1);
  }
  throw new Error("no <base> in the wiki dump");
}

async function wikiTitles(): Promise<Set<string>> {
  const titles = new Set<string>();
  for await (const line of wikiLines()) {
    const found = /<title>(.*?)<\/title>/.exec(line);
    if (found) titles.add(unescapeEntities(found[1]));
  }
  return titles;
}

/** The titles of the wiki's articles and their redirects: the pages in namespace 0 with no slash in the title */
async function articleTitles(): Promise<string[]> {
  const titles: string[] = [];
  let title = "";
  for await (const line of wikiLines()) {
    const found = /<title>(.*?)<\/title>/.exec(line);
    if (found) title = unescapeEntities(found[1]);
    // A title with a slash is a translation, another game's page or an old release's source file
    else if (line.includes("<ns>0</ns>") && !title.includes("/")) titles.push(title);
  }
  return titles.sort();
}

/** The lines of a file in the NetHack source, or null when there is no such file */
function sourceLines(path: string): string[] | null {
  const file = statSync(join(NETHACK_DIRECTORY, path), { throwIfNoEntry: false });
  if (file === undefined || !file.isFile()) return null;
  return readSourceFile(path).split("\n");
}

/** The 1-based line of the anchor in the file, or null when it is not there */
function codeLine(path: string, anchor: string): number | null {
  const lines = sourceLines(path);
  if (lines === null) return null;
  const index = lines.findIndex((line) => lineHasAnchor(line, anchor));
  return index === -1 ? null : index + 1;
}

function siteReferences(): Set<string> {
  const references = [...pageReferences().values()].flat();
  return new Set(references);
}

/** The line of each code reference that has an anchor */
function codeLines(sortedReferences: string[]): JsonEntry[] {
  const lines: JsonEntry[] = [];
  for (const reference of sortedReferences) {
    const anchor = referenceAnchor(reference);
    if (!isCodeReference(reference) || !anchor) continue;
    const path = referencePath(reference);
    const line = codeLine(path, anchor);
    if (line !== null) lines.push([reference, JSON.stringify(line)]);
  }
  return lines;
}

/** One line for each reference that is not in the source or the wiki dump */
function misses(sortedReferences: string[], titles: Set<string>): string[] {
  const missed: string[] = [];
  for (const reference of sortedReferences) {
    const path = referencePath(reference);
    const anchor = referenceAnchor(reference);
    if (!isCodeReference(reference)) {
      const page = reference.split("#")[0];
      if (!titles.has(page)) missed.push("no such wiki page: " + reference);
    } else if (sourceLines(path) === null) {
      missed.push("no such file: " + reference);
    } else if (anchor && codeLine(path, anchor) === null) {
      missed.push("not found in the source: " + reference);
    }
  }
  return missed;
}

function readGenerated(fileName: string): unknown {
  return JSON.parse(readFileSync(join(GENERATED_DIRECTORY, fileName), "utf8"));
}

/** The wiki page named after the entry, or null when there is none */
function wikiTitle(name: string, titles: Set<string>): string | null {
  const title = name[0].toUpperCase() + name.slice(1);
  return titles.has(title) ? title : null;
}

function entrySource(lineIndex: number, title: string | null): EntrySource {
  const source: EntrySource = {};
  if (lineIndex !== -1) source.line = lineIndex + 1;
  if (title) source.wiki = title;
  return source;
}

function sourceEntries(sources: Map<string, EntrySource>): JsonEntry[] {
  return [...sources].map(([key, source]) => [key, JSON.stringify(source)]);
}

/** The index of the line that opens the entry whose last argument is the id, or -1 when there is none */
function entryLineIndex(lines: string[], id: string, opening: RegExp): number {
  const closing = new RegExp(`\\b${id}\\s*\\),`);
  const lastLineIndex = lines.findIndex((line) => closing.test(line));
  return lines.findLastIndex((line, index) => index <= lastLineIndex && opening.test(line));
}

/** Where each monster is declared in include/monsters.h, and its wiki page */
function monsterSources(titles: Set<string>): JsonEntry[] {
  const lines = sourceLines("include/monsters.h")!;
  const sources = new Map<string, EntrySource>();
  for (const monster of readGenerated("monsters.json") as Monster[]) {
    const lineIndex = entryLineIndex(lines, monster.id, /\bMON\(/);
    const title = wikiTitle(monster.name, titles);
    sources.set(monster.id, entrySource(lineIndex, title));
  }
  return sourceEntries(sources);
}

/** Where each named object is declared in include/objects.h, and its wiki page */
function objectSources(titles: Set<string>): JsonEntry[] {
  const lines = sourceLines("include/objects.h")!;
  const sources = new Map<string, EntrySource>();
  for (const gameObject of OBJECTS) {
    if (!gameObject.name) continue;
    const wikiName = fullName(gameObject as Item);
    // An entry starts with its macro at the start of a line
    const lineIndex = entryLineIndex(lines, gameObject.id, /^[A-Z_]+\(/);
    const title = wikiTitle(wikiName, titles);
    sources.set(`${gameObject.class}/${gameObject.name}`, entrySource(lineIndex, title));
  }
  return sourceEntries(sources);
}

checkRelease();
const titles = await wikiTitles();
const sortedReferences = [...siteReferences()].sort();
const missed = misses(sortedReferences, titles);
if (missed.length > 0) {
  console.error(missed.join("\n"));
  process.exit(1);
}
const repository = repositoryUrl();
const commit = runGit(["rev-parse", "HEAD"]);
const wiki = await wikiBase();
const links: JsonEntry[] = [
  ["repo", JSON.stringify(repository)],
  ["commit", JSON.stringify(commit)],
  ["wiki", JSON.stringify(wiki)],
  ["code", linePerEntry(codeLines(sortedReferences))],
  ["monsters", linePerEntry(monsterSources(titles))],
  ["objects", linePerEntry(objectSources(titles))],
];
writeGeneratedFile("source-links.json", linePerEntry(links));
const articles = await articleTitles();
const articleLines = articles.map((title) => JSON.stringify(title));
writeGeneratedFile("wiki-titles.json", linePerItem(articleLines));
console.log("references", sortedReferences.length);
