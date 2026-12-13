import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Spinner.module.css';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type SpinnerTone = 'current' | 'accent' | 'muted';

export interface SpinnerProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  size?: SpinnerSize;
  /** `current` inherits text colour, useful inside buttons. */
  tone?: SpinnerTone;
  /** Text announced to screen readers. */
  label?: string;
  /**
   * Hide from assistive technology, e.g. when a parent already
   * communicates the busy state with aria-busy.
   */
  decorative?: boolean;
}

/**
 * Indicates that something is loading when progress cannot be measured.
 * Announces its label politely; slows down under reduced motion.
 */
export function Spinner({
  size = 'md',
  tone = 'accent',
  label = 'Loading',
  decorative = false,
  className,
  ...props
}: SpinnerProps) {
  const graphic = (
    <svg
      className={styles.svg}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle className={styles.track} cx="12" cy="12" r="9.5" strokeWidth="3" />
      <path
        className={styles.arc}
        d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
  if (decorative) {
    return (
      <span
        className={cx(styles.spinner, className)}
        data-size={size}
        data-tone={tone}
        aria-hidden="true"
        {...props}
      >
        {graphic}
      </span>
    );
  }
  return (
    <span
      className={cx(styles.spinner, className)}
      data-size={size}
      data-tone={tone}
      role="status"
      {...props}
    >
      {graphic}
      <VisuallyHidden>{label}</VisuallyHidden>
    </span>
  );
}
