import {
  useId,
  useMemo,
  useRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { CloseIcon } from '../../icons';
import { FloatingPanel } from '../../primitives/FloatingPanel';
import type { Placement } from '../../primitives/useFloatingPosition';
import { cx } from '../../utils/cx';
import { createStrictContext } from '../../utils/context';
import { useMergedRefs } from '../../utils/refs';
import { Button, type ButtonProps } from '../Button';
import { IconButton } from '../IconButton';
import styles from './Popover.module.css';

interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: RefObject<HTMLElement | null>;
  contentId: string;
  placement: Placement;
  modal: boolean;
}

const [PopoverContext, usePopoverContext] = createStrictContext<PopoverContextValue>('Popover');

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Preferred side; it flips when there is no room. */
  placement?: Placement;
  /** Keep focus inside until closed (for popovers that hold a small form). */
  modal?: boolean;
  children: ReactNode;
}

/**
 * Non-modal floating content anchored to a trigger: help text, small forms,
 * previews. Compose with PopoverTrigger, PopoverContent and PopoverClose.
 */
export function Popover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = 'bottom',
  modal = false,
  children,
}: PopoverProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const triggerRef = useRef<HTMLElement>(null);
  const contentId = useId();
  const value = useMemo(
    () => ({ open, setOpen, triggerRef, contentId, placement, modal }),
    [open, setOpen, contentId, placement, modal],
  );
  return <PopoverContext.Provider value={value}>{children}</PopoverContext.Provider>;
}

export type PopoverTriggerProps = ButtonProps;

/** The button that toggles the popover. Accepts every Button prop. */
export function PopoverTrigger({ onClick, ref, ...props }: PopoverTriggerProps) {
  const { open, setOpen, triggerRef, contentId } = usePopoverContext();
  const mergedRef = useMergedRefs<HTMLButtonElement>(
    triggerRef as RefObject<HTMLButtonElement | null>,
    ref,
  );
  return (
    <Button
      {...props}
      ref={mergedRef}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      onClick={(event: MouseEvent<HTMLElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(!open);
      }}
    />
  );
}

export interface PopoverContentProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'role'
> {
  /** Heading that names the popover. Without it, pass `aria-label`. */
  title?: ReactNode;
  /** Show a close button in the corner. */
  showClose?: boolean;
  closeLabel?: string;
  /** Draw a pointer towards the trigger. */
  arrow?: boolean;
  /** Element focused on open. Defaults to the first focusable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/** The floating panel. It is a `role="dialog"` named by its title. */
export function PopoverContent({
  title,
  showClose = false,
  closeLabel = 'Close',
  arrow = true,
  initialFocusRef,
  className,
  children,
  ...props
}: PopoverContentProps) {
  const { open, setOpen, triggerRef, contentId, placement, modal } = usePopoverContext();
  const titleId = useId();
  return (
    <FloatingPanel
      {...props}
      id={contentId}
      open={open}
      onDismiss={() => {
        setOpen(false);
      }}
      anchorRef={triggerRef}
      placement={placement}
      arrow={arrow}
      trapFocus={modal}
      initialFocusRef={initialFocusRef}
      role="dialog"
      aria-modal={modal || undefined}
      aria-labelledby={title ? titleId : undefined}
      className={cx(styles.content, className)}
    >
      {(title || showClose) && (
        <div className={styles.header}>
          {title && (
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
          )}
          {showClose && (
            <IconButton
              size="xs"
              label={closeLabel}
              icon={<CloseIcon />}
              className={styles.close}
              onClick={() => {
                setOpen(false);
              }}
            />
          )}
        </div>
      )}
      <div className={styles.body}>{children}</div>
    </FloatingPanel>
  );
}

/** A button inside the content that closes the popover. */
export function PopoverClose({ onClick, ...props }: ButtonProps) {
  const { setOpen } = usePopoverContext();
  return (
    <Button
      {...props}
      onClick={(event: MouseEvent<HTMLElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(false);
      }}
    />
  );
}
