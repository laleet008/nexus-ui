import { normalizeText } from '../../primitives/listbox/listNavigation';

export interface FuzzyMatch {
  score: number;
  /** Positions in the text that matched, for highlighting. */
  indices: number[];
}

const WORD_BOUNDARY = /[\s\-_/.:]/;

function isWordStart(text: string, index: number): boolean {
  if (index === 0) return true;
  const previous = text.charAt(index - 1);
  if (WORD_BOUNDARY.test(previous)) return true;
  const char = text.charAt(index);
  // camelCase boundary in the original text
  return previous === previous.toLowerCase() && char !== char.toLowerCase();
}

/**
 * Matches a query against text as an in-order subsequence, ignoring case and
 * accents. Contiguous runs, word starts and an early first match score
 * higher. Returns null when some query character is missing.
 *
 * Each query character takes the best-scoring position available, preferring
 * a word start over the first occurrence, so "ns" matches "Insert new
 * section" at the starts of "new" and "section", not at the "n" in "Insert".
 */
export function fuzzyMatch(query: string, text: string): FuzzyMatch | null {
  const needle = normalizeText(query).replace(/\s+/g, '');
  if (!needle) return { score: 0, indices: [] };
  const haystack = normalizeText(text);
  // Normalisation keeps one character per original character (accents are
  // stripped, not expanded), so positions map straight back to `text`.
  if (haystack.length !== text.length) return fallbackMatch(needle, haystack);

  const indices: number[] = [];
  let score = 0;
  let from = 0;
  for (let n = 0; n < needle.length; n += 1) {
    const char = needle.charAt(n);
    const first = haystack.indexOf(char, from);
    if (first === -1) return null;
    let chosen = first;
    const previous = indices[indices.length - 1];
    const contiguous = previous !== undefined && first === previous + 1;
    if (!contiguous && !isWordStart(text, first)) {
      // Look ahead for a word start that still leaves room for the rest.
      for (let i = first + 1; i < haystack.length; i += 1) {
        if (
          haystack.charAt(i) === char &&
          isWordStart(text, i) &&
          canFinish(needle, n + 1, haystack, i + 1)
        ) {
          chosen = i;
          break;
        }
      }
    }
    let points = 1;
    if (previous !== undefined && chosen === previous + 1) points += 5;
    if (isWordStart(text, chosen)) points += 8;
    if (chosen === 0) points += 4;
    score += points;
    indices.push(chosen);
    from = chosen + 1;
  }
  // Prefer tighter matches and shorter text.
  const span = (indices[indices.length - 1] ?? 0) - (indices[0] ?? 0) + 1;
  score -= (span - needle.length) * 0.5;
  score -= haystack.length * 0.05;
  return { score, indices };
}

function canFinish(needle: string, start: number, haystack: string, from: number): boolean {
  let position = from;
  for (let n = start; n < needle.length; n += 1) {
    position = haystack.indexOf(needle.charAt(n), position);
    if (position === -1) return false;
    position += 1;
  }
  return true;
}

/** Subsequence check without highlighting, for text whose length changes when normalised. */
function fallbackMatch(needle: string, haystack: string): FuzzyMatch | null {
  return canFinish(needle, 0, haystack, 0) ? { score: 1, indices: [] } : null;
}

/** Splits text into alternating plain and matched runs. */
export function splitByIndices(
  text: string,
  indices: readonly number[],
): { text: string; match: boolean }[] {
  const marked = new Set(indices);
  const parts: { text: string; match: boolean }[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const match = marked.has(i);
    const last = parts[parts.length - 1];
    if (last?.match === match) last.text += text.charAt(i);
    else parts.push({ text: text.charAt(i), match });
  }
  return parts;
}
