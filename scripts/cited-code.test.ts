import { describe, expect, it } from "vitest";
import { citedCode } from "./cited-code.ts";

const TRAP_C = `int
dotrap(int x)
{
    if (x)
        return 1;
    return 0;
}

static const struct trapname {
    const char *name;
} traps[] = {
    { "arrow" }, { "dart" },
};

#define TRAPPED(x) \\
    ((x) > 0)

int
untrap(void)
{
    return 2;
}
`;

describe("citedCode", () => {
  it("covers a function from its name to its closing brace", () => {
    const after = TRAP_C.replace("return 2;", "return 3;");

    expect(citedCode(after, "src/trap.c", "dotrap()")).toBe(citedCode(TRAP_C, "src/trap.c", "dotrap()"));
    expect(citedCode(after, "src/trap.c", "untrap()")).not.toBe(citedCode(TRAP_C, "src/trap.c", "untrap()"));
  });

  it("ignores comments and whitespace", () => {
    const after = TRAP_C.replace("    if (x)", "    /* checked */\n    if (x)  // now commented");

    expect(citedCode(after, "src/trap.c", "dotrap()")).toBe(citedCode(TRAP_C, "src/trap.c", "dotrap()"));
  });

  it("covers a table from its name to the end of its initializer", () => {
    const after = TRAP_C.replace('{ "dart" },', '{ "dart" }, { "rock" },');

    expect(citedCode(TRAP_C, "src/trap.c", "traps[]")).toBe('} traps[] = { { "arrow" }, { "dart" }, };');
    expect(citedCode(after, "src/trap.c", "traps[]")).not.toBe(citedCode(TRAP_C, "src/trap.c", "traps[]"));
  });

  it("covers the statement at a piece of its text and the block it opens", () => {
    expect(citedCode(TRAP_C, "src/trap.c", "if (x)")).toBe("if (x) return 1;");
    expect(citedCode(TRAP_C, "src/trap.c", "return 0;")).toBe("return 0;");
  });

  it("covers one entry of an indented table of macro calls", () => {
    const monsters = '    MON(NAM("troll"), S_TROLL,\n        LVL(7, 12)),\n    MON(NAM("ice troll"), S_TROLL,\n        LVL(9, 10)),\n';
    const after = "#define MON(nam, sym, lvl, extra)\n" + monsters.replace("LVL(9, 10)", "LVL(9, 11)");

    expect(citedCode(after, "include/monsters.h", 'MON(NAM("troll")')).toBe('MON(NAM("troll"), S_TROLL, LVL(7, 12)),');
    expect(citedCode(after, "include/monsters.h", 'MON(NAM("ice troll")')).not.toBe(citedCode(monsters, "include/monsters.h", 'MON(NAM("ice troll")'));
  });

  it("covers a macro and its continuation lines", () => {
    expect(citedCode(TRAP_C, "src/trap.c", "#define TRAPPED")).toBe("#define TRAPPED(x) \\ ((x) > 0)");
  });

  it("is null when the anchor is not in the file", () => {
    expect(citedCode(TRAP_C, "src/trap.c", "dosit()")).toBeNull();
  });

  it("covers the Guidebook section around a piece of its text", () => {
    const guidebook = '.\\" Guidebook 1.6\n.hn 2\nAutopickup\n.pg\nTurn it on.\n.hn 2\nMenu colors\n.pg\nRed.\n';
    const after = guidebook.replace("1.6", "1.7").replace("Red.", "Blue.");

    expect(citedCode(after, "doc/Guidebook.mn", "Turn it on")).toBe(".hn 2 Autopickup .pg Turn it on.");
    expect(citedCode(after, "doc/Guidebook.mn", "Menu colors")).not.toBe(citedCode(guidebook, "doc/Guidebook.mn", "Menu colors"));
  });

  it("covers the paragraph around a piece of a text file", () => {
    const history = "NetHack History\n\nBehold, mortal,\nthe origins.\n\nJay Fenlason wrote Hack.\n";

    expect(citedCode(history, "dat/history", "mortal")).toBe("Behold, mortal, the origins.");
  });

  it("compares a level file whole, without its comments", () => {
    const before = "-- NetHack 5.0 knox.lua 1.5\ndes.level_init()\n";
    const after = "-- NetHack 5.0 knox.lua 1.9\ndes.level_init()\n";

    expect(citedCode(after, "dat/knox.lua", "level_init")).toBe(citedCode(before, "dat/knox.lua", "level_init"));
    expect(citedCode(after + "des.exclusion()\n", "dat/knox.lua", "")).not.toBe(citedCode(before, "dat/knox.lua", ""));
  });
});
