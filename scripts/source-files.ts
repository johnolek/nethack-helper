// What the data scripts share: where the NetHack source and the generated data are,
// reading a source file, running git in the source, the pages' Sources references and the layout of the JSON they write.
import { execFileSync } from "node:child_process";
import { globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT_DIRECTORY = fileURLToPath(new URL("..", import.meta.url));
export const NETHACK_DIRECTORY = join(ROOT_DIRECTORY, "nethack-git");
export const NETHACK_RELEASE = "NetHack-5.0.0_Released";
export const GENERATED_DIRECTORY = join(ROOT_DIRECTORY, "src", "data", "generated");
const SITE_DIRECTORY = join(ROOT_DIRECTORY, "src");
const HAND_WRITTEN = ["pages/**/*.svelte", "role-notes/**/*.svelte", "components/*.svelte", "routes/*.svelte", "data/*.ts"];
const CODE_DIRECTORIES = ["src/", "include/", "dat/", "doc/", "win/", "util/", "sys/"];
const SEPARATOR = " · ";
const NAMED_ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** A key, and its value already written as JSON */
export type JsonEntry = [key: string, json: string];

export function readSourceFile(nethackDirectory: string, relativePath: string): string {
  return readFileSync(join(nethackDirectory, relativePath), "utf8");
}

export function runGit(nethackDirectory: string, gitArguments: string[]): string {
  const output = execFileSync("git", ["-C", nethackDirectory, ...gitArguments], { encoding: "utf8" });
  return output.trim();
}

/** Stops the script unless the source is checked out at NETHACK_RELEASE */
export function checkRelease(nethackDirectory: string): void {
  const head = runGit(nethackDirectory, ["rev-parse", "HEAD"]);
  const release = runGit(nethackDirectory, ["rev-parse", `${NETHACK_RELEASE}^{commit}`]);
  if (head === release) return;
  console.error(`The NetHack source is not at ${NETHACK_RELEASE}. Run: git -C ${nethackDirectory} checkout ${NETHACK_RELEASE}`);
  process.exit(1);
}

export function writeGeneratedFile(fileName: string, json: string): void {
  mkdirSync(GENERATED_DIRECTORY, { recursive: true });
  writeFileSync(join(GENERATED_DIRECTORY, fileName), json + "\n");
}

/** A JSON array with each item on its own line. A diff then shows the items that changed. */
export function linePerItem(items: string[]): string {
  return `[\n${items.join(",\n")}\n]`;
}

/** A JSON object with each entry on its own line */
export function linePerEntry(entries: JsonEntry[]): string {
  const lines = entries.map(([key, json]) => `${JSON.stringify(key)}:${json}`);
  return `{\n${lines.join(",\n")}\n}`;
}

/** The XML entities and the numeric character references as the characters they stand for */
export function unescapeEntities(text: string): string {
  return text.replace(/&(?:(amp|lt|gt|quot|apos)|#(\d+)|#[xX]([0-9a-fA-F]+));/g, (_entity, name, decimal, hexadecimal) => {
    if (name) return NAMED_ENTITIES[name];
    const codePoint = decimal ? Number.parseInt(decimal, 10) : Number.parseInt(hexadecimal, 16);
    return String.fromCodePoint(codePoint);
  });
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

/** The Sources references of each hand-written file, keyed by its path under src/ */
export function pageReferences(): Map<string, string[]> {
  const pages = new Map<string, string[]>();
  for (const path of globSync(HAND_WRITTEN, { cwd: SITE_DIRECTORY })) {
    const text = readFileSync(join(SITE_DIRECTORY, path), "utf8");
    pages.set(path, references(text));
  }
  return pages;
}

export function isCodeReference(reference: string): boolean {
  return CODE_DIRECTORIES.some((directory) => reference.startsWith(directory));
}

export function referencePath(reference: string): string {
  const space = reference.indexOf(" ");
  return space === -1 ? reference : reference.slice(0, space);
}

/** What follows the path of a code reference: a function or a piece of the file's text. Empty when it is only a path. */
export function referenceAnchor(reference: string): string {
  const space = reference.indexOf(" ");
  return space === -1 ? "" : reference.slice(space + 1);
}
