import { useEffect, useEffectEvent, type RefObject } from 'react';

/** Calls back with the element's content rect whenever its size changes. */
export function useResizeObserver<T extends Element>(
  ref: RefObject<T | null>,
  onResize: (rect: DOMRectReadOnly, element: T) => void,
): void {
  const handleResize = useEffectEvent(onResize);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) handleResize(entry.contentRect, element);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
}
