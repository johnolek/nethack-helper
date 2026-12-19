// What scripts/build-data.ts wrote to src/data/generated, checked against the NetHack source it read
import { describe, expect, it } from "vitest";
import type { GameObject, Monster, Role } from "../src/data/game-data.ts";
import monstersJson from "../src/data/generated/monsters.json" with { type: "json" };
import objectsJson from "../src/data/generated/objects.json" with { type: "json" };
import rolesJson from "../src/data/generated/roles.json" with { type: "json" };

const MONSTERS = monstersJson as Monster[];
const OBJECTS = objectsJson as GameObject[];
const ROLES = rolesJson as Role[];

describe("monsters.json", () => {
  it("leaves out the monsters under #ifdef CHARON, which no build has", () => {
    const ids = MONSTERS.map((monster) => monster.id);
    expect(ids).not.toContain("CHARON");
    expect(ids).not.toContain("CERBERUS");
  });
});

describe("roles.json", () => {
  it("gives a starting weapon its enchantment and a starting tool none", () => {
    const wizard = ROLES.find((role) => role.name === "Wizard")!;
    const [kit] = wizard.kits;
    const quarterstaff = kit.find((kitItem) => kitItem.id === "QUARTERSTAFF")!;
    const magicMarker = kit.find((kitItem) => kitItem.id === "MAGIC_MARKER")!;
    expect(quarterstaff.enchantment).toBe(1);
    expect(magicMarker.enchantment).toBeNull();
  });
});

describe("objects.json", () => {
  it("gives blank paper no school and no direction", () => {
    const blankPaper = OBJECTS.find((gameObject) => gameObject.id === "SPE_BLANK_PAPER")!;
    expect(blankPaper.school).toBeUndefined();
    expect(blankPaper.direction).toBeUndefined();
  });
});
