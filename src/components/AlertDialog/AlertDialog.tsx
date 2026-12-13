import {
  cloneElement,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { ErrorIcon, WarningIcon } from '../../icons';
import { ModalLayer } from '../../primitives/ModalLayer';
import { cx } from '../../utils/cx';
import { Button } from '../Button';
import type { DialogTriggerProps } from '../Modal';
import styles from './AlertDialog.module.css';

export interface AlertDialogProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'role'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement<DialogTriggerProps>;
  /** A question or statement naming the consequence, e.g. "Delete 3 files?" */
  title: ReactNode;
  /** What will happen and whether it can be undone. */
  description: ReactNode;
  /** Extra content between the description and the actions. */
  children?: ReactNode;
  /** Label of the action button; name the action ("Delete files"), not "OK". */
  confirmLabel: string;
  cancelLabel?: string;
  /** Called on confirm. Return a promise to show a loading state until it settles. */
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
  /** `danger` for destructive actions. */
  tone?: 'danger' | 'primary';
}

/**
 * Interrupts with a question that needs an answer, typically to confirm a
 * destructive action. Focus starts on the safe choice (Cancel).
 */
export function AlertDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  tone = 'danger',
  className,
  ...props
}: AlertDialogProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  function cancel() {
    if (pending) return;
    setError(null);
    onCancel?.();
    setOpen(false);
  }

  async function confirm() {
    setError(null);
    const result = onConfirm();
    if (!(result instanceof Promise)) {
      setOpen(false);
      return;
    }
    setPending(true);
    try {
      await result;
      setOpen(false);
    } catch (reason) {
      setError(
        reason instanceof Error && reason.message
          ? reason.message
          : 'Something went wrong. Try again.',
      );
    } finally {
      setPending(false);
    }
  }

  const Icon = tone === 'danger' ? ErrorIcon : WarningIcon;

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
        role="alertdialog"
        open={open}
        onDismiss={cancel}
        closeOnBackdrop={false}
        initialFocusRef={cancelRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-busy={pending || undefined}
        className={cx(styles.dialog, className)}
        data-tone={tone}
      >
        <div className={styles.content}>
          <span className={styles.icon} aria-hidden="true">
            <Icon />
          </span>
          <div className={styles.text}>
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
            <div id={descriptionId} className={styles.description}>
              {description}
            </div>
            {children}
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
        <div className={styles.actions}>
          <Button ref={cancelRef} onClick={cancel} disabled={pending}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            loading={pending}
            onClick={() => {
              void confirm();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </ModalLayer>
    </>
  );
}
