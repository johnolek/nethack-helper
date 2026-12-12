import { expect, test } from "vitest";
import { slug } from "./text";
import { TOOLS } from "./tools";

const sources = import.meta.glob<string>("../pages/**/*.svelte", { eager: true, query: "?raw", import: "default" });

/** The ids the h2 and h3 headings written in a page get from their text */
function headingIds(route: string): string[] {
  const source = sources[`../pages/${route}.svelte`] ?? "";
  const headings = [...source.matchAll(/<h[23]>(.*?)<\/h[23]>/g)];
  return headings.map((heading) => slug(heading[1]));
}

/** Whether the address is a page, or a page and one of its headings */
function leadsSomewhere(path: string): boolean {
  if (`../pages/${path}.svelte` in sources) return true;
  const parts = path.split("/");
  const section = parts.pop()!;
  return headingIds(parts.join("/")).includes(section);
}

test("a heading's id is found from the page's source", () => {
  expect(headingIds("identify/spellbook")).toContain("before-you-use-it");
  expect(leadsSomewhere("identify/spellbook/before-you-use-it")).toBe(true);
  expect(leadsSomewhere("identify/spellbook/no-such-heading")).toBe(false);
});

test("every tool's address is a page or a heading on one", () => {
  const paths = TOOLS.flatMap((tool) => (tool.path ? [tool.path] : []));
  const dead = paths.filter((path) => !leadsSomewhere(path));
  expect(dead).toEqual([]);
});
