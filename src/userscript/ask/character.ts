// Which game and hero the page shows. Chats belong to a game, and the player's looks into containers to a hero.
import { roleName } from "../hero";

/** "Tester samurai": the name from "Tester the Hatamoto", whose rank changes with level, and the role */
export function character(): string {
  const title = document.querySelector(".stats .stats-title");
  const titleText = title?.textContent ?? "";
  const [name] = titleText.trim().split(" the ");
  return `${name} ${roleName()}`;
}

/** nethack.app puts an online game's UUID in the address. An offline game has none, so its hero stands in. */
export function gameId(): string {
  const params = new URLSearchParams(location.search);
  return params.get("game") ?? `offline ${character()}`;
}
