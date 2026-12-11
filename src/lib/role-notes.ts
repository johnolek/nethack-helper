// The hand-written notes for each role, in src/role-notes. A file is named after its role.
import type { Component, Snippet } from "svelte";
import type { Role } from "./roles";
import { slug } from "./text";

interface RoleNotesModule {
  default: Component;
  /** One line under the role's name */
  summary: string;
  earlyDangers?: Snippet;
}

const modules = import.meta.glob<RoleNotesModule>("../role-notes/*.svelte", { eager: true });

export interface RoleNotes {
  summary: string;
  earlyDangers: Snippet | null;
  component: Component;
}

export function roleNotes(role: Role): RoleNotes | null {
  const module = modules[`../role-notes/${slug(role.name)}.svelte`];
  return module ? { summary: module.summary, earlyDangers: module.earlyDangers ?? null, component: module.default } : null;
}
