import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubScriptGlobals } from "../stub-script-globals";

beforeEach(() => {
  stubScriptGlobals();
});

afterEach(() => vi.unstubAllGlobals());

describe("a container the script won't open", () => {
  it("is a bag of holding or an unidentified bag that isn't known to be blessed or uncursed", async () => {
    const { mayDestroyContents } = await import("./container-looks");
    expect(mayDestroyContents("a bag of holding containing 3 items")).toBe(true);
    expect(mayDestroyContents("a cursed bag of holding containing 1 item")).toBe(true);
    expect(mayDestroyContents("a bag containing 2 items")).toBe(true);
  });

  it("is never a bag known to be blessed or uncursed, or a container that can't be a bag of holding", async () => {
    const { mayDestroyContents } = await import("./container-looks");
    expect(mayDestroyContents("an uncursed bag of holding containing 3 items")).toBe(false);
    expect(mayDestroyContents("a blessed bag containing 2 items")).toBe(false);
    expect(mayDestroyContents("a sack containing 2 items")).toBe(false);
    expect(mayDestroyContents("an oilskin sack containing 4 items")).toBe(false);
    expect(mayDestroyContents("a large box containing 6 items")).toBe(false);
  });
});
