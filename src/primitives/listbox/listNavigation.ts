import type { ReactNode } from 'react';

/** An option in Select, Combobox and MultiSelect. */
export interface ListboxOption {
  /** Unique value submitted with forms and passed to change handlers. */
  value: string;
  /** Visible text, also used for typeahead and filtering. */
  label: string;
  /** Secondary line under the label. */
  description?: string;
  disabled?: boolean;
  /** Decorative icon or avatar before the label. */
  icon?: ReactNode;
  /** Options with the same group are rendered under a group heading. */
  group?: string;
  /** Extra terms that match when filtering (synonyms, codes). */
  keywords?: readonly string[];
}

const PAGE_SIZE = 10;

function isEnabled(option: { disabled?: boolean } | undefined): boolean {
  return option !== undefined && !option.disabled;
}

/** First enabled index at or after `start` moving by `step`, or -1. */
export function findEnabledIndex(
  options: readonly { disabled?: boolean }[],
  start: number,
  step: 1 | -1,
): number {
  for (let index = start; index >= 0 && index < options.length; index += step) {
    if (isEnabled(options[index])) return index;
  }
  return -1;
}

export function firstEnabledIndex(options: readonly { disabled?: boolean }[]): number {
  return findEnabledIndex(options, 0, 1);
}

export function lastEnabledIndex(options: readonly { disabled?: boolean }[]): number {
  return findEnabledIndex(options, options.length - 1, -1);
}

/**
 * Index to move to for a navigation key in a listbox, or null when the key is
 * not a navigation key. Movement stops at the ends and skips disabled options.
 */
export function getNavigationIndex(
  key: string,
  options: readonly { disabled?: boolean }[],
  current: number,
): number | null {
  const fallback = (index: number) => (index === -1 ? current : index);
  switch (key) {
    case 'ArrowDown':
      if (current < 0) return firstEnabledIndex(options);
      return fallback(findEnabledIndex(options, current + 1, 1));
    case 'ArrowUp':
      if (current < 0) return lastEnabledIndex(options);
      return fallback(findEnabledIndex(options, current - 1, -1));
    case 'Home':
      return firstEnabledIndex(options);
    case 'End':
      return lastEnabledIndex(options);
    case 'PageDown': {
      const target = Math.min(options.length - 1, Math.max(current, 0) + PAGE_SIZE);
      const forward = findEnabledIndex(options, target, -1);
      return forward > current ? forward : fallback(findEnabledIndex(options, current + 1, 1));
    }
    case 'PageUp': {
      const target = Math.max(0, current - PAGE_SIZE);
      const backward = findEnabledIndex(options, target, 1);
      return backward !== -1 && backward < current
        ? backward
        : fallback(findEnabledIndex(options, current - 1, -1));
    }
    default:
      return null;
  }
}

/** Case- and accent-insensitive "contains" match on label, description and keywords. */
export function defaultOptionFilter(option: ListboxOption, query: string): boolean {
  const needle = normalizeText(query.trim());
  if (!needle) return true;
  const haystack = [option.label, option.description ?? '', ...(option.keywords ?? [])];
  return haystack.some((text) => normalizeText(text).includes(needle));
}

export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/** Splits `text` around the first match of `query` for highlighting. */
export function splitMatch(text: string, query: string): [string, string, string] | null {
  const needle = normalizeText(query.trim());
  if (!needle) return null;
  // Normalising can change string length (e.g. combining marks), so map the
  // match back onto the original text character by character.
  const normalized = Array.from(text).map((char) => normalizeText(char));
  const flat = normalized.join('');
  const matchStart = flat.indexOf(needle);
  if (matchStart === -1) return null;
  let position = 0;
  let start = -1;
  let end = text.length;
  const chars = Array.from(text);
  for (let index = 0; index < chars.length; index += 1) {
    if (start === -1 && position >= matchStart) start = index;
    position += normalized[index]?.length ?? 0;
    if (start !== -1 && position >= matchStart + needle.length) {
      end = index + 1;
      break;
    }
  }
  const startOffset = chars.slice(0, start).join('').length;
  const endOffset = chars.slice(0, end).join('').length;
  return [text.slice(0, startOffset), text.slice(startOffset, endOffset), text.slice(endOffset)];
}
