// A special level's map, read from its des.map, with the squares worth knowing marked
import levelMapsJson from "../data/generated/level-maps.json";

const LEVEL_MAPS: Record<string, string[]> = levelMapsJson;

const TILES = { floor: 1291, darkFloor: 1292, stairsUp: 1297, fountain: 1313 };
// The mines walls sit together in the sheet: vertical, horizontal, four corners, cross, four T walls
const MINES_WALL = 1471;
// spine_array in src/mkmaze.c fix_wall_spines(), as offsets from MINES_WALL; bits are N=8 S=4 E=2 W=1
const WALL_BY_SPINES = [0, 1, 1, 1, 0, 3, 2, 8, 0, 5, 4, 7, 0, 9, 10, 6];

export type MarkKind = "door" | "spot" | "vary";

/** A label on a square. x and y count from 0 at the map's top left, as in the level file. */
type Mark = [label: string, x: number, y: number];
type Rect = [left: number, top: number, right: number, bottom: number];

export interface LegendEntry {
  text: string;
  /** A marked square, shown with its label */
  mark?: MarkKind;
  label?: string;
  /** A terrain tile and the symbol the game draws for it */
  tile?: number;
  glyph?: string;
  rock?: boolean;
  /** The part carved at random each game */
  maze?: boolean;
}

export interface Level {
  stairs: [x: number, y: number];
  doors: Mark[];
  spots: Mark[];
  /** Squares that differ from game to game */
  varies?: Mark[];
  /** What lies beyond the map's edge. Solid rock unless given. */
  fill?: string;
  dark?: boolean;
  /** The one lit part of a dark level */
  lit?: Rect;
  /** The parts that are the same every game. The whole map unless given. */
  fixed?: Rect[];
  legend: LegendEntry[];
}

export const LEVELS: Record<string, Level> = {
  "minend-1": {
    stairs: [36, 4],
    doors: [["1", 7, 16], ["2", 22, 8], ["3", 26, 8], ["4", 40, 14], ["5", 50, 3], ["6", 51, 16], ["7", 66, 2]],
    spots: [["A", 8, 16], ["B", 13, 7], ["C", 21, 8], ["D", 41, 14], ["E", 50, 4], ["F", 50, 16], ["G", 66, 1]],
    legend: [
      { mark: "door", label: "1-7", text: "Secret doors, all locked." },
      { mark: "spot", label: "A-G", text: "The niches. B has no door. C is behind doors 2 and 3." },
      { tile: TILES.stairsUp, glyph: "<", text: "Up stairs, where you arrive." },
    ],
  },
  "minend-2": {
    stairs: [36, 4],
    doors: [["1", 12, 2], ["2", 11, 6], ["3", 18, 14]],
    spots: [["A", 70, 5], ["B", 69, 4], ["B", 70, 4], ["B", 69, 5], ["C", 10, 7], ["C", 10, 8], ["C", 10, 9]],
    varies: [["v", 55, 14], ["v", 56, 14], ["v", 61, 15], ["v", 52, 5], ["w", 18, 1], ["w", 7, 12], ["w", 8, 12],
      ["w", 7, 13], ["w", 8, 13], ["x", 49, 4], ["x", 21, 5], ["y", 22, 1], ["z", 50, 7], ["z", 51, 7]],
    legend: [
      { mark: "door", label: "1-3", text: "Secret doors. 1 and 2 are locked." },
      { mark: "spot", label: "A", text: "The luckstone, with 2 amethysts, a ruby and a random gem or glass." },
      { mark: "spot", label: "B", text: "The rest of the treasure: 2 diamonds, 3 emeralds, a ruby and 6 random gems or glass." },
      { mark: "spot", label: "C", text: "The wine cellar: 6 potions of booze, a potion of object detection and 2 random potions." },
      { tile: TILES.fountain, glyph: "{", text: "Fountain." },
      { tile: TILES.stairsUp, glyph: "<", text: "Up stairs, where you arrive." },
      { mark: "vary", label: "v w x", text: "Each letter, in half of games: its squares swap, floor to wall and wall to floor. The v that sits in a wall becomes a locked secret door." },
      { mark: "vary", label: "y z", text: "In a quarter of games the y square is wall. In another quarter the z squares are." },
      { rock: true, text: "Solid rock. A and B are dug out of it." },
    ],
  },
  "minend-3": {
    fill: "-",
    dark: true,
    stairs: [42, 8],
    lit: [38, 6, 46, 10],
    fixed: [[0, 12, 5, 16], [9, 5, 15, 11], [37, 5, 47, 11], [67, 3, 73, 7]],
    doors: [["1", 37, 8], ["2", 47, 8], ["3", 73, 5], ["4", 2, 13], ["5", 2, 15]],
    spots: [["A", 1, 15], ["B", 68, 6], ["C", 1, 13]],
    legend: [
      { mark: "door", label: "1-5", text: "Secret doors. Each is a closed door once found. 1 and 2 are the arrival room’s only exits." },
      { mark: "spot", label: "A B C", text: "Luckstone spots. The luckstone is at one, a flint stone at another, the third is empty. Both stones sit on a level teleporter." },
      { tile: TILES.fountain, glyph: "{", text: "Fountains." },
      { tile: TILES.stairsUp, glyph: "<", text: "Up stairs, where you arrive. The room around it is the only lit part of the level." },
      { maze: true, text: "Random maze, carved differently each game. Its walls are not where this map shows them." },
      { text: "The room around B and the niches at A and C cannot be dug." },
    ],
  },
};

export interface Cell {
  symbol: string;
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
  const level = LEVELS[name];
  const rows = LEVEL_MAPS[name].map((row, y) =>
    row.split("").map((symbol, x): Cell => {
      const fixed = !level.fixed || level.fixed.some((rect) => inRect(rect, x, y));
      const lit = level.lit ? inRect(level.lit, x, y) : !level.dark;
      return { symbol, mark: null, label: "", fixed, lit };
    }),
  );
  rows[level.stairs[1]][level.stairs[0]].symbol = "<";
  const marksByKind: Record<MarkKind, Mark[]> = { door: level.doors, spot: level.spots, vary: level.varies ?? [] };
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
  return symbol === "-" || symbol === "|" || symbol === "S";
}

function isSolid(symbol: string): boolean {
  return isWall(symbol) || symbol === " ";
}

// extend_spine() in src/mkmaze.c: a wall reaches towards a neighboring wall unless both sides of that step are solid too
function spine(rows: Cell[][], x: number, y: number, dx: number, dy: number, fill: string): number {
  if (!isWall(symbolAt(rows, x + dx, y + dy, fill))) return 0;
  const solid = (atX: number, atY: number) => isSolid(symbolAt(rows, atX, atY, fill));
  if (dx) return solid(x, y - 1) && solid(x, y + 1) && solid(x + dx, y - 1) && solid(x + dx, y + 1) ? 0 : 1;
  return solid(x - 1, y) && solid(x + 1, y) && solid(x - 1, y + dy) && solid(x + 1, y + dy) ? 0 : 1;
}

function wallTile(rows: Cell[][], x: number, y: number, fill: string): number {
  const north = spine(rows, x, y, 0, -1, fill);
  const south = spine(rows, x, y, 0, 1, fill);
  const east = spine(rows, x, y, 1, 0, fill);
  const west = spine(rows, x, y, -1, 0, fill);
  const spines = (north << 3) | (south << 2) | (east << 1) | west;
  if (!spines) return MINES_WALL + (rows[y][x].symbol === "|" ? 0 : 1);
  return MINES_WALL + WALL_BY_SPINES[spines];
}

/** The sheet tile for a square, or null for solid rock */
export function cellTile(rows: Cell[][], x: number, y: number, fill: string): number | null {
  const cell = rows[y][x];
  if (cell.symbol === " ") return null;
  if (cell.symbol === "-" || cell.symbol === "|") return wallTile(rows, x, y, fill);
  if (cell.symbol === "<") return TILES.stairsUp;
  if (cell.symbol === "{") return TILES.fountain;
  return cell.lit ? TILES.floor : TILES.darkFloor;
}

/** A run of a row's text drawn with one class */
export interface TextRun {
  text: string;
  class: string;
}

function textClass(cell: Cell): string {
  if (cell.mark) return `lm-${cell.mark}`;
  if (!cell.fixed) return "lm-maze";
  if (cell.symbol === "{") return "c-blue";
  if (cell.symbol === "<") return "c-white";
  return "";
}

export function textRuns(row: Cell[]): TextRun[] {
  const runs: TextRun[] = [];
  for (const cell of row) {
    const cellClass = textClass(cell);
    const text = cell.mark ? cell.label : cell.symbol;
    const last = runs[runs.length - 1];
    if (last && last.class === cellClass) last.text += text;
    else runs.push({ text, class: cellClass });
  }
  return runs;
}
