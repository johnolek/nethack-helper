// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startFakeGame, type FakeGame } from "./fake-game";
import { stubScriptGlobals } from "./stub-script-globals";

vi.mock("./shared", async (original) => ({
  ...(await original<typeof import("./shared")>()),
  discoveriesApi: async () => ({ isUnidentified: (line: string) => line.includes("labeled") }),
}));

beforeEach(() => {
  stubScriptGlobals();
  vi.resetModules();
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function startGameCarrying(line: string): FakeGame {
  const game = startFakeGame({ lines: ["Discoveries, by order of discovery within each class"] });
  const sidebar = document.createElement("div");
  sidebar.className = "inventory";
  sidebar.innerHTML = `<button class="inv-item"><span class="inv-letter">a</span><span class="inv-text"></span></button>`;
  sidebar.querySelector(".inv-text")!.textContent = line;
  document.querySelector(".app")!.append(sidebar);
  return game;
}

describe("the ? buttons' automatic read of the discoveries list", () => {
  it("runs for an inventory with an unidentified item", async () => {
    const game = startGameCarrying("a scroll labeled FOO");
    const { startInventoryOdds } = await import("./inventory-odds");
    await startInventoryOdds();
    await vi.advanceTimersByTimeAsync(1000);
    expect(game.infoPresses).toBe(1);
  });

  it("is left out when every item is identified", async () => {
    const game = startGameCarrying("an uncursed +0 dagger");
    const { startInventoryOdds } = await import("./inventory-odds");
    await startInventoryOdds();
    await vi.advanceTimersByTimeAsync(1000);
    expect(game.infoPresses).toBe(0);
  });
});
