// Where each special level and branch entrance of dat/dungeon.lua can be, and the picture drawn from that
import type { Dungeon, DungeonBranch, DungeonLevel, DungeonPlacement } from "../data/game-data";
import { DUNGEON_ENTRANCES, DUNGEON_PLACES, type DungeonPlace } from "../data/dungeon-places";
import dungeonsJson from "../data/generated/dungeons.json";

export const DUNGEONS = dungeonsJson as Dungeon[];

const LUDIOS = "Fort Ludios";

/** Levels of one dungeon, counted from its top */
export interface LevelSpan {
  first: number;
  last: number;
}

/** A labeled box over the rows a place or an entrance can be on */
export interface PictureBand extends LevelSpan {
  label: string;
  /** The section's address after "#/" */
  path: string | null;
  /** The map symbol of an entrance */
  glyph: string | null;
  /** The percentage of games that have it */
  chance: number;
  /** The column it is drawn in. Bands that share a row have different lanes. */
  lane: number;
}

export interface PictureRow {
  /** Counted from the level a branch into the dungeon arrives on */
  number: number;
  /** Only the longer games have this level */
  sometimes: boolean;
}

/** A branch's own picture, and the rows of its parent it is drawn beside */
export interface PictureBox extends LevelSpan {
  picture: DungeonPicture;
  lane: number;
}

export interface DungeonPicture {
  name: string;
  path: string | null;
  rows: PictureRow[];
  places: PictureBand[];
  entrances: PictureBand[];
  boxes: PictureBox[];
}

export function dungeonNamed(name: string): Dungeon {
  const dungeon = DUNGEONS.find((candidate) => candidate.name === name);
  if (!dungeon) throw new Error(`no dungeon named ${name}`);
  return dungeon;
}

export function levelNamed(dungeon: Dungeon, name: string): DungeonLevel {
  const level = dungeon.levels.find((candidate) => candidate.name === name);
  if (!level) throw new Error(`${dungeon.name} has no level named ${name}`);
  return level;
}

export function branchNamed(dungeon: Dungeon, name: string): DungeonBranch {
  const branch = dungeon.branches.find((candidate) => candidate.name === name);
  if (!branch) throw new Error(`${dungeon.name} has no branch to ${name}`);
  return branch;
}

/** The fewest and the most levels a game gives the dungeon */
export function levelCounts(dungeon: Dungeon): LevelSpan {
  // src/dungeon.c init_dungeon_dungeons() rolls rn1(range, base), and takes base alone when range is 0
  const spread = Math.max(dungeon.range, 1);
  return { first: dungeon.base, last: dungeon.base + spread - 1 };
}

// src/dungeon.c level_range(), for a dungeon of one size
function placesIn(dungeon: Dungeon, placement: DungeonPlacement, levelCount: number): LevelSpan {
  const spread = Math.max(placement.range, 1);
  if (placement.chainedTo) {
    const chainLevel = levelNamed(dungeon, placement.chainedTo);
    const chainPlaces = placesIn(dungeon, chainLevel, levelCount);
    const first = chainPlaces.first + placement.base;
    const last = chainPlaces.last + placement.base + spread - 1;
    return { first, last: Math.min(last, levelCount) };
  }
  const first = placement.base < 0 ? levelCount + placement.base + 1 : placement.base;
  const last = first + spread - 1;
  return { first, last: Math.min(last, levelCount) };
}

/** The levels a special level can be on, over every size the dungeon can have */
export function levelRange(dungeon: Dungeon, level: DungeonPlacement): LevelSpan {
  const counts = levelCounts(dungeon);
  const inShortest = placesIn(dungeon, level, counts.first);
  const inLongest = placesIn(dungeon, level, counts.last);
  return { first: inShortest.first, last: inLongest.last };
}

function ludiosPortalRange(dungeon: Dungeon): LevelSpan {
  // src/mklev.c mk_knox_portal() ignores the branch's base and range: any level deeper than 10 and above Medusa
  const medusa = levelNamed(dungeon, "medusa");
  const medusaRange = levelRange(dungeon, medusa);
  return { first: 11, last: medusaRange.last - 1 };
}

/** The levels of the dungeon a branch's entrance can be on */
export function branchRange(dungeon: Dungeon, branch: DungeonBranch): LevelSpan {
  if (branch.name === LUDIOS) return ludiosPortalRange(dungeon);
  return levelRange(dungeon, branch);
}

/** The level of a dungeon that a branch into it arrives on */
export function entryLevel(dungeon: Dungeon): number {
  // src/dungeon.c init_dungeon_set_entry(): a negative entry counts from the bottom, 0 is the top
  const counts = levelCounts(dungeon);
  if (dungeon.entry < 0) return counts.first + dungeon.entry + 1;
  return Math.max(dungeon.entry, 1);
}

function entranceStep(branch: DungeonBranch): number {
  if (branch.portal) return 0;
  return branch.direction === "up" ? -1 : 1;
}

/** The parent's level that a branch's top level is as deep as, with the entrance as high as it can be */
export function branchTop(parent: Dungeon, branch: DungeonBranch): number {
  // src/dungeon.c init_dungeon_set_depth(): a portal keeps the depth and stairs change it by one
  const entrance = branchRange(parent, branch);
  const child = dungeonNamed(branch.name);
  const entryDepth = entrance.first + entranceStep(branch);
  return entryDepth - (entryLevel(child) - 1);
}

/** The first and last level that any of the spans covers */
export function spanOver(spans: LevelSpan[]): LevelSpan {
  const firsts = spans.map((span) => span.first);
  const lasts = spans.map((span) => span.last);
  return { first: Math.min(...firsts), last: Math.max(...lasts) };
}

function overlaps(span: LevelSpan, other: LevelSpan): boolean {
  return span.first <= other.last && other.first <= span.last;
}

/** A lane for each span, in the order given: the first lane where it shares no level with a span already there */
export function lanes(spans: LevelSpan[]): number[] {
  const assigned: number[] = [];
  spans.forEach((span, index) => {
    const taken = assigned.filter((_, earlier) => overlaps(span, spans[earlier]));
    let lane = 0;
    while (taken.includes(lane)) lane += 1;
    assigned[index] = lane;
  });
  return assigned;
}

export function laneCount(spans: { lane: number }[]): number {
  const numbers = spans.map((span) => span.lane + 1);
  return Math.max(0, ...numbers);
}

function entranceGlyph(branch: DungeonBranch): string {
  if (branch.portal) return "^";
  return branch.direction === "up" ? "<" : ">";
}

function placeRange(dungeon: Dungeon, place: DungeonPlace): LevelSpan {
  const ranges = place.levels.map((name) => levelRange(dungeon, levelNamed(dungeon, name)));
  return spanOver(ranges);
}

function placeBands(dungeon: Dungeon): PictureBand[] {
  const places = DUNGEON_PLACES[dungeon.name] ?? [];
  const ranges = places.map((place) => placeRange(dungeon, place));
  const placeLanes = lanes(ranges);
  return places.map((place, index) => ({
    ...ranges[index],
    label: place.label,
    path: place.path ?? null,
    glyph: null,
    chance: levelNamed(dungeon, place.levels[0]).chance,
    lane: placeLanes[index],
  }));
}

function drawnBranches(dungeon: Dungeon): DungeonBranch[] {
  return dungeon.branches.filter((branch) => branch.name in DUNGEON_ENTRANCES);
}

function entranceBands(dungeon: Dungeon): PictureBand[] {
  const branches = drawnBranches(dungeon);
  const ranges = branches.map((branch) => branchRange(dungeon, branch));
  const entranceLanes = lanes(ranges);
  return branches.map((branch, index) => ({
    ...ranges[index],
    label: DUNGEON_ENTRANCES[branch.name].label,
    path: DUNGEON_ENTRANCES[branch.name].path,
    glyph: entranceGlyph(branch),
    chance: 100,
    lane: entranceLanes[index],
  }));
}

/** The parent's rows a branch's picture covers: one for its heading, then one for each level */
function boxRows(parent: Dungeon, branch: DungeonBranch): LevelSpan {
  const top = branchTop(parent, branch);
  const counts = levelCounts(dungeonNamed(branch.name));
  return { first: top - 1, last: top + counts.last - 1 };
}

function branchBoxes(dungeon: Dungeon): PictureBox[] {
  const branches = drawnBranches(dungeon);
  const rows = branches.map((branch) => boxRows(dungeon, branch));
  const boxLanes = lanes(rows);
  return branches.map((branch, index) => ({
    ...rows[index],
    picture: dungeonPicture(dungeonNamed(branch.name)),
    lane: boxLanes[index],
  }));
}

function pictureRows(dungeon: Dungeon): PictureRow[] {
  const counts = levelCounts(dungeon);
  const entry = entryLevel(dungeon);
  return Array.from({ length: counts.last }, (_, index) => ({
    number: Math.abs(index + 1 - entry) + 1,
    sometimes: index + 1 > counts.first,
  }));
}

export function dungeonPicture(dungeon: Dungeon): DungeonPicture {
  return {
    name: dungeon.name,
    path: DUNGEON_ENTRANCES[dungeon.name]?.path ?? null,
    rows: pictureRows(dungeon),
    places: placeBands(dungeon),
    entrances: entranceBands(dungeon),
    boxes: branchBoxes(dungeon),
  };
}
