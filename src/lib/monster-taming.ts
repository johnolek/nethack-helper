// Checked against befriend_with_obj in include/mondata.h, dogfood() and tamedog() in src/dog.c,
// the thrown-food branch in src/dothrow.c, maybe_tame() in src/read.c and resist() in src/zap.c
import { hasFlag, type Monster } from "./monsters";

const DOG_IDS = ["LITTLE_DOG", "DOG", "LARGE_DOG"];

/** The facts about taming it with thrown food, or null when food cannot tame it */
export function foodTamingFacts(monster: Monster): string[] | null {
  if (monster.id === "MONKEY" || monster.id === "APE") return ["Throw (t) a banana at it.", "Other food does nothing, not even peace."];
  if (!hasFlag(monster, "domestic", "m2")) return null;
  if (monster.sym === "u")
    return [
      "Throw (t) an apple or carrot, its favorites.",
      "Also works: any other fruit or vegetable, garlic, wolfsbane, a fresh lichen corpse.",
      "Food rations, lembas, cram and other prepared food: peaceful only.",
      "Meat: nothing.",
    ];
  const facts = [
    "Throw (t) a tripe ration, meatball or meat stick, its favorites.",
    "Also works: a fresh meat corpse (under 50 turns old, not poisonous or acidic).",
    "Also works: prepared food such as a food ration.",
    "Fruit, vegetables and tins: peaceful only.",
  ];
  if (DOG_IDS.includes(monster.id)) facts.push("On a full-moon night a dog usually refuses and only turns peaceful.");
  return facts;
}

export function isFoodTameable(monster: Monster): boolean {
  return foodTamingFacts(monster) !== null;
}

/** The percent chance it resists a scroll of taming: rn2(100 + 9 - level) < magic resistance */
function tamingResistChance(monster: Monster): number {
  const level = Math.min(50, Math.max(1, monster.level));
  return Math.min(100, Math.round((100 * monster.mr) / (109 - level)));
}

function isImmuneToTaming(monster: Monster): boolean {
  return monster.id === "MEDUSA" || monster.id === "WIZARD_OF_YENDOR" || hasFlag(monster, "wantsarti", "m3");
}

/** It is after the Amulet or an invocation item */
export function isCovetous(monster: Monster): boolean {
  return ["wantsamul", "wantsbook", "wantscand", "covetous"].some((flag) => hasFlag(monster, flag, "m3"));
}

function isMagicTameable(monster: Monster): boolean {
  if (isImmuneToTaming(monster) || tamingResistChance(monster) >= 100) return false;
  return !hasFlag(monster, "human", "m2") && !hasFlag(monster, "demon", "m2") && !isCovetous(monster);
}

export function isTameable(monster: Monster): boolean {
  return isFoodTameable(monster) || isMagicTameable(monster);
}

export function magicTamingFacts(monster: Monster): string[] {
  if (isImmuneToTaming(monster)) return ["No. Taming magic has no effect."];
  const resistChance = tamingResistChance(monster);
  if (resistChance >= 100) return ["No. It always resists taming magic."];
  let facts = ["Yes: scroll of taming, charm monster spell or magic harp."];
  if (hasFlag(monster, "minion", "m2")) facts = ["Yes if it turned up on its own.", "One sent by a god: peaceful only."];
  if (hasFlag(monster, "human", "m2")) facts = ["No. Humans: peaceful only."];
  else if (hasFlag(monster, "demon", "m2")) facts = ["No. Demons: peaceful only, unless you are polymorphed into a demon."];
  else if (isCovetous(monster)) facts = ["No. It is after the Amulet or an invocation item: peaceful only."];
  if (resistChance > 0) facts.push(`Resists a scroll of taming about ${resistChance}% of the time.`);
  return facts;
}

/** What it eats once it is a pet */
export function petDietFacts(monster: Monster): string[] {
  const eatsMeat = hasFlag(monster, "carnivore") || hasFlag(monster, "omnivore");
  const eatsPlants = hasFlag(monster, "herbivore") || hasFlag(monster, "omnivore");
  if (hasFlag(monster, "metallivore")) return ["Never gets hungry.", "Eats metal items lying around, rustable iron first."];
  if (!eatsMeat && !eatsPlants) return ["Never eats and never gets hungry.", "Feeding it cannot make it tamer."];
  const treats: string[] = [];
  if (eatsMeat) treats.push("tripe rations", "meatballs", "meat sticks");
  if (eatsPlants) treats.push("apples", "carrots");
  if (eatsPlants && monster.sym === "Y") treats.push("bananas");
  const facts = [`Favorite treats: ${treats.join(", ")}.`];
  if (eatsMeat && eatsPlants) facts.push("Also eats fresh corpses and most other food.");
  else if (eatsMeat) facts.push("Also eats fresh meat corpses.", "When hungry: prepared food like food rations.", "Fruit and vegetables: only when starving.");
  else facts.push("Also eats other fruit, vegetables and lichen corpses.", "Never eats meat.", "Prepared food like food rations: only when starving.");
  return facts;
}
