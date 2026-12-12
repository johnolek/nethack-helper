// Where each special level and branch entrance of dat/dungeon.lua can be, and the picture drawn from that
import type { Dungeon, DungeonBranch, DungeonLevel, DungeonPlacement } from "../data/game-data";
import { DUNGEON_ENTRANCES, DUNGEON_PLACES, type DungeonPlace, type DungeonSide } from "../data/dungeon-places";
import dungeonsJson from "../data/generated/dungeons.json";

export const DUNGEONS = dungeonsJson as Dungeon[];

const LUDIOS = "Fort Ludios";

/** Levels of one dungeon, counted from its top */
export interface LevelSpan {
  first: number;
  last: number;
}

/** A labeled box over the rows a place can be on */
export interface PictureBand extends LevelSpan {
  label: string;
  /** The section's address after "#/" */
  path: string | null;
  /** The percentage of games that have it */
  chance: number;
  /** The column it is drawn in. Bands that share a row have different lanes. */
  lane: number;
  /** No other band shares a row with it */
  alone: boolean;
}

export interface PictureRow {
  /** Counted from the level a branch into the dungeon arrives on */
  number: number;
  /** Only the longer games have this level */
  sometimes: boolean;
}

/** A branch's own picture, drawn beside its parent and joined to it by a corridor */
export interface PictureBranch {
  picture: DungeonPicture;
  side: DungeonSide;
  /** The map symbol of the entrance */
  glyph: string;
  /** The parent's levels the entrance can be on */
  entrance: LevelSpan;
  /** The parent's level the branch's first row is drawn beside */
  top: number;
  /** The parent's level the corridor to the branch leaves from */
  corridorLevel: number;
  /** The corridor reaches the branch from below */
  fromBelow: boolean;
  /** 0 runs beside the parent */
  corridorLane: number;
}

export interface DungeonPicture {
  name: string;
  path: string | null;
  rows: PictureRow[];
  places: PictureBand[];
  branches: PictureBranch[];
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

function sharesNoLevel(span: LevelSpan, spans: LevelSpan[]): boolean {
  const sharing = spans.filter((other) => overlaps(span, other));
  return sharing.length === 1;
}

function placeBands(dungeon: Dungeon): PictureBand[] {
  const places = DUNGEON_PLACES[dungeon.name] ?? [];
  const ranges = places.map((place) => placeRange(dungeon, place));
  const placeLanes = lanes(ranges);
  return places.map((place, index) => ({
    ...ranges[index],
    label: place.label,
    path: place.path ?? null,
    chance: levelNamed(dungeon, place.levels[0]).chance,
    lane: placeLanes[index],
    alone: sharesNoLevel(ranges[index], ranges),
  }));
}

function drawnBranches(dungeon: Dungeon): DungeonBranch[] {
  return dungeon.branches.filter((branch) => branch.name in DUNGEON_ENTRANCES);
}

function sideOf(branch: DungeonBranch): DungeonSide {
  return DUNGEON_ENTRANCES[branch.name].side;
}

function entersFromBelow(branch: DungeonBranch): boolean {
  return entranceStep(branch) < 0;
}

/** The parent's level each branch's first row is beside: as high as it can be, and below the branch above it on its side */
export function branchTops(parent: Dungeon, branches: DungeonBranch[]): number[] {
  const tops: number[] = [];
  const lowestRow: Partial<Record<DungeonSide, number>> = {};
  branches.forEach((branch, index) => {
    const side = sideOf(branch);
    const counts = levelCounts(dungeonNamed(branch.name));
    const highest = branchTop(parent, branch);
    const rowAbove = lowestRow[side];
    // below the last row of the branch above come one empty row and this branch's heading
    const top = rowAbove === undefined ? highest : Math.max(highest, rowAbove + 3);
    tops[index] = top;
    lowestRow[side] = top + counts.last - 1;
  });
  return tops;
}

/** The parent's level the corridor leaves from */
export function corridorLevel(parent: Dungeon, branch: DungeonBranch, top: number): number {
  const entrance = branchRange(parent, branch);
  // a branch that is climbed to ends on the row above its entrance's highest level
  if (entersFromBelow(branch)) return entrance.first;
  return top;
}

// one level longer, so a corridor ending just above another one gets a different lane
function reachingNextLevel(span: LevelSpan): LevelSpan {
  return { first: span.first, last: span.last + 1 };
}

/** Each branch's corridor lane, counted on its own side of the parent */
export function corridorLanes(parent: Dungeon, branches: DungeonBranch[]): number[] {
  const assigned: number[] = [];
  const sides = new Set(branches.map(sideOf));
  sides.forEach((side) => {
    const onSide = branches.filter((branch) => sideOf(branch) === side);
    const spans = onSide.map((branch) => reachingNextLevel(branchRange(parent, branch)));
    const sideLanes = lanes(spans);
    onSide.forEach((branch, index) => {
      assigned[branches.indexOf(branch)] = sideLanes[index];
    });
  });
  return assigned;
}

function pictureBranches(dungeon: Dungeon): PictureBranch[] {
  const branches = drawnBranches(dungeon);
  const tops = branchTops(dungeon, branches);
  const corridors = corridorLanes(dungeon, branches);
  return branches.map((branch, index) => ({
    picture: dungeonPicture(dungeonNamed(branch.name)),
    side: sideOf(branch),
    glyph: entranceGlyph(branch),
    entrance: branchRange(dungeon, branch),
    top: tops[index],
    corridorLevel: corridorLevel(dungeon, branch, tops[index]),
    fromBelow: entersFromBelow(branch),
    corridorLane: corridors[index],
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
  const entrance = DUNGEON_ENTRANCES[dungeon.name];
  return {
    name: entrance?.label ?? dungeon.name,
    path: entrance?.path ?? null,
    rows: pictureRows(dungeon),
    places: placeBands(dungeon),
    branches: pictureBranches(dungeon),
  };
}
