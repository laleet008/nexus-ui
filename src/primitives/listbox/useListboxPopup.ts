import { useRef, type RefObject } from 'react';
import { useDismiss } from '../../hooks/useDismiss';
import { usePresence } from '../../hooks/usePresence';
import { useMergedRefs } from '../../utils/refs';
import { useFloatingPosition, type Placement } from '../useFloatingPosition';

export interface ListboxPopupOptions {
  open: boolean;
  /** Called on a press outside the anchor and popup. The owner handles Escape. */
  onDismiss: () => void;
  placement?: Placement | undefined;
  /** Extra elements that count as inside, such as a separate toggle button. */
  insideRefs?: readonly RefObject<Element | null>[];
}

/**
 * Positioning, enter/exit animation and outside-press dismissal for a popup
 * listbox anchored to a trigger. Focus stays on the trigger or input, so this
 * does not trap focus; the owner handles Escape so it can restore state.
 */
export function useListboxPopup({
  open,
  onDismiss,
  placement,
  insideRefs = [],
}: ListboxPopupOptions) {
  const presence = usePresence<HTMLDivElement>(open);
  const floating = useFloatingPosition({ open: presence.isMounted, placement, matchWidth: true });
  const anchorRef = useRef<HTMLElement>(null);
  const setAnchor = useMergedRefs<HTMLElement>(anchorRef, floating.refs.setReference);
  const setPopup = useMergedRefs<HTMLDivElement>(presence.ref, floating.refs.setFloating);

  useDismiss({
    enabled: open,
    onDismiss,
    refs: [anchorRef, presence.ref, ...insideRefs],
    closeOnEscape: false,
  });

  return {
    isMounted: presence.isMounted,
    state: presence.state,
    anchorRef,
    popupRef: presence.ref,
    setAnchor,
    setPopup,
    floatingStyles: floating.floatingStyles,
  };
}
