import { useEffect, useEffectEvent, type RefObject } from 'react';
import { isInsideHigherLayer, isTopLayer, pushLayer, type Layer } from '../primitives/layerStack';

export type DismissReason = 'escape' | 'outside';

export interface DismissOptions {
  /** Whether the layer is open and listening. */
  enabled: boolean;
  /** Called when the user asks to dismiss the layer. */
  onDismiss: (reason: DismissReason) => void;
  /** Elements that count as "inside" (content, trigger, anchor). */
  refs: readonly RefObject<Element | null>[];
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
}

/**
 * Registers a dismissable layer. Escape and presses outside the given
 * elements call onDismiss, but only for the topmost open layer.
 */
export function useDismiss({
  enabled,
  onDismiss,
  refs,
  closeOnEscape = true,
  closeOnOutsidePress = true,
}: DismissOptions): void {
  const dismiss = useEffectEvent(onDismiss);
  const getElements = useEffectEvent(() => refs.map((ref) => ref.current));

  useEffect(() => {
    if (!enabled) return;
    const layer: Layer = { getElements };
    const removeLayer = pushLayer(layer);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !closeOnEscape || event.defaultPrevented) return;
      if (!isTopLayer(layer)) return;
      event.preventDefault();
      dismiss('escape');
    }

    function handlePointerDown(event: PointerEvent) {
      if (!closeOnOutsidePress) return;
      const target = event.target;
      if (!(target instanceof Node) || !target.isConnected) return;
      const inside = getElements().some((element) => element?.contains(target));
      if (inside || isInsideHigherLayer(layer, target)) return;
      dismiss('outside');
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => {
      removeLayer();
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [enabled, closeOnEscape, closeOnOutsidePress]);
}
