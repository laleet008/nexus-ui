import { useEffect, useRef, useState } from 'react';

export type PresenceState = 'open' | 'closed';

/**
 * Keeps an element mounted while its exit animation runs.
 * When `open` becomes false the element receives data-state="closed";
 * it unmounts once all CSS animations on it finish (immediately when
 * there are none, e.g. with reduced motion).
 */
export function usePresence<T extends HTMLElement>(open: boolean) {
  const [mounted, setMounted] = useState(open);
  const ref = useRef<T>(null);

  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open || !mounted) return;
    const element = ref.current;
    const animations = typeof element?.getAnimations === 'function' ? element.getAnimations() : [];
    if (animations.length === 0) {
      setMounted(false);
      return;
    }
    let cancelled = false;
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (!cancelled) setMounted(false);
    });
    return () => {
      cancelled = true;
    };
  }, [open, mounted]);

  const state: PresenceState = open ? 'open' : 'closed';
  return { isMounted: open || mounted, ref, state };
}
