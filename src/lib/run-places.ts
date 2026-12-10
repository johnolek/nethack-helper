// Where a run note was written, read from the free text of its "where" box:
// "Dlvl 3", "D3", "Mines 2", "Minetown", "Sokoban 1"
import type { RunNote } from "./runs.svelte";

const BRANCHES = [
  "The Dungeons of Doom",
  "The Gnomish Mines",
  "Sokoban",
  "The Quest",
  "Fort Ludios",
  "Gehennom",
  "Vlad's Tower",
  "The Planes",
  "Somewhere else",
  "No place given",
  "Prayers",
];
const NO_PLACE_GIVEN = 9;
const PRAYERS = 10;

export interface Place {
  /** Index into BRANCHES */
  branch: number;
  level: number | null;
  label: string;
}

function levelNumber(digits: string | undefined): number | null {
  return digits === undefined ? null : Number(digits);
}

export function placeOf(where: string): Place {
  const text = where.trim().toLowerCase();
  let found: RegExpExecArray | null;
  if (!text) return { branch: NO_PLACE_GIVEN, level: null, label: "" };
  if ((found = /^(?:dlvl|dl|d|level|lvl|dungeon)\s*:?\s*(\d+)/.exec(text))) return { branch: 0, level: Number(found[1]), label: `Dlvl ${found[1]}` };
  if (/^\d+$/.test(text)) return { branch: 0, level: Number(text), label: `Dlvl ${text}` };
  // Minetown and Mines' End sort after the numbered Mines levels around them
  if (/minetown/.test(text)) return { branch: 1, level: 50, label: "Minetown" };
  if (/mines'? ?end/.test(text)) return { branch: 1, level: 99, label: "Mines' End" };
  if ((found = /^(?:gnomish )?mines?\s*(?:level\s*)?(\d+)?/.exec(text)) && /mine/.test(text))
    return { branch: 1, level: levelNumber(found[1]), label: found[1] ? `Mines ${found[1]}` : "The Mines" };
  if ((found = /soko(?:ban)?\s*(\d+)?/.exec(text))) return { branch: 2, level: levelNumber(found[1]), label: found[1] ? `Sokoban ${found[1]}` : "Sokoban" };
  if ((found = /quest\s*(\d+)?/.exec(text))) return { branch: 3, level: levelNumber(found[1]), label: found[1] ? `Quest ${found[1]}` : "The Quest" };
  if (/ludios/.test(text)) return { branch: 4, level: null, label: "Fort Ludios" };
  if ((found = /(?:gehennom|geh)\s*(\d+)?/.exec(text))) return { branch: 5, level: levelNumber(found[1]), label: found[1] ? `Gehennom ${found[1]}` : "Gehennom" };
  if (/vlad/.test(text)) return { branch: 6, level: null, label: "Vlad's Tower" };
  if (/plane|astral/.test(text)) return { branch: 7, level: null, label: where.trim() };
  return { branch: 8, level: null, label: where.trim() };
}

export interface LevelNotes {
  /** The level's name, or null for notes with no place */
  label: string | null;
  notes: RunNote[];
}

export interface BranchNotes {
  branch: string;
  levels: LevelNotes[];
}

// A level with no number sorts after the numbered ones
const UNNUMBERED = 999;

/** Notes grouped by branch, then level, each level's notes in the order given */
export function notesByPlace(notes: RunNote[]): BranchNotes[] {
  const groups = new Map<string, { place: Place; notes: RunNote[] }>();
  for (const note of notes) {
    const place = note.type === "prayer" ? { branch: PRAYERS, level: null, label: "" } : placeOf(note.where);
    const key = `${place.branch}|${place.level ?? UNNUMBERED}|${place.label.toLowerCase()}`;
    const group = groups.get(key) ?? { place, notes: [] };
    group.notes.push(note);
    groups.set(key, group);
  }
  const ordered = [...groups.values()].sort(
    (a, b) => a.place.branch - b.place.branch || (a.place.level ?? UNNUMBERED) - (b.place.level ?? UNNUMBERED) || (a.place.label < b.place.label ? -1 : 1),
  );
  const branches: BranchNotes[] = [];
  for (const group of ordered) {
    const branch = BRANCHES[group.place.branch];
    if (branches[branches.length - 1]?.branch !== branch) branches.push({ branch, levels: [] });
    const label = group.place.branch < NO_PLACE_GIVEN ? group.place.label : null;
    branches[branches.length - 1].levels.push({ label, notes: group.notes });
  }
  return branches;
}
