/** What the Monsters list is filtered and sorted by */
export interface MonsterView {
  /** Text the name has to contain */
  q: string;
  /** The map symbols shown. Every symbol when empty. */
  syms: string[];
  show: string;
  /** The name of something a corpse gives for good, or "" for any monster */
  gift: string;
  /** The label of something its attacks do beyond damage, or "" for any monster */
  attack: string;
  /** A resistance it has, as the data names it, or "" for any monster */
  resists: string;
  sort: string;
}

/** Every monster, in the game's order */
export function defaultView(): MonsterView {
  return { q: "", syms: [], show: "all", gift: "", attack: "", resists: "", sort: "game" };
}

export function isDefaultView(view: MonsterView): boolean {
  const defaults = defaultView();
  if (view.syms.length) return false;
  return view.q === defaults.q && view.show === defaults.show && view.gift === defaults.gift && view.attack === defaults.attack && view.resists === defaults.resists && view.sort === defaults.sort;
}
