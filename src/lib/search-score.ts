import type { Tool } from "./tools";

/** 0 when a word of the query is missing; higher the better the title fits */
export function score(query: string, words: string[], title: string, extra: string): number {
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

/** A tool's best score with its title and each of its keywords taken as the title */
export function toolScore(query: string, words: string[], tool: Tool): number {
  const names = [tool.title, ...tool.keywords];
  const extra = `${names.join(" ")} ${tool.summary}`;
  const scores = names.map((name) => score(query, words, name, extra));
  return Math.max(...scores);
}
