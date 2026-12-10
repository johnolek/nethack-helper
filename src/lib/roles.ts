import type { Intrinsic, KitItem, Role } from "../data/game-data.ts";
import raceIntrinsicsJson from "../data/generated/race-intrinsics.json" with { type: "json" };
import rolesJson from "../data/generated/roles.json" with { type: "json" };
import { slug } from "./text.ts";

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

/** One line saying what a role's page holds */
export const ROLE_SUMMARY = "Starting kit, intrinsics, skills, quest";
