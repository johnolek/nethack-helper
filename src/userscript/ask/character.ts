// Which hero the game shows. Another hero starts a new conversation and forgets the last one's looks.
import { roleName, statusNumber } from "../hero";

/** "Tester samurai": the name from "Tester the Hatamoto", whose rank changes with level, and the role */
export function character(): string {
  const title = document.querySelector(".stats .stats-title");
  const titleText = title?.textContent ?? "";
  const [name] = titleText.trim().split(" the ");
  return `${name} ${roleName()}`;
}

/** Null when the status panel doesn't show the turn */
export function turnCount(): number | null {
  return statusNumber("T");
}
