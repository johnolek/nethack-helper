import { describe, expect, it } from "vitest";
import { lastingGifts } from "./monster-corpse";
import { MONSTERS } from "./monsters";
import { fullName } from "./objects";
import { corpsesGiving, crowningGives, INTRINSIC_PROPERTIES, itemsGiving, racesGaining, rolesGaining } from "./property-sources";
import { RACE_INTRINSICS, ROLES } from "./roles";

describe("INTRINSIC_PROPERTIES", () => {
  it("has a row for everything a corpse can give for good, except Strength", () => {
    const given = MONSTERS.flatMap((monster) => lastingGifts(monster).map(({ gift }) => gift.name));
    const missing = [...new Set(given)].filter((name) => !INTRINSIC_PROPERTIES.includes(name));
    expect(missing).toEqual(["Strength"]);
  });

  it("has a row for everything a role or race gains", () => {
    const roleGains = ROLES.flatMap((role) => role.intrinsics.map((intrinsic) => intrinsic.what));
    const raceGains = Object.values(RACE_INTRINSICS).flatMap((intrinsics) => intrinsics.map((intrinsic) => intrinsic.what));
    const missing = [...roleGains, ...raceGains].filter((name) => !INTRINSIC_PROPERTIES.includes(name));
    expect(missing).toEqual([]);
  });
});

describe("corpsesGiving", () => {
  it("lists a floating eye as certain telepathy", () => {
    const sources = corpsesGiving("telepathy");
    const floatingEye = sources.find(({ monster }) => monster.name === "floating eye");
    expect(floatingEye?.chance).toBe(100);
  });

  it("leaves out a corpse that kills you and a monster that leaves none", () => {
    const poisonNames = corpsesGiving("poison resistance").map(({ monster }) => monster.name);
    expect(poisonNames).not.toContain("cockatrice");
    const fireNames = corpsesGiving("fire resistance").map(({ monster }) => monster.name);
    expect(fireNames).not.toContain("flaming sphere");
    expect(corpsesGiving("teleport control").map(({ monster }) => monster.name)).not.toContain("Death");
  });

  it("puts the likeliest corpse first", () => {
    const chances = corpsesGiving("fire resistance").map(({ chance }) => chance);
    const sorted = [...chances].sort((a, b) => b - a);
    expect(chances).toEqual(sorted);
    expect(chances.length).toBeGreaterThan(3);
  });
});

describe("rolesGaining and racesGaining", () => {
  it("gives a Valkyrie cold resistance from the start", () => {
    const valkyrie = rolesGaining("cold resistance").find(({ role }) => role.name === "Valkyrie");
    expect(valkyrie?.level).toBe(1);
  });

  it("gives an elf sleep resistance at level 4", () => {
    expect(racesGaining("sleep resistance")).toEqual([{ race: "elf", level: 4 }]);
  });
});

describe("itemsGiving", () => {
  it("lists the worn items that give poison resistance", () => {
    const names = itemsGiving("poison resistance").map(fullName);
    expect(names).toContain("alchemy smock");
    expect(names).toContain("ring of poison resistance");
    expect(names).toContain("amulet versus poison");
    expect(names).toContain("green dragon scale mail");
  });
});

describe("crowningGives", () => {
  it("gives see invisible and not telepathy", () => {
    expect(crowningGives("see invisible")).toBe(true);
    expect(crowningGives("telepathy")).toBe(false);
  });
});
