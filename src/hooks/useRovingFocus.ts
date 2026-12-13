import { useCallback, type KeyboardEvent } from 'react';
import { focusElement } from '../utils/dom';
import { getArrowDelta, type Orientation } from '../utils/keyboard';

export interface RovingFocusOptions {
  orientation: Orientation | 'both';
  /** Wrap from last to first and vice versa. */
  loop?: boolean;
  /** Selector for the items, relative to the element handling keydown. */
  itemSelector: string;
  /** Called after an item receives focus via the keyboard. */
  onNavigate?: (element: HTMLElement, index: number) => void;
}

const ENABLED = ':not([disabled]):not([aria-disabled="true"]):not([data-disabled])';

/**
 * Arrow-key navigation between items in a composite widget
 * (toolbar, tablist, radiogroup, listbox). Handles Home/End and RTL.
 * The component decides which item has tabIndex 0.
 */
export function useRovingFocus({
  orientation,
  loop = true,
  itemSelector,
  onNavigate,
}: RovingFocusOptions) {
  return useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const container = event.currentTarget;
      const items = Array.from(container.querySelectorAll<HTMLElement>(itemSelector)).filter(
        (item) => item.matches(ENABLED),
      );
      if (items.length === 0) return;
      const currentIndex = items.findIndex(
        (item) => item === document.activeElement || item.contains(document.activeElement),
      );
      let nextIndex: number | null = null;
      if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = items.length - 1;
      else {
        const delta = getArrowDelta(event.key, orientation, container);
        if (delta === null) return;
        const from = currentIndex === -1 ? (delta > 0 ? -1 : items.length) : currentIndex;
        const candidate = from + delta;
        if (candidate < 0) nextIndex = loop ? items.length - 1 : 0;
        else if (candidate >= items.length) nextIndex = loop ? 0 : items.length - 1;
        else nextIndex = candidate;
      }
      const next = items[nextIndex];
      if (!next) return;
      event.preventDefault();
      focusElement(next);
      onNavigate?.(next, nextIndex);
    },
    [itemSelector, loop, onNavigate, orientation],
  );
}
