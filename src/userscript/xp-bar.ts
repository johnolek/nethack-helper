// An XP bar under the status panel's Pw bar, filled from the hero's level's threshold to the next level's
import { levelProgress, MAX_LEVEL, nextLevelAt } from "./experience";
import { isOn } from "./feature-switches";
import { experienceLevel, experiencePoints } from "./hero";
import { ADDED, addStyles, element, FADE, FADE_KEYFRAMES, scopeAll, scopeOf, watchPage } from "./shared";

const COPY = {
  label: "XP",
  points: (level: number, points: number) => (level >= MAX_LEVEL ? `${points}` : `${points}(${nextLevelAt(level)})`),
};

const BAR = `${ADDED}-xp-bar`;
const TOP_LEVEL = `${BAR}-top-level`;

// --badge and --muted are nethack.app's own. Its green and blue already mean HP and Pw.
const STYLES = `
.${BAR} .meter-fill { background: #a371f7; }
.${TOP_LEVEL} .meter-fill { background: var(--badge, #444); }
.${TOP_LEVEL} .meter-text { color: var(--muted, #9a9a9a); }
/* nethack.app's .top is 186px tall above 900px wide and clips the panel. The bar is a 15.4px line under a 3px gap. */
@media (min-width: 901px) {
  .top:has(.${BAR}) { height: calc(186px * var(--text-scale) + 15.4px * var(--text-scale) + 3px); }
}
@media (prefers-reduced-motion: no-preference) {
  .${BAR} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

function addBar(pw: Element): HTMLElement {
  const bar = element("div", `${ADDED} ${BAR} meter xp`, "");
  const track = element("div", "meter-bar", "");
  track.append(element("div", "meter-fill", ""), element("span", "meter-text", ""));
  bar.append(element("span", "meter-label", COPY.label), track);
  scopeAll(bar, scopeOf(pw));
  pw.after(bar);
  return bar;
}

function barAfter(pw: Element): HTMLElement {
  const next = pw.nextElementSibling;
  if (next instanceof HTMLElement && next.classList.contains(BAR)) return next;
  document.querySelector(`.${BAR}`)?.remove();
  return addBar(pw);
}

function showProgress(bar: HTMLElement, level: number, points: number): void {
  const fill = bar.querySelector(".meter-fill") as HTMLElement;
  const text = bar.querySelector(".meter-text") as HTMLElement;
  const width = `${Math.round(levelProgress(level, points) * 1000) / 10}%`;
  if (fill.style.width !== width) fill.style.width = width;
  const wanted = COPY.points(level, points);
  if (text.textContent !== wanted) text.textContent = wanted;
  bar.classList.toggle(TOP_LEVEL, level >= MAX_LEVEL);
}

/** Runs after every change to the page, its own included. It must change nothing once the bar is in order. */
function tidyBar(): void {
  const pw = document.querySelector(".stats .meter.pw");
  const level = experienceLevel();
  const points = experiencePoints();
  if (!pw || level === null || points === null || !isOn("xpBar")) {
    document.querySelector(`.${BAR}`)?.remove();
    return;
  }
  showProgress(barAfter(pw), level, points);
}

export function startXpBar(): void {
  addStyles(STYLES);
  watchPage(tidyBar);
}
