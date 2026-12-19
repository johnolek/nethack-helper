// nethack.app's Info menu and the text window it opens, stood in for in specs
// The markup follows App.vue, MenuBar.vue and dialogs/TextDialog.vue in nethack-web

export interface FakeGame {
  /** Each key the game took, in order */
  keys: string[];
  infoPresses: number;
}

interface FakeGameOptions {
  /** The lines of the window the Info menu's entry opens */
  lines: string[];
  windowNeverAppears?: boolean;
}

function app(): HTMLElement {
  return document.querySelector<HTMLElement>(".app")!;
}

function waitForCommand(): void {
  app().setAttribute("data-commanding", "true");
}

function closeWindow(backdrop: HTMLElement): void {
  backdrop.remove();
  setTimeout(waitForCommand, 0);
}

function textWindow(lines: string[]): HTMLElement {
  const backdrop = document.createElement("div");
  backdrop.className = "dialog-backdrop";
  backdrop.innerHTML = `<div class="dialog text-dialog" role="dialog"><pre class="text-body"></pre><div class="dialog-buttons"><button class="primary">OK</button></div></div>`;
  const body = backdrop.querySelector(".text-body")!;
  for (const line of lines) {
    const row = document.createElement("div");
    row.textContent = line;
    body.append(row);
  }
  const ok = backdrop.querySelector<HTMLButtonElement>("button.primary")!;
  ok.addEventListener("click", () => closeWindow(backdrop));
  return backdrop;
}

function runEntry(list: HTMLElement, options: FakeGameOptions): void {
  list.remove();
  if (options.windowNeverAppears) return;
  app().removeAttribute("data-commanding");
  const backdrop = textWindow(options.lines);
  setTimeout(() => app().append(backdrop), 0);
}

function menuList(options: FakeGameOptions): HTMLElement {
  const list = document.createElement("div");
  list.className = "menubar-list";
  list.innerHTML = `<button><span><span class="menubar-check"></span>Discoveries</span><span class="menubar-key">\\</span></button>`;
  const entry = list.querySelector("button")!;
  entry.addEventListener("click", () => runEntry(list, options));
  return list;
}

function toggleMenu(game: FakeGame, options: FakeGameOptions): void {
  game.infoPresses += 1;
  const menu = document.querySelector(".menubar-menu")!;
  const open = menu.querySelector(".menubar-list");
  if (open) open.remove();
  else menu.append(menuList(options));
}

/** Replaces the page with the game waiting for a command */
export function startFakeGame(options: FakeGameOptions): FakeGame {
  const game: FakeGame = { keys: [], infoPresses: 0 };
  document.body.innerHTML = `<div class="app" data-commanding="true"><nav class="menubar" role="menubar"><div class="menubar-menu"><button class="menubar-title">Info</button></div></nav></div>`;
  const title = document.querySelector(".menubar-title")!;
  title.addEventListener("mousedown", () => toggleMenu(game, options));
  window.addEventListener("keydown", (event) => game.keys.push(event.key));
  return game;
}
