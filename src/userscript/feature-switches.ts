// Which of the script's features the player has turned off, kept in nethack.app's storage in the browser
import { loadSaved, saveValue } from "../lib/saved";
import { ADDED, SWITCHED } from "./shared";

export type Feature =
  | "discoveriesButton"
  | "discoveriesFilter"
  | "monsterNames"
  | "corpseNotes"
  | "itemMessageNotes"
  | "inventoryOdds"
  | "inventoryWeights"
  | "inventorySlots"
  | "xpBar"
  | "searchShortcut"
  | "newestNameShortcut"
  | "asciiShortcut";

const STORAGE_KEY = `${ADDED}-features-off`;

function featuresOff(): Feature[] {
  const saved = loadSaved<unknown>(STORAGE_KEY, []);
  return Array.isArray(saved) ? saved : [];
}

export function isOn(feature: Feature): boolean {
  return !featuresOff().includes(feature);
}

export function setOn(feature: Feature, on: boolean): void {
  const others = featuresOff().filter((off) => off !== feature);
  const off = on ? others : [...others, feature];
  saveValue(STORAGE_KEY, off);
  window.dispatchEvent(new Event(SWITCHED));
}
