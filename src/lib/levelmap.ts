// A special level's map, read from its des.map, with the squares worth knowing marked
import levelMapsJson from "../data/generated/level-maps.json";
import { LEVEL_NOTES, type Mark, type MarkKind, type Rect } from "../data/level-notes";

const LEVEL_MAPS: Record<string, string[]> = levelMapsJson;

/** Where each kind of square sits in the tile sheet */
export const TILES = { floor: 1291, darkFloor: 1292, stairsUp: 1297, fountain: 1313 };
// The mines walls sit together in the sheet: vertical, horizontal, four corners, cross, four T walls
const MINES_WALL = 1471;
// spine_array in src/mkmaze.c fix_wall_spines(), as offsets from MINES_WALL; bits are N=8 S=4 E=2 W=1
const WALL_BY_SPINES = [0, 1, 1, 1, 0, 3, 2, 8, 0, 5, 4, 7, 0, 9, 10, 6];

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
  const level = LEVEL_NOTES[name];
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
