// What is worth knowing about a special level's map: its doors, the spots that matter, and what changes from game to game
import type { FeatureKind, TILES, WallSet } from "../lib/levelmap";
import type { QuestLevel, Role } from "./game-data";
import questLevelsJson from "./generated/quest-levels.json";
import rolesJson from "./generated/roles.json";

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
  /** The part the game carves anew each game */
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

const HAND_WRITTEN_NOTES: Record<string, LevelNotes> = {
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
      { mark: "vary", label: "v w x", text: "In 50% of games the squares of a letter swap, floor to wall and wall to floor. Each letter is rolled on its own. The v that sits in a wall becomes a locked secret door." },
      { mark: "vary", label: "y z", text: "In 25% of games the y square is wall. In another 25% the z squares are wall." },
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
      { maze: true, text: "A maze the game carves anew each game. Its walls are not where this map shows them." },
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
      { terrain: "altar", glyph: "_", text: "The temple's altar, now unaligned. It has no priest." },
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
      { maze: true, text: "Ordinary Mines cave. It differs each game." },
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
      { text: "The level can be flipped left to right. It is never flipped top to bottom." },
    ],
  },
  valley: {
    walls: "gehennom",
    features: [["stairsDown", 1, 1], ["stairsUp", 66, 17], ["altar", 3, 10]],
    doors: [["1", 4, 1], ["1", 8, 4], ["1", 6, 6]],
    spots: [["m", 21, 4], ["m", 12, 16], ["m", 40, 11]],
    varies: [["v", 50, 8], ["v", 51, 8], ["v", 52, 8], ["v", 53, 8], ["v", 40, 8], ["v", 41, 8], ["v", 42, 8], ["v", 43, 8], ["v", 27, 12], ["v", 27, 3], ["v", 28, 3], ["v", 29, 3], ["v", 28, 2], ["v", 16, 10], ["v", 16, 11], ["v", 9, 13], ["v", 10, 13], ["v", 11, 13], ["v", 12, 13], ["v", 13, 13], ["v", 14, 13]],
    legend: [
      { terrain: "stairsUp", glyph: "<", text: "Up stairs to the Castle. The trap doors drop you near here." },
      { terrain: "stairsDown", glyph: ">", text: "Down stairs into the rest of Gehennom." },
      { terrain: "altar", glyph: "_", text: "The temple of Moloch, with its priest." },
      { mark: "door", label: "1", text: "Secret doors between the temple and the down stairs." },
      { mark: "spot", label: "m", text: "Three graveyards, each full of undead." },
      { mark: "vary", label: "v", text: "Each of these squares is wall in some games and floor in others." },
      { text: "None of the walls can be dug, and magic mapping does not work here." },
    ],
  },
  orcus: {
    walls: "gehennom",
    features: [["stairsDown", 33, 15], ["altar", 24, 7]],
    spots: [["s", 13, 2], ["s", 34, 10], ["m", 23, 14]],
    legend: [
      { terrain: "stairsDown", glyph: ">", text: "Down stairs. Orcus stands on them." },
      { terrain: "altar", glyph: "_", text: "An unaligned altar." },
      { mark: "spot", label: "s", text: "Shop rooms." },
      { mark: "spot", label: "m", text: "A graveyard." },
      { text: "The town is dark. It sits on the east side of a maze level, and the up stairs are in the maze to the west." },
    ],
  },
  baalz: {
    walls: "gehennom",
    features: [["stairsDown", 44, 6]],
    doors: [["1", 29, 5], ["1", 10, 6], ["1", 42, 6], ["1", 34, 8]],
    spots: [["B", 35, 6]],
    legend: [
      { mark: "spot", label: "B", text: "Baalzebub." },
      { terrain: "stairsDown", glyph: ">", text: "Down stairs." },
      { mark: "door", label: "1", text: "Secret doors." },
      { terrain: "door", glyph: "+", text: "The door in from the maze." },
      { terrain: "bars", glyph: "#", text: "Iron bars." },
      { terrain: "water", glyph: "}", text: "Pools." },
      { text: "The lair sits on the east side of a maze level, and the up stairs are in the maze to the west." },
    ],
  },
  tower1: {
    features: [["ladderDown", 11, 5]],
    doors: [["1", 3, 2], ["1", 7, 2], ["1", 11, 2], ["1", 3, 8], ["1", 7, 8], ["1", 11, 8]],
    legend: [
      { terrain: "throne", glyph: "\\", text: "The throne. Vlad the Impaler stands on it and carries the Candelabrum." },
      { terrain: "ladderDown", glyph: ">", text: "Ladder down." },
      { mark: "door", label: "1", text: "Secret doors into six niches." },
      { terrain: "door", glyph: "+", text: "Doors. Those east of the throne room and in the south hall are locked." },
    ],
  },
  tower2: {
    features: [["ladderUp", 11, 5], ["ladderDown", 3, 7]],
    doors: [["1", 3, 2], ["1", 7, 2], ["1", 11, 2], ["1", 2, 3], ["1", 12, 3], ["1", 2, 7], ["1", 12, 7], ["1", 3, 8], ["1", 7, 8], ["1", 11, 8]],
    legend: [
      { terrain: "ladderUp", glyph: "<", text: "Ladder up to Vlad." },
      { terrain: "ladderDown", glyph: ">", text: "Ladder down." },
      { mark: "door", label: "1", text: "Secret doors into the niches and the end rooms." },
      { terrain: "door", glyph: "+", text: "Locked doors." },
    ],
  },
  tower3: {
    features: [["stairsDown", 2, 5], ["ladderUp", 5, 7]],
    doors: [["1", 5, 2], ["1", 9, 2], ["1", 13, 2], ["1", 4, 3], ["1", 14, 3], ["1", 4, 7], ["1", 14, 7], ["1", 5, 8], ["1", 9, 8], ["1", 13, 8]],
    legend: [
      { terrain: "stairsDown", glyph: ">", text: "The way back down to Gehennom, where you arrive." },
      { terrain: "ladderUp", glyph: "<", text: "Ladder up." },
      { mark: "door", label: "1", text: "Secret doors." },
      { terrain: "door", glyph: "+", text: "A locked door." },
    ],
  },
  wizard1: {
    walls: "gehennom",
    features: [["ladderDown", 6, 5]],
    doors: [["1", 8, 2], ["1", 5, 3], ["1", 25, 3], ["1", 3, 8], ["1", 23, 10], ["1", 25, 10], ["1", 11, 11]],
    spots: [["W", 16, 5], ["s", 16, 4], ["s", 16, 6], ["s", 15, 5], ["s", 17, 5]],
    legend: [
      { mark: "spot", label: "W", text: "The Wizard of Yendor, asleep on the Book of the Dead." },
      { mark: "spot", label: "s", text: "Squeaky boards around him." },
      { terrain: "ladderDown", glyph: ">", text: "Ladder down, where you arrive." },
      { mark: "door", label: "1", text: "Secret doors. One more is somewhere in the wall of the moat room." },
      { terrain: "water", glyph: "}", text: "The moat. The room around it is a graveyard." },
      { maze: true, text: "Part of the maze around the tower." },
    ],
  },
  wizard2: {
    walls: "gehennom",
    features: [["ladderUp", 12, 1], ["ladderDown", 14, 11]],
    doors: [["1", 8, 1], ["1", 15, 2], ["1", 24, 2], ["1", 4, 4], ["1", 7, 4], ["1", 25, 5], ["1", 2, 7], ["1", 19, 8], ["1", 22, 8], ["1", 6, 10], ["1", 11, 10], ["1", 18, 11]],
    spots: [["Z", 13, 6]],
    legend: [
      { terrain: "ladderUp", glyph: "<", text: "Ladder up to the Wizard." },
      { terrain: "ladderDown", glyph: ">", text: "Ladder down, where you arrive." },
      { mark: "door", label: "1", text: "Secret doors." },
      { mark: "spot", label: "Z", text: "A treasure zoo." },
      { maze: true, text: "Part of the maze around the tower." },
    ],
  },
  wizard3: {
    walls: "gehennom",
    features: [["portal", 25, 11], ["ladderUp", 11, 7]],
    doors: [["1", 16, 1], ["1", 24, 2], ["1", 3, 4], ["1", 18, 5], ["1", 6, 10]],
    spots: [["s", 10, 7], ["s", 12, 7], ["s", 11, 6], ["s", 11, 8], ["B", 17, 8]],
    legend: [
      { terrain: "portal", glyph: "^", text: "The magic portal, where you arrive." },
      { terrain: "ladderUp", glyph: "<", text: "Ladder up, inside the moat." },
      { mark: "spot", label: "s", text: "Squeaky boards around the ladder." },
      { mark: "door", label: "1", text: "Secret doors. One more is somewhere in the wall of the arrival room." },
      { mark: "spot", label: "B", text: "A beehive." },
      { terrain: "water", glyph: "}", text: "The moat. The room around it is a graveyard." },
      { maze: true, text: "Part of the maze around the tower." },
    ],
  },
  sanctum: {
    walls: "gehennom",
    features: [["altar", 18, 8], ["stairsUp", 63, 15]],
    doors: [["1", 35, 7], ["1", 57, 10], ["1", 61, 10], ["1", 54, 12], ["1", 64, 12]],
    spots: [["f", 13, 5], ["f", 14, 5], ["f", 15, 5], ["f", 16, 5], ["f", 17, 5], ["f", 18, 5], ["f", 19, 5], ["f", 20, 5], ["f", 21, 5], ["f", 22, 5], ["f", 23, 5], ["f", 13, 12], ["f", 14, 12], ["f", 15, 12], ["f", 16, 12], ["f", 17, 12], ["f", 18, 12], ["f", 19, 12], ["f", 20, 12], ["f", 21, 12], ["f", 22, 12], ["f", 23, 12], ["f", 13, 6], ["f", 13, 7], ["f", 13, 8], ["f", 13, 9], ["f", 13, 10], ["f", 13, 11], ["f", 23, 6], ["f", 23, 7], ["f", 23, 8], ["f", 23, 9], ["f", 23, 10], ["f", 23, 11], ["m", 44, 8]],
    legend: [
      { terrain: "stairsUp", glyph: "<", text: "Up stairs, where you arrive." },
      { terrain: "altar", glyph: "_", text: "The high altar of Moloch. The high priest in this temple carries the Amulet of Yendor." },
      { mark: "spot", label: "f", text: "Fire traps on every square around the temple." },
      { mark: "door", label: "1", text: "Secret doors." },
      { mark: "spot", label: "m", text: "A graveyard." },
      { text: "None of the walls can be dug, and magic mapping does not work here." },
    ],
  },
  astral: {
    features: [["altar", 7, 9], ["altar", 37, 5], ["altar", 67, 9]],
    spots: [["@", 29, 15], ["@", 45, 15]],
    varies: [["R", 23, 9], ["R", 37, 14], ["R", 51, 9]],
    legend: [
      { mark: "spot", label: "@", text: "You arrive at one of these two squares." },
      { terrain: "altar", glyph: "_", text: "The three high altars. Which is lawful, neutral or chaotic differs each game." },
      { mark: "vary", label: "R", text: "Death, Pestilence and Famine, one at each." },
      { terrain: "door", glyph: "+", text: "Doors." },
      { text: "In some games the solid blocks either side of the bottom chamber are open rooms with extra monsters." },
    ],
  },
  "bigrm-1": {
    flips: "none",
    legend: [{ text: "In 80% of games, lines of wall, iron bars, lava, trees or cloud cross the room in one of six patterns." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-2": {
    flips: "none",
    legend: [{ text: "Part of the room is dark. Which part differs from game to game." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-3": {
    flips: "none",
    legend: [{ text: "In 67% of games the inner walls become iron bars, trees, walls of water or walls of lava." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-4": {
    flips: "none",
    features: [["fountain", 5, 2], ["fountain", 5, 15], ["fountain", 69, 2], ["fountain", 69, 15]],
    legend: [{ text: "The lava squares are lava in 10% of games. In 40% they are floor. Otherwise they are pools, wall, trees, walls of water or walls of lava." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-5": {
    flips: "none",
    legend: [{ text: "In 25% of games, patches of ice or of cloud are scattered over the floor." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-6": {
    flips: "none",
    legend: [{ text: "Nothing in this layout changes apart from where the stairs are." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-7": {
    legend: [{ text: "The lava squares are lava, trees, fountains or plain floor, each in 25% of games." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-8": {
    legend: [{ text: "In 40% of games the iron bars become lava, water, trees, floor, wall or cloud." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-9": {
    flips: "none",
    legend: [{ text: "The level is dark apart from the middle." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-10": {
    flips: "none",
    legend: [{ text: "A maze of cloud. In 40% of games most of the cloud becomes lava, water, trees, wall or iron bars." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-12": {
    flips: "leftRight",
    legend: [{ text: "The walls of water and lava, the pools and the lava each change in some games: to stone wall, to floor, or to match the other hexagon." }, { text: "The up and down stairs are placed at random." }],
  },
  "bigrm-13": {
    flips: "none",
    legend: [{ text: "Pillars of wall are added to the room in one of several patterns." }, { text: "The up and down stairs are placed at random." }],
  },
};

const QUEST_LEVELS = questLevelsJson as unknown as Record<string, QuestLevel>;
const ROLES = rolesJson as Role[];

const QUEST_FEATURE_LEGEND: Record<QuestLevel["features"][number][0], LegendEntry> = {
  portal: { terrain: "portal", glyph: "^", text: "The magic portal back to the dungeon, where you arrive." },
  stairsUp: { terrain: "stairsUp", glyph: "<", text: "Up stairs." },
  stairsDown: { terrain: "stairsDown", glyph: ">", text: "Down stairs." },
  altar: { terrain: "altar", glyph: "_", text: "Altar." },
  fountain: { terrain: "fountain", glyph: "{", text: "Fountain." },
};

function capitalized(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** The notes of a quest level, made from what its level file places at fixed squares */
function questNotes(name: string, level: QuestLevel): LevelNotes {
  const role = ROLES.find((candidate) => name.startsWith(candidate.code))!;
  const kinds = [...new Set(level.features.map(([kind]) => kind))];
  const legend = kinds.map((kind) => QUEST_FEATURE_LEGEND[kind]);
  const spots: Mark[] = [];
  if (level.leader) {
    spots.push(["L", ...level.leader]);
    legend.push({ mark: "spot", label: "L", text: `${capitalized(role.quest.leader)}, your quest leader.` });
  }
  if (level.nemesis) {
    spots.push(["N", ...level.nemesis]);
    legend.push({ mark: "spot", label: "N", text: `${capitalized(role.quest.nemesis)}, your quest nemesis.` });
  }
  return { flips: level.flips ?? undefined, features: level.features, cutDoors: level.cutDoors, spots, legend };
}

const QUEST_NOTES = Object.entries(QUEST_LEVELS).map(([name, level]) => [name, questNotes(name, level)]);

// Keyed by the level file's name in nethack-git/dat
export const LEVEL_NOTES: Record<string, LevelNotes> = { ...HAND_WRITTEN_NOTES, ...Object.fromEntries(QUEST_NOTES) };
