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
import styles from './Modal.module.css';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface DialogTriggerProps {
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  'aria-haspopup'?: 'dialog';
  'aria-expanded'?: boolean;
}

export interface ModalProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'role'> {
  /** Open state (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Heading that names the dialog. */
  title: ReactNode;
  /** Short text under the title, linked with aria-describedby. */
  description?: ReactNode;
  children?: ReactNode;
  /** Actions at the bottom, usually buttons. */
  footer?: ReactNode;
  size?: ModalSize;
  /** Element that opens the modal; it receives onClick and ARIA attributes. */
  trigger?: ReactElement<DialogTriggerProps>;
  hideCloseButton?: boolean;
  closeLabel?: string;
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
  /** Element focused on open. Defaults to the first focusable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Element focused on close. Defaults to the element that had focus before. */
  finalFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * A dialog that blocks the page until it is closed. Focus moves inside and
 * stays there; Escape, the close button or the backdrop close it, and focus
 * returns to where it was.
 */
export function Modal({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = 'md',
  trigger,
  hideCloseButton = false,
  closeLabel = 'Close',
  closeOnEscape = true,
  closeOnBackdrop = true,
  initialFocusRef,
  finalFocusRef,
  className,
  ...props
}: ModalProps) {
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
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        closeOnEscape={closeOnEscape}
        closeOnBackdrop={closeOnBackdrop}
        initialFocusRef={initialFocusRef}
        finalFocusRef={finalFocusRef}
        className={cx(styles.modal, className)}
        data-size={size}
      >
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
          {!hideCloseButton && (
            <IconButton
              size="sm"
              label={closeLabel}
              icon={<CloseIcon />}
              className={styles.close}
              onClick={() => {
                setOpen(false);
              }}
            />
          )}
        </header>
        {children !== undefined && <div className={styles.body}>{children}</div>}
        {footer && <footer className={styles.footer}>{footer}</footer>}
      </ModalLayer>
    </>
  );
}
