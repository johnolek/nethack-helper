import { expect, test } from "vitest";
import { linkPageNames } from "./page-name-links.ts";

const LICHEN = '<a class="namelink" href="#/monster/lichen" data-tip="F  fungus or mold, level 0, speed 1">';

function linkedPage(source: string, ownHref: string | null = null): string {
  return linkPageNames(source, ownHref).code;
}

test("a name in a paragraph becomes a link with its summary", () => {
  expect(linkedPage("<p>A lichen sticks to you.</p>")).toBe(`<p>A ${LICHEN}lichen</a> sticks to you.</p>`);
});

test("only the first mention in a section links", () => {
  const source = "<h2>One</h2><p>A lichen. A lichen.</p><h2>Two</h2><p>A lichen.</p>";
  expect(linkedPage(source)).toBe(`<h2>One</h2><p>A ${LICHEN}lichen</a>. A lichen.</p><h2>Two</h2><p>A ${LICHEN}lichen</a>.</p>`);
});

test("a name already linked by hand in the section stays plain afterwards", () => {
  const source = '<p>See <a href="#/monster/lichen">this one</a>. A lichen.</p>';
  expect(linkedPage(source)).toBe(source);
});

test("headings, links, code, game messages, table headings and Sources lines stay plain", () => {
  const source = [
    "<h2>Lichen</h2>",
    '<p><a href="#x">lichen</a> <code>lichen</code> <span class="msg">The lichen touches you!</span></p>',
    "<table><thead><tr><th>lichen</th></tr></thead></table>",
    '<p class="src">Lichen · src/mon.c lichen</p>',
  ].join("\n");
  expect(linkedPage(source)).toBe(source);
});

test("the text a component wraps is linked", () => {
  expect(linkedPage("<GuidePage><p>A lichen.</p></GuidePage>")).toBe(`<GuidePage><p>A ${LICHEN}lichen</a>.</p></GuidePage>`);
});

test("the script and the attributes are left alone", () => {
  const source = '<script lang="ts">\n  export const title = "lichen";\n</script>\n<Tile name="lichen" /><p title="lichen">x</p>';
  expect(linkedPage(source)).toBe(source);
});

test("a role note leaves its own role plain", () => {
  expect(linkedPage("<p>A Wizard reads.</p>", "#/role/wizard")).toBe("<p>A Wizard reads.</p>");
});

test("a summary is written so Svelte reads it as plain text", () => {
  expect(linkedPage("<p>Pestilence rides.</p>")).toContain('data-tip="&amp;  major demon, level 30, speed 12"');
});
