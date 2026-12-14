import { useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { CloseIcon } from '../../icons';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { TONE_LABELS, toneIcon, type StatusTone } from '../../utils/tones';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Banner.module.css';

const STORAGE_PREFIX = 'nx-banner-dismissed:';

function readDismissed(key: string | undefined): boolean {
  if (!key) return false;
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + key) === '1';
  } catch {
    // Storage can be unavailable (private mode, blocked cookies).
    return false;
  }
}

function writeDismissed(key: string): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, '1');
  } catch {
    // Dismissal still applies for this visit.
  }
}

export interface BannerProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  tone?: StatusTone;
  title?: ReactNode;
  /** A link or button that follows the message. */
  action?: ReactNode;
  /** Replaces the tone's icon; `false` hides it. */
  icon?: ReactNode | false;
  /** Makes the banner dismissible; called after it hides. */
  onDismiss?: () => void;
  dismissible?: boolean;
  dismissLabel?: string;
  /** Remember dismissal in localStorage under this key, so it stays hidden on later visits. */
  persistKey?: string;
  /** Name of the region landmark. */
  label?: string;
  sticky?: boolean;
  ref?: Ref<HTMLElement>;
}

/**
 * A full-width message above the page, for announcements and system status
 * that apply everywhere, such as a trial ending or an outage.
 */
export function Banner({
  tone = 'accent',
  title,
  action,
  icon,
  onDismiss,
  dismissible = onDismiss !== undefined,
  dismissLabel = 'Dismiss announcement',
  persistKey,
  label = 'Announcement',
  sticky = false,
  className,
  children,
  ...props
}: BannerProps) {
  const [dismissed, setDismissed] = useState(() => readDismissed(persistKey));
  if (dismissed) return null;
  const shownIcon = icon === false ? null : (icon ?? toneIcon(tone));

  return (
    <section
      {...props}
      aria-label={label}
      className={cx(shared.toned, styles.banner, className)}
      data-tone={tone}
      data-sticky={sticky || undefined}
    >
      <div className={styles.inner}>
        {shownIcon && (
          <span className={styles.icon} aria-hidden="true">
            {shownIcon}
          </span>
        )}
        <p className={styles.text}>
          {tone !== 'accent' && tone !== 'neutral' && (
            <>
              <VisuallyHidden>{TONE_LABELS[tone]}:</VisuallyHidden>{' '}
            </>
          )}
          {title && (
            <>
              <strong className={styles.title}>{title}</strong>{' '}
            </>
          )}
          {children}
        </p>
        {action && <div className={styles.action}>{action}</div>}
        {dismissible && (
          <button
            type="button"
            className={styles.dismiss}
            aria-label={dismissLabel}
            onClick={() => {
              if (persistKey) writeDismissed(persistKey);
              setDismissed(true);
              onDismiss?.();
            }}
          >
            <CloseIcon aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
