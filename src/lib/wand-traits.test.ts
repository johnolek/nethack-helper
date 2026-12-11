import { expect, test } from "vitest";
import { itemsOf, type Item } from "./objects";
import { wandBadges } from "./wand-traits";

function wandNamed(name: string): Item {
  return itemsOf("wand").find((item) => item.name === name)!;
}

function zapLabel(name: string): string {
  return wandBadges(wandNamed(name)).find((badge) => badge.icon === "wand")!.label;
}

test("a zap identifies a ray", () => {
  expect(zapLabel("fire")).toBe("zapping identifies it");
});

test("a zap identifies a beam that needs a target only when it works", () => {
  expect(zapLabel("slow monster")).toBe("a successful zap identifies it");
});

test("a zap does not identify a wand with nothing to see", () => {
  expect(zapLabel("stasis")).toBe("zapping does not identify it");
});
