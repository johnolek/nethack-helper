// What the data scripts share: where the NetHack source and the generated data are,
// reading a source file, running git in the source, and the layout of the JSON they write.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT_DIRECTORY = fileURLToPath(new URL("..", import.meta.url));
export const NETHACK_DIRECTORY = join(ROOT_DIRECTORY, "nethack-git");
export const GENERATED_DIRECTORY = join(ROOT_DIRECTORY, "src", "data", "generated");

/** A key, and its value already written as JSON */
export type JsonEntry = [key: string, json: string];

export function readSourceFile(nethackDirectory: string, relativePath: string): string {
  return readFileSync(join(nethackDirectory, relativePath), "utf8");
}

export function runGit(nethackDirectory: string, gitArguments: string[]): string {
  const output = execFileSync("git", ["-C", nethackDirectory, ...gitArguments], { encoding: "utf8" });
  return output.trim();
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
