// A Sources line lists references joined by " · ". A reference is a NetHackWiki page title,
// optionally with "#Section", or a path in the NetHack source, optionally followed by a
// function ("src/uhitm.c passive()") or a piece of the file's text.
import type { EntrySource, SourceLinks } from "../data/game-data";
import sourceLinksJson from "../data/generated/source-links.json";
import { isCodeReference, referenceAnchor, referencePath, REFERENCE_SEPARATOR } from "./source-reference";

const LINKS: SourceLinks = sourceLinksJson;

export function codeHref(path: string, line?: number): string {
  return `${LINKS.repo}/blob/${LINKS.commit}/${path}${line ? `#L${line}` : ""}`;
}

export function wikiHref(reference: string): string {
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
  if (!isCodeReference(reference)) return { href: wikiHref(reference), label: reference.replace("#", " § "), code: false };
  const path = referencePath(reference);
  const anchor = referenceAnchor(reference);
  const label = anchor.endsWith("()") ? `${path} ${anchor}` : path;
  return { href: codeHref(path, LINKS.code[reference]), label, code: true };
}

export function sourceLinks(references: string): SourceLink[] {
  return references.split(REFERENCE_SEPARATOR).map((reference) => sourceLink(reference.trim()));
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
