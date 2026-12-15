// peace_minded() in src/makemon.c, and each race's lovemask and hatemask in src/role.c
import { hasFlag, type Monster } from "./monsters";
import { listWithOr } from "./text";

const HERO_RACES = [
  { name: "human", loves: [] as string[], hates: ["gnome", "orc"] },
  { name: "elf", loves: ["elf"], hates: ["orc"] },
  { name: "dwarf", loves: ["dwarf", "gnome"], hates: ["orc"] },
  { name: "gnome", loves: ["dwarf", "gnome"], hates: ["human"] },
  { name: "orc", loves: [] as string[], hates: ["human", "elf", "dwarf"] },
];

const ALIGNMENTS = ["lawful", "neutral", "chaotic"];

export function alignmentWord(monster: Monster): string {
  const alignment = monster.alignment;
  if (alignment === "unaligned") return "unaligned";
  if (alignment > 0) return "lawful";
  return alignment < 0 ? "chaotic" : "neutral";
}

/** The hero races that always find it peaceful */
export function peacefulRaces(monster: Monster): string[] {
  const races = HERO_RACES.filter((race) => race.loves.some((flag) => hasFlag(monster, flag)));
  return races.map((race) => race.name);
}

/** The hero races that always find it hostile */
export function hostileRaces(monster: Monster): string[] {
  // race_peaceful() is checked before race_hostile()
  const peaceful = peacefulRaces(monster);
  const races = HERO_RACES.filter((race) => race.hates.some((flag) => hasFlag(monster, flag)) && !peaceful.includes(race.name));
  return races.map((race) => race.name);
}

/** How often a hero of its alignment finds it peaceful, at most */
export function coalignedPeacefulPercent(monster: Monster): number {
  // The other roll, rn2(16 + alignment record), passes more often as the record grows
  const strength = Math.abs(Number(monster.alignment));
  return Math.round((100 * (1 + strength)) / (2 + strength));
}

function alignmentPeaceText(monster: Monster): string {
  const own = alignmentWord(monster);
  const others = listWithOr(ALIGNMENTS.filter((word) => word !== own));
  if (hasFlag(monster, "minion")) return `Peaceful if you're ${own} and your alignment record isn't negative.`;
  return `Hostile if you're ${others}. Peaceful up to ${coalignedPeacefulPercent(monster)}% of the time if you're ${own}.`;
}

function racePeaceText(monster: Monster): string {
  const sentences: string[] = [];
  const peaceful = peacefulRaces(monster);
  const hostile = hostileRaces(monster);
  if (peaceful.length) sentences.push(`Always peaceful if you're ${listWithOr(peaceful.map(withArticle))}.`);
  if (hostile.length) sentences.push(`Always hostile if you're ${listWithOr(hostile.map(withArticle))}.`);
  return sentences.join(" ");
}

function withArticle(word: string): string {
  return /^[aeiou]/.test(word) ? `an ${word}` : `a ${word}`;
}

/** Whether a newly created one is peaceful toward you */
export function peaceText(monster: Monster): string {
  if (hasFlag(monster, "peaceful")) return "Always peaceful.";
  if (hasFlag(monster, "hostile") || monster.alignment === "unaligned") return "Always hostile.";
  if (monster.id === "ERINYS") return "Peaceful as long as you've never abused your alignment.";
  const race = racePeaceText(monster);
  const alignment = alignmentPeaceText(monster);
  return race ? `${alignment} ${race}` : alignment;
}
