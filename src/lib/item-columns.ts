import { markerInk } from "./item-tells";
import type { Item, ItemClass } from "./objects";
import type { Column } from "./table";
import { percent } from "./text";

const ZAP_TYPES: Record<string, string> = { nodir: "no direction", immediate: "beam", ray: "ray" };

export function zapType(item: Item): string {
  return ZAP_TYPES[item.dir ?? ""] ?? "";
}

function nameColumn(label: string): Column<Item> {
  return { key: "name", label, cellClass: "name" };
}

const BASE: Column<Item> = { key: "cost", label: "Base", numeric: true };
const WEIGHT: Column<Item> = { key: "wt", label: "Weight", numeric: true };
const INK: Column<Item> = { key: "ink", label: "Marker ink", numeric: true, value: markerInk };
const LOOK: Column<Item> = { key: "desc", label: "Unidentified look", cellClass: "app", value: (item) => (item.kn === 0 ? item.desc : "") };

/** How often the item turns up, as its share of the items given. An item that is never random shows no number. */
export function chanceColumn(items: Item[]): Column<Item> {
  const total = items.reduce((sum, item) => sum + (item.prob ?? 0), 0);
  return {
    key: "prob",
    label: "How common",
    numeric: true,
    value: (item) => item.prob ?? 0,
    text: (item) => (item.prob ? percent((100 * item.prob) / total) : ""),
  };
}

function signed(value: number | undefined): string {
  if (!value) return "";
  return (value > 0 ? "+" : "") + value;
}

export function itemColumns(cls: ItemClass, items: Item[]): Column<Item>[] {
  const chance = chanceColumn(items);
  switch (cls) {
    case "scroll":
      return [nameColumn("Scroll"), BASE, chance, INK];
    case "potion":
      return [nameColumn("Potion"), BASE, chance];
    case "ring":
      return [nameColumn("Ring"), BASE, { key: "charged", label: "Has +/−", value: (item) => (item.charged ? "yes" : "") }];
    case "wand":
      return [nameColumn("Wand"), BASE, chance, { key: "dir", label: "Zap type", value: zapType }];
    case "spellbook":
      return [
        nameColumn("Spell"),
        { key: "level", label: "Level", numeric: true, value: (item) => item.level ?? 0, text: (item) => String(item.level || "–") },
        BASE,
        { key: "school", label: "School", value: (item) => (item.school === "none" ? "" : (item.school ?? "")) },
        chance,
        INK,
      ];
    case "amulet":
      return [nameColumn("Amulet"), BASE, chance];
    case "armor":
      return [nameColumn("Armor"), LOOK, { key: "slot", label: "Slot" }, { key: "ac", label: "AC", numeric: true }, { key: "mc", label: "MC", numeric: true }, WEIGHT, BASE];
    case "tool":
      return [nameColumn("Tool"), LOOK, WEIGHT, BASE, chance];
    case "weapon":
      return [
        nameColumn("Weapon"),
        LOOK,
        { key: "skill", label: "Skill" },
        { key: "sdam", label: "Damage (small / large)", numeric: true, text: (item) => `d${item.sdam} / d${item.ldam}` },
        { key: "hit", label: "To-hit", numeric: true, text: (item) => signed(item.hit) },
        { key: "big", label: "Hands", value: (item) => (item.big ? "two" : "") },
        WEIGHT,
        BASE,
        { key: "mat", label: "Made of" },
      ];
    case "food":
      return [
        nameColumn("Food"),
        { key: "nutr", label: "Nutrition", numeric: true },
        { key: "delay", label: "Turns to eat", numeric: true },
        { key: "np", label: "Per weight", numeric: true, value: (item) => (item.wt ? Math.round((10 * item.nutr!) / item.wt) / 10 : 0) },
        WEIGHT,
        BASE,
        chance,
      ];
    case "gem":
      return [nameColumn("Stone"), { key: "desc", label: "Looks like", cellClass: "app", value: (item) => item.desc ?? "" }, BASE, { key: "mohs", label: "Hardness", numeric: true }, WEIGHT, chance];
  }
}
