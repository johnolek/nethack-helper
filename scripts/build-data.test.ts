// What scripts/build-data.ts wrote to src/data/generated, checked against the NetHack source it read
import { describe, expect, it } from "vitest";
import type { GameObject, Monster, QuestLevel, Role } from "../src/data/game-data.ts";
import monstersJson from "../src/data/generated/monsters.json" with { type: "json" };
import objectsJson from "../src/data/generated/objects.json" with { type: "json" };
import questLevelsJson from "../src/data/generated/quest-levels.json" with { type: "json" };
import rolesJson from "../src/data/generated/roles.json" with { type: "json" };

const MONSTERS = monstersJson as Monster[];
const OBJECTS = objectsJson as GameObject[];
const QUEST_LEVELS = questLevelsJson as unknown as Record<string, QuestLevel>;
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
  it("gives a weapon-tool the to-hit bonus its strike mode stands for in include/objclass.h", () => {
    const toHit = (id: string) => OBJECTS.find((gameObject) => gameObject.id === id)!.toHit;
    expect(toHit("UNICORN_HORN")).toBe(1);
    expect(toHit("PICK_AXE")).toBe(4);
    expect(toHit("GRAPPLING_HOOK")).toBe(4);
  });

  it("gives blank paper no school and no direction", () => {
    const blankPaper = OBJECTS.find((gameObject) => gameObject.id === "SPE_BLANK_PAPER")!;
    expect(blankPaper.school).toBeUndefined();
    expect(blankPaper.direction).toBeUndefined();
  });
});

describe("quest-levels.json", () => {
  it("has an altar a level file places with coord={x,y}", () => {
    const features = QUEST_LEVELS["Wiz-goal"].features;
    expect(features).toContainEqual(["altar", 16, 11]);
  });
});
