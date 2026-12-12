// Checked against befriend_with_obj in include/mondata.h, dogfood() and tamedog() in src/dog.c,
// the thrown-food branch in src/dothrow.c, maybe_tame() in src/read.c and resist() in src/zap.c
import { hasFlag, type Monster } from "./monsters";

const DOG_IDS = ["LITTLE_DOG", "DOG", "LARGE_DOG"];

function takesOnlyBananas(monster: Monster): boolean {
  return monster.id === "MONKEY" || monster.id === "APE";
}

/** The facts about taming it with thrown food, or null when food cannot tame it */
export function foodTamingFacts(monster: Monster): string[] | null {
  if (takesOnlyBananas(monster)) return ["Throw (t) a banana at it.", "Other food neither tames it nor makes it peaceful."];
  if (!hasFlag(monster, "domestic")) return null;
  if (monster.symbol === "u")
    return [
      "Throw (t) an apple or carrot, its favorites.",
      "Any other fruit or vegetable, garlic, wolfsbane or a fresh lichen corpse also tames it.",
      "Food rations, lembas, cram and other prepared food only make it peaceful.",
      "Meat does nothing.",
    ];
  const facts = [
    "Throw (t) a tripe ration, meatball or meat stick, its favorites.",
    "A meat corpse also tames it when the corpse is under 50 turns old and neither poisonous nor acidic.",
    "Prepared food such as a food ration also tames it.",
    "Fruit, vegetables and tins only make it peaceful.",
  ];
  if (DOG_IDS.includes(monster.id)) facts.push("On a full-moon night a dog usually refuses and only turns peaceful.");
  return facts;
}

/** The foods that tame it when thrown. Favorites come first. */
export function throwingFoods(monster: Monster): string[] {
  if (takesOnlyBananas(monster)) return ["banana"];
  if (!hasFlag(monster, "domestic")) return [];
  if (monster.symbol === "u") return ["apple", "carrot"];
  return ["tripe ration", "meatball", "meat stick"];
}

export function isFoodTameable(monster: Monster): boolean {
  return foodTamingFacts(monster) !== null;
}

/** The percent chance it resists a scroll of taming: rn2(100 + 9 - level) < magic resistance */
export function tamingResistChance(monster: Monster): number {
  const level = Math.min(50, Math.max(1, monster.level));
  return Math.min(100, Math.round((100 * monster.magicResistance) / (109 - level)));
}

function isImmuneToTaming(monster: Monster): boolean {
  return monster.id === "MEDUSA" || monster.id === "WIZARD_OF_YENDOR" || hasFlag(monster, "wantsarti");
}

/** It is after the Amulet or an invocation item */
export function isCovetous(monster: Monster): boolean {
  return ["wantsamul", "wantsbook", "wantscand", "covetous"].some((flag) => hasFlag(monster, flag));
}

export function isMagicTameable(monster: Monster): boolean {
  if (isImmuneToTaming(monster) || tamingResistChance(monster) >= 100) return false;
  return !hasFlag(monster, "human") && !hasFlag(monster, "demon") && !isCovetous(monster);
}

/** Green when magic tames it, yellow when it resists more often than not, red when magic cannot tame it */
export function magicTamingColor(monster: Monster): "green" | "yellow" | "red" {
  if (!isMagicTameable(monster)) return "red";
  return tamingResistChance(monster) > 50 ? "yellow" : "green";
}

export function isTameable(monster: Monster): boolean {
  return isFoodTameable(monster) || isMagicTameable(monster);
}

export function magicTamingFacts(monster: Monster): string[] {
  if (isImmuneToTaming(monster)) return ["No. Taming magic has no effect."];
  const resistChance = tamingResistChance(monster);
  if (resistChance >= 100) return ["No. It always resists taming magic."];
  let facts = ["Yes. A scroll of taming, the charm monster spell or a magic harp tames it."];
  if (hasFlag(monster, "minion")) facts = ["Yes, if no god sent it.", "One sent by a god only becomes peaceful."];
  if (hasFlag(monster, "human")) facts = ["No. Taming magic only makes a human peaceful."];
  else if (hasFlag(monster, "demon")) facts = ["No. Taming magic only makes a demon peaceful, unless you are polymorphed into a demon."];
  else if (isCovetous(monster)) facts = ["No. It is after the Amulet or an invocation item, and taming magic only makes it peaceful."];
  if (resistChance > 0) facts.push(`Resists a scroll of taming about ${resistChance}% of the time.`);
  return facts;
}

function eatsMeat(monster: Monster): boolean {
  return hasFlag(monster, "carnivore") || hasFlag(monster, "omnivore");
}

function eatsPlants(monster: Monster): boolean {
  return hasFlag(monster, "herbivore") || hasFlag(monster, "omnivore");
}

/** The item names of its favorite treats once it is a pet */
export function favoriteFoods(monster: Monster): string[] {
  if (hasFlag(monster, "metallivore")) return [];
  const treats: string[] = [];
  if (eatsMeat(monster)) treats.push("tripe ration", "meatball", "meat stick");
  if (eatsPlants(monster)) treats.push("apple", "carrot");
  if (eatsPlants(monster) && monster.symbol === "Y") treats.push("banana");
  return treats;
}

/** What it eats once it is a pet, past its favorite treats */
export function petDietFacts(monster: Monster): string[] {
  const meat = eatsMeat(monster);
  const plants = eatsPlants(monster);
  if (hasFlag(monster, "metallivore")) return ["Never gets hungry.", "Eats metal items lying around, rustable iron first."];
  if (!meat && !plants) return ["Never eats and never gets hungry.", "Feeding it cannot make it tamer."];
  const facts: string[] = [];
  if (meat && plants) facts.push("Also eats fresh corpses and most other food.");
  else if (meat) facts.push("Also eats fresh meat corpses.", "When hungry it also eats prepared food such as food rations.", "It eats fruit and vegetables only when starving.");
  else facts.push("Also eats other fruit, vegetables and lichen corpses.", "Never eats meat.", "It eats prepared food such as food rations only when starving.");
  return facts;
}
