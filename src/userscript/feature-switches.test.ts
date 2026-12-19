import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubScriptGlobals } from "./stub-script-globals";

const dispatched: string[] = [];
let stored = new Map<string, string>();

beforeEach(() => {
  dispatched.length = 0;
  vi.resetModules();
  stored = stubScriptGlobals();
  vi.stubGlobal("window", { dispatchEvent: (event: Event) => dispatched.push(event.type) });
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

describe("a bad saved feature list", () => {
  it("leaves every feature on when it isn't JSON", async () => {
    stored.set("pocket-nethack-features-off", "{");
    const { isOn } = await import("./feature-switches");
    expect(isOn("monsterNames")).toBe(true);
  });

  it("leaves every feature on when it isn't a list", async () => {
    stored.set("pocket-nethack-features-off", "{}");
    const { isOn } = await import("./feature-switches");
    expect(isOn("monsterNames")).toBe(true);
  });

  it("leaves every feature on when the browser refuses to read storage", async () => {
    stubScriptGlobals(true);
    const { isOn } = await import("./feature-switches");
    expect(isOn("monsterNames")).toBe(true);
  });
});
