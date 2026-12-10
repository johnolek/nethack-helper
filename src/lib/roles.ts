import type { Intrinsic, KitItem, Role } from "../data/game-data";
import raceIntrinsicsJson from "../data/generated/race-intrinsics.json";
import rolesJson from "../data/generated/roles.json";
import { slug } from "./text";

export type { Intrinsic, KitItem, Role };

export const ROLES = rolesJson as Role[];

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
