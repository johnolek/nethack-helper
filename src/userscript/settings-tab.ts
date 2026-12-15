// A Pocket NetHack tab in nethack.app's settings panel, and a button beside the gear that opens the panel on that tab
import { isOn, setOn, type Feature } from "./feature-switches";
import { ADDED, addStyles, element, watchPage } from "./shared";
import { shortcutButton } from "./shortcut-button";
import type { ShortcutName } from "./shortcut-settings";

const COPY = {
  opener: "Pocket NetHack settings",
  tab: "Pocket NetHack",
  messages: "Message feed",
  inventory: "Items",
  discoveries: "Discoveries",
  shortcuts: "Keyboard shortcuts",
  switches: {
    monsterNames: "Link monster names",
    corpseNotes: "Show notes about corpse effects",
    itemMessageNotes: "Display item names that can be determined by feed messages",
    inventoryOdds: "Add ? button to see what an item might be",
    inventoryWeights: "Show weights and capacity",
    inventorySlots: "Show free inventory slots",
    discoveriesButton: "Add button to analyze all items in the discoveries tab",
    discoveriesFilter: "Allow filtering the discoveries list",
    searchShortcut: "Search",
    newestNameShortcut: "Open the most recently linked thing from the feed",
  } satisfies Record<Feature, string>,
};

const OPENER = `${ADDED}-settings-opener`;
const TAB = `${ADDED}-settings-tab`;
const SECTION = `${ADDED}-settings-section`;
const TAB_ID = "settings-tab-pocket-nethack";
const SECTION_ID = "settings-pocket-nethack";

// The site's ? mark, drawn like the gear beside it
const LOGO = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><text x="8" y="13" text-anchor="middle" font-family="Menlo, DejaVu Sans Mono, Consolas, monospace" font-weight="700" font-size="15" fill="currentColor">?</text></svg>`;

// While this tab is chosen, these hide the section SettingsPanel.vue still shows and its mark on its own tab.
// v-show puts display in an inline style, which only !important overrides.
const STYLES = `
.settings-panel:has(.${TAB}[aria-selected="true"]) > .settings-tab:not(.${SECTION}) { display: none !important; }
.settings-panel:has(.${TAB}[aria-selected="true"]) .settings-tabs button[aria-selected="true"]:not(.${TAB}) {
  background: none !important; border-color: transparent !important;
}
.${SECTION}[hidden] { display: none !important; }
.settings-panel .${SECTION} .settings-volume { grid-template-columns: 1fr 8em; }
`;

const TAB_KEYS = ["ArrowLeft", "ArrowRight", "Home", "End"];

let tabChosen = false;
// The next panel to open starts on this tab
let openingOnTab = false;

/** The data-v- attribute Vue gives each element of a component that has scoped styles */
function scopeOf(component: Element): string | null {
  return component.getAttributeNames().find((name) => name.startsWith("data-v-")) ?? null;
}

/** Elements carrying the component's data-v- attribute take its scoped styles */
function scopeAll(root: Element, scope: string | null): void {
  if (!scope) return;
  for (const added of [root, ...root.querySelectorAll("*")]) added.setAttribute(scope, "");
}

function focusTab(): void {
  document.querySelector<HTMLElement>(`.${TAB}`)?.focus();
}

function openOnTab(gear: HTMLButtonElement): void {
  openingOnTab = true;
  gear.click();
  // Vue mounts the panel and focuses its own chosen tab in microtasks after the click. A timer runs after those.
  setTimeout(focusTab);
}

function addOpener(gear: HTMLButtonElement): void {
  const opener = element("button", `${gear.className} ${ADDED} ${OPENER}`, "");
  opener.type = "button";
  opener.title = COPY.opener;
  opener.setAttribute("aria-label", COPY.opener);
  opener.innerHTML = LOGO;
  opener.disabled = gear.disabled;
  scopeAll(opener, scopeOf(gear));
  opener.addEventListener("click", () => openOnTab(gear));
  gear.after(opener);
  // Vue turns the gear off while the game asks a question. The page watcher doesn't see attribute changes.
  new MutationObserver(() => (opener.disabled = gear.disabled)).observe(gear, { attributes: true, attributeFilter: ["disabled"] });
}

function tidyOpener(): void {
  const gear = document.querySelector<HTMLButtonElement>('button.map-button[aria-label="Settings"]');
  for (const opener of document.querySelectorAll(`.${OPENER}`)) {
    if (opener.previousElementSibling !== gear) opener.remove();
  }
  if (gear && !gear.nextElementSibling?.classList.contains(OPENER)) addOpener(gear);
}

function featureSwitch(feature: Feature): HTMLLabelElement {
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = isOn(feature);
  box.addEventListener("change", () => setOn(feature, box.checked));
  const label = element("label", "settings-choice", "");
  label.append(box, COPY.switches[feature]);
  return label;
}

function shortcutRow(feature: Feature, name: ShortcutName): HTMLElement {
  const row = element("div", "settings-volume", "");
  row.append(featureSwitch(feature), shortcutButton(name));
  return row;
}

function fieldset(legend: string, rows: HTMLElement[]): HTMLFieldSetElement {
  const built = document.createElement("fieldset");
  built.append(element("legend", "", legend), ...rows);
  return built;
}

function tabButton(): HTMLButtonElement {
  const tab = element("button", `${ADDED} ${TAB}`, COPY.tab);
  tab.type = "button";
  tab.id = TAB_ID;
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", SECTION_ID);
  return tab;
}

function tabSection(): HTMLElement {
  const section = element("section", `${ADDED} settings-tab ${SECTION}`, "");
  section.id = SECTION_ID;
  section.setAttribute("role", "tabpanel");
  section.setAttribute("aria-labelledby", TAB_ID);
  section.append(
    fieldset(COPY.messages, [featureSwitch("monsterNames"), featureSwitch("corpseNotes"), featureSwitch("itemMessageNotes")]),
    fieldset(COPY.inventory, [featureSwitch("inventoryOdds"), featureSwitch("inventoryWeights"), featureSwitch("inventorySlots")]),
    fieldset(COPY.discoveries, [featureSwitch("discoveriesButton"), featureSwitch("discoveriesFilter")]),
    fieldset(COPY.shortcuts, [shortcutRow("searchShortcut", "search"), shortcutRow("newestNameShortcut", "newestName")]),
  );
  return section;
}

function addTab(panel: Element, tabs: Element): void {
  const scope = scopeOf(panel);
  const tab = tabButton();
  const section = tabSection();
  scopeAll(tab, scope);
  scopeAll(section, scope);
  tabs.append(tab);
  panel.append(section);
  tabChosen = openingOnTab;
  openingOnTab = false;
}

function showChosen(panel: Element): void {
  const tab = panel.querySelector<HTMLElement>(`.${TAB}`);
  const section = panel.querySelector<HTMLElement>(`.${SECTION}`);
  if (!tab || !section) return;
  tab.setAttribute("aria-selected", String(tabChosen));
  tab.tabIndex = tabChosen ? 0 : -1;
  section.hidden = !tabChosen;
}

/** Runs after every change to the page. The panel is built anew each time it opens. */
function tidyPanel(): void {
  const tabs = document.querySelector(".settings-panel > .settings-tabs");
  const panel = tabs?.parentElement;
  if (!tabs || !panel) return;
  if (!tabs.querySelector(`.${TAB}`)) addTab(panel, tabs);
  showChosen(panel);
}

function tidySettings(): void {
  tidyOpener();
  tidyPanel();
}

function chooseClickedTab(event: MouseEvent): void {
  const tab = event.target instanceof Element ? event.target.closest(".settings-tabs [role=tab]") : null;
  if (!tab) return;
  tabChosen = tab.classList.contains(TAB);
  tidyPanel();
}

/** The panel moves to the next of its own tabs, counting from the one it still has chosen */
function leaveTabOnArrow(event: KeyboardEvent): void {
  if (!tabChosen || !TAB_KEYS.includes(event.key)) return;
  const onTab = event.target instanceof Element && event.target.closest(".settings-tabs [role=tab]");
  if (!onTab) return;
  tabChosen = false;
  tidyPanel();
}

export function startSettingsTab(): void {
  addStyles(STYLES);
  watchPage(tidySettings);
  document.addEventListener("click", chooseClickedTab);
  window.addEventListener("keydown", leaveTabOnArrow, true);
}
