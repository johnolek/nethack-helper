// How well a search query fits a line the game prints

export function wordsOf(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
}

/** A message's words without the parts the game fills in. The data writes those parts in parentheses. */
function fixedWords(message: string): string[] {
  const withoutFilledIn = message.replace(/\([^()]*\)/g, " ");
  return wordsOf(withoutFilledIn);
}

// Fewer fixed words than this and any long query would hold them all
const FEWEST_FIXED_WORDS = 3;

// A name that holds the query scores 36 or more
// Every score here stays below that
const WHOLE_MESSAGE_POINTS = 34;
const PHRASE_POINTS = 30;
const PASTED_LINE_POINTS = 20;
// Shared out by how much of the query the message's own words cover
const PASTED_LINE_COVER_POINTS = 8;
const SCATTERED_WORDS_POINTS = 5;

/** The query is the printed line with the game's nouns in it. More points the less of the query is left over. */
function pastedLinePoints(query: string, message: string): number {
  const fixed = fixedWords(message);
  if (fixed.length < FEWEST_FIXED_WORDS) return 0;
  const queryWords = wordsOf(query);
  if (!fixed.every((word) => queryWords.includes(word))) return 0;
  return PASTED_LINE_POINTS + Math.round((PASTED_LINE_COVER_POINTS * fixed.length) / queryWords.length);
}

/**
 * 0 when the query does not fit the message
 * @param query lowercase, with single spaces
 */
export function messageScore(query: string, message: string): number {
  const lowerMessage = message.toLowerCase();
  const queryWords = wordsOf(query);
  if (lowerMessage.includes(query)) return queryWords.length === wordsOf(message).length ? WHOLE_MESSAGE_POINTS : PHRASE_POINTS;
  if (!queryWords.length) return 0;
  const pasted = pastedLinePoints(query, message);
  if (pasted) return pasted;
  return queryWords.every((word) => lowerMessage.includes(word)) ? SCATTERED_WORDS_POINTS : 0;
}
