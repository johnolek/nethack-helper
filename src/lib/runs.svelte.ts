// Runs: one entry per character, each with its own timestamped notes, saved in this browser's local storage
import { loadSaved, saveValue } from "./saved";

const KEY = "nethack-helper.runs.v1";
const BY_LEVEL_KEY = "nethack-helper.runs.bylevel";

export interface RunNote {
  id: string;
  type: string;
  where: string;
  text: string;
  /** The turn prayed on. Only a prayer note has one, and it has no text. */
  turn?: number;
  /** ISO time the note was written */
  at?: string;
  /** ISO time of the last edit */
  edited?: string;
}

export interface Run {
  id: string;
  name: string;
  /** A role's three-letter code in lower case, or "" */
  role: string;
  status: string;
  /** ISO time the run was started */
  started: string;
  notes: RunNote[];
}

export interface SavedRuns {
  v: 1;
  /** The id of the run being shown */
  active: string | null;
  runs: Run[];
}

export interface NoteType {
  key: string;
  glyph: string;
  color: string;
  title: string;
  /** Placeholder for the note's text */
  hint?: string;
  /** The note holds a turn number in place of text */
  takesTurn?: boolean;
}

export const NOTE_TYPES: NoteType[] = [
  { key: "stash", glyph: "(", color: "brown", title: "Stash", hint: 'What you left and where: "large box by the upstairs: 3 scrolls, spare food"' },
  { key: "altar", glyph: "_", color: "gray", title: "Altar", hint: "Alignment, and whether a temple priest is there" },
  { key: "shop", glyph: "@", color: "white", title: "Shop", hint: "Kind of shop, prices worth coming back for" },
  { key: "feature", glyph: "{", color: "blue", title: "Feature", hint: "Fountain, sink, throne, vault, special room" },
  { key: "trap", glyph: "^", color: "magenta", title: "Trap", hint: "Where it is and what kind" },
  { key: "danger", glyph: "&", color: "red", title: "Danger", hint: "Something to avoid or come back for later" },
  { key: "item", glyph: "?", color: "cyan", title: "Item", hint: 'Something found or identified: "orange potion is sleeping"' },
  { key: "todo", glyph: ">", color: "yellow", title: "To do", hint: 'A plan: "come back with a key for the chest on Dlvl 4"' },
  { key: "prayer", glyph: "+", color: "yellow", title: "Prayed", takesTurn: true },
  { key: "death", glyph: "|", color: "white", title: "Death", hint: "How it ended, and what to do differently" },
  { key: "other", glyph: ".", color: "gray", title: "Other", hint: "Anything else" },
];

export function noteType(key: string): NoteType {
  return NOTE_TYPES.find((type) => type.key === key) ?? NOTE_TYPES[NOTE_TYPES.length - 1];
}

export const RUN_STATUSES: Record<string, string> = { playing: "Playing", died: "Died", ascended: "Ascended", quit: "Quit" };

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function now(): string {
  return new Date().toISOString();
}

function load(): SavedRuns {
  const saved = loadSaved<SavedRuns | null>(KEY, null);
  if (!saved || !Array.isArray(saved.runs)) return { v: 1, active: null, runs: [] };
  return saved;
}

export function noteText(note: RunNote): string {
  return note.type === "prayer" ? `Prayed on turn ${note.turn}.` : note.text;
}

export function lastPrayerTurn(run: Run): number | null {
  const turns = run.notes.filter((note) => note.type === "prayer").map((note) => note.turn!);
  return turns.length ? Math.max(...turns) : null;
}

export function noteCountText(run: Run): string {
  return run.notes.length === 1 ? "1 note" : `${run.notes.length} notes`;
}

/** A note's text and place, or the turn of a prayer */
export interface NoteFields {
  type: string;
  where: string;
  text: string;
  turn?: number;
}

class RunsStore {
  saved: SavedRuns = $state(load());
  byLevel: boolean = $state(loadSaved(BY_LEVEL_KEY, false));

  constructor() {
    // Another tab of this site saved its runs: the storage event fires in every tab but the one that wrote
    window.addEventListener("storage", (event) => {
      if (event.key === KEY) this.saved = load();
    });
  }

  get runs(): Run[] {
    return this.saved.runs;
  }

  get activeRun(): Run | null {
    return this.saved.runs.find((run) => run.id === this.saved.active) ?? null;
  }

  save(): void {
    saveValue(KEY, $state.snapshot(this.saved));
  }

  setByLevel(byLevel: boolean): void {
    this.byLevel = byLevel;
    saveValue(BY_LEVEL_KEY, byLevel);
  }

  start(name: string, role: string): void {
    const run: Run = { id: newId(), name: name || `Run ${this.saved.runs.length + 1}`, role, status: "playing", started: now(), notes: [] };
    this.saved.runs.push(run);
    this.saved.active = run.id;
    this.save();
  }

  show(run: Run): void {
    this.saved.active = run.id;
    this.save();
  }

  delete(run: Run): void {
    this.saved.runs = this.saved.runs.filter((other) => other !== run);
    const lastRun = this.saved.runs[this.saved.runs.length - 1];
    this.saved.active = lastRun ? lastRun.id : null;
    this.save();
  }

  addNote(run: Run, fields: NoteFields): void {
    run.notes.push({ ...fields, id: newId(), at: now() });
    this.save();
  }

  editNote(note: RunNote, fields: NoteFields): void {
    delete note.turn;
    Object.assign(note, fields, { edited: now() });
    this.save();
  }

  deleteNote(run: Run, note: RunNote): void {
    run.notes = run.notes.filter((other) => other !== note);
    this.save();
  }

  /** Every run as text, for moving them to another browser */
  exported(): string {
    return JSON.stringify($state.snapshot(this.saved), null, 1);
  }

  /** @throws when the text is not exported runs */
  parseExport(text: string): SavedRuns {
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.runs)) throw new Error("there is no list of runs in it");
    return parsed;
  }

  replaceAll(saved: SavedRuns): void {
    this.saved = saved;
    this.save();
  }
}

export const runsStore = new RunsStore();
