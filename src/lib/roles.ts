import raceIntrinsicsJson from "../data/generated/race-intrinsics.json";
import rolesJson from "../data/generated/roles.json";
import { slug } from "./text";

export interface Intrinsic {
  level: number;
  what: string;
  /** What the game prints when you gain it, or null when you start with it */
  msg: string | null;
}

export interface KitItem {
  name: string;
  /** The C name of the object, or null for a random item of a class */
  sn: string | null;
  qty: number | string;
  /** The enchantment or charges, when fixed */
  spe: number | null;
  blessed: boolean;
}

/** One entry of roles[] in src/role.c, with the field names scripts/build-data.ts gives it */
export interface Role {
  name: string;
  female: string | null;
  /** The three-letter code, such as Val */
  code: string;
  /** A title per rank, with the female title when it differs */
  ranks: [title: string, femaleTitle: string | null][];
  gods: { align: string; name: string | null; goddess: boolean }[];
  races: string[];
  aligns: string[];
  pet: string | null;
  quest: {
    home: string;
    goal: string;
    leader: string;
    guardian: string;
    nemesis: string;
    enemies: string[];
    enemy_classes: string[];
    artifact: string;
  };
  /** Fixed starting HP, then the random part */
  hp: number[];
  spell: { base: number; heal: number; shield: number; armor: number; stat: string; special: string; special_bonus: number };
  /** One starting kit, or the kits one is picked from */
  inventory: KitItem[][];
  extras: { item: string; chance: string }[];
  skills: [skill: string, highest: string][];
  intrinsics: Intrinsic[];
}

export const ROLES = rolesJson as unknown as Role[];

export const RACE_INTRINSICS: Record<string, Intrinsic[]> = raceIntrinsicsJson;

export function roleSlug(role: Role): string {
  return slug(role.name);
}

export function roleBySlug(roleSlug: string): Role | null {
  return ROLES.find((role) => slug(role.name) === roleSlug) ?? null;
}

export function roleHref(role: Role): string {
  return `#/role/${roleSlug(role)}`;
}
