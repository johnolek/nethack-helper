// Rewrites a hand-written page's source so the first mention of a name in each section is a link.
// It runs when the site is built, so text drawn by a component is never touched.
import MagicString from "magic-string";
import { parse, type AST } from "svelte/compiler";
import { nameMatches, type NameLink } from "./name-links.ts";

// Text inside these is a control, a heading, a link already, or something the game prints
const UNLINKED_TAGS = new Set(["a", "h1", "h2", "h3", "h4", "code", "kbd", "pre", "th", "button", "label", "option", "summary", "script", "style"]);
// A Sources line is turned into links in the browser, and only while it holds plain text
const UNLINKED_CLASSES = ["src", "msg"];
const SECTION_TAGS = new Set(["h2", "h3"]);

type Node = AST.Fragment["nodes"][number];

function staticAttribute(element: AST.RegularElement, name: string): string {
  for (const attribute of element.attributes) {
    if (attribute.type !== "Attribute" || attribute.name !== name || !Array.isArray(attribute.value)) continue;
    const first = attribute.value[0];
    if (first?.type === "Text") return first.data;
  }
  return "";
}

function isUnlinked(element: AST.RegularElement): boolean {
  if (UNLINKED_TAGS.has(element.name)) return true;
  const classes = staticAttribute(element, "class").split(/\s+/);
  return UNLINKED_CLASSES.some((name) => classes.includes(name));
}

function attributeText(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll("{", "&#123;");
}

function anchorStart(link: NameLink): string {
  return `<a class="namelink" href="${link.href}" data-tip="${attributeText(link.tip)}">`;
}

/** The fragments a block or component holds: an if's two branches, an each's body and so on */
function childFragments(node: Node): AST.Fragment[] {
  const fragments: AST.Fragment[] = [];
  for (const value of Object.values(node)) {
    if (value && typeof value === "object" && (value as AST.Fragment).type === "Fragment") fragments.push(value as AST.Fragment);
  }
  return fragments;
}

/**
 * @param source A page's or a role note's Svelte source
 * @param ownHref The address the source is shown at when a name can link there, which then stays plain
 */
export function linkPageNames(source: string, ownHref: string | null): { code: string; map: ReturnType<MagicString["generateMap"]> } {
  const root = parse(source, { modern: true });
  const output = new MagicString(source);
  // The addresses already linked in the section being read
  const linked = new Set<string>();

  function read(fragment: AST.Fragment, unlinked: boolean): void {
    for (const node of fragment.nodes) {
      if (node.type === "Text") {
        if (!unlinked) linkText(node);
        continue;
      }
      if (node.type !== "RegularElement") {
        for (const child of childFragments(node)) read(child, unlinked);
        continue;
      }
      if (SECTION_TAGS.has(node.name)) linked.clear();
      if (node.name === "a") linked.add(staticAttribute(node, "href"));
      read(node.fragment, unlinked || isUnlinked(node));
    }
  }

  function linkText(text: AST.Text): void {
    for (const match of nameMatches(text.raw)) {
      const href = match.link.href;
      if (href === ownHref || linked.has(href)) continue;
      linked.add(href);
      output.appendLeft(text.start + match.start, anchorStart(match.link));
      output.appendRight(text.start + match.end, "</a>");
    }
  }

  read(root.fragment, false);
  return { code: output.toString(), map: output.generateMap({ hires: true }) };
}
