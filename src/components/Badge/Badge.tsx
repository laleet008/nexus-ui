import type { HTMLAttributes, ReactNode, Ref } from 'react';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import type { StatusTone } from '../../utils/tones';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Badge.module.css';

export type BadgeVariant = 'subtle' | 'solid' | 'outline';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Leading coloured dot, for statuses such as “Active”. */
  dot?: boolean;
  icon?: ReactNode;
  /** Shows a number, capped at `max` (e.g. “99+”). Ignored when children are given. */
  count?: number;
  max?: number;
  /**
   * Text read instead of the visible content, for counts that need words,
   * e.g. “12 unread messages”.
   */
  label?: string;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A short label for status, category or a count. Not interactive: use Tag
 * for removable or selectable labels.
 */
export function Badge({
  tone = 'neutral',
  variant = 'subtle',
  size = 'md',
  dot = false,
  icon,
  count,
  max = 99,
  label,
  className,
  children,
  ...props
}: BadgeProps) {
  const content =
    children ?? (count === undefined ? null : count > max ? `${String(max)}+` : String(count));
  return (
    <span
      {...props}
      className={cx(shared.toned, styles.badge, className)}
      data-tone={tone}
      data-variant={variant}
      data-size={size}
      data-count={count !== undefined && children === undefined ? '' : undefined}
    >
      {dot && <span className={styles.dot} aria-hidden="true" />}
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {label === undefined ? (
        content
      ) : (
        <>
          <span aria-hidden="true">{content}</span>
          <VisuallyHidden>{label}</VisuallyHidden>
        </>
      )}
    </span>
  );
}
