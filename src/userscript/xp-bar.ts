// The status panel's Exp cell filled from the hero's level's threshold to the next level's
import { levelProgress, MAX_LEVEL, nextLevelAt } from "./experience";
import { isOn } from "./feature-switches";
import { experienceLevel, experiencePoints, statusCell } from "./hero";
import { ADDED, addStyles, FADE, FADE_KEYFRAMES, watchPage } from "./shared";

const COPY = {
  nextLevel: (level: number, points: number) => `${nextLevelAt(level) - points} more for level ${level + 1}`,
};

const FILLED = `${ADDED}-xp-fill`;
const TOP_LEVEL = `${FILLED}-top-level`;
const PROGRESS = `--${FILLED}-progress`;

// --badge is nethack.app's own. Its green and blue already mean HP and Pw.
// Negative margins keep the padded cell as wide as its grid column
const STYLES = `
.${FILLED} { position: relative; isolation: isolate; margin: 0 -3px; padding: 0 3px; }
.${FILLED}::before { content: ""; position: absolute; inset: 0; width: var(${PROGRESS}); background: #a371f7; z-index: -1; }
.${TOP_LEVEL}::before { background: var(--badge, #444); }
/* nethack.app's muted gray is unreadable on the fill. The HP and Pw bars' text has the panel's own color. */
.stats .${FILLED} .stat-label { color: inherit; }
@media (prefers-reduced-motion: no-preference) {
  .${FILLED}::before { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

function clearFill(cell: Element): void {
  if (!(cell instanceof HTMLElement)) return;
  cell.classList.remove(FILLED, TOP_LEVEL);
  cell.style.removeProperty(PROGRESS);
  cell.removeAttribute("title");
}

function showProgress(cell: HTMLElement, level: number, points: number): void {
  const width = `${Math.round(levelProgress(level, points) * 1000) / 10}%`;
  if (cell.style.getPropertyValue(PROGRESS) !== width) cell.style.setProperty(PROGRESS, width);
  if (!cell.classList.contains(FILLED)) cell.classList.add(FILLED);
  const topLevel = level >= MAX_LEVEL;
  if (cell.classList.contains(TOP_LEVEL) !== topLevel) cell.classList.toggle(TOP_LEVEL, topLevel);
  if (topLevel) {
    if (cell.hasAttribute("title")) cell.removeAttribute("title");
    return;
  }
  const wanted = COPY.nextLevel(level, points);
  if (cell.title !== wanted) cell.title = wanted;
}

/** Runs after every change to the page, its own included. It must change nothing once the fill is in order. */
function tidyFill(): void {
  const exp = statusCell("Exp");
  const level = experienceLevel();
  const points = experiencePoints();
  const shown = exp !== null && level !== null && points !== null && isOn("xpBar");
  for (const filled of document.querySelectorAll(`.${FILLED}`)) {
    if (!shown || filled !== exp) clearFill(filled);
  }
  if (shown) showProgress(exp, level, points);
}

export function startXpBar(): void {
  addStyles(STYLES);
  watchPage(tidyFill);
}
