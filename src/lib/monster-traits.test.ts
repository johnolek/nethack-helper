import { expect, test } from "vitest";
import { cardBadges, resistBadges } from "./monster-traits";
import { MONSTERS, monsterBySlug } from "./monsters";

test("each resistance gets its own badge with an icon and a color", () => {
  const juiblex = monsterBySlug("juiblex")!;
  expect(resistBadges(juiblex)).toEqual([
    { name: "fire", icon: "flame", color: "red" },
    { name: "poison", icon: "flask", color: "green" },
    { name: "acid", icon: "droplet", color: "bright-green" },
    { name: "stoning", icon: "mountain", color: "gray" },
  ]);
});

test("every resistance in the data has an icon and a color", () => {
  for (const monster of MONSTERS) {
    for (const resist of resistBadges(monster)) expect(resist.icon && resist.color).toBeTruthy();
  }
});

test("a monster with no resistances has no resist badges", () => {
  expect(resistBadges(monsterBySlug("ape")!)).toEqual([]);
});

test("the gray badges leave resistances to the resist badges", () => {
  const labels = cardBadges(monsterBySlug("juiblex")!).map((badge) => badge.label);
  expect(labels.some((label) => label.startsWith("resists"))).toBe(false);
});

test("an ape's card names the banana that tames it", () => {
  const ape = cardBadges(monsterBySlug("ape")!).find((badge) => badge.label.startsWith("tame"));
  expect(ape?.label).toBe("tame: banana");
  const dog = cardBadges(monsterBySlug("little-dog")!).find((badge) => badge.label.startsWith("tame"));
  expect(dog?.label).toBe("tame: food");
});
