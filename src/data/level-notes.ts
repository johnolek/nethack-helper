// What is worth knowing about a special level's map: its doors, the spots that matter, and what changes from game to game
import type { FeatureKind, TILES, WallSet } from "../lib/levelmap";

export type MarkKind = "door" | "spot" | "vary";

/** A label on a square. x and y count from 0 at the map's top left, as in the level file. */
export type Mark = [label: string, x: number, y: number];
export type Rect = [left: number, top: number, right: number, bottom: number];
/** Stairs, an altar, a portal: something the level file puts on a square */
export type Feature = [kind: FeatureKind, x: number, y: number];

export interface LegendEntry {
  text: string;
  /** A marked square, shown with its label */
  mark?: MarkKind;
  label?: string;
  /** A kind of square and the symbol the game draws for it */
  terrain?: keyof typeof TILES;
  glyph?: string;
  rock?: boolean;
  /** The part carved at random each game */
  maze?: boolean;
}

export interface LevelNotes {
  /** The tiles its walls are drawn with. The main dungeon's unless given. */
  walls?: WallSet;
  /** Which flips the game may apply. Both unless given. */
  flips?: "none" | "leftRight";
  features?: Feature[];
  /** Doors the level file adds to the map's walls */
  cutDoors?: [x: number, y: number][];
  doors?: Mark[];
  spots?: Mark[];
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
    walls: "mines",
    features: [["stairsUp", 36, 4]],
    doors: [["1", 7, 16], ["2", 22, 8], ["3", 26, 8], ["4", 40, 14], ["5", 50, 3], ["6", 51, 16], ["7", 66, 2]],
    spots: [["A", 8, 16], ["B", 13, 7], ["C", 21, 8], ["D", 41, 14], ["E", 50, 4], ["F", 50, 16], ["G", 66, 1]],
    legend: [
      { mark: "door", label: "1-7", text: "Secret doors, all locked." },
      { mark: "spot", label: "A-G", text: "The niches. B has no door. C is behind doors 2 and 3." },
      { terrain: "stairsUp", glyph: "<", text: "Up stairs, where you arrive." },
    ],
  },
  "minend-2": {
    walls: "mines",
    features: [["stairsUp", 36, 4]],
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
    walls: "mines",
    features: [["stairsUp", 42, 8]],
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
  knox: {
    walls: "knox",
    features: [["portal", 8, 16]],
    doors: [["1", 6, 14], ["2", 4, 9], ["3", 4, 3], ["4", 9, 3], ["5", 21, 7], ["5", 46, 7], ["5", 21, 12], ["5", 46, 12]],
    varies: [["a", 47, 9], ["a", 47, 10], ["b", 36, 9], ["b", 36, 10], ["c", 43, 9], ["c", 43, 10]],
    spots: [["A", 20, 6], ["B", 47, 6], ["C", 20, 13], ["D", 47, 13]],
    legend: [
      { terrain: "portal", glyph: "^", text: "The magic portal, where you arrive. The room is dark." },
      { mark: "door", label: "1-4", text: "Secret doors, each a closed door once found. 1 leads out of the arrival room into a treasure zoo." },
      { mark: "door", label: "5", text: "Secret doors into the four corner towers." },
      { mark: "vary", label: "a", text: "The fort's only way in: a secret door at one of these two squares. The other is wall." },
      { mark: "vary", label: "b", text: "The secret door between the throne room and the vault, at one of these two squares." },
      { mark: "vary", label: "c", text: "The throne, with Croesus on it, at one of these two squares." },
      { mark: "spot", label: "A-D", text: "The tower treasures, three gems each: diamonds at A, rubies at B, emeralds at C, amethysts at D." },
      { terrain: "water", glyph: "}", text: "The moat, with four giant eels. Nothing bridges it." },
      { terrain: "door", glyph: "+", text: "Doors. The one east of the treasure zoo is locked." },
    ],
  },
  "medusa-1": {
    features: [["stairsUp", 5, 14], ["stairsDown", 36, 10]],
    doors: [["1", 46, 7], ["2", 30, 12], ["3", 38, 8], ["3", 38, 11]],
    spots: [["s", 38, 7], ["s", 38, 12]],
    legend: [
      { terrain: "stairsUp", glyph: "<", text: "Up stairs, where you arrive." },
      { terrain: "stairsDown", glyph: ">", text: "Down stairs. Medusa sleeps on them, beside the statue of Perseus." },
      { mark: "door", label: "1 2", text: "Closed doors into the outer ring of her building." },
      { mark: "door", label: "3", text: "Locked doors into her room." },
      { mark: "spot", label: "s", text: "Squeaky boards outside each locked door." },
      { terrain: "water", glyph: "}", text: "Water." },
      { text: "Her building cannot be dug. Its two corridors and her room are dark." },
    ],
  },
  "medusa-2": {
    features: [["stairsUp", 4, 9], ["stairsDown", 68, 10]],
    doors: [["1", 71, 7]],
    spots: [["m", 3, 12], ["T", 2, 5], ["S", 64, 8], ["S", 65, 8], ["S", 64, 9], ["S", 65, 9], ["S", 64, 10], ["S", 65, 10], ["S", 64, 11], ["S", 65, 11]],
    legend: [
      { terrain: "stairsUp", glyph: "<", text: "Up stairs, where you arrive, in a dark walled building." },
      { terrain: "stairsDown", glyph: ">", text: "Down stairs. Medusa sleeps on them, beside the statue of Perseus." },
      { mark: "door", label: "1", text: "A locked door." },
      { mark: "spot", label: "m", text: "A magic trap." },
      { mark: "spot", label: "T", text: "A titan." },
      { mark: "spot", label: "S", text: "Eight empty statues." },
      { terrain: "water", glyph: "}", text: "Water." },
      { text: "Neither building can be dug." },
    ],
  },
  "medusa-3": {
    doors: [["1", 8, 8], ["1", 64, 5], ["1", 48, 15], ["2", 50, 13]],
    varies: [["M", 8, 6], ["M", 66, 5], ["M", 46, 15]],
    legend: [
      { mark: "vary", label: "M", text: "The down stairs, with Medusa asleep on them and the statue of Perseus, are at one of these. Another has a fountain and the third an empty statue." },
      { mark: "door", label: "1", text: "Locked doors." },
      { mark: "door", label: "2", text: "A door in a random state." },
      { terrain: "water", glyph: "}", text: "Water." },
      { terrain: "tree", glyph: "#", text: "Trees." },
      { text: "The up stairs are somewhere on the island at the top middle." },
      { text: "The three small rooms are dark and cannot be dug." },
    ],
  },
  "medusa-4": {
    doors: [["1", 4, 6], ["1", 4, 10], ["1", 8, 4], ["1", 8, 12], ["1", 10, 6], ["1", 10, 10], ["1", 12, 8]],
    varies: [["M", 4, 8], ["M", 10, 4], ["M", 10, 8], ["M", 10, 12]],
    spots: [["K", 7, 7]],
    legend: [
      { mark: "vary", label: "M", text: "The down stairs, with Medusa asleep on them and the statue of Perseus, are at one of these. Another has an empty statue." },
      { mark: "door", label: "1", text: "Locked doors." },
      { mark: "spot", label: "K", text: "A kraken." },
      { terrain: "water", glyph: "}", text: "Water." },
      { terrain: "tree", glyph: "#", text: "Trees." },
      { terrain: "bars", glyph: "#", text: "Iron bars." },
      { terrain: "fountain", glyph: "{", text: "Fountains." },
      { text: "The up stairs are somewhere along the east edge." },
      { text: "Her building in the west cannot be dug." },
    ],
  },
  "minetn-1": {
    walls: "mines",
    features: [["fountain", 16, 9], ["fountain", 25, 9], ["altar", 20, 13]],
    cutDoors: [[5, 8], [9, 8], [13, 7], [22, 5], [27, 7], [31, 7], [5, 10], [9, 10], [15, 13], [25, 13], [31, 11]],
    legend: [
      { terrain: "altar", glyph: "_", text: "The temple's altar, now unaligned. No priest." },
      { terrain: "fountain", glyph: "{", text: "Fountains." },
      { terrain: "door", glyph: "+", text: "Doors, each in a random state: gone, broken, open, closed or locked." },
      { terrain: "bars", glyph: "#", text: "Iron bars, the orcs' barricades." },
      { text: "The up stairs are in the cave west of the town and the down stairs in the cave east of it." },
    ],
  },
  "minetn-5": {
    walls: "mines",
    features: [["stairsUp", 1, 1], ["stairsDown", 46, 3], ["fountain", 50, 9], ["fountain", 10, 15], ["fountain", 66, 18], ["altar", 31, 3]],
    spots: [["C", 26, 18], ["G", 63, 10], ["T", 58, 14], ["F", 6, 10]],
    legend: [
      { terrain: "stairsUp", glyph: "<", text: "Up stairs." },
      { terrain: "stairsDown", glyph: ">", text: "Down stairs." },
      { terrain: "altar", glyph: "_", text: "The temple, with its priest." },
      { mark: "spot", label: "C", text: "Candle shop." },
      { mark: "spot", label: "G", text: "General store." },
      { mark: "spot", label: "T", text: "Tool shop." },
      { mark: "spot", label: "F", text: "Food shop." },
      { terrain: "fountain", glyph: "{", text: "Fountains. The squares around each are lit." },
      { text: "The level is dark apart from the shops, the temple, the fountains and the houses in the north-east." },
    ],
  },
  "minetn-6": {
    walls: "mines",
    features: [["altar", 35, 15]],
    spots: [["C", 10, 10], ["T", 17, 7], ["G", 24, 4], ["F", 23, 14]],
    legend: [
      { terrain: "altar", glyph: "_", text: "The temple, with its priest." },
      { mark: "spot", label: "C", text: "Candle shop." },
      { mark: "spot", label: "T", text: "Tool shop." },
      { mark: "spot", label: "G", text: "General store." },
      { mark: "spot", label: "F", text: "Food shop." },
      { terrain: "fountain", glyph: "{", text: "Fountains." },
      { terrain: "tree", glyph: "#", text: "Trees." },
      { maze: true, text: "Ordinary Mines cave, different each game." },
      { text: "The town sits in the middle of the level. The up stairs are in the cave west of it and the down stairs in the cave east of it." },
    ],
  },
  castle: {
    flips: "leftRight",
    features: [["fountain", 10, 8], ["drawbridge", 5, 8], ["trapDoor", 40, 8], ["trapDoor", 44, 8], ["trapDoor", 48, 8], ["trapDoor", 52, 8], ["trapDoor", 55, 8]],
    doors: [["1", 38, 8], ["1", 47, 7], ["1", 47, 9], ["1", 46, 5], ["1", 48, 5], ["1", 46, 11], ["1", 48, 11]],
    varies: [["W", 4, 2], ["W", 58, 2], ["W", 4, 14], ["W", 58, 14]],
    spots: [["a", 42, 5], ["a", 52, 5], ["a", 42, 10], ["a", 52, 10], ["D", 47, 5], ["D", 47, 6], ["D", 47, 10], ["D", 47, 11]],
    legend: [
      { terrain: "drawbridge", glyph: "+", text: "The drawbridge, raised when you arrive." },
      { mark: "vary", label: "W", text: "The locked chest with the wand of wishing is in one of the four towers." },
      { mark: "door", label: "1", text: "Secret doors." },
      { mark: "spot", label: "a", text: "The four storerooms: armor, weapons, gems and food, in a different order each game." },
      { mark: "spot", label: "D", text: "Four dragons." },
      { terrain: "trapDoor", glyph: "^", text: "Trap doors to the Valley of the Dead." },
      { terrain: "throne", glyph: "\\", text: "The throne, in a throne room full of court monsters." },
      { terrain: "water", glyph: "}", text: "The moat, with giant eels and sharks." },
      { text: "The two long rooms west of the throne room are barracks. A maze surrounds the castle, and the up stairs are in its west part." },
      { text: "The level can be mirrored left to right. It is never turned upside down." },
    ],
  },
};
