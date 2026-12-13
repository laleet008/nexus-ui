import { useEffect, type RefObject } from 'react';

const ENABLED = ':not([disabled]):not([aria-disabled="true"])';

/**
 * Keeps exactly one item in a composite widget tabbable: the last focused
 * item, or the first enabled (or `[data-roving-preferred]`) item. Pair with
 * useRovingFocus for arrow-key movement.
 */
export function useRovingTabIndex(
  containerRef: RefObject<HTMLElement | null>,
  itemSelector: string,
  enabled = true,
): void {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled) return;
    let current: HTMLElement | null = null;

    const sync = () => {
      const items = Array.from(container.querySelectorAll<HTMLElement>(itemSelector));
      const enabledItems = items.filter((item) => item.matches(ENABLED));
      if (!current || !enabledItems.includes(current)) {
        current =
          enabledItems.find((item) => item.hasAttribute('data-roving-preferred')) ??
          enabledItems[0] ??
          null;
      }
      for (const item of items) item.tabIndex = item === current ? 0 : -1;
    };

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const item = target.closest<HTMLElement>(itemSelector);
      if (item && container.contains(item)) {
        current = item;
        sync();
      }
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'aria-disabled', 'data-roving-preferred'],
    });
    container.addEventListener('focusin', handleFocusIn);
    return () => {
      observer.disconnect();
      container.removeEventListener('focusin', handleFocusIn);
    };
  }, [containerRef, itemSelector, enabled]);
}
