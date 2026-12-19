import { describe, expect, it } from "vitest";
import { references } from "./source-files.ts";

describe("references", () => {
  it("reads a Sources tag whose refs attribute is on its own line", () => {
    const component = '<Sources\n  refs="Elbereth · src/monmove.c onscary()"\n/>';
    expect(references(component)).toEqual(["Elbereth", "src/monmove.c onscary()"]);
  });
});
