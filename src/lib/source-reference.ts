// How a Sources reference is written. The site and the scripts that check the references both read it here.

/** What joins the references of one Sources line */
export const REFERENCE_SEPARATOR = " · ";

// The folders of the NetHack source. A reference that starts with none of them is a wiki page.
const CODE_DIRECTORIES = ["src/", "include/", "dat/", "doc/", "win/", "util/", "sys/"];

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
