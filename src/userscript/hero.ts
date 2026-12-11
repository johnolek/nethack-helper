// Reads the hero from the game's status panel and inventory sidebar
import type { Hero, Shopper } from "../api/discoveries";
import { SITE_URL } from "./shared";

export type DiscoveriesApi = typeof import("../api/discoveries");

export function discoveriesApi(): Promise<DiscoveriesApi> {
  return import(`${SITE_URL}/api/discoveries.js`);
}

/** A number from the status panel, by its label there: "Ch" or "XL" */
function statusNumber(label: string): number | null {
  for (const stat of document.querySelectorAll(".stats .stat")) {
    const labelElement = stat.querySelector(".stat-label");
    const labelText = labelElement?.textContent ?? "";
    if (labelText.trim() !== label) continue;
    const valueElement = stat.querySelector(".stat-value");
    const valueText = valueElement?.textContent ?? "";
    const value = Number.parseInt(valueText, 10);
    return Number.isNaN(value) ? null : value;
  }
  return null;
}

/** The last word of the status panel's "Neutral human wizard" */
function roleName(): string {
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
