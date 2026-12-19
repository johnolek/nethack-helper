// The hand-written pages in src/pages. A page's address is its path there: guide/dungeon.svelte is #/guide/dungeon.
import type { Component } from "svelte";

interface PageModule {
  default: Component;
  title: string;
  summary?: string;
}

const modules = import.meta.glob<PageModule>("../pages/**/*.svelte", { eager: true });
// A page's headings are read from its source text, since most pages are not on screen
const sources = import.meta.glob<string>("../pages/**/*.svelte", { eager: true, query: "?raw", import: "default" });

export interface Page {
  route: string;
  title: string;
  /** One line saying what the page covers */
  summary: string;
  component: Component;
  source: string;
}

export const PAGES: Page[] = Object.entries(modules).map(([path, module]) => ({
  route: path.replace("../pages/", "").replace(/\.svelte$/, ""),
  title: module.title,
  summary: module.summary ?? "",
  component: module.default,
  source: sources[path],
}));

export function pageAt(route: string): Page | null {
  return PAGES.find((page) => page.route === route) ?? null;
}
