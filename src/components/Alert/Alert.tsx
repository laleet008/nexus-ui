import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { CloseIcon } from '../../icons';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { TONE_LABELS, toneIcon, type StatusTone } from '../../utils/tones';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Alert.module.css';

export type AlertVariant = 'subtle' | 'outline' | 'solid';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: StatusTone;
  variant?: AlertVariant;
  title?: ReactNode;
  /** Replaces the tone's icon; `false` hides it. */
  icon?: ReactNode | false;
  /** Buttons or links shown under the message. */
  actions?: ReactNode;
  /** Shows a close button that calls this. */
  onDismiss?: () => void;
  dismissLabel?: string;
  /**
   * Announce the alert when it appears: `polite` waits for a pause
   * (`role="status"`), `assertive` interrupts (`role="alert"`). Leave `off`
   * for messages present when the page loads.
   */
  live?: 'off' | 'polite' | 'assertive';
  /** Spoken before the message to convey the tone; defaults per tone. */
  toneLabel?: string;
  ref?: Ref<HTMLDivElement>;
}

/** A prominent message about the state of a page or section. */
export function Alert({
  tone = 'info',
  variant = 'subtle',
  title,
  icon,
  actions,
  onDismiss,
  dismissLabel = 'Dismiss',
  live = 'off',
  toneLabel = TONE_LABELS[tone],
  className,
  children,
  ...props
}: AlertProps) {
  const role = live === 'assertive' ? 'alert' : live === 'polite' ? 'status' : undefined;
  const shownIcon = icon === false ? null : (icon ?? toneIcon(tone));
  return (
    <div
      {...props}
      role={role}
      className={cx(shared.toned, styles.alert, className)}
      data-tone={tone}
      data-variant={variant}
    >
      {shownIcon && (
        <span className={styles.icon} aria-hidden="true">
          {shownIcon}
        </span>
      )}
      <div className={styles.body}>
        {title ? (
          <p className={styles.title}>
            <VisuallyHidden>{toneLabel}:</VisuallyHidden> {title}
          </p>
        ) : (
          <VisuallyHidden>{toneLabel}:</VisuallyHidden>
        )}{' '}
        {children && <div className={styles.message}>{children}</div>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          className={styles.dismiss}
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <CloseIcon aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
