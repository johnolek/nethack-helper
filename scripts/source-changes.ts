// Lists, page by page, the cited NetHack code that differs between two releases.
// Run: node scripts/source-changes.ts NetHack-5.0.0_Released NetHack-5.0.1_Released
import { citedCode } from "./cited-code.ts";
import { isCodeReference, NETHACK_DIRECTORY, pageReferences, referenceAnchor, referencePath, runGit } from "./source-files.ts";

const files = new Map<string, string | null>();

/** The file as the ref has it, or null when the ref has no such file */
function fileAt(ref: string, path: string): string | null {
  const key = `${ref}:${path}`;
  if (!files.has(key)) files.set(key, readFileAt(ref, path));
  return files.get(key)!;
}

function readFileAt(ref: string, path: string): string | null {
  const listed = runGit(NETHACK_DIRECTORY, ["ls-tree", "--name-only", ref, "--", path]);
  if (listed === "") return null;
  return runGit(NETHACK_DIRECTORY, ["show", `${ref}:${path}`]);
}

function codeAt(ref: string, reference: string): string | null {
  const path = referencePath(reference);
  const text = fileAt(ref, path);
  if (text === null) return null;
  const anchor = referenceAnchor(reference);
  return citedCode(text, path, anchor);
}

function differs(reference: string, from: string, to: string): boolean {
  const before = codeAt(from, reference);
  const after = codeAt(to, reference);
  return before !== after;
}

function difference(reference: string, from: string, to: string): string {
  if (codeAt(from, reference) === null) return `not in ${from}`;
  if (codeAt(to, reference) === null) return `not in ${to}`;
  return "changed";
}

const [from, to] = process.argv.slice(2);
if (!from || !to) {
  console.error("Usage: node scripts/source-changes.ts <from release> <to release>");
  process.exit(1);
}
const pages = [...pageReferences()].sort(([a], [b]) => a.localeCompare(b));
let changedPageCount = 0;
for (const [page, references] of pages) {
  const codeReferences = [...new Set(references)].filter(isCodeReference);
  const changed = codeReferences.filter((reference) => differs(reference, from, to));
  if (changed.length === 0) continue;
  changedPageCount++;
  console.log(`src/${page}`);
  for (const reference of changed) console.log(`  ${difference(reference, from, to)}: ${reference}`);
  const paths = new Set(changed.map(referencePath));
  console.log(`  git -C nethack-git diff ${from} ${to} -- ${[...paths].join(" ")}`);
}
console.log(`${changedPageCount} of ${pages.length} files cite code that differs between ${from} and ${to}`);
