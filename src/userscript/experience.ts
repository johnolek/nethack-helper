// Experience levels and the points that reach them, from newuexp() in src/exper.c

// MAXULEV in include/global.h
export const MAX_LEVEL = 30;

/** The experience points at which a hero of this level reaches the next one. 0 below level 1. */
export function nextLevelAt(level: number): number {
  if (level < 1) return 0;
  if (level < 10) return 10 * 2 ** level;
  if (level < 20) return 10000 * 2 ** (level - 10);
  return 10000000 * (level - 19);
}

/** How far the hero is from this level's threshold to the next one, from 0 to 1. 1 at the top level. */
export function levelProgress(level: number, points: number): number {
  if (level >= MAX_LEVEL) return 1;
  const start = nextLevelAt(level - 1);
  const end = nextLevelAt(level);
  const progress = (points - start) / (end - start);
  return Math.min(1, Math.max(0, progress));
}
