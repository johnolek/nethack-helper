import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubScriptGlobals } from "../stub-script-globals";

beforeEach(() => {
  stubScriptGlobals();
});

afterEach(() => vi.unstubAllGlobals());

describe("a container the script opens", () => {
  it("is a sack, or a bag known to be blessed or uncursed", async () => {
    const { isSafeToOpen } = await import("./container-looks");
    expect(isSafeToOpen("a - a sack containing 2 items")).toBe(true);
    expect(isSafeToOpen("b - an oilskin sack containing 4 items")).toBe(true);
    expect(isSafeToOpen("c - a blessed bag of holding containing 3 items")).toBe(true);
    expect(isSafeToOpen("d - an uncursed bag of holding containing 3 items")).toBe(true);
    expect(isSafeToOpen("e - an uncursed bag containing 2 items")).toBe(true);
  });

  it("is never a bag that may be cursed, or a box", async () => {
    const { isSafeToOpen } = await import("./container-looks");
    expect(isSafeToOpen("f - a cursed bag of holding containing 1 item")).toBe(false);
    expect(isSafeToOpen("g - a bag of holding containing 3 items")).toBe(false);
    expect(isSafeToOpen("h - a bag containing 2 items")).toBe(false);
    expect(isSafeToOpen("i - a large box containing 6 items")).toBe(false);
    expect(isSafeToOpen("j - a chest containing 5 items")).toBe(false);
    expect(isSafeToOpen("k - an ice box containing 1 item")).toBe(false);
  });

  it("is judged without the name the player gave it", async () => {
    const { isSafeToOpen } = await import("./container-looks");
    expect(isSafeToOpen("l - a cursed bag of holding named sack containing 3 items")).toBe(false);
    expect(isSafeToOpen("m - a bag called uncursed containing 2 items")).toBe(false);
    expect(isSafeToOpen("n - an uncursed bag called holding containing 2 items")).toBe(true);
  });
});
