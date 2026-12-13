import type { HTMLAttributes, ReactNode, Ref, RefObject } from 'react';
import { useDismiss, type DismissReason } from '../hooks/useDismiss';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { usePresence } from '../hooks/usePresence';
import { useScrollLock } from '../hooks/useScrollLock';
import { cx } from '../utils/cx';
import { useMergedRefs } from '../utils/refs';
import { Portal } from './Portal';
import styles from './ModalLayer.module.css';

export interface ModalLayerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
  open: boolean;
  onDismiss: (reason: DismissReason) => void;
  children: ReactNode;
  role?: 'dialog' | 'alertdialog';
  /** Where the panel sits: centred (modal), or against an edge (drawer). */
  placement?: 'center' | 'top' | 'start' | 'end' | 'bottom';
  closeOnEscape?: boolean;
  /** Close when the backdrop is pressed. */
  closeOnBackdrop?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null> | undefined;
  finalFocusRef?: RefObject<HTMLElement | null> | undefined;
  /** Class for the full-screen layer that holds the backdrop and panel. */
  layerClassName?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * The shared base of Modal, AlertDialog, Drawer and CommandPalette: a portal
 * with a backdrop and a panel that traps focus, locks page scroll, closes on
 * Escape or backdrop press and animates in and out.
 */
export function ModalLayer({
  open,
  onDismiss,
  children,
  role = 'dialog',
  placement = 'center',
  closeOnEscape = true,
  closeOnBackdrop = true,
  initialFocusRef,
  finalFocusRef,
  layerClassName,
  className,
  ref,
  ...props
}: ModalLayerProps) {
  const presence = usePresence<HTMLDivElement>(open);
  const panelRef = useMergedRefs(presence.ref, ref);

  useScrollLock(open);
  useDismiss({
    enabled: open,
    onDismiss,
    refs: [presence.ref],
    closeOnEscape,
    closeOnOutsidePress: closeOnBackdrop,
  });
  useFocusTrap(presence.ref, {
    active: open && presence.isMounted,
    initialFocusRef,
    finalFocusRef,
  });

  if (!presence.isMounted) return null;

  return (
    <Portal>
      <div
        className={cx(styles.layer, layerClassName)}
        data-placement={placement}
        data-state={presence.state}
      >
        <div className={styles.backdrop} data-state={presence.state} aria-hidden="true" />
        <div
          {...props}
          ref={panelRef}
          role={role}
          aria-modal="true"
          tabIndex={-1}
          className={cx(styles.panel, className)}
          data-placement={placement}
          data-state={presence.state}
        >
          {children}
        </div>
      </div>
    </Portal>
  );
}
