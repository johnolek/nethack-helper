import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const stored = new Map<string, string>();
const dispatched: string[] = [];

beforeEach(() => {
  stored.clear();
  dispatched.length = 0;
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
  vi.stubGlobal("window", { dispatchEvent: (event: Event) => dispatched.push(event.type) });
  // The build puts values in place of these names
  vi.stubGlobal("POCKET_NETHACK_URL", "https://site.test");
  vi.stubGlobal("BUILD_VERSION", "1");
});

afterEach(() => vi.unstubAllGlobals());

describe("a feature switch", () => {
  it("is on until the player turns it off", async () => {
    const { isOn, setOn } = await import("./feature-switches");
    expect(isOn("monsterNames")).toBe(true);
    setOn("monsterNames", false);
    expect(isOn("monsterNames")).toBe(false);
    expect(isOn("corpseNotes")).toBe(true);
  });

  it("turns back on, and tells the features each time", async () => {
    const { isOn, setOn } = await import("./feature-switches");
    setOn("inventoryWeights", false);
    setOn("inventoryWeights", true);
    expect(isOn("inventoryWeights")).toBe(true);
    expect(dispatched).toEqual(["pocket-nethack-switched", "pocket-nethack-switched"]);
  });
});
