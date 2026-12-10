// A Sources line lists references joined by " · ". A reference is a NetHackWiki page title,
// optionally with "#Section", or a path in the NetHack source, optionally followed by a
// function ("src/uhitm.c passive()") or a piece of the file's text.
import sourceLinksJson from "../data/generated/source-links.json";

interface EntrySource {
  /** The line of the entry in objects.h or monsters.h */
  line?: number;
  /** The wiki page with the entry's name, when there is one */
  wiki?: string;
}

interface SourceLinks {
  repo: string;
  commit: string;
  wiki: string;
  /** The line each code reference points at */
  code: Record<string, number>;
  monsters: Record<string, EntrySource>;
  objects: Record<string, EntrySource>;
}

const LINKS: SourceLinks = sourceLinksJson;

const CODE_REFERENCE = /^(src|include|dat|doc|win|util|sys)\//;

export function codeHref(path: string, line?: number): string {
  return `${LINKS.repo}/blob/${LINKS.commit}/${path}${line ? `#L${line}` : ""}`;
}

function wikiHref(reference: string): string {
  const [page, section] = reference.split("#");
  const pagePart = encodeURIComponent(page.replace(/ /g, "_"));
  const sectionPart = section ? `#${encodeURIComponent(section.replace(/ /g, "_"))}` : "";
  return LINKS.wiki + pagePart + sectionPart;
}

export interface SourceLink {
  href: string;
  label: string;
  /** Shown as code: a path in the NetHack source */
  code: boolean;
}

function sourceLink(reference: string): SourceLink {
  if (!CODE_REFERENCE.test(reference)) return { href: wikiHref(reference), label: reference.replace("#", " § "), code: false };
  const path = reference.split(" ")[0];
  const anchor = reference.slice(path.length + 1);
  const label = anchor.endsWith("()") ? `${path} ${anchor}` : path;
  return { href: codeHref(path, LINKS.code[reference]), label, code: true };
}

export function sourceLinks(references: string): SourceLink[] {
  return references.split(" · ").map((reference) => sourceLink(reference.trim()));
}

/** The links for a generated entry: its wiki page, its line in the header, then the references of its note */
function entryLinks(entry: EntrySource, path: string, noteReferences: string | undefined): SourceLink[] {
  const links: SourceLink[] = [];
  if (entry.wiki) links.push({ href: wikiHref(entry.wiki), label: entry.wiki, code: false });
  links.push({ href: codeHref(path, entry.line), label: path, code: true });
  if (noteReferences) links.push(...sourceLinks(noteReferences));
  return links;
}

export function objectLinks(itemClass: string, name: string, noteReferences?: string): SourceLink[] {
  return entryLinks(LINKS.objects[`${itemClass}/${name}`] ?? {}, "include/objects.h", noteReferences);
}

export function monsterLinks(id: string, noteReferences?: string): SourceLink[] {
  return entryLinks(LINKS.monsters[id] ?? {}, "include/monsters.h", noteReferences);
}
