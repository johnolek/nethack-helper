import { describe, expect, it } from "vitest";
import { OPTION_NOTES, OPTION_TIERS } from "../data/option-notes";
import { GAME_OPTIONS, OPTION_ROWS, optionLines, TIER_ORDER, writeSameLines } from "./options";

const listedNames = TIER_ORDER.flatMap((tier) => OPTION_TIERS[tier]);
const rows = TIER_ORDER.flatMap((tier) => OPTION_ROWS[tier]);

describe("the options list", () => {
  it("lists every option of the game once", () => {
    const gameNames = GAME_OPTIONS.map((option) => option.name);
    expect([...listedNames].sort()).toEqual([...gameNames].sort());
  });

  it("has no note for an option the game lacks", () => {
    const unknown = Object.keys(OPTION_NOTES).filter((name) => !listedNames.includes(name));
    expect(unknown).toEqual([]);
  });

  it("explains every option and every value", () => {
    const unexplained = rows.filter((row) => !row.tip).map((row) => row.option.name);
    expect(unexplained).toEqual([]);
    for (const row of rows) {
      if (row.control.kind !== "choice" && row.control.kind !== "set") continue;
      for (const value of row.control.values) expect(value.tip, `${row.option.name} ${value.value}`).not.toBe("");
    }
  });

  it("keeps the options an OPTIONS line cannot set in the last tier", () => {
    const withoutControl = rows.filter((row) => row.control.kind === "none").map((row) => row.option.name);
    expect(withoutControl.sort()).toEqual([...OPTION_TIERS.elsewhere].sort());
  });
});

describe("an option's value when written with none", () => {
  it("is one of the values the control lists", () => {
    for (const row of rows) {
      if (row.control.kind !== "choice" && row.control.kind !== "set") continue;
      const listed = row.control.values.map((value) => value.value);
      const shorthand = [row.control.bare ?? [], row.control.negated ?? []].flat();
      for (const value of shorthand) expect(listed, row.option.name).toContain(value);
    }
  });
});

describe("writeSameLines", () => {
  const autounlock = rows.find((row) => row.option.name === "autounlock")!;

  it("takes a set in another order as the same setting", () => {
    expect(writeSameLines(autounlock, ["untrap", "kick"], ["kick", "untrap"])).toBe(true);
  });

  it("tells a changed setting and a removed one from the first", () => {
    expect(writeSameLines(autounlock, ["untrap", "kick"], ["untrap"])).toBe(false);
    expect(writeSameLines(autounlock, ["untrap", "kick"], undefined)).toBe(false);
  });
});

describe("optionLines", () => {
  it("writes nothing for no settings", () => {
    expect(optionLines({})).toEqual([]);
  });

  it("writes a boolean by name, with ! when off", () => {
    expect(optionLines({ autopickup: true, legacy: false })).toEqual(["OPTIONS=autopickup", "OPTIONS=!legacy"]);
  });

  it("writes a chosen or typed value after a colon", () => {
    expect(optionLines({ number_pad: "-1", fruit: " mango " })).toEqual(["OPTIONS=number_pad:-1", "OPTIONS=fruit:mango"]);
  });

  it("drops a comma from a typed value", () => {
    expect(optionLines({ fruit: "ham, eggs" })).toEqual(["OPTIONS=fruit:ham eggs"]);
  });

  it("writes a switch as its bare name", () => {
    expect(optionLines({ DECgraphics: true })).toEqual(["OPTIONS=DECgraphics"]);
  });

  it("leaves out a value typed as nothing", () => {
    expect(optionLines({ fruit: "  " })).toEqual([]);
  });

  it("joins a set's values in the order the page lists them", () => {
    expect(optionLines({ pickup_types: ["!", "$", "?"] })).toEqual(["OPTIONS=pickup_types:$?!"]);
    expect(optionLines({ autounlock: ["kick", "untrap"] })).toEqual(["OPTIONS=autounlock:untrap+kick"]);
  });

  it("leaves out a set that matches what the game starts with", () => {
    expect(optionLines({ paranoid_confirmation: ["trap", "swim", "pray"], pickup_types: [] })).toEqual([]);
  });

  it("writes the word for none when a set is emptied", () => {
    expect(optionLines({ paranoid_confirmation: [] })).toEqual(["OPTIONS=paranoid_confirmation:none"]);
  });

  it("writes a line of its own kind for each typed entry, in the order typed", () => {
    const exceptions = [
      { choice: "<", text: "*arrow" },
      { choice: ">", text: " " },
      { choice: ">", text: "*corpse" },
    ];
    expect(optionLines({ "autopickup exceptions": exceptions })).toEqual(['AUTOPICKUP_EXCEPTION="<*arrow"', 'AUTOPICKUP_EXCEPTION=">*corpse"']);
    expect(optionLines({ "message types": [{ choice: "hide", text: "You displaced *." }] })).toEqual(['MSGTYPE=hide "You displaced *."']);
    expect(optionLines({ hilite_status: [{ choice: "", text: "hitpoints/<50%/red" }] })).toEqual(["OPTIONS=hilite_status:hitpoints/<50%/red"]);
  });

  it("puts windowtype first", () => {
    expect(optionLines({ autopickup: true, windowtype: "curses" })).toEqual(["OPTIONS=windowtype:curses", "OPTIONS=autopickup"]);
  });
});
