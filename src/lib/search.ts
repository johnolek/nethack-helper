import { itemMessages, messageLabel } from "./item-tells";
import { messageScore } from "./message-score";
import { fullName, itemHref, isListedItem, itemSummary, OBJECTS } from "./objects";
import { MONSTERS, monsterHref, monsterSummary } from "./monsters";
import { uniqueId } from "./page-dom";
import { PAGES, type Page } from "./pages";
import { kindLists } from "./search-kinds";
import { score, toolScore } from "./search-score";
import { roleHref, ROLE_SUMMARY, ROLES } from "./roles";
import { oneLine, shortened, slug } from "./text";
import { isToolPath, toolHref, TOOLS } from "./tools";
import { wikiHref } from "./sources";
import wikiTitles from "../data/generated/wiki-titles.json";

/** A page, one of its sections, or a row of a commands table */
interface Section {
  kind: "page" | "guide" | "command";
  title: string;
  href: string;
  /** The title of the page a section is on, then the h2 above it when the section is an h3 */
  page: string;
  /** Text searched along with the title, and shown under it */
  text: string;
}

/** A page's markup without what only Svelte reads: its scripts and its self-closing component tags */
function pageMarkup(source: string): string {
  return source.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[A-Z]\w*\b[^>]*\/>/g, "");
}

function pageSections(page: Page): Section[] {
  const template = document.createElement("template");
  template.innerHTML = pageMarkup(page.source);
  const taken = new Set<string>();
  let h2Title = "";
  let sectionHref = `#/${page.route}`;
  // A tool's page is listed once, as the tool
  const sections: Section[] = isToolPath(page.route) ? [] : [{ kind: "page", title: page.title, href: sectionHref, page: "", text: page.summary }];
  for (const element of template.content.querySelectorAll<HTMLElement>('h2, h3, table[data-index="cmd"]')) {
    if (element instanceof HTMLTableElement) {
      for (const row of element.querySelectorAll<HTMLTableRowElement>("tbody tr")) {
        sections.push({ kind: "command", title: oneLine(row.cells[0].textContent), href: sectionHref, page: "", text: oneLine(row.cells[1].textContent) });
      }
      continue;
    }
    const id = element.id || uniqueId(slug(element.textContent), taken);
    taken.add(id);
    const texts: string[] = [];
    let next = element.nextElementSibling;
    while (next && !/^H[123]$/.test(next.tagName) && texts.join(" ").length < 400) {
      texts.push(next.textContent);
      next = next.nextElementSibling;
    }
    sectionHref = `#/${page.route}/${id}`;
    const title = element.textContent.trim();
    const isH2 = element.tagName === "H2";
    if (isH2) h2Title = title;
    const where = isH2 || !h2Title ? page.title : `${page.title} › ${h2Title}`;
    sections.push({ kind: "guide", title, href: sectionHref, page: where, text: oneLine(texts.join(" ")) });
  }
  return sections;
}

const SECTION_TEXT_LENGTH = 150;
const MOST_RESULTS = 40;
const MOST_WIKI_PAGES = 8;

let sections: Section[] | null = null;

export interface SearchResult {
  kind: string;
  title: string;
  href: string;
  detail: string;
}

/** The wiki has a page for most words, so its pages would fill a list that is not narrowed to them */
function withFewWikiPages<Result extends SearchResult>(sorted: Result[]): Result[] {
  const wikiPages = sorted.filter((result) => result.kind === "wiki");
  const leftOut = new Set(wikiPages.slice(MOST_WIKI_PAGES));
  return sorted.filter((result) => !leftOut.has(result));
}

export function search(rawQuery: string, kindKey = ""): SearchResult[] {
  const query = oneLine(rawQuery).toLowerCase();
  if (query.length < 2) return [];
  sections ??= PAGES.flatMap(pageSections);
  const words = query.split(" ");
  const scored: (SearchResult & { points: number })[] = [];
  const add = (points: number, bonus: number, result: SearchResult) => {
    if (points && kindLists(kindKey, result.kind)) scored.push({ ...result, points: points + bonus });
  };
  for (const object of OBJECTS) {
    if (!isListedItem(object) || object.class === "venom") continue;
    add(score(query, words, fullName(object), object.look ?? ""), 3, {
      kind: object.class,
      title: fullName(object),
      href: itemHref(object),
      detail: itemSummary(object),
    });
    for (const message of itemMessages(object)) {
      if (!message.msg) continue;
      const parts = [fullName(object), messageLabel(message)];
      if (message.what) parts.push(message.what);
      add(messageScore(query, message.msg), 0, {
        kind: "message",
        title: message.msg,
        href: itemHref(object),
        detail: parts.join(" · "),
      });
    }
  }
  for (const monster of MONSTERS) {
    add(score(query, words, monster.name, monster.kind), 2, {
      kind: "monster",
      title: monster.name,
      href: monsterHref(monster),
      detail: monsterSummary(monster),
    });
  }
  for (const role of ROLES) {
    add(score(query, words, role.name, `role ${role.female ?? ""}`), 5, {
      kind: "role",
      title: role.name,
      href: roleHref(role),
      detail: ROLE_SUMMARY,
    });
  }
  for (const tool of TOOLS) {
    add(toolScore(query, words, tool), 8, {
      kind: "site tool",
      title: tool.title,
      href: toolHref(tool),
      detail: tool.summary,
    });
  }
  for (const section of sections) {
    add(score(query, words, section.title, section.text), section.kind === "page" ? 6 : 0, {
      kind: section.kind,
      title: section.title,
      href: section.href,
      detail: (section.page ? `${section.page}: ` : "") + shortened(section.text, SECTION_TEXT_LENGTH),
    });
  }
  for (const title of wikiTitles) {
    // Below a site result that matches as well
    add(score(query, words, title, ""), -1, {
      kind: "wiki",
      title,
      href: wikiHref(title),
      detail: "Opens the NetHackWiki page in a new tab",
    });
  }
  scored.sort((a, b) => b.points - a.points || a.title.length - b.title.length);
  const listed = kindKey === "wiki" ? scored : withFewWikiPages(scored);
  return listed.slice(0, MOST_RESULTS).map(({ kind, title, href, detail }) => ({ kind, title, href, detail }));
}
