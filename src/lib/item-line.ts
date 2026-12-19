// The parts of an item's line in the inventory that are read without the item data

// xname() in src/objnam.c puts the name the player gave the type or the item after one of these words
const OWN_NAME = / (?:called|named) .*$/;

/** The line up to the name the player gave the item or its type, which can hold any words */
export function withoutOwnName(line: string): string {
  return line.replace(OWN_NAME, "");
}

/** xname() in src/objnam.c adds this once the hero knows what a container holds */
export const KNOWN_CONTENTS = / containing (\d+) items?\b/;

/** container_contents() in src/end.c puts two spaces before each item it lists */
export const CONTENTS_ITEM = /^\s+\S/;
