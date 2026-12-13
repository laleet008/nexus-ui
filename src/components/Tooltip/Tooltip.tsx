import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { usePresence } from '../../hooks/usePresence';
import { Portal } from '../../primitives/Portal';
import { useFloatingPosition, type Placement } from '../../primitives/useFloatingPosition';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import styles from './Tooltip.module.css';

interface TriggerProps {
  ref?: Ref<HTMLElement>;
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  onPointerEnter?: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (event: PointerEvent<HTMLElement>) => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
}

export interface TooltipProps {
  /** Short text shown on hover and focus. */
  content: ReactNode;
  /** A single focusable element, such as a Button or IconButton. */
  children: ReactElement<TriggerProps>;
  placement?: Placement;
  /** Milliseconds before showing on hover. Focus shows it straight away. */
  delay?: number;
  /** Milliseconds before hiding after the pointer leaves. */
  closeDelay?: number;
  /**
   * `description` adds the text as a description of the trigger (the
   * default). `label` makes it the trigger's name, for icon-only controls
   * that have no other label.
   */
  type?: 'description' | 'label';
  disabled?: boolean;
  className?: string;
}

// Moving between tooltips quickly shows the next one without a delay.
const WARM_WINDOW = 400;
let lastClosedAt = 0;

/**
 * A short label or hint for a control, shown on hover and keyboard focus.
 * It stays open while hovered, and Escape hides it.
 */
export function Tooltip({
  content,
  children,
  placement = 'top',
  delay = 500,
  closeDelay = 120,
  type = 'description',
  disabled = false,
  className,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const arrowRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();
  const presence = usePresence<HTMLDivElement>(open && !disabled);
  const floating = useFloatingPosition({
    open: presence.isMounted,
    placement,
    gap: 8,
    arrowRef,
    fitViewport: false,
  });
  const setTooltip = useMergedRefs<HTMLDivElement>(presence.ref, floating.refs.setFloating);
  const childRef = children.props.ref;
  const triggerRef = useMergedRefs<HTMLElement>(childRef, floating.refs.setReference);
  const visible = open && !disabled;

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!visible) return undefined;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      // Consume this Escape so an enclosing dialog stays open.
      event.preventDefault();
      setOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      lastClosedAt = Date.now();
    };
  }, [visible]);

  function show(wait: number) {
    clearTimeout(timer.current);
    const warm = Date.now() - lastClosedAt < WARM_WINDOW;
    if (wait === 0 || warm) setOpen(true);
    else timer.current = setTimeout(() => setOpen(true), wait);
  }

  function hide(wait: number) {
    clearTimeout(timer.current);
    if (wait === 0) setOpen(false);
    else timer.current = setTimeout(() => setOpen(false), wait);
  }

  // A disabled tooltip is inert: it neither names nor describes the trigger.
  const relation =
    type === 'label' && !disabled
      ? { 'aria-labelledby': tooltipId }
      : {
          'aria-describedby':
            [children.props['aria-describedby'], visible ? tooltipId : undefined]
              .filter(Boolean)
              .join(' ') || undefined,
        };

  const trigger = cloneElement(children, {
    ref: triggerRef,
    ...relation,
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      children.props.onPointerEnter?.(event);
      if (event.pointerType !== 'touch') show(delay);
    },
    onPointerLeave: (event: PointerEvent<HTMLElement>) => {
      children.props.onPointerLeave?.(event);
      hide(closeDelay);
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      children.props.onFocus?.(event);
      // Only keyboard focus: a mouse click should not pop the tooltip open.
      if (event.target.matches(':focus-visible')) show(0);
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      children.props.onBlur?.(event);
      hide(0);
    },
  });

  const arrowData = floating.middlewareData.arrow;
  const side = floating.placement.split('-')[0] ?? 'top';

  return (
    <>
      {trigger}
      {/* A label tooltip must exist while closed so the trigger keeps its name. */}
      {type === 'label' && !disabled && !presence.isMounted && (
        <span id={tooltipId} hidden>
          {content}
        </span>
      )}
      {presence.isMounted && (
        <Portal>
          <div
            ref={setTooltip}
            id={tooltipId}
            role="tooltip"
            className={cx(styles.tooltip, className)}
            style={floating.floatingStyles}
            data-state={presence.state}
            data-side={side}
            onPointerEnter={() => {
              clearTimeout(timer.current);
            }}
            onPointerLeave={() => {
              hide(closeDelay);
            }}
          >
            {content}
            <span
              ref={arrowRef}
              className={styles.arrow}
              aria-hidden="true"
              style={{
                left: arrowData?.x === undefined ? undefined : `${String(arrowData.x)}px`,
                top: arrowData?.y === undefined ? undefined : `${String(arrowData.y)}px`,
              }}
            />
          </div>
        </Portal>
      )}
    </>
  );
}
