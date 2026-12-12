// Checks every Sources reference in the site against the NetHack source and the wiki dump,
// and writes src/data/generated/source-links.json with the line each one points at.
// Run: node scripts/build-sources.ts
import { createReadStream, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { lineHasAnchor } from "./cited-code.ts";
import {
  checkRelease,
  GENERATED_DIRECTORY,
  isCodeReference,
  linePerEntry,
  NETHACK_DIRECTORY,
  pageReferences,
  readSourceFile,
  referenceAnchor,
  referencePath,
  ROOT_DIRECTORY,
  runGit,
  unescapeEntities,
  writeGeneratedFile,
} from "./source-files.ts";
import type { JsonEntry } from "./source-files.ts";
import type { GameObject, Monster } from "../src/data/game-data.ts";

const WIKI_DUMP = join(ROOT_DIRECTORY, "nethackwiki_current.xml");

// The objects.h macro of each class whose names repeat in other classes
const OBJECT_MACRO: Record<string, string> = {
  ring: "RING(",
  potion: "POTION(",
  scroll: "SCROLL(",
  wand: "WAND(",
  spellbook: "SPELL(",
  amulet: "AMULET(",
};

const WIKI_OBJECT_PREFIX: Record<string, string> = {
  scroll: "Scroll of ",
  potion: "Potion of ",
  wand: "Wand of ",
  ring: "Ring of ",
  spellbook: "Spellbook of ",
};

interface EntrySource {
  /** The line of the entry in objects.h or monsters.h */
  line?: number;
  /** The wiki page with the entry's name, when there is one */
  wiki?: string;
}

function repositoryUrl(): string {
  const remote = runGit(NETHACK_DIRECTORY, ["remote", "get-url", "origin"]);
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

/** The lines of a file in the NetHack source, or null when there is no such file */
function sourceLines(path: string): string[] | null {
  const file = statSync(join(NETHACK_DIRECTORY, path), { throwIfNoEntry: false });
  if (file === undefined || !file.isFile()) return null;
  return readSourceFile(NETHACK_DIRECTORY, path).split("\n");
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

/** Where each monster is declared in include/monsters.h, and its wiki page */
function monsterSources(titles: Set<string>): JsonEntry[] {
  const lines = sourceLines("include/monsters.h")!;
  const sources = new Map<string, EntrySource>();
  for (const monster of readGenerated("monsters.json") as Monster[]) {
    const quoted = `"${monster.name}"`;
    const lineIndex = lines.findIndex((line) => line.includes(quoted) && line.includes("MON("));
    const title = wikiTitle(monster.name, titles);
    sources.set(monster.id, entrySource(lineIndex, title));
  }
  return sourceEntries(sources);
}

function lineIndexes(lines: string[], text: string): number[] {
  const indexes = lines.map((line, index) => (line.includes(text) ? index : -1));
  return indexes.filter((index) => index !== -1);
}

/** The index of the one line of include/objects.h that declares the object, or -1 when no line or several could */
function objectLineIndex(lines: string[], gameObject: GameObject): number {
  const quoted = `"${gameObject.name}"`;
  const macro = OBJECT_MACRO[gameObject.class] ?? "(";
  const declared = lineIndexes(lines, macro + quoted);
  const candidates = declared.length > 0 ? declared : lineIndexes(lines, quoted);
  return candidates.length === 1 ? candidates[0] : -1;
}

/** Where each named object is declared in include/objects.h, and its wiki page */
function objectSources(titles: Set<string>): JsonEntry[] {
  const lines = sourceLines("include/objects.h")!;
  const sources = new Map<string, EntrySource>();
  for (const gameObject of readGenerated("objects.json") as GameObject[]) {
    if (!gameObject.name) continue;
    const wikiName = (WIKI_OBJECT_PREFIX[gameObject.class] ?? "") + gameObject.name;
    const lineIndex = objectLineIndex(lines, gameObject);
    const title = wikiTitle(wikiName, titles);
    sources.set(`${gameObject.class}/${gameObject.name}`, entrySource(lineIndex, title));
  }
  return sourceEntries(sources);
}

checkRelease(NETHACK_DIRECTORY);
const titles = await wikiTitles();
const sortedReferences = [...siteReferences()].sort();
const missed = misses(sortedReferences, titles);
if (missed.length > 0) {
  console.error(missed.join("\n"));
  process.exit(1);
}
const repository = repositoryUrl();
const commit = runGit(NETHACK_DIRECTORY, ["rev-parse", "HEAD"]);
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
console.log("references", sortedReferences.length);
