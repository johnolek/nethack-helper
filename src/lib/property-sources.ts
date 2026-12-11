// Where each property you can have as an intrinsic comes from: corpses, roles and races, worn items, crowning
import { lastingGifts } from "./monster-corpse";
import { MONSTERS, type Monster } from "./monsters";
import { isListedItem, OBJECTS, type Item } from "./objects";
import { RACE_INTRINSICS, ROLES, type Role } from "./roles";

/** The rows of the table, in the order shown */
export const INTRINSIC_PROPERTIES = [
  "fire resistance",
  "cold resistance",
  "sleep resistance",
  "shock resistance",
  "poison resistance",
  "disintegration resistance",
  "telepathy",
  "teleportitis",
  "teleport control",
  "see invisible",
  "speed",
  "stealth",
  "searching",
  "warning",
  "infravision",
];

// gcrownu() in src/pray.c
const CROWNING_PROPERTIES = ["see invisible", "fire resistance", "cold resistance", "shock resistance", "sleep resistance", "poison resistance"];

export interface CorpseSource {
  monster: Monster;
  /** The percent chance that eating one corpse gives the property */
  chance: number;
}

/** The monsters whose corpse can give the property, likeliest first */
export function corpsesGiving(property: string): CorpseSource[] {
  const sources: CorpseSource[] = [];
  for (const monster of MONSTERS) {
    const given = lastingGifts(monster).find(({ gift }) => gift.name === property);
    if (given) sources.push({ monster, chance: given.chance });
  }
  return sources.sort((a, b) => b.chance - a.chance);
}

export interface RoleSource {
  role: Role;
  /** The experience level that gives it */
  level: number;
}

export function rolesGaining(property: string): RoleSource[] {
  const sources: RoleSource[] = [];
  for (const role of ROLES) {
    const gained = role.intrinsics.find((intrinsic) => intrinsic.what === property);
    if (gained) sources.push({ role, level: gained.level });
  }
  return sources;
}

export interface RaceSource {
  race: string;
  /** The experience level that gives it */
  level: number;
}

export function racesGaining(property: string): RaceSource[] {
  const sources: RaceSource[] = [];
  for (const [race, intrinsics] of Object.entries(RACE_INTRINSICS)) {
    const gained = intrinsics.find((intrinsic) => intrinsic.what === property);
    if (gained) sources.push({ race, level: gained.level });
  }
  return sources;
}

/** The items that give the property while worn */
export function itemsGiving(property: string): Item[] {
  return OBJECTS.filter(isListedItem).filter((item) => item.power === property);
}

export function crowningGives(property: string): boolean {
  return CROWNING_PROPERTIES.includes(property);
}
