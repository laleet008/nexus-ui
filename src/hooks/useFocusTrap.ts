import { useEffect, useEffectEvent, type RefObject } from 'react';
import { focusElement, getTabbableElements } from '../utils/dom';
import { isInsideHigherLayer, isTopLayer, pushLayer, type Layer } from '../primitives/layerStack';

export interface FocusTrapOptions {
  /** Trap focus while true. */
  active: boolean;
  /** Element to focus on activation. Defaults to the first tabbable element. */
  initialFocusRef?: RefObject<HTMLElement | null> | undefined;
  /** Element to focus on deactivation. Defaults to the previously focused element. */
  finalFocusRef?: RefObject<HTMLElement | null> | undefined;
  /** Return focus when the trap deactivates. */
  restoreFocus?: boolean;
}

/**
 * Keeps keyboard focus inside a container while active: Tab and Shift+Tab
 * wrap, and focus that escapes (e.g. by clicking the page) is pulled back.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  { active, initialFocusRef, finalFocusRef, restoreFocus = true }: FocusTrapOptions,
): void {
  const getInitial = useEffectEvent(() => initialFocusRef?.current ?? null);
  const getFinal = useEffectEvent(() => finalFocusRef?.current ?? null);

  useEffect(() => {
    const container = containerRef.current;
    if (!active || !container) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const layer: Layer = { getElements: () => [container] };
    const removeLayer = pushLayer(layer);

    const initial = getInitial() ?? getTabbableElements(container)[0] ?? container;
    if (!container.contains(document.activeElement)) focusElement(initial);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Tab' || !isTopLayer(layer) || !container) return;
      const tabbable = getTabbableElements(container);
      const first = tabbable[0];
      const last = tabbable[tabbable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        focusElement(container);
        return;
      }
      const activeElement = document.activeElement;
      if (event.shiftKey && (activeElement === first || activeElement === container)) {
        event.preventDefault();
        focusElement(last);
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        focusElement(first);
      }
    }

    function handleFocusIn(event: FocusEvent) {
      if (!container || !isTopLayer(layer)) return;
      const target = event.target;
      if (target instanceof Node && container.contains(target)) return;
      if (isInsideHigherLayer(layer, target)) return;
      focusElement(getTabbableElements(container)[0] ?? container);
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);
    return () => {
      removeLayer();
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
      if (!restoreFocus) return;
      const target = getFinal() ?? previouslyFocused;
      if (target?.isConnected) {
        queueMicrotask(() => focusElement(target));
      }
    };
  }, [active, containerRef, restoreFocus]);
}
