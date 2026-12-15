import { expect, test } from "vitest";
import { passiveParalysisTurns } from "./monster-dangers";
import { monsterBySlug } from "./monsters";

test("a floating eye's gaze rolls (level + 1)d70 at the highest level it is created at", () => {
  expect(passiveParalysisTurns(monsterBySlug("floating-eye")!)).toBe(280);
});

test("a gelatinous cube's passive paralysis rolls its own 1d4", () => {
  expect(passiveParalysisTurns(monsterBySlug("gelatinous-cube")!)).toBe(4);
});

test("a monster without passive paralysis has none", () => {
  expect(passiveParalysisTurns(monsterBySlug("jackal")!)).toBe(0);
});
