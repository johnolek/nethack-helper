// What is worth knowing about a special level's map: its doors, the spots that matter, and what changes from game to game
export type MarkKind = "door" | "spot" | "vary";

/** A label on a square. x and y count from 0 at the map's top left, as in the level file. */
export type Mark = [label: string, x: number, y: number];
export type Rect = [left: number, top: number, right: number, bottom: number];

export interface LegendEntry {
  text: string;
  /** A marked square, shown with its label */
  mark?: MarkKind;
  label?: string;
  /** A kind of square and the symbol the game draws for it */
  terrain?: "stairsUp" | "fountain";
  glyph?: string;
  rock?: boolean;
  /** The part carved at random each game */
  maze?: boolean;
}

export interface LevelNotes {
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

// Keyed by the level file's name in nethack-git/dat
export const LEVEL_NOTES: Record<string, LevelNotes> = {
  "minend-1": {
    stairs: [36, 4],
    doors: [["1", 7, 16], ["2", 22, 8], ["3", 26, 8], ["4", 40, 14], ["5", 50, 3], ["6", 51, 16], ["7", 66, 2]],
    spots: [["A", 8, 16], ["B", 13, 7], ["C", 21, 8], ["D", 41, 14], ["E", 50, 4], ["F", 50, 16], ["G", 66, 1]],
    legend: [
      { mark: "door", label: "1-7", text: "Secret doors, all locked." },
      { mark: "spot", label: "A-G", text: "The niches. B has no door. C is behind doors 2 and 3." },
      { terrain: "stairsUp", glyph: "<", text: "Up stairs, where you arrive." },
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
      { terrain: "fountain", glyph: "{", text: "Fountain." },
      { terrain: "stairsUp", glyph: "<", text: "Up stairs, where you arrive." },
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
      { terrain: "fountain", glyph: "{", text: "Fountains." },
      { terrain: "stairsUp", glyph: "<", text: "Up stairs, where you arrive. The room around it is the only lit part of the level." },
      { maze: true, text: "Random maze, carved differently each game. Its walls are not where this map shows them." },
      { text: "The room around B and the niches at A and C cannot be dug." },
    ],
  },
};
