import { expect, test } from "vitest";
import { cardBadges, offCardCorpseText, portraitBadges, resistBadges } from "./monster-traits";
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

test("the corpse line leaves out what the corpse badges already say", () => {
  expect(offCardCorpseText(monsterBySlug("soldier-ant")!)).toBe("");
  expect(offCardCorpseText(monsterBySlug("little-dog")!)).toBe("Aggravates monsters for good unless you are an orc or Caveman.");
});

test("a corpse with no badge and no effect says so", () => {
  expect(offCardCorpseText(monsterBySlug("ape")!)).toBe("No effect when eaten fresh.");
  expect(offCardCorpseText(monsterBySlug("grid-bug")!)).toBe("Leaves no corpse.");
});

test("a resistance that lasts only a few turns stays in the corpse line", () => {
  expect(offCardCorpseText(monsterBySlug("acid-blob")!)).toBe("Can give acid resistance (for a few turns), stoning resistance (for a few turns). Never rots.");
});

test("a floating eye's portrait shows its alignment, size, genocide, flying and amphibious badges", () => {
  const labels = portraitBadges(monsterBySlug("floating-eye")!).map((badge) => badge.label);
  expect(labels).toEqual(["neutral", "small", "can be genocided", "flies", "amphibious"]);
});

test("a human-sized monster's size badge says medium", () => {
  const sizes = portraitBadges(monsterBySlug("dwarf")!).filter((badge) => badge.outlined);
  expect(sizes.map((badge) => badge.label)).toEqual(["medium"]);
});

test("a deadly corpse is said again beside its badge", () => {
  expect(offCardCorpseText(monsterBySlug("cockatrice")!)).toBe("Eating it, or touching it bare-handed, turns you to stone.");
});
