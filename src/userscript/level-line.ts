// The status panel's level line, which nethack.app words as "The Gnomish Mines 3: level 5"
// or "The Dungeons of Doom: level 5" (levelText() in nethack-web src/port/status-header.ts)

const LEVEL_LINE = /^(.+?)(?: \d+)?: level (\d+)$/;

// level_difficulty() in src/dungeon.c adds to the depth of a dungeon that builds up
const BUILDS_UP = ["Sokoban", "Vlad's Tower"];

interface LevelPlace {
  dungeon: string;
  depth: number;
}

/** Null where the line shows no depth: "The Quest: Home 3", "Fort Ludios" */
function levelPlace(line: string): LevelPlace | null {
  const found = LEVEL_LINE.exec(line);
  if (!found) return null;
  return { dungeon: found[1]!, depth: Number(found[2]) };
}

/** Null where the line shows no depth, or where the depth isn't what sets which monsters are created */
export function depthFrom(line: string): number | null {
  const place = levelPlace(line);
  if (!place || BUILDS_UP.includes(place.dungeon)) return null;
  return place.depth;
}

export function isGehennom(line: string): boolean {
  const place = levelPlace(line);
  return place?.dungeon === "Gehennom";
}
