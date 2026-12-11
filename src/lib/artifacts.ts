import artifactsJson from "../data/generated/artifacts.json" with { type: "json" };
import type { Artifact } from "../data/game-data.ts";
import { itemById, type Item } from "./objects.ts";
import { ROLES, type Role } from "./roles.ts";

export type { Artifact };

export const ARTIFACTS = artifactsJson as Artifact[];

export function artifactByName(name: string): Artifact | null {
  return ARTIFACTS.find((artifact) => artifact.name === name) ?? null;
}

export function artifactById(id: string): Artifact | null {
  return ARTIFACTS.find((artifact) => artifact.id === id) ?? null;
}

export function hasArtifactFlag(artifact: Artifact, flag: string): boolean {
  return artifact.flags.includes(flag);
}

/** The ordinary item the artifact is made from */
export function baseItem(artifact: Artifact): Item {
  return itemById(artifact.baseItemId)!;
}

export function artifactRole(artifact: Artifact): Role | null {
  return ROLES.find((role) => role.code === artifact.role) ?? null;
}
