import { describe, expect, it } from "vitest";
import { markdownHtml } from "./markdown";

describe("an answer's Markdown as HTML", () => {
  it("makes a paragraph of each block of lines, with line breaks inside it", () => {
    expect(markdownHtml("First line\nsecond line\n\nNext paragraph")).toBe("<p>First line<br>second line</p><p>Next paragraph</p>");
  });

  it("makes bulleted and numbered lists, with a deeper item in a list of its own", () => {
    expect(markdownHtml("- one\n- two\n  - inner\n- three")).toBe("<ul><li>one</li><li>two<ul><li>inner</li></ul></li><li>three</li></ul>");
    expect(markdownHtml("1. first\n2. second")).toBe("<ol><li>first</li><li>second</li></ol>");
  });

  it("ends a list at the next unindented line, and keeps an indented line in its item", () => {
    expect(markdownHtml("- item\n  more of it\nAfter")).toBe("<ul><li>item more of it</li></ul><p>After</p>");
  });

  it("shows bold, italics, code and headings", () => {
    expect(markdownHtml("**Eat** the *lichen* in `eat.c`")).toBe("<p><strong>Eat</strong> the <em>lichen</em> in <code>eat.c</code></p>");
    expect(markdownHtml("## Luck")).toBe("<p><strong>Luck</strong></p>");
  });

  it("shows HTML in the answer as text", () => {
    expect(markdownHtml("<script>alert(1)</script> & <b>x</b>")).toBe("<p>&lt;script&gt;alert(1)&lt;/script&gt; &amp; &lt;b&gt;x&lt;/b&gt;</p>");
  });
});
