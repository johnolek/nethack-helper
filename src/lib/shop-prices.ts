// Mirrors get_cost() and set_cost() in src/shk.c

function scaled(price: number, multiplier: number, divisor: number): number {
  const multiplied = price * multiplier;
  if (divisor <= 1) return multiplied;
  return Math.floor((Math.floor((multiplied * 10) / divisor) + 5) / 10);
}

/** What a shopkeeper's price depends on beyond the item */
export interface PriceTerms {
  cha: number;
  /** Shopkeepers charge a third more: a dunce cap, a low-level Tourist, a visible Hawaiian shirt or T-shirt */
  sucker: boolean;
}

export interface BuyTerms extends PriceTerms {
  /** The third added to one unidentified item in four */
  surcharge?: boolean;
}

export function buyPrice(base: number, terms: BuyTerms): number {
  let multiplier = 1;
  let divisor = 1;
  if (terms.surcharge) {
    multiplier *= 4;
    divisor *= 3;
  }
  if (terms.sucker) {
    multiplier *= 4;
    divisor *= 3;
  }
  if (terms.cha > 18) divisor *= 2;
  else if (terms.cha === 18) {
    multiplier *= 2;
    divisor *= 3;
  } else if (terms.cha >= 16) {
    multiplier *= 3;
    divisor *= 4;
  } else if (terms.cha <= 5) multiplier *= 2;
  else if (terms.cha <= 7) {
    multiplier *= 3;
    divisor *= 2;
  } else if (terms.cha <= 10) {
    multiplier *= 4;
    divisor *= 3;
  }
  // an item with no base price is charged as if it cost 5
  const price = scaled(base || 5, multiplier, divisor);
  return price <= 0 ? 1 : price;
}

export interface SellTerms {
  sucker: boolean;
  /** Some shopkeepers offer a quarter less for unidentified items */
  lowball?: boolean;
}

export function sellPrice(base: number, terms: SellTerms): number {
  if (base < 1) return 0;
  const lowballed = terms.lowball && base > 1;
  const price = scaled(base, lowballed ? 3 : 1, (terms.sucker ? 3 : 2) * (lowballed ? 4 : 1));
  return price < 1 ? 1 : price;
}

export interface CharismaBand {
  /** A Charisma inside the band */
  value: number;
  range: string;
  effect: string;
}

export const CHARISMA_BANDS: CharismaBand[] = [
  { value: 5, range: "5 or less", effect: "double" },
  { value: 7, range: "6–7", effect: "+50%" },
  { value: 10, range: "8–10", effect: "+33%" },
  { value: 11, range: "11–15", effect: "base price" },
  { value: 16, range: "16–17", effect: "−25%" },
  { value: 18, range: "18", effect: "−33%" },
  { value: 19, range: "19 or more", effect: "half" },
];

/** The value of the band a Charisma falls in */
export function charismaBand(cha: number): number {
  if (cha <= 5) return 5;
  if (cha <= 7) return 7;
  if (cha <= 10) return 10;
  if (cha <= 15) return 11;
  if (cha <= 17) return 16;
  if (cha === 18) return 18;
  return 19;
}

/** "Charisma 6 to 7" for the band with this value */
export function charismaBandText(value: number): string {
  const band = CHARISMA_BANDS.find((candidate) => candidate.value === value)!;
  const range = band.range.replace("–", " to ");
  return `Charisma ${range}`;
}
