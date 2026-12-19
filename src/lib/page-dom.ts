// What a page needs once it is on screen and Svelte cannot know while rendering:
// ids for its headings and full addresses for in-page links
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
    else if (!heading.closest(".mcard, .no-id")) heading.id = uniqueId(slug(headingText(heading)), taken);
  }
}

/** The address of a section of the page at base */
export function sectionAddress(base: string, id: string): string {
  return `#/${base ? `${base}/` : ""}${id}`;
}

/** A page links to its own sections as href="#section"; the address needs the page in it */
export function resolveSectionLinks(view: HTMLElement, base: string): void {
  for (const anchor of view.querySelectorAll('a[href^="#"]')) {
    const href = anchor.getAttribute("href")!;
    if (href.charAt(1) !== "/" && href.length > 1) anchor.setAttribute("href", sectionAddress(base, href.slice(1)));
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

/** The page's h1 on a page with sections, then its section headings */
export function pinnableHeadings(view: HTMLElement): HTMLElement[] {
  const sections = sectionHeadings(view);
  const prose = view.querySelector(":scope > .prose");
  const title = prose ? view.querySelector<HTMLElement>(":scope > h1") : null;
  return title ? [title, ...sections] : sections;
}

function headingWithoutSourceMarks(heading: Element): Element {
  const copy = heading.cloneNode(true) as Element;
  for (const mark of copy.querySelectorAll(".src-mark")) mark.remove();
  return copy;
}

export function headingHtml(heading: Element): string {
  const copy = headingWithoutSourceMarks(heading);
  return copy.innerHTML;
}

function headingText(heading: Element): string {
  const copy = headingWithoutSourceMarks(heading);
  return copy.textContent;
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
    text: headingText(heading),
    sub: headingLevel(heading) === 3,
  }));
}

function tableHeadingHeight(target: HTMLElement): number {
  const tableHead = target.closest("table")?.tHead;
  return tableHead ? tableHead.offsetHeight : 0;
}

function scrollTopFor(target: HTMLElement, pinnedHeight: number): number {
  return target.getBoundingClientRect().top + window.scrollY - 12 - tableHeadingHeight(target) - pinnedHeight;
}

// On a narrow screen a table scrolls inside its wrapper, where scrolling the window leaves a far row hidden
function scrollTableWrapTo(target: HTMLElement): void {
  const wrap = target.closest(".table-wrap");
  if (!wrap) return;
  const targetTop = target.getBoundingClientRect().top;
  const wrapTop = wrap.getBoundingClientRect().top;
  wrap.scrollTop += targetTop - wrapTop - tableHeadingHeight(target);
}

/**
 * Shows the target under the pinned section headings and its table's sticky heading
 * @param pinnedHeight pixels of the window the pinned section headings cover above the target
 */
export function scrollToTarget(target: HTMLElement, pinnedHeight: number): void {
  scrollTableWrapTo(target);
  window.scrollTo(0, scrollTopFor(target, pinnedHeight));
}
