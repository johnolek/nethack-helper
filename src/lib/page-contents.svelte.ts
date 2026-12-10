import type { ContentsEntry } from "./page-dom";

/** The sections of the page on screen, read from it once it is drawn */
export const pageContents: { base: string; entries: ContentsEntry[] } = $state({ base: "", entries: [] });
