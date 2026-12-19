import { describe, expect, it } from "vitest";
import sourceLinks from "../src/data/generated/source-links.json" with { type: "json" };
import { isCodeReference, pageReferences, referenceAnchor } from "./source-files.ts";

describe("source-links.json", () => {
  // A difference means scripts/build-sources.ts has not been run since a Sources line changed
  it("has a line for each code reference the site cites with a function or a piece of text", () => {
    const cited = [...pageReferences().values()].flat();
    const anchored = cited.filter((reference) => isCodeReference(reference) && referenceAnchor(reference) !== "");
    const expected = [...new Set(anchored)].sort();
    const linked = Object.keys(sourceLinks.code).sort();
    expect(linked).toEqual(expected);
  });
});
