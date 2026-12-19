// Works out from what the hero wears whether shopkeepers charge a third more
import { withoutOwnName } from "./item-line";
import { OBJECTS, type GameObject } from "./objects";

export interface Shopper {
  /** "tourist", in any case */
  role: string;
  /** Null when the experience level is not known */
  level: number | null;
  /** The inventory line of each worn item, such as "an uncursed +0 Hawaiian shirt (being worn)" */
  worn: string[];
}

const ARMOR = OBJECTS.filter((object) => object.class === "armor");

function hasWords(line: string, words: string | null | undefined): boolean {
  return !!words && ` ${withoutOwnName(line)} `.includes(` ${words} `);
}

/**
 * The word xname() in src/objnam.c prints in place of the look once the player has named the type: "cloak called foo".
 * It follows cloak_simple_name() and suit_simple_name() there for the types whose name is not known from the start.
 */
function simpleName(armor: GameObject): string | null {
  if (armor.nameKnown) return null;
  if (armor.slot === "cloak") return armor.id === "ALCHEMY_SMOCK" ? "apron" : "cloak";
  if (armor.slot !== "body") return null;
  return armor.name?.endsWith(" mail") ? "mail" : "suit";
}

function wears(shopper: Shopper, armor: GameObject): boolean {
  return shopper.worn.some((line) => hasWords(line, armor.name) || hasWords(line, armor.look) || hasWords(line, simpleName(armor)));
}

function wearsSlot(shopper: Shopper, slot: string): boolean {
  return ARMOR.some((armor) => armor.slot === slot && wears(shopper, armor));
}

// A dunce cap that is not identified reads "conical hat", which a cornuthaum also does
function wearsDunceCap(shopper: Shopper): boolean {
  return shopper.worn.some((line) => hasWords(line, "dunce cap"));
}

function isLowLevelTourist(shopper: Shopper): boolean {
  return shopper.role.toLowerCase() === "tourist" && shopper.level !== null && shopper.level < 15;
}

function showsShirt(shopper: Shopper): boolean {
  return wearsSlot(shopper, "shirt") && !wearsSlot(shopper, "body") && !wearsSlot(shopper, "cloak");
}

/** The three cases get_cost() in src/shk.c charges a third more for */
export function chargedAsSucker(shopper: Shopper): boolean {
  return wearsDunceCap(shopper) || isLowLevelTourist(shopper) || showsShirt(shopper);
}
