import { itemMessages, messageLabel } from "./item-tells";
import { messageScore } from "./message-score";
import { itemNoteText, fullName, itemHref, isListedItem, OBJECTS } from "./objects";
import { MONSTERS, monsterHref } from "./monsters";
import { uniqueId } from "./page-dom";
import { PAGES, type Page } from "./pages";
import { roleHref, ROLES } from "./roles";
import { oneLine, slug } from "./text";

/** A page, one of its sections, or a row of a commands table */
interface Section {
  kind: "page" | "guide" | "command";
  title: string;
  href: string;
  /** The title of the page a section is on */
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
  let sectionHref = `#/${page.route}`;
  const sections: Section[] = [{ kind: "page", title: page.title, href: sectionHref, page: "", text: page.summary }];
  for (const element of template.content.querySelectorAll<HTMLElement>('h2, h3, table[data-index="cmd"]')) {
    if (element instanceof HTMLTableElement) {
      for (const row of element.tBodies[0].rows) {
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
    sections.push({ kind: "guide", title: element.textContent.trim(), href: sectionHref, page: page.title, text: oneLine(texts.join(" ")) });
  }
  return sections;
}

let sections: Section[] | null = null;

export interface SearchResult {
  kind: string;
  title: string;
  href: string;
  detail: string;
}

/** 0 when a word of the query is missing; higher the better the title fits */
function score(query: string, words: string[], title: string, extra: string): number {
  const lowerTitle = title.toLowerCase();
  const all = `${lowerTitle} ${extra.toLowerCase()}`;
  if (words.some((word) => !all.includes(word))) return 0;
  let points = 1;
  if (lowerTitle === query) points += 100;
  if (lowerTitle.startsWith(query)) points += 40;
  if (lowerTitle.includes(query)) points += 25;
  points += 10 * words.filter((word) => lowerTitle.includes(word)).length;
  return points;
}

function shortened(text: string): string {
  return text.length > 150 ? `${text.slice(0, 150).replace(/\s+\S*$/, "")}…` : text;
}

export function search(rawQuery: string, limit = 40): SearchResult[] {
  const query = rawQuery.trim().toLowerCase().replace(/\s+/g, " ");
  if (query.length < 2) return [];
  sections ??= PAGES.flatMap(pageSections);
  const words = query.split(" ");
  const scored: (SearchResult & { points: number })[] = [];
  const add = (points: number, bonus: number, result: SearchResult) => {
    if (points) scored.push({ ...result, points: points + bonus });
  };
  for (const object of OBJECTS) {
    if (!isListedItem(object) || object.class === "venom") continue;
    const note = itemNoteText(object);
    const look = object.look && !object.nameKnown ? `Looks like: ${object.look}. ` : "";
    add(score(query, words, fullName(object), object.look ?? ""), 3, {
      kind: object.class,
      title: fullName(object),
      href: itemHref(object),
      detail: `${look}Base price ${object.cost}${note ? `. ${note}` : ""}`,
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
      detail: `${monster.symbol}  ${monster.kind}, level ${monster.level}, speed ${monster.speed}`,
    });
  }
  for (const role of ROLES) {
    add(score(query, words, role.name, `role ${role.female ?? ""}`), 5, {
      kind: "role",
      title: role.name,
      href: roleHref(role),
      detail: "Starting kit, intrinsics, skills, quest",
    });
  }
  for (const section of sections) {
    add(score(query, words, section.title, section.text), section.kind === "page" ? 6 : 0, {
      kind: section.kind,
      title: section.title,
      href: section.href,
      detail: (section.page ? `${section.page}: ` : "") + shortened(section.text),
    });
  }
  scored.sort((a, b) => b.points - a.points || a.title.length - b.title.length);
  return scored.slice(0, limit).map(({ kind, title, href, detail }) => ({ kind, title, href, detail }));
}
