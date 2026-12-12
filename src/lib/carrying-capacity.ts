// How much the hero carries before being Burdened, from weight_cap() in src/hack.c

export interface Carrier {
  /** Strength as the status line writes it: "16", "18/50", "18/**" */
  strength: string;
  constitution: number;
  levitating: boolean;
}

const MOST = 1000;

/** The Strength that acurrstr() in src/attrib.c gives the game's formulas, from 3 to 25 */
function formulaStrength(strength: string): number {
  const exceptional = /^18\/(\d+|\*\*)$/.exec(strength);
  if (exceptional) {
    const hundredths = exceptional[1] === "**" ? 100 : Number(exceptional[1]);
    return 19 + Math.floor((18 + hundredths) / 50);
  }
  const whole = Number.parseInt(strength, 10);
  if (whole <= 18) return Math.max(whole, 3);
  return whole <= 21 ? 21 : whole;
}

/**
 * The most the hero carries unburdened. Each further half of it is one more level of encumbrance.
 * It leaves out wounded legs, a steed and a form other than the hero's own.
 */
export function carryingCapacity(carrier: Carrier): number {
  if (carrier.levitating) return MOST;
  const capacity = 25 * (formulaStrength(carrier.strength) + carrier.constitution) + 50;
  return Math.min(capacity, MOST);
}
