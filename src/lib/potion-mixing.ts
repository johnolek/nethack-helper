import { itemById, type Item } from "./objects";

interface Recipe {
  dipped: string;
  into: string;
  makes: string;
  /** How many times in 3 the recipe gives this. Always, unless given. */
  chanceInThree?: number;
}

// mixtype() in src/potion.c. A recipe of two potions also works with the other one dipped.
const RECIPES: Recipe[] = [
  { dipped: "POT_HEALING", into: "POT_SPEED", makes: "POT_EXTRA_HEALING" },

  { dipped: "POT_HEALING", into: "POT_GAIN_LEVEL", makes: "POT_EXTRA_HEALING" },
  { dipped: "POT_HEALING", into: "POT_GAIN_ENERGY", makes: "POT_EXTRA_HEALING" },
  { dipped: "POT_EXTRA_HEALING", into: "POT_GAIN_LEVEL", makes: "POT_FULL_HEALING" },
  { dipped: "POT_EXTRA_HEALING", into: "POT_GAIN_ENERGY", makes: "POT_FULL_HEALING" },
  { dipped: "POT_FULL_HEALING", into: "POT_GAIN_LEVEL", makes: "POT_GAIN_ABILITY" },
  { dipped: "POT_FULL_HEALING", into: "POT_GAIN_ENERGY", makes: "POT_GAIN_ABILITY" },

  { dipped: "POT_HEALING", into: "POT_SICKNESS", makes: "POT_FRUIT_JUICE" },
  { dipped: "POT_HEALING", into: "POT_HALLUCINATION", makes: "POT_WATER" },
  { dipped: "POT_HEALING", into: "POT_BLINDNESS", makes: "POT_WATER" },
  { dipped: "POT_HEALING", into: "POT_CONFUSION", makes: "POT_WATER" },
  { dipped: "POT_EXTRA_HEALING", into: "POT_SICKNESS", makes: "POT_FRUIT_JUICE" },
  { dipped: "POT_EXTRA_HEALING", into: "POT_HALLUCINATION", makes: "POT_WATER" },
  { dipped: "POT_EXTRA_HEALING", into: "POT_BLINDNESS", makes: "POT_WATER" },
  { dipped: "POT_EXTRA_HEALING", into: "POT_CONFUSION", makes: "POT_WATER" },
  { dipped: "POT_FULL_HEALING", into: "POT_SICKNESS", makes: "POT_FRUIT_JUICE" },
  { dipped: "POT_FULL_HEALING", into: "POT_HALLUCINATION", makes: "POT_WATER" },
  { dipped: "POT_FULL_HEALING", into: "POT_BLINDNESS", makes: "POT_WATER" },
  { dipped: "POT_FULL_HEALING", into: "POT_CONFUSION", makes: "POT_WATER" },

  { dipped: "UNICORN_HORN", into: "POT_SICKNESS", makes: "POT_FRUIT_JUICE" },
  { dipped: "UNICORN_HORN", into: "POT_HALLUCINATION", makes: "POT_WATER" },
  { dipped: "UNICORN_HORN", into: "POT_BLINDNESS", makes: "POT_WATER" },
  { dipped: "UNICORN_HORN", into: "POT_CONFUSION", makes: "POT_WATER" },

  { dipped: "AMETHYST", into: "POT_BOOZE", makes: "POT_FRUIT_JUICE" },

  { dipped: "POT_GAIN_LEVEL", into: "POT_CONFUSION", makes: "POT_BOOZE", chanceInThree: 2 },
  { dipped: "POT_GAIN_LEVEL", into: "POT_CONFUSION", makes: "POT_ENLIGHTENMENT", chanceInThree: 1 },
  { dipped: "POT_GAIN_LEVEL", into: "POT_FRUIT_JUICE", makes: "POT_SEE_INVISIBLE" },
  { dipped: "POT_GAIN_LEVEL", into: "POT_BOOZE", makes: "POT_HALLUCINATION" },
  { dipped: "POT_GAIN_ENERGY", into: "POT_CONFUSION", makes: "POT_BOOZE", chanceInThree: 2 },
  { dipped: "POT_GAIN_ENERGY", into: "POT_CONFUSION", makes: "POT_ENLIGHTENMENT", chanceInThree: 1 },
  { dipped: "POT_GAIN_ENERGY", into: "POT_FRUIT_JUICE", makes: "POT_SEE_INVISIBLE" },
  { dipped: "POT_GAIN_ENERGY", into: "POT_BOOZE", makes: "POT_HALLUCINATION" },

  { dipped: "POT_FRUIT_JUICE", into: "POT_SICKNESS", makes: "POT_SICKNESS" },
  { dipped: "POT_FRUIT_JUICE", into: "POT_ENLIGHTENMENT", makes: "POT_BOOZE" },
  { dipped: "POT_FRUIT_JUICE", into: "POT_SPEED", makes: "POT_BOOZE" },

  // the other 1 time in 3 mixtype() reports no recipe
  { dipped: "POT_ENLIGHTENMENT", into: "POT_LEVITATION", makes: "POT_GAIN_LEVEL", chanceInThree: 2 },
  { dipped: "POT_ENLIGHTENMENT", into: "POT_BOOZE", makes: "POT_CONFUSION" },
];

export interface Mix {
  dipped: Item;
  into: Item;
  result: Item;
  /** How many times in 3 the pair makes this result. Always, unless given. */
  chanceInThree?: number;
}

function mixOf(recipe: Recipe): Mix {
  const dipped = itemById(recipe.dipped)!;
  const into = itemById(recipe.into)!;
  const result = itemById(recipe.makes)!;
  return { dipped, into, result, chanceInThree: recipe.chanceInThree };
}

export function allMixes(): Mix[] {
  return RECIPES.map(mixOf);
}

/** What dipping one thing into a potion can make. Empty when the pair has no recipe: mixtype() in src/potion.c */
export function mixResults(dipped: Item, into: Item): Mix[] {
  const asWritten = RECIPES.filter((recipe) => recipe.dipped === dipped.id && recipe.into === into.id);
  if (asWritten.length) return asWritten.map(mixOf);
  const bothPotions = dipped.class === "potion" && into.class === "potion";
  if (!bothPotions) return [];
  const swapped = RECIPES.filter((recipe) => recipe.dipped === into.id && recipe.into === dipped.id);
  return swapped.map((recipe) => ({ ...mixOf(recipe), dipped, into }));
}

function mixesOfPair(first: Item, second: Item): Mix[] {
  const firstDipped = mixResults(first, second);
  if (firstDipped.length) return firstDipped;
  return mixResults(second, first);
}

function pairsAmong(items: Item[]): Item[][] {
  return items.flatMap((first, index) => items.slice(index + 1).map((second) => [first, second]));
}

/** Every pair among these that has a recipe */
export function mixesAmong(items: Item[]): Mix[] {
  return pairsAmong(items).flatMap((pair) => mixesOfPair(pair[0], pair[1]));
}

export function countPairsWithNoRecipe(items: Item[]): number {
  const pairsWithNoRecipe = pairsAmong(items).filter((pair) => !mixesOfPair(pair[0], pair[1]).length);
  return pairsWithNoRecipe.length;
}

/** Every recipe that uses this item */
export function mixesWith(item: Item): Mix[] {
  return allMixes().filter((mix) => mix.dipped.id === item.id || mix.into.id === item.id);
}
