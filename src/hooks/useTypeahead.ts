import { useCallback, useEffect, useRef } from 'react';

const RESET_DELAY = 500;

/**
 * Type-to-select for menus, listboxes and trees. Characters typed in quick
 * succession build a search string; repeating one character cycles through
 * items that start with it.
 */
export function useTypeahead() {
  const buffer = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return useCallback((character: string, labels: readonly string[], currentIndex: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      buffer.current = '';
    }, RESET_DELAY);
    buffer.current += character.toLowerCase();
    const search = buffer.current;
    const isRepeat = search.length > 1 && search.split('').every((char) => char === search[0]);
    const query = isRepeat ? (search[0] ?? '') : search;
    const count = labels.length;
    const start = isRepeat || search.length === 1 ? currentIndex + 1 : Math.max(currentIndex, 0);
    for (let offset = 0; offset < count; offset += 1) {
      const index = (start + offset) % count;
      if (labels[index]?.toLowerCase().startsWith(query)) return index;
    }
    return -1;
  }, []);
}
