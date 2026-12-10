// What a page needs once it is on screen and Svelte cannot know while rendering:
// ids for its headings, links for the Sources lines written as text, and full addresses for in-page links
import { sourceLinks } from "./sources";
import { slug } from "./text";

/** The first of base, base-2, base-3… not yet taken. Takes it. */
export function uniqueId(base: string, taken: Set<string>): string {
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

/**
 * Gives every h2 and h3 an id made from its text, so an address can end in a section.
 * A heading with the class no-id is left alone: one drawn by a component, which search does not
 * know about and which must not take an id from a heading written in a page.
 */
export function assignHeadingIds(view: HTMLElement): void {
  const taken = new Set<string>();
  for (const heading of view.querySelectorAll("h2, h3")) {
    if (heading.id) taken.add(heading.id);
    else if (!heading.closest(".mcard, .no-id")) heading.id = uniqueId(slug(heading.textContent), taken);
  }
}

/** Turns each <p class="src"> holding plain references into links */
export function linkSources(view: HTMLElement): void {
  for (const paragraph of view.querySelectorAll("p.src")) {
    if (paragraph.firstElementChild) continue;
    const links = sourceLinks(paragraph.textContent);
    paragraph.textContent = "Sources: ";
    links.forEach((link, index) => {
      if (index) paragraph.append(" · ");
      const anchor = document.createElement("a");
      anchor.href = link.href;
      anchor.target = "_blank";
      anchor.rel = "noopener";
      const label = link.code ? document.createElement("code") : anchor;
      label.textContent = link.label;
      if (link.code) anchor.append(label);
      paragraph.append(anchor);
    });
  }
}

/** A page links to its own sections as href="#section"; the address needs the page in it */
export function resolveSectionLinks(view: HTMLElement, base: string): void {
  for (const anchor of view.querySelectorAll('a[href^="#"]')) {
    const href = anchor.getAttribute("href")!;
    if (href.charAt(1) !== "/" && href.length > 1) anchor.setAttribute("href", `#/${base ? `${base}/` : ""}${href.slice(1)}`);
  }
}

export interface ContentsEntry {
  id: string;
  text: string;
  /** An h3, listed under the h2 before it */
  sub: boolean;
}

export function sectionHeadings(view: HTMLElement): HTMLElement[] {
  return [...view.querySelectorAll<HTMLElement>(".prose > h2, .prose > h3, .prose > h4")];
}

export function headingLevel(heading: HTMLElement): number {
  return Number(heading.tagName.charAt(1));
}

/** The page's sections, or none when it has fewer than four h2 headings */
export function contentsEntries(view: HTMLElement): ContentsEntry[] {
  if (view.querySelectorAll(".prose > h2").length < 4) return [];
  const listed = sectionHeadings(view).filter((heading) => headingLevel(heading) < 4);
  return listed.map((heading) => ({
    id: heading.id,
    text: heading.textContent,
    sub: headingLevel(heading) === 3,
  }));
}

/**
 * The scroll position that shows the target under the pinned section headings and its table's sticky heading
 * @param pinnedHeight pixels of the window the pinned section headings cover above the target
 */
export function scrollTopFor(target: HTMLElement, pinnedHeight: number): number {
  const tableHead = target.closest("table")?.tHead;
  const headingHeight = tableHead ? tableHead.offsetHeight : 0;
  return target.getBoundingClientRect().top + window.scrollY - 12 - headingHeight - pinnedHeight;
}
