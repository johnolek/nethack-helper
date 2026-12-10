// Checks every Sources reference in the site against the NetHack source and the wiki dump,
// and writes src/data/generated/source-links.json with the line each one points at.
// Run: node scripts/build-sources.ts
import { createReadStream, globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import {
  GENERATED_DIRECTORY,
  linePerEntry,
  NETHACK_DIRECTORY,
  readSourceFile,
  ROOT_DIRECTORY,
  runGit,
  writeGeneratedFile,
} from "./source-files.ts";
import type { JsonEntry } from "./source-files.ts";

const WIKI_DUMP = join(ROOT_DIRECTORY, "nethackwiki_current.xml");
const SITE_DIRECTORY = join(ROOT_DIRECTORY, "src");
const HAND_WRITTEN = ["pages/**/*.svelte", "role-notes/**/*.svelte", "components/*.svelte", "routes/*.svelte", "data/*.ts"];
const CODE_DIRECTORIES = ["src/", "include/", "dat/", "doc/", "win/", "util/", "sys/"];
const SEPARATOR = " · ";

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

const NAMED_ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

interface EntrySource {
  /** The line of the entry in objects.h or monsters.h */
  line?: number;
  /** The wiki page with the entry's name, when there is one */
  wiki?: string;
}

interface GeneratedMonster {
  id: string;
  name: string;
}

interface GeneratedObject {
  cls: string;
  name: string | null;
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

/** The XML entities and the numeric character references as the characters they stand for */
function unescapeEntities(text: string): string {
  return text.replace(/&(?:(amp|lt|gt|quot|apos)|#(\d+)|#[xX]([0-9a-fA-F]+));/g, (_entity, name, decimal, hexadecimal) => {
    if (name) return NAMED_ENTITIES[name];
    const codePoint = decimal ? Number.parseInt(decimal, 10) : Number.parseInt(hexadecimal, 16);
    return String.fromCodePoint(codePoint);
  });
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

/** An anchor ending in () is a function, found where its definition starts a line. Any other is a piece of the line's text. */
function lineHasAnchor(line: string, anchor: string): boolean {
  if (anchor.endsWith("()")) return line.startsWith(anchor.slice(0, -1));
  return line.includes(anchor);
}

/** The 1-based line of the anchor in the file, or null when it is not there */
function codeLine(path: string, anchor: string): number | null {
  const lines = sourceLines(path);
  if (lines === null) return null;
  const index = lines.findIndex((line) => lineHasAnchor(line, anchor));
  return index === -1 ? null : index + 1;
}

function references(text: string): string[] {
  const lists = [
    // The component that draws the links has markup in its <p class="src">
    ...text.matchAll(/<p class="src">([^<{]*)<\/p>/g),
    ...text.matchAll(/\bsrc: '((?:[^'\\]|\\.)*)'/g),
    ...text.matchAll(/<Sources refs="([^"]*)"/g),
  ];
  return lists.flatMap((list) => {
    const unquoted = list[1].replaceAll("\\'", "'");
    const unescaped = unescapeEntities(unquoted);
    return unescaped.split(SEPARATOR).map((reference) => reference.trim());
  });
}

function siteReferences(): Set<string> {
  const found = new Set<string>();
  for (const path of globSync(HAND_WRITTEN, { cwd: SITE_DIRECTORY })) {
    const text = readFileSync(join(SITE_DIRECTORY, path), "utf8");
    for (const reference of references(text)) found.add(reference);
  }
  return found;
}

function isCodeReference(reference: string): boolean {
  return CODE_DIRECTORIES.some((directory) => reference.startsWith(directory));
}

function referencePath(reference: string): string {
  const space = reference.indexOf(" ");
  return space === -1 ? reference : reference.slice(0, space);
}

/** What follows the path of a code reference: a function or a piece of the file's text. Empty when it is only a path. */
function referenceAnchor(reference: string): string {
  const space = reference.indexOf(" ");
  return space === -1 ? "" : reference.slice(space + 1);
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
  for (const monster of readGenerated("monsters.json") as GeneratedMonster[]) {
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
function objectLineIndex(lines: string[], gameObject: GeneratedObject): number {
  const quoted = `"${gameObject.name}"`;
  const macro = OBJECT_MACRO[gameObject.cls] ?? "(";
  const declared = lineIndexes(lines, macro + quoted);
  const candidates = declared.length > 0 ? declared : lineIndexes(lines, quoted);
  return candidates.length === 1 ? candidates[0] : -1;
}

/** Where each named object is declared in include/objects.h, and its wiki page */
function objectSources(titles: Set<string>): JsonEntry[] {
  const lines = sourceLines("include/objects.h")!;
  const sources = new Map<string, EntrySource>();
  for (const gameObject of readGenerated("objects.json") as GeneratedObject[]) {
    if (!gameObject.name) continue;
    const wikiName = (WIKI_OBJECT_PREFIX[gameObject.cls] ?? "") + gameObject.name;
    const lineIndex = objectLineIndex(lines, gameObject);
    const title = wikiTitle(wikiName, titles);
    sources.set(`${gameObject.cls}/${gameObject.name}`, entrySource(lineIndex, title));
  }
  return sourceEntries(sources);
}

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
