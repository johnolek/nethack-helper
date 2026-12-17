// Which of the script's features the player has turned off, kept in nethack.app's storage in the browser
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
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function isOn(feature: Feature): boolean {
  return !featuresOff().includes(feature);
}

export function setOn(feature: Feature, on: boolean): void {
  const others = featuresOff().filter((off) => off !== feature);
  const off = on ? others : [...others, feature];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(off));
  window.dispatchEvent(new Event(SWITCHED));
}
