// The labels of the dungeon picture. Keys and level names are the ones in dat/dungeon.lua.

/** One band of the picture: the special levels it covers, and the section about it */
export interface DungeonPlace {
  label: string;
  levels: string[];
  /** The section's address after "#/" */
  path?: string;
}

export type DungeonSide = "left" | "right";

/** A branch's short name, the section about it, and the side of its parent it is drawn on */
export interface DungeonEntrance {
  label: string;
  path: string;
  /** Two branches on one side have entrances that share no level */
  side: DungeonSide;
}

export const DUNGEON_PLACES: Record<string, DungeonPlace[]> = {
  "The Dungeons of Doom": [
    { label: "Oracle", levels: ["oracle"] },
    { label: "Big Room", levels: ["bigrm"], path: "guide/special-levels/the-big-room" },
    { label: "Rogue level", levels: ["rogue"] },
    { label: "Medusa", levels: ["medusa"], path: "guide/special-levels/medusa" },
    { label: "Castle", levels: ["castle"], path: "guide/endgame/the-castle" },
  ],
  Gehennom: [
    { label: "Valley of the Dead", levels: ["valley"], path: "guide/endgame/gehennom" },
    { label: "Asmodeus", levels: ["asmodeus"], path: "guide/endgame/gehennom" },
    { label: "Juiblex", levels: ["juiblex"], path: "guide/endgame/gehennom" },
    { label: "Baalzebub", levels: ["baalz"], path: "guide/endgame/gehennom" },
    { label: "Orcus", levels: ["orcus"], path: "guide/endgame/gehennom" },
    { label: "Wizard's Tower", levels: ["wizard1", "wizard2", "wizard3"], path: "guide/endgame/the-wizard-s-tower" },
    { label: "Fake towers", levels: ["fakewiz1", "fakewiz2"], path: "guide/endgame/the-wizard-s-tower" },
    { label: "Moloch's Sanctum", levels: ["sanctum"], path: "guide/endgame/gehennom" },
  ],
  "The Gnomish Mines": [
    { label: "Minetown", levels: ["minetn"], path: "guide/special-levels/minetown" },
    { label: "Mines' End", levels: ["minend"], path: "guide/special-levels/mines-end" },
  ],
  "The Quest": [
    { label: "Leader", levels: ["x-strt"] },
    { label: "Locate level", levels: ["x-loca"] },
    { label: "Nemesis", levels: ["x-goal"] },
  ],
};

export const DUNGEON_ENTRANCES: Record<string, DungeonEntrance> = {
  "The Gnomish Mines": { label: "Mines", path: "guide/special-levels/the-gnomish-mines", side: "right" },
  Sokoban: { label: "Sokoban", path: "guide/special-levels/sokoban", side: "left" },
  "The Quest": { label: "Quest", path: "guide/endgame/the-quest", side: "right" },
  "Fort Ludios": { label: "Ludios", path: "guide/special-levels/fort-ludios", side: "left" },
  "Vlad's Tower": { label: "Vlad", path: "guide/endgame/vlad-s-tower", side: "right" },
};
