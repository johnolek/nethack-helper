// The hero of the game that runs in the page around the frame. It is never saved.
import type { HeroMessage } from "./embedded";

/** Replaced by each message, so a reader runs again even when the numbers are the same */
export const gameHero: { posted: HeroMessage | null } = $state({ posted: null });

export function setGameHero(message: HeroMessage): void {
  gameHero.posted = message;
}
