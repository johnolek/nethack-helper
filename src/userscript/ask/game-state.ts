// The game as the player's screen shows it, written out as text for Claude
import { gameTexts } from "../shared";

const MESSAGES_SENT = 40;

function text(element: Element | null): string {
  const content = element?.textContent ?? "";
  return content.trim();
}

/** The element's first text, without what follows it in elements of its own */
function firstText(element: Element | null): string {
  const first = element?.firstChild;
  const content = first?.textContent ?? "";
  return content.trim();
}

/** An arrow that marks a change follows the value */
function statLine(stat: Element): string {
  const label = stat.querySelector(".stat-label");
  const value = stat.querySelector(".stat-value");
  return `${text(label)} ${firstText(value)}`;
}

function meterLine(meter: Element): string {
  const label = meter.querySelector(".meter-label");
  const value = meter.querySelector(".meter-text");
  return `${text(label)} ${text(value)}`;
}


function statusLines(): string[] {
  const panel = document.querySelector(".stats");
  if (!panel) return [];
  // The level line ends in the game's ? hint button
  const headings = [...panel.querySelectorAll(".stats-title, .stats-sub")].map(firstText);
  const meters = [...panel.querySelectorAll(".meter")].map(meterLine);
  const stats = [...panel.querySelectorAll(".stat-grid .stat")].map(statLine);
  // A hidden description follows each condition's name
  const badges = [...panel.querySelectorAll(".badges .badge")].map(firstText);
  return [...headings, ...meters, stats.join("  "), badges.join(", ")].filter(Boolean);
}

function inventoryLine(row: Element): string {
  if (row.classList.contains("inv-heading")) return text(row);
  const letter = row.querySelector(".inv-letter");
  const item = row.querySelector(".inv-text");
  return `${text(letter)} - ${text(item)}`;
}

function inventoryLines(): string[] {
  const rows = document.querySelectorAll(".inventory .inv-heading, .inventory .inv-item");
  return [...rows].map(inventoryLine);
}

/** The text the game wrote, without the notes the Pocket NetHack script adds under a message */
function messageText(message: Element): string {
  return gameTexts(message)
    .map((piece) => piece.data)
    .join("");
}

function messageLines(): string[] {
  const messages = [...document.querySelectorAll(".messages > div")];
  return messages.slice(-MESSAGES_SENT).map(messageText);
}

function section(heading: string, lines: string[]): string {
  const body = lines.length ? lines.join("\n") : "(not shown)";
  return `## ${heading}\n${body}`;
}

export function gameState(): string {
  return [
    section("Status", statusLines()),
    section("Inventory", inventoryLines()),
    section(`Last ${MESSAGES_SENT} messages, oldest first`, messageLines()),
  ].join("\n\n");
}
