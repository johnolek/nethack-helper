// A special level's map, read from its des.map, with the squares worth knowing marked
import levelMapsJson from "../data/generated/level-maps.json";
import { LEVEL_NOTES, type Mark, type MarkKind, type Rect } from "../data/level-notes";

const LEVEL_MAPS: Record<string, string[]> = levelMapsJson;

/** Where each kind of square sits in the tile sheet */
export const TILES = {
  floor: 1291, darkFloor: 1292, corridor: 1294, door: 1288, bars: 1289, tree: 1290,
  stairsUp: 1297, stairsDown: 1298, ladderUp: 1299, ladderDown: 1300, altar: 1305, throne: 1311, sink: 1312, fountain: 1313,
  water: 1314, ice: 1315, lava: 1316, drawbridge: 1321, air: 1322, cloud: 1323, trapDoor: 1338, portal: 1341,
};
const VERTICAL_DOOR = 1287;
// Each set of walls sits together in the sheet: vertical, horizontal, four corners, cross, four T walls
const WALL_SETS = { main: 1273, mines: 1471, gehennom: 1482, knox: 1493, sokoban: 1504 };
export type WallSet = keyof typeof WALL_SETS;
// spine_array in src/mkmaze.c fix_wall_spines(), as offsets into a wall set; bits are N=8 S=4 E=2 W=1
const WALL_BY_SPINES = [0, 1, 1, 1, 0, 3, 2, 8, 0, 5, 4, 7, 0, 9, 10, 6];

/** A map symbol that is neither wall nor rock: its tile, and its color in the text map */
const TERRAIN: Record<string, { tile: keyof typeof TILES; color: string }> = {
  ".": { tile: "floor", color: "" },
  "#": { tile: "corridor", color: "c-gray" },
  "+": { tile: "door", color: "c-brown" },
  "F": { tile: "bars", color: "c-cyan" },
  "T": { tile: "tree", color: "c-green" },
  "}": { tile: "water", color: "c-blue" },
  "P": { tile: "water", color: "c-blue" },
  "W": { tile: "water", color: "c-blue" },
  "L": { tile: "lava", color: "c-red" },
  "Z": { tile: "lava", color: "c-red" },
  "I": { tile: "ice", color: "c-cyan" },
  "A": { tile: "air", color: "c-cyan" },
  "C": { tile: "cloud", color: "c-gray" },
  "{": { tile: "fountain", color: "c-blue" },
  "\\": { tile: "throne", color: "c-yellow" },
};

/** Something the level file places on a square of the map */
export const FEATURES = {
  stairsUp: { tile: TILES.stairsUp, symbol: "<", color: "c-white" },
  stairsDown: { tile: TILES.stairsDown, symbol: ">", color: "c-white" },
  ladderUp: { tile: TILES.ladderUp, symbol: "<", color: "c-brown" },
  ladderDown: { tile: TILES.ladderDown, symbol: ">", color: "c-brown" },
  altar: { tile: TILES.altar, symbol: "_", color: "c-gray" },
  fountain: { tile: TILES.fountain, symbol: "{", color: "c-blue" },
  throne: { tile: TILES.throne, symbol: "\\", color: "c-yellow" },
  portal: { tile: TILES.portal, symbol: "^", color: "c-magenta" },
  trapDoor: { tile: TILES.trapDoor, symbol: "^", color: "c-magenta" },
  drawbridge: { tile: TILES.drawbridge, symbol: "+", color: "c-brown" },
};
export type FeatureKind = keyof typeof FEATURES;

export interface Cell {
  symbol: string;
  feature: FeatureKind | null;
  mark: MarkKind | null;
  label: string;
  /** The same every game */
  fixed: boolean;
  lit: boolean;
}

function inRect(rect: Rect, x: number, y: number): boolean {
  return x >= rect[0] && y >= rect[1] && x <= rect[2] && y <= rect[3];
}

export function levelCells(name: string): Cell[][] {
  const level = LEVEL_NOTES[name];
  const rows = LEVEL_MAPS[name].map((row, y) =>
    row.split("").map((symbol, x): Cell => {
      const fixed = !level.fixed || level.fixed.some((rect) => inRect(rect, x, y));
      const lit = level.lit ? inRect(level.lit, x, y) : !level.dark;
      // an x in a level file leaves the square as the level's random filler made it
      return { symbol, feature: null, mark: null, label: "", fixed: fixed && symbol !== "x", lit };
    }),
  );
  for (const [kind, x, y] of level.features ?? []) rows[y][x].feature = kind;
  // a door the level file cuts into a wall is drawn like a door that is part of the map
  for (const [x, y] of level.cutDoors ?? []) rows[y][x].symbol = "+";
  const marksByKind: Record<MarkKind, Mark[]> = { door: level.doors ?? [], spot: level.spots ?? [], vary: level.varies ?? [] };
  for (const kind of Object.keys(marksByKind) as MarkKind[]) {
    for (const [label, x, y] of marksByKind[kind]) {
      rows[y][x].mark = kind;
      rows[y][x].label = label;
    }
  }
  return rows;
}

export function flipped(rows: Cell[][], leftRight: boolean, topBottom: boolean): Cell[][] {
  const flippedRows = rows.map((row) => (leftRight ? [...row].reverse() : row));
  return topBottom ? flippedRows.reverse() : flippedRows;
}

function symbolAt(rows: Cell[][], x: number, y: number, fill: string): string {
  return rows[y]?.[x]?.symbol ?? fill;
}

function isWall(symbol: string): boolean {
  return symbol === "-" || symbol === "|" || symbol === "S" || symbol === "B";
}

// iswall() in src/mkmaze.c: doors and iron bars join walls too
function joinsWalls(symbol: string): boolean {
  return isWall(symbol) || symbol === "+" || symbol === "F";
}

function isSolid(symbol: string): boolean {
  return joinsWalls(symbol) || symbol === " ";
}

// extend_spine() in src/mkmaze.c: a wall reaches towards a neighboring wall unless both sides of that step are solid too
function spine(rows: Cell[][], x: number, y: number, dx: number, dy: number, fill: string): number {
  if (!joinsWalls(symbolAt(rows, x + dx, y + dy, fill))) return 0;
  const solid = (atX: number, atY: number) => isSolid(symbolAt(rows, atX, atY, fill));
  if (dx) return solid(x, y - 1) && solid(x, y + 1) && solid(x + dx, y - 1) && solid(x + dx, y + 1) ? 0 : 1;
  return solid(x - 1, y) && solid(x + 1, y) && solid(x - 1, y + dy) && solid(x + 1, y + dy) ? 0 : 1;
}

function wallTile(rows: Cell[][], x: number, y: number, fill: string, firstWall: number): number {
  const north = spine(rows, x, y, 0, -1, fill);
  const south = spine(rows, x, y, 0, 1, fill);
  const east = spine(rows, x, y, 1, 0, fill);
  const west = spine(rows, x, y, -1, 0, fill);
  const spines = (north << 3) | (south << 2) | (east << 1) | west;
  if (!spines) return firstWall + (rows[y][x].symbol === "|" ? 0 : 1);
  return firstWall + WALL_BY_SPINES[spines];
}

/** The sheet tile for a square, or null for solid rock and for a square the level file leaves alone */
export function cellTile(rows: Cell[][], x: number, y: number, fill: string, walls: WallSet): number | null {
  const cell = rows[y][x];
  if (cell.feature) return FEATURES[cell.feature].tile;
  if (cell.symbol === " " || cell.symbol === "x") return null;
  if (isWall(cell.symbol)) return wallTile(rows, x, y, fill, WALL_SETS[walls]);
  const terrain = TERRAIN[cell.symbol];
  if (!terrain) throw new Error(`No tile for the map symbol "${cell.symbol}"`);
  if (terrain.tile === "floor") return cell.lit ? TILES.floor : TILES.darkFloor;
  // a door in a wall that runs up and down
  if (terrain.tile === "door" && joinsWalls(symbolAt(rows, x, y - 1, fill)) && joinsWalls(symbolAt(rows, x, y + 1, fill))) return VERTICAL_DOOR;
  return TILES[terrain.tile];
}

/** A run of a row's text drawn with one class */
export interface TextRun {
  text: string;
  class: string;
}

function textClass(cell: Cell): string {
  if (cell.mark) return `lm-${cell.mark}`;
  if (cell.feature) return FEATURES[cell.feature].color;
  if (!cell.fixed) return "lm-maze";
  return TERRAIN[cell.symbol]?.color ?? "";
}

function cellText(cell: Cell): string {
  if (cell.mark) return cell.label;
  if (cell.feature) return FEATURES[cell.feature].symbol;
  return cell.symbol === "x" ? " " : cell.symbol;
}

export function textRuns(row: Cell[]): TextRun[] {
  const runs: TextRun[] = [];
  for (const cell of row) {
    const cellClass = textClass(cell);
    const text = cellText(cell);
    const last = runs[runs.length - 1];
    if (last && last.class === cellClass) last.text += text;
    else runs.push({ text, class: cellClass });
  }
  return runs;
}
