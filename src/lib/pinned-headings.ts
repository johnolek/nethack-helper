// Which section headings the bar at the top of the window holds

/** Where a section heading is on screen */
export interface HeadingPlace {
  /** 1 for an h1, 2 for an h2, 3 for an h3, 4 for an h4 */
  level: number;
  /** Pixels from the bar's top edge down to the heading's top edge */
  top: number;
}

/** One line of the bar. Its edges are in pixels below the bar's top edge. */
export interface PinnedLine {
  /** The level of the headings the line holds */
  level: number;
  /** Where a heading's top edge is while the line holds it */
  top: number;
  bottom: number;
}

/**
 * A line holds the last heading of its level to reach it.
 * It holds none while the heading that starts the next section is passing it.
 */
export function pinnedHeading<Place extends HeadingPlace>(places: Place[], line: PinnedLine): Place | undefined {
  const index = places.findLastIndex((place) => place.level === line.level && place.top <= line.top);
  if (index < 0) return undefined;
  const later = places.slice(index + 1);
  const nextSection = later.find((place) => place.level <= line.level);
  if (nextSection && nextSection.top <= line.bottom) return undefined;
  return places[index];
}

/**
 * The levels of the sections still open after these headings
 * @param levels the headings' levels in page order
 */
export function openSections(levels: number[]): number[] {
  let open: number[] = [];
  for (const level of levels) {
    const shallower = open.filter((openLevel) => openLevel < level);
    open = [...shallower, level];
  }
  return open;
}
