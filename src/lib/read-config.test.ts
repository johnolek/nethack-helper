import { describe, expect, it } from "vitest";
import { configFileLines, optionLines, type OptionSettings } from "./options";
import { keptLinesFrom, settingsFrom } from "./read-config";

describe("settingsFrom", () => {
  it("reads back the lines the page writes for every kind of control", () => {
    const settings: OptionSettings = {
      autopickup: true,
      legacy: false,
      DECgraphics: true,
      number_pad: "-1",
      fruit: "mango",
      pickup_types: ["$", "?", '"'],
      paranoid_confirmation: [],
      autounlock: ["untrap", "kick"],
      hilite_status: [{ choice: "", text: "hitpoints/<50%/red&bold" }],
      "autopickup exceptions": [
        { choice: "<", text: "*arrow" },
        { choice: ">", text: "*corpse" },
      ],
      "menu colors": [{ choice: "", text: '"* cursed *"=red&underline' }],
      "message types": [{ choice: "norep", text: "You displaced *." }],
      "bind keys": [{ choice: "", text: "v:loot" }],
      autocompletions: [{ choice: "", text: "zap,!annotate" }],
      cond_blind: false,
      cond_held: true,
      SYMBOLS: [{ choice: "", text: "S_golem:7" }],
      ROGUESYMBOLS: [{ choice: "", text: "S_golem:7" }],
      SOUND: [{ choice: "", text: 'MESG "This door is locked" "lock.wav" 100' }],
      SOUNDDIR: "C:\\nethack\\sounds",
      WIZKIT: "wizkit.txt",
    };
    const text = optionLines(settings).join("\n");
    expect(settingsFrom(text)).toEqual(settings);
    expect(keptLinesFrom(text)).toEqual([]);
  });

  it("reads several options from one line, with ! and no for off and = for :", () => {
    const text = "OPTIONS=!autopickup, color,nolegacy,no-time,number_pad=2";
    expect(settingsFrom(text)).toEqual({ autopickup: false, color: true, legacy: false, time: false, number_pad: "2" });
  });

  it("takes a name in any case, shortened, or as its alias", () => {
    const text = "options=AUTOPICKUP,hilite_pe,colour";
    expect(settingsFrom(text)).toEqual({ autopickup: true, hilite_pet: true, color: true });
  });

  it("takes a boolean's value as a word", () => {
    expect(settingsFrom("OPTIONS=color:false,time:yes")).toEqual({ color: false, time: true });
  });

  it("takes a choice by its button's label", () => {
    expect(settingsFrom("OPTIONS=msg_window:full")).toEqual({ msg_window: "f" });
  });

  it("lets the leftmost of a line and the last of the file win", () => {
    expect(settingsFrom("OPTIONS=color,!color")).toEqual({ color: true });
    expect(settingsFrom("OPTIONS=color\nOPTIONS=!color")).toEqual({ color: false });
  });

  it("joins a line that ends in a backslash to the next", () => {
    expect(settingsFrom("OPTIONS=color,\\\ntime")).toEqual({ color: true, time: true });
  });

  it("reads an autopickup exception with no < or > as one to leave", () => {
    const text = 'AUTOPICKUP_EXCEPTION="*corpse"';
    expect(settingsFrom(text)).toEqual({ "autopickup exceptions": [{ choice: ">", text: "*corpse" }] });
  });

  it("reads a shortened message type as the game does", () => {
    const text = 'MSGTYPE=s "a"\nMSGTYPE=no "b"\nMSGTYPE=more "c"';
    expect(settingsFrom(text)).toEqual({
      "message types": [
        { choice: "show", text: "a" },
        { choice: "hide", text: "b" },
        { choice: "stop", text: "c" },
      ],
    });
  });

  it("keeps a value that is only the start of a listed one", () => {
    expect(keptLinesFrom("OPTIONS=playmode:exp")).toEqual(["OPTIONS=playmode:exp"]);
  });

  it("reads a statement by the start of its name", () => {
    expect(settingsFrom('MSGTYPE=hide "You swap places*"\nBIND=v:loot')).toEqual({
      "message types": [{ choice: "hide", text: "You swap places*" }],
      "bind keys": [{ choice: "", text: "v:loot" }],
    });
  });
});

describe("settingsFrom an option with no value", () => {
  it("reads a name alone as the value the game takes it for", () => {
    const text = "OPTIONS=number_pad,msg_window,autounlock,statushilites";
    expect(settingsFrom(text)).toEqual({ number_pad: "1", msg_window: "f", autounlock: ["apply-key"], statushilites: "3" });
  });

  it("reads ! before a name as the value the game takes it for", () => {
    const text = "OPTIONS=!msg_window,!autounlock,!paranoid_confirmation,!runmode,!msghistory";
    expect(settingsFrom(text)).toEqual({ msg_window: "s", autounlock: [], paranoid_confirmation: [], runmode: "teleport", msghistory: "0" });
  });

  it("keeps a name alone or with ! where the game refuses it", () => {
    const text = "OPTIONS=!number_pad,runmode,!fruit";
    expect(keptLinesFrom(text)).toEqual(["OPTIONS=!fruit", "OPTIONS=runmode", "OPTIONS=!number_pad"]);
  });
});

describe("settingsFrom a statement", () => {
  it("reads a statement that sets the same thing as an option into the option's row", () => {
    const text = "NAME=Merlin\nROLE=Valkyrie\ndogname=Fang\ncatname=Morris";
    expect(settingsFrom(text)).toEqual({ name: "Merlin", role: "Valkyrie", dogname: "Fang", catname: "Morris" });
    expect(keptLinesFrom(text)).toEqual([]);
  });

  it("reads CHARACTER as ROLE", () => {
    expect(settingsFrom("CHARACTER=Wizard")).toEqual({ role: "Wizard" });
  });

  it("takes a statement's name shortened as far as the game does", () => {
    expect(settingsFrom("SYMB=S_golem:7")).toEqual({ SYMBOLS: [{ choice: "", text: "S_golem:7" }] });
    expect(keptLinesFrom("SYM=S_golem:7")).toEqual(["SYM=S_golem:7"]);
  });
});

describe("keptLinesFrom", () => {
  it("skips comments and blank lines", () => {
    expect(keptLinesFrom("# my options\n\n   \nOPTIONS=color")).toEqual([]);
  });

  it("keeps a statement the page has no control for", () => {
    const text = "CHOOSE=tty\nHACKDIR=C:\\nethack\nBOULDER=0\nWARNINGS=1 2 3 4 5 6";
    expect(keptLinesFrom(text)).toEqual(["CHOOSE=tty", "HACKDIR=C:\\nethack", "BOULDER=0", "WARNINGS=1 2 3 4 5 6"]);
    expect(settingsFrom(text)).toEqual({});
  });

  it("keeps one option of a line when its name or value is not on the page", () => {
    const text = "OPTIONS=color,!cond_nosuch,number_pad:9,pickup_types:$a,male,!fruit";
    expect(settingsFrom(text)).toEqual({ color: true });
    expect(keptLinesFrom(text)).toEqual(["OPTIONS=!fruit", "OPTIONS=male", "OPTIONS=pickup_types:$a", "OPTIONS=number_pad:9", "OPTIONS=!cond_nosuch"]);
  });

  it("keeps every line of a section, and reads the lines after the sections end", () => {
    const text = "[tty]\nOPTIONS=color\n# note\n[]\nOPTIONS=time";
    expect(keptLinesFrom(text)).toEqual(["[tty]", "OPTIONS=color", "[]"]);
    expect(settingsFrom(text)).toEqual({ time: true });
  });
});

describe("configFileLines", () => {
  it("writes the kept lines after the page's own, under a comment", () => {
    const lines = configFileLines({ color: true }, ["CHOOSE=tty"]);
    expect(lines).toEqual(["OPTIONS=color", "# Not supported here. Kept from imported config.", "CHOOSE=tty"]);
  });

  it("writes no comment when nothing is kept", () => {
    expect(configFileLines({ color: true }, [])).toEqual(["OPTIONS=color"]);
  });
});
