import { markerInk } from "./item-tells";
import type { Item, ItemClass } from "./objects";
import type { Column } from "./table";
import { percent } from "./text";

const ZAP_TYPES: Record<string, string> = { nodir: "no direction", immediate: "beam", ray: "ray" };

export function zapType(item: Item): string {
  return ZAP_TYPES[item.direction ?? ""] ?? "";
}

function nameColumn(label: string): Column<Item> {
  return { key: "name", label, cellClass: "name" };
}

const BASE: Column<Item> = { key: "cost", label: "Base", numeric: true };
const WEIGHT: Column<Item> = { key: "weight", label: "Weight", numeric: true };
const INK: Column<Item> = { key: "ink", label: "Marker ink", numeric: true, value: markerInk };
const LOOK: Column<Item> = { key: "look", label: "Unidentified look", cellClass: "app", value: (item) => (!item.nameKnown ? item.look : "") };

/** How often the item turns up, as its share of the items given. An item that is never random shows no number. */
export function chanceColumn(items: Item[]): Column<Item> {
  const total = items.reduce((sum, item) => sum + item.probability, 0);
  return {
    key: "probability",
    label: "How common",
    numeric: true,
    value: (item) => item.probability,
    text: (item) => (item.probability ? percent((100 * item.probability) / total) : ""),
  };
}

function signed(value: number | undefined): string {
  if (!value) return "";
  return (value > 0 ? "+" : "") + value;
}

export function itemColumns(itemClass: ItemClass, items: Item[]): Column<Item>[] {
  const chance = chanceColumn(items);
  switch (itemClass) {
    case "scroll":
      return [nameColumn("Scroll"), BASE, chance, INK];
    case "potion":
      return [nameColumn("Potion"), BASE, chance];
    case "ring":
      return [nameColumn("Ring"), BASE, { key: "charged", label: "Has +/−", value: (item) => (item.charged ? "yes" : "") }];
    case "wand":
      return [nameColumn("Wand"), BASE, chance, { key: "direction", label: "Zap type", value: zapType }];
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
      return [nameColumn("Armor"), LOOK, { key: "slot", label: "Slot" }, { key: "ac", label: "AC", numeric: true }, { key: "magicCancellation", label: "MC", numeric: true }, WEIGHT, BASE];
    case "tool":
      return [nameColumn("Tool"), LOOK, WEIGHT, BASE, chance];
    case "weapon":
      return [
        nameColumn("Weapon"),
        LOOK,
        { key: "skill", label: "Skill" },
        { key: "smallDamage", label: "Damage (small / large)", numeric: true, text: (item) => `d${item.smallDamage} / d${item.largeDamage}` },
        { key: "toHit", label: "To-hit", numeric: true, text: (item) => signed(item.toHit) },
        { key: "twoHanded", label: "Hands", value: (item) => (item.twoHanded ? "two" : "") },
        WEIGHT,
        BASE,
        { key: "material", label: "Made of" },
      ];
    case "food":
      return [
        nameColumn("Food"),
        { key: "nutrition", label: "Nutrition", numeric: true },
        { key: "delay", label: "Turns to eat", numeric: true },
        { key: "perWeight", label: "Per weight", numeric: true, value: (item) => (item.weight ? Math.round((10 * item.nutrition!) / item.weight) / 10 : 0) },
        WEIGHT,
        BASE,
        chance,
      ];
    case "gem":
      return [nameColumn("Stone"), { key: "look", label: "Looks like", cellClass: "app", value: (item) => item.look ?? "" }, BASE, { key: "hardness", label: "Hardness", numeric: true }, WEIGHT, chance];
  }
}
