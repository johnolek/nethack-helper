<script lang="ts">
  // Holds copies of the page's h1 and the current section's h2, h3 and h4 at the top of the window.
  // position: sticky on the page's own headings would leave an h3 stuck under the next h2, because the headings are siblings.
  import { headingHtml, headingLevel, pinnableHeadings } from "../lib/page-dom";
  import { openSections, pinnedHeading, type HeadingPlace, type PinnedLine } from "../lib/pinned-headings";

  interface SectionPlace extends HeadingPlace {
    heading: HTMLElement;
  }

  let bar: HTMLElement;
  let h1Line: HTMLElement;
  let h2Line: HTMLElement;
  let h3Line: HTMLElement;
  let h4Line: HTMLElement;
  let pinnedH1: HTMLElement | undefined = $state.raw();
  let pinnedH2: HTMLElement | undefined = $state.raw();
  let pinnedH3: HTMLElement | undefined = $state.raw();
  let pinnedH4: HTMLElement | undefined = $state.raw();

  /** Reads from the page which headings have been scrolled past */
  export function update(): void {
    const barTop = bar.getBoundingClientRect().top;
    const headings = pinnableHeadings(bar.parentElement!);
    const places = headings.map((heading) => ({
      heading,
      level: headingLevel(heading),
      top: heading.getBoundingClientRect().top - barTop,
    }));
    pinnedH1 = headingHeldBy(h1Line, places);
    pinnedH2 = headingHeldBy(h2Line, places);
    pinnedH3 = headingHeldBy(h3Line, places);
    pinnedH4 = headingHeldBy(h4Line, places);
  }

  /** The height of the search bar plus the bar's lines for the sections the target is inside */
  export function heightAbove(target: HTMLElement): number {
    const headings = pinnableHeadings(bar.parentElement!);
    const above = headings.filter((heading) => heading !== target && heading.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING);
    const levelsAbove = above.map(headingLevel);
    // a heading is inside the sections shallower than itself
    const ownLevel = headings.includes(target) ? headingLevel(target) : Infinity;
    const levels = openSections(levelsAbove).filter((level) => level < ownLevel);
    const lines = [h1Line, h2Line, h3Line, h4Line].map(lineOf);
    const linesAbove = lines.filter((line) => levels.includes(line.level));
    const bottoms = linesAbove.map((line) => line.bottom);
    const searchBarHeight = parseFloat(getComputedStyle(bar).top);
    return searchBarHeight + Math.max(0, ...bottoms);
  }

  function headingHeldBy(lineElement: HTMLElement, places: SectionPlace[]): HTMLElement | undefined {
    const line = lineOf(lineElement);
    const place = pinnedHeading(places, line);
    return place?.heading;
  }

  function lineOf(lineElement: HTMLElement): PinnedLine {
    const barTop = bar.getBoundingClientRect().top;
    const edges = lineElement.getBoundingClientRect();
    const paddingTop = parseFloat(getComputedStyle(lineElement).paddingTop);
    return {
      level: headingLevel(lineElement),
      top: edges.top - barTop + paddingTop,
      bottom: edges.bottom - barTop,
    };
  }
</script>

<svelte:window onscroll={update} onresize={update} />

<div class="pinned" aria-hidden="true" bind:this={bar}>
  <h1 class={["no-id", { shown: pinnedH1 }]} bind:this={h1Line}>{@html pinnedH1 ? headingHtml(pinnedH1) : ""}</h1>
  <h2 class={["no-id", { shown: pinnedH2 }]} bind:this={h2Line}>{@html pinnedH2 ? headingHtml(pinnedH2) : ""}</h2>
  <h3 class={["no-id", { shown: pinnedH3 }]} bind:this={h3Line}>{@html pinnedH3 ? headingHtml(pinnedH3) : ""}</h3>
  <h4 class={["no-id", { shown: pinnedH4 }]} bind:this={h4Line}>{@html pinnedH4 ? headingHtml(pinnedH4) : ""}</h4>
</div>

<style>
  /* height 0 keeps the page's text in place when a line shows */
  .pinned { position: sticky; top: var(--search-bar-height); z-index: 6; height: 0; max-width: none; margin: 0 calc(-1 * var(--gutter)); }
  h1, h2, h3, h4 {
    visibility: hidden; margin: 0; background: var(--bg); border-bottom: 1px solid var(--rule-hi);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  h1 { height: var(--pinned-h1-height); padding: 0.3rem var(--gutter) 0; font-size: 1.08rem; }
  /* a role's 48px tiles don't fit in the line */
  h1 :global(.tile) { display: none; }
  h2 { height: var(--pinned-h2-height); padding: 0.3rem var(--gutter) 0; }
  h3 { height: var(--pinned-h3-height); padding: 0.1rem var(--gutter) 0; }
  h4 { height: var(--pinned-h4-height); padding: 0.1rem var(--gutter) 0; }
  .shown { visibility: visible; }
  /* only the lowest line showing has a rule under it */
  h1:has(+ .shown), h2:has(+ .shown), h3:has(+ .shown) { border-bottom-color: var(--bg); }

  @media (max-width: 600px), (max-height: 500px) {
    h1, h2 { font-size: 0.92rem; }
    h3 { font-size: 0.84rem; }
    h4 { font-size: 0.8rem; }
  }

  @media print {
    .pinned { display: none; }
  }
</style>
