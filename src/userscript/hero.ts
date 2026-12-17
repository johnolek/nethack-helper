// Reads the hero from the game's status panel and inventory sidebar
import type { Hero, Shopper } from "../api/discoveries";
import type { Carrier } from "../api/weights";
import type { HeroStatus } from "../lib/embedded";
import { depthFrom, isGehennom } from "./level-line";
import type { DiscoveriesApi } from "./shared";

/** A cell of the status panel, by its label there: "Ch" or "XL". Null when the panel has no such label. */
export function statusCell(label: string): HTMLElement | null {
  for (const stat of document.querySelectorAll<HTMLElement>(".stats .stat")) {
    const labelElement = stat.querySelector(".stat-label");
    const labelText = labelElement?.textContent ?? "";
    if (labelText.trim() === label) return stat;
  }
  return null;
}

function statusText(label: string): string | null {
  const stat = statusCell(label);
  if (!stat) return null;
  // An arrow that marks a change follows the value in an element of its own
  const valueElement = stat.querySelector(".stat-value");
  const valueText = valueElement?.firstChild?.textContent ?? "";
  return valueText.trim();
}

export function statusNumber(label: string): number | null {
  const value = Number.parseInt(statusText(label) ?? "", 10);
  return Number.isNaN(value) ? null : value;
}

/** A hidden description follows the condition's name in its badge */
function conditionName(badge: Element): string {
  const name = badge.firstChild?.textContent ?? "";
  return name.trim();
}

/** The conditions under the status panel's numbers: "Levitating", "Burdened" */
function conditions(): string[] {
  const badges = [...document.querySelectorAll(".stats .badges .badge")];
  return badges.map(conditionName);
}

/** Null while the hero is in another form: the panel shows HD in place of XL */
export function experienceLevel(): number | null {
  return statusNumber("XL");
}

/** Null when the panel has no Exp */
export function experiencePoints(): number | null {
  return statusNumber("Exp");
}

function armorClass(): number | null {
  return statusNumber("AC");
}

/** The HP bar reads "31(40)" */
function hitPoints(): number | null {
  const bar = document.querySelector(".stats .meter.hp .meter-text");
  const barText = bar?.textContent ?? "";
  const current = Number.parseInt(barText, 10);
  return Number.isNaN(current) ? null : current;
}

/** "The Gnomish Mines 3: level 5" */
function levelLine(): string {
  const line = document.querySelector(".stats .stats-level span");
  const lineText = line?.textContent ?? "";
  return lineText.trim();
}

export function heroStatus(): HeroStatus {
  const line = levelLine();
  return {
    armorClass: armorClass(),
    hitPoints: hitPoints(),
    experienceLevel: experienceLevel(),
    depth: depthFrom(line),
    gehennom: isGehennom(line),
  };
}

/** The hero's gold, which the status panel holds and the inventory sidebar leaves out */
export function goldPieces(): number {
  return statusNumber("$") ?? 0;
}

// The panel doesn't say how many legs are hurt or how strong the steed is
const CAPACITY_UNKNOWN_WITH = ["Wounded legs", "Riding"];

/**
 * What the hero's carrying capacity is worked out from
 * @returns Null when the panel doesn't show enough: in another form it shows HD in place of XL
 */
export function carrier(): Carrier | null {
  const strength = statusText("St");
  const constitution = statusNumber("Co");
  const ownForm = statusText("XL") !== null;
  const shown = conditions();
  const unknown = CAPACITY_UNKNOWN_WITH.some((condition) => shown.includes(condition));
  if (strength === null || constitution === null || !ownForm || unknown) return null;
  return { strength, constitution, levitating: shown.includes("Levitating") };
}

/** The last word of the status panel's "Neutral human wizard" */
export function roleName(): string {
  const summaryElement = document.querySelector(".stats .stats-sub");
  const summary = summaryElement?.textContent ?? "";
  const words = summary.trim().split(" ");
  return words[words.length - 1];
}

function wornLines(): string[] {
  const inventoryLines = [...document.querySelectorAll(".inventory .inv-item .inv-text")];
  const texts = inventoryLines.map((line) => line.textContent ?? "");
  return texts.filter((text) => text.includes("(being worn)"));
}

function shopper(): Shopper {
  return { role: roleName(), level: statusNumber("XL"), worn: wornLines() };
}

export function hero(api: DiscoveriesApi): Hero {
  return { charisma: statusNumber("Ch"), sucker: api.chargedAsSucker(shopper()) };
}
