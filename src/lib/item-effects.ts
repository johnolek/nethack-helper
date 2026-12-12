import { itemNote, type Item } from "./objects";
import { cursedWandFact, startingChargesFact } from "./wand-traits";

export type EffectKey = "effect" | "cursed" | "uncursed" | "blessed" | "confused" | "broken" | "charging";

export interface EffectRow {
  key: EffectKey;
  facts: string[];
}

/** What the item does, one row for each state that has facts */
export function effectRows(item: Item): EffectRow[] {
  const note = itemNote(item);
  const rows: EffectRow[] = [
    { key: "effect", facts: note?.effect ?? [] },
    { key: "cursed", facts: cursedFacts(item) },
    { key: "uncursed", facts: note?.uncursed ?? [] },
    { key: "blessed", facts: note?.blessed ?? [] },
    { key: "confused", facts: note?.confused ?? [] },
    { key: "broken", facts: note?.broken ?? [] },
    { key: "charging", facts: item.class === "wand" ? [startingChargesFact(item)] : [] },
  ];
  return rows.filter((row) => row.facts.length > 0);
}

function cursedFacts(item: Item): string[] {
  if (item.class === "wand") return [cursedWandFact(item)];
  const note = itemNote(item);
  return note?.cursed ?? [];
}
