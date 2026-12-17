// Turns the Markdown in Claude's answers into HTML for the Ask box: paragraphs, lists, bold, italics and code.
// The text is escaped before any tag is added, so the answer can't put its own HTML on the page.

const BULLET = /^(\s*)[-*] (.*)$/;
const NUMBERED = /^(\s*)\d+[.)] (.*)$/;
const HEADING = /^#{1,6} (.*)$/;
const INDENTED = /^\s+\S/;

type ListTag = "ul" | "ol";

interface OpenList {
  tag: ListTag;
  indent: number;
}

interface ListItem {
  tag: ListTag;
  indent: number;
  text: string;
}

interface Rendering {
  html: string[];
  paragraph: string[];
  /** Outermost first */
  lists: OpenList[];
}

function escaped(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function inlineHtml(text: string): string {
  return escaped(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
}

function listItem(line: string): ListItem | null {
  const bullet = BULLET.exec(line);
  if (bullet) return { tag: "ul", indent: bullet[1].length, text: bullet[2] };
  const numbered = NUMBERED.exec(line);
  if (numbered) return { tag: "ol", indent: numbered[1].length, text: numbered[2] };
  return null;
}

function closeParagraph(rendering: Rendering): void {
  if (rendering.paragraph.length) rendering.html.push(`<p>${rendering.paragraph.join("<br>")}</p>`);
  rendering.paragraph = [];
}

/** Closes every open list indented at least this far */
function closeLists(rendering: Rendering, indent: number): void {
  let innermost = rendering.lists.at(-1);
  while (innermost && innermost.indent >= indent) {
    rendering.html.push(`</li></${innermost.tag}>`);
    rendering.lists.pop();
    innermost = rendering.lists.at(-1);
  }
}

function addListItem(rendering: Rendering, item: ListItem): void {
  closeParagraph(rendering);
  closeLists(rendering, item.indent + 1);
  const innermost = rendering.lists.at(-1);
  if (innermost && innermost.indent === item.indent && innermost.tag === item.tag) {
    rendering.html.push("</li><li>");
  } else {
    // The other kind of list at the same depth ends. A deeper item's list opens inside the item above it.
    if (innermost && innermost.indent === item.indent) closeLists(rendering, item.indent);
    rendering.html.push(`<${item.tag}><li>`);
    rendering.lists.push({ tag: item.tag, indent: item.indent });
  }
  rendering.html.push(inlineHtml(item.text));
}

function addLine(rendering: Rendering, line: string): void {
  const item = listItem(line);
  if (item) return addListItem(rendering, item);
  if (!line.trim()) {
    closeParagraph(rendering);
    closeLists(rendering, 0);
    return;
  }
  // An indented line under a list item continues it
  if (rendering.lists.length && INDENTED.test(line)) {
    rendering.html.push(` ${inlineHtml(line.trim())}`);
    return;
  }
  closeLists(rendering, 0);
  const heading = HEADING.exec(line);
  if (!heading) {
    rendering.paragraph.push(inlineHtml(line));
    return;
  }
  closeParagraph(rendering);
  rendering.html.push(`<p><strong>${inlineHtml(heading[1])}</strong></p>`);
}

export function markdownHtml(markdown: string): string {
  const rendering: Rendering = { html: [], paragraph: [], lists: [] };
  for (const line of markdown.split("\n")) addLine(rendering, line);
  closeParagraph(rendering);
  closeLists(rendering, 0);
  return rendering.html.join("");
}
