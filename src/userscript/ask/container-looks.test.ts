// @vitest-environment happy-dom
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

function carry(lines: string[]): void {
  const sidebar = document.createElement("div");
  sidebar.className = "inventory";
  for (const line of lines) {
    const row = document.createElement("button");
    row.className = "inv-item";
    row.innerHTML = `<span class="inv-letter">a</span><span class="inv-text"></span>`;
    row.querySelector(".inv-text")!.textContent = line;
    sidebar.append(row);
  }
  document.body.replaceChildren(sidebar);
}

async function lookAsPlayer(lines: string[]): Promise<void> {
  const dialog = document.createElement("div");
  dialog.className = "dialog text-dialog";
  const body = document.createElement("pre");
  body.className = "text-body";
  for (const line of lines) {
    const row = document.createElement("div");
    row.textContent = line;
    body.append(row);
  }
  dialog.append(body);
  document.body.append(dialog);
  await new Promise((resolve) => setTimeout(resolve, 0));
  dialog.remove();
}

describe("a container left shut", () => {
  it("goes with the player's own look into it, and no other look", async () => {
    vi.resetModules();
    const { containerLooks, startRememberingLooks } = await import("./container-looks");
    carry(["a large box containing 2 items", "a chest containing 1 item"]);
    startRememberingLooks();
    await lookAsPlayer(["Contents of the large box:", "  an uncursed dagger", "  a food ration"]);
    await lookAsPlayer(["Contents of the sack:", "  an apple"]);
    expect(await containerLooks()).toEqual([
      { container: "a - a large box containing 2 items", contents: ["  an uncursed dagger", "  a food ration"], earlier: true },
    ]);
  });

  it("is told from its heading when the heading is its whole inventory line", async () => {
    vi.resetModules();
    const { containerLooks, startRememberingLooks } = await import("./container-looks");
    carry(["a cursed bag called loot containing 1 item"]);
    startRememberingLooks();
    await lookAsPlayer(["Contents of a cursed bag called loot containing 1 item:", "  an apple"]);
    expect(await containerLooks()).toEqual([{ container: "a - a cursed bag called loot containing 1 item", contents: ["  an apple"], earlier: true }]);
  });
});
