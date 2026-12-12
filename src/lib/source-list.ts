// The numbered Sources list at the foot of a page, and the marker each Sources line becomes.
// A Sources line is a <p class="src">: written in a page as plain references, or drawn by the Sources component.
// A line's number sits beside its section's heading, or in the line itself inside a table cell.
import { headingLevel, sectionAddress } from "./page-dom";
import { sourceLinks } from "./sources";

export function sourceEntryId(number: number): string {
  return `source-${number}`;
}

export function sourceMarkId(number: number): string {
  return `cite-${number}`;
}

/** The id at the end of a section address */
export function addressedId(address: string): string {
  return address.slice(address.lastIndexOf("/") + 1);
}

/** Turns each Sources line holding plain references into links */
function linkWrittenSources(view: HTMLElement): void {
  for (const line of view.querySelectorAll("p.src")) {
    if (line.firstElementChild) continue;
    const links = document.createElement("span");
    links.className = "src-links";
    sourceLinks(line.textContent).forEach((link, index) => {
      if (index) links.append(" · ");
      const anchor = document.createElement("a");
      anchor.href = link.href;
      anchor.target = "_blank";
      anchor.rel = "noopener";
      const label = link.code ? document.createElement("code") : anchor;
      label.textContent = link.label;
      if (link.code) anchor.append(label);
      links.append(anchor);
    });
    line.replaceChildren(links);
  }
}

function sourceMark(number: number, base: string): HTMLAnchorElement {
  const mark = document.createElement("a");
  mark.className = "src-mark";
  mark.id = sourceMarkId(number);
  mark.href = sectionAddress(base, sourceEntryId(number));
  mark.textContent = `[${number}]`;
  mark.setAttribute("aria-label", "Sources for this section");
  return mark;
}

function sourceEntry(line: HTMLElement, number: number, base: string): HTMLLIElement {
  const entry = document.createElement("li");
  entry.id = sourceEntryId(number);
  entry.tabIndex = -1;
  const back = document.createElement("a");
  back.className = "src-back";
  back.href = sectionAddress(base, sourceMarkId(number));
  back.textContent = "^";
  back.setAttribute("aria-label", "Back to the text");
  const links = line.querySelector(".src-links")!;
  entry.append(back, " ", links.cloneNode(true));
  return entry;
}

function sourceList(entries: HTMLLIElement[]): HTMLElement {
  const section = document.createElement("section");
  section.className = "sources";
  section.setAttribute("aria-labelledby", "source-list");
  const heading = document.createElement("h2");
  heading.id = "source-list";
  heading.textContent = "Sources";
  const list = document.createElement("ol");
  list.append(...entries);
  section.append(heading, list);
  return section;
}

/**
 * Numbers the page's Sources lines in page order, shows each as its number, and lists their links at the foot of the page.
 * Draws everything again each time it is called.
 * @param base the page's address, which the numbers and the list's back links point into
 */
export function renderSourceList(view: HTMLElement, base: string): void {
  for (const stale of view.querySelectorAll(".src-mark, .sources")) stale.remove();
  for (const moved of view.querySelectorAll(".src-moved")) moved.classList.remove("src-moved");
  linkWrittenSources(view);
  const lines = [...view.querySelectorAll<HTMLElement>("p.src")];
  if (!lines.length) return;
  const places = markPlaces(view, lines);
  places.sort(byHolderOrder);
  const entries = places.map((place, index) => sourceEntry(place.line, index + 1, base));
  places.forEach((place, index) => {
    place.holder.append(sourceMark(index + 1, base));
    if (place.holder !== place.line) place.line.classList.add("src-moved");
  });
  view.append(sourceList(entries));
}

interface MarkPlace {
  line: HTMLElement;
  /** The heading or line the number shows in */
  holder: HTMLElement;
}

function byHolderOrder(first: MarkPlace, second: MarkPlace): number {
  if (first.holder === second.holder) return 0;
  return precedes(first.holder, second.holder) ? -1 : 1;
}

/** Where each Sources line's number shows, with the lines in page order */
function markPlaces(view: HTMLElement, lines: HTMLElement[]): MarkPlace[] {
  const headings = pageHeadings(view);
  let previousLine: HTMLElement | null = null;
  return lines.map((line) => {
    if (line.closest("td")) return { line, holder: line };
    const heading = headingFor(line, previousLine, headings);
    previousLine = line;
    return { line, holder: heading ?? line };
  });
}

/** The page's headings without the copies pinned at the top of the window */
function pageHeadings(view: HTMLElement): HTMLElement[] {
  const headings = [...view.querySelectorAll<HTMLElement>("h2, h3, h4")];
  return headings.filter((heading) => !heading.closest('[aria-hidden="true"]'));
}

function precedes(first: Node, second: Node): boolean {
  return (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
}

/**
 * The heading a Sources line's number sits beside: the highest heading since the previous line,
 * else the last heading before it, else none
 */
function headingFor(line: HTMLElement, previousLine: HTMLElement | null, headings: HTMLElement[]): HTMLElement | null {
  const before = headings.filter((heading) => precedes(heading, line));
  const since = previousLine ? before.filter((heading) => precedes(previousLine, heading)) : before;
  if (!since.length) return before.at(-1) ?? null;
  const highestLevel = Math.min(...since.map(headingLevel));
  return since.find((heading) => headingLevel(heading) === highestLevel)!;
}

function holdsSourceLine(node: Node): boolean {
  return node instanceof Element && (node.matches(".src") || node.querySelector(".src") !== null);
}

/** Whether a change to the page added, removed, moved or rewrote a Sources line */
export function touchesSourceLine(record: MutationRecord): boolean {
  const target = record.target;
  const changed = target instanceof Element ? target : target.parentElement;
  if (changed?.closest(".src")) return true;
  const moved = [...record.addedNodes, ...record.removedNodes];
  return moved.some(holdsSourceLine);
}

/** The list entry a number points at, or the number a back link points at */
export function sourceLinkTarget(link: Element): HTMLElement | null {
  const address = link.getAttribute("href")!;
  return document.getElementById(addressedId(address));
}

/** Marks the entry or number just scrolled to, and puts the keyboard there */
export function arriveAtSource(view: HTMLElement, target: HTMLElement): void {
  for (const cited of view.querySelectorAll(".cited")) cited.classList.remove("cited");
  target.classList.add("cited");
  target.focus({ preventScroll: true });
}
