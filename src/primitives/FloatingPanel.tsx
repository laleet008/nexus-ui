import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { useDismiss, type DismissReason } from '../hooks/useDismiss';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { usePresence } from '../hooks/usePresence';
import shared from '../styles/shared.module.css';
import { cx } from '../utils/cx';
import { focusElement, getTabbableElements } from '../utils/dom';
import { useMergedRefs } from '../utils/refs';
import { Portal } from './Portal';
import { useFloatingPosition, type Placement } from './useFloatingPosition';
import styles from './FloatingPanel.module.css';

export interface FloatingPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  open: boolean;
  /** Called when Escape is pressed or the user presses outside. */
  onDismiss: (reason: DismissReason) => void;
  /** Element the panel is positioned against; also counts as "inside" for dismissal. */
  anchorRef: RefObject<HTMLElement | null>;
  children: ReactNode;
  placement?: Placement | undefined;
  /** Gap to the anchor in px. */
  gap?: number | undefined;
  /** Keep Tab inside the panel and move focus into it on open. */
  trapFocus?: boolean | undefined;
  /**
   * Without a trap, still move focus into the panel on open and back to the
   * anchor on close (non-modal dialogs). Turn off for panels that should not
   * take focus, such as hover cards.
   */
  moveFocus?: boolean | undefined;
  /** Element focused when the panel opens. */
  initialFocusRef?: RefObject<HTMLElement | null> | undefined;
  /** Element focused when the panel closes. Defaults to the element focused before opening. */
  finalFocusRef?: RefObject<HTMLElement | null> | undefined;
  /** Draw a pointer towards the anchor. */
  arrow?: boolean | undefined;
  closeOnEscape?: boolean | undefined;
  closeOnOutsidePress?: boolean | undefined;
  /** Render in place instead of in a portal. */
  inline?: boolean | undefined;
  ref?: Ref<HTMLDivElement> | undefined;
}

/**
 * A positioned surface anchored to another element, with exit animation,
 * outside-press and Escape dismissal, and optional focus containment. It is
 * the base of Popover and the picker panels.
 */
export function FloatingPanel({
  open,
  onDismiss,
  anchorRef,
  children,
  placement = 'bottom-start',
  gap,
  trapFocus = true,
  moveFocus = true,
  initialFocusRef,
  finalFocusRef,
  arrow = false,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  inline = false,
  className,
  style,
  ref,
  ...props
}: FloatingPanelProps) {
  const presence = usePresence<HTMLDivElement>(open);
  const arrowRef = useRef<HTMLSpanElement>(null);
  const floating = useFloatingPosition({
    open: presence.isMounted,
    placement,
    gap: gap ?? (arrow ? 10 : 6),
    arrowRef: arrow ? arrowRef : undefined,
  });
  const setPanel = useMergedRefs<HTMLDivElement>(presence.ref, floating.refs.setFloating, ref);
  const { setReference } = floating.refs;

  useLayoutEffect(() => {
    setReference(anchorRef.current);
  }, [anchorRef, setReference, presence.isMounted]);

  useDismiss({
    enabled: open,
    onDismiss,
    refs: [anchorRef, presence.ref],
    closeOnEscape,
    closeOnOutsidePress,
  });
  useFocusTrap(presence.ref, {
    active: open && trapFocus && presence.isMounted,
    initialFocusRef,
    finalFocusRef,
  });

  // Non-modal focus handling: move in on open, return to the anchor on close
  // unless the person has already moved focus somewhere else.
  const getInitialFocus = useEffectEvent(() => initialFocusRef?.current ?? null);
  const getFinalFocus = useEffectEvent(() => finalFocusRef?.current ?? anchorRef.current);
  const shouldMoveFocus = open && !trapFocus && moveFocus && presence.isMounted;
  useEffect(() => {
    const panel = presence.ref.current;
    if (!shouldMoveFocus || !panel) return undefined;
    focusElement(getInitialFocus() ?? getTabbableElements(panel)[0] ?? panel);
    return () => {
      const active = document.activeElement;
      if (!active || active === document.body || panel.contains(active)) {
        const target = getFinalFocus();
        if (target) focusElement(target);
      }
    };
  }, [shouldMoveFocus, presence.ref]);

  if (!presence.isMounted) return null;

  const side = floating.placement.split('-')[0] ?? 'bottom';
  const arrowData = floating.middlewareData.arrow;
  const staticSide = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }[side] ?? 'top';

  return (
    <Portal disabled={inline}>
      <div
        {...props}
        ref={setPanel}
        className={cx(shared.floatingSurface, styles.panel, className)}
        style={{ ...floating.floatingStyles, ...style }}
        tabIndex={-1}
        data-state={presence.state}
        data-side={side}
      >
        {children}
        {arrow && (
          <span
            ref={arrowRef}
            className={styles.arrow}
            aria-hidden="true"
            style={{
              left: arrowData?.x === undefined ? undefined : `${String(arrowData.x)}px`,
              top: arrowData?.y === undefined ? undefined : `${String(arrowData.y)}px`,
              [staticSide]: 'calc(var(--nx-space-1) * -1)',
            }}
          />
        )}
      </div>
    </Portal>
  );
}
