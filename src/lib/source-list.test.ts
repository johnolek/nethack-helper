import { describe, expect, it } from "vitest";
import { sectionAddress } from "./page-dom";
import { addressedId, sourceEntryId, sourceMarkId } from "./source-list";

describe("sectionAddress", () => {
  it("puts the section after the page's address", () => {
    expect(sectionAddress("guide/survival", "eating")).toBe("#/guide/survival/eating");
  });

  it("has no page part on the start page", () => {
    expect(sectionAddress("", "eating")).toBe("#/eating");
  });
});

describe("a Sources number and its list entry", () => {
  it("have different ids for the same number", () => {
    expect(sourceMarkId(3)).toBe("cite-3");
    expect(sourceEntryId(3)).toBe("source-3");
  });

  it("are found again from the address that points at them", () => {
    const entryAddress = sectionAddress("monster/cockatrice", sourceEntryId(12));
    const markAddress = sectionAddress("monster/cockatrice", sourceMarkId(12));
    expect(addressedId(entryAddress)).toBe("source-12");
    expect(addressedId(markAddress)).toBe("cite-12");
  });
});
