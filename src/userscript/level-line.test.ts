import { describe, expect, it } from "vitest";
import { depthFrom, isGehennom } from "./level-line";

describe("the status panel's level line", () => {
  it("gives the depth after the dungeon's name", () => {
    expect(depthFrom("The Dungeons of Doom: level 5")).toBe(5);
    expect(depthFrom("The Gnomish Mines 3: level 7")).toBe(7);
  });

  it("gives no depth where the line shows none", () => {
    expect(depthFrom("The Quest: Home 3")).toBeNull();
    expect(depthFrom("Fort Ludios")).toBeNull();
    expect(depthFrom("The Elemental Planes: Astral")).toBeNull();
    expect(depthFrom("")).toBeNull();
  });

  it("gives no depth in a dungeon that builds up", () => {
    expect(depthFrom("Sokoban 4: level 6")).toBeNull();
    expect(depthFrom("Vlad's Tower 2: level 37")).toBeNull();
  });

  it("knows Gehennom by its dungeon's name", () => {
    expect(isGehennom("Gehennom 3: level 29")).toBe(true);
    expect(isGehennom("Vlad's Tower 2: level 37")).toBe(false);
    expect(isGehennom("The Dungeons of Doom: level 5")).toBe(false);
  });
});
