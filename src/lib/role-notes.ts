// The hand-written notes for each role, in src/role-notes. A file is named after its role.
import type { Component } from "svelte";
import type { Role } from "./roles";
import { slug } from "./text";

interface RoleNotesModule {
  default: Component;
  /** One line under the role's name */
  summary: string;
}

const modules = import.meta.glob<RoleNotesModule>("../role-notes/*.svelte", { eager: true });

export interface RoleNotes {
  summary: string;
  component: Component;
}

export function roleNotes(role: Role): RoleNotes | null {
  const module = modules[`../role-notes/${slug(role.name)}.svelte`];
  return module ? { summary: module.summary, component: module.default } : null;
}
