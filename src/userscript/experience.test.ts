import { describe, expect, it } from "vitest";
import { levelProgress, nextLevelAt } from "./experience";

describe("the points for the next level", () => {
  it("doubles from 20 up to level 9", () => {
    expect(nextLevelAt(1)).toBe(20);
    expect(nextLevelAt(9)).toBe(5120);
  });

  it("starts again at 10,000 for level 10 and doubles up to level 19", () => {
    expect(nextLevelAt(10)).toBe(10000);
    expect(nextLevelAt(19)).toBe(5120000);
  });

  it("adds 10,000,000 a level from level 20", () => {
    expect(nextLevelAt(20)).toBe(10000000);
    expect(nextLevelAt(29)).toBe(100000000);
  });
});

describe("the progress through a level", () => {
  it("counts from the level's own threshold", () => {
    expect(levelProgress(1, 10)).toBe(0.5);
    expect(levelProgress(4, 120)).toBe(0.5);
  });

  it("is full at the top level", () => {
    expect(levelProgress(30, 200000000)).toBe(1);
  });
});
