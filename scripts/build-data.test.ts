// What scripts/build-data.ts wrote to src/data/generated, checked against the NetHack source it read
import { describe, expect, it } from "vitest";
import type { Monster } from "../src/data/game-data.ts";
import monstersJson from "../src/data/generated/monsters.json" with { type: "json" };

const MONSTERS = monstersJson as Monster[];

describe("monsters.json", () => {
  it("leaves out the monsters under #ifdef CHARON, which no build has", () => {
    const ids = MONSTERS.map((monster) => monster.id);
    expect(ids).not.toContain("CHARON");
    expect(ids).not.toContain("CERBERUS");
  });
});
