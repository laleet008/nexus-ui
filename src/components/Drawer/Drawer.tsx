import {
  cloneElement,
  useId,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { CloseIcon } from '../../icons';
import { ModalLayer } from '../../primitives/ModalLayer';
import { cx } from '../../utils/cx';
import { IconButton } from '../IconButton';
import type { DialogTriggerProps } from '../Modal';
import styles from './Drawer.module.css';

export type DrawerPlacement = 'start' | 'end' | 'bottom';

export interface DrawerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'role'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement<DialogTriggerProps>;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** Edge the drawer slides from. `start` and `end` follow the reading direction. */
  placement?: DrawerPlacement;
  size?: 'sm' | 'md' | 'lg';
  closeLabel?: string;
  closeOnBackdrop?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  finalFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * A modal panel that slides in from an edge, for side tasks such as filters,
 * details or settings. On small screens a bottom drawer works like a sheet.
 */
export function Drawer({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  placement = 'end',
  size = 'md',
  closeLabel = 'Close',
  closeOnBackdrop = true,
  initialFocusRef,
  finalFocusRef,
  className,
  ...props
}: DrawerProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const titleId = useId();
  const descriptionId = useId();

  return (
    <>
      {trigger &&
        cloneElement(trigger, {
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          onClick: (event: MouseEvent<HTMLElement>) => {
            trigger.props.onClick?.(event);
            if (!event.defaultPrevented) setOpen(true);
          },
        })}
      <ModalLayer
        {...props}
        open={open}
        onDismiss={() => {
          setOpen(false);
        }}
        placement={placement}
        closeOnBackdrop={closeOnBackdrop}
        initialFocusRef={initialFocusRef}
        finalFocusRef={finalFocusRef}
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={cx(styles.drawer, className)}
        data-size={size}
      >
        {placement === 'bottom' && <span className={styles.handle} aria-hidden="true" />}
        <header className={styles.header}>
          <div className={styles.headings}>
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className={styles.description}>
                {description}
              </p>
            )}
          </div>
          <IconButton
            size="sm"
            label={closeLabel}
            icon={<CloseIcon />}
            onClick={() => {
              setOpen(false);
            }}
          />
        </header>
        <div className={styles.body}>{children}</div>
        {footer && <footer className={styles.footer}>{footer}</footer>}
      </ModalLayer>
    </>
  );
}
