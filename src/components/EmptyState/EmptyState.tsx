import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../utils/cx';
import styles from './EmptyState.module.css';

export type EmptyStateSize = 'sm' | 'md' | 'lg';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** An icon, or a larger illustration. Decorative. */
  icon?: ReactNode;
  /** The next step, such as a primary button and a secondary link. */
  actions?: ReactNode;
  /** Heading level, to fit the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  size?: EmptyStateSize;
  /** `dashed` draws a drop-zone style border. */
  variant?: 'plain' | 'dashed';
  ref?: Ref<HTMLDivElement>;
}

/**
 * Shown where content would be when there is none yet: an empty list, no
 * search results or a first-run screen. It explains why and offers the next step.
 */
export function EmptyState({
  title,
  description,
  icon,
  actions,
  headingLevel = 2,
  size = 'md',
  variant = 'plain',
  className,
  children,
  ...props
}: EmptyStateProps) {
  const Heading = `h${String(headingLevel)}` as 'h2';
  return (
    <div {...props} className={cx(styles.empty, className)} data-size={size} data-variant={variant}>
      {icon && (
        <div className={styles.icon} aria-hidden="true">
          {icon}
        </div>
      )}
      <Heading className={styles.title}>{title}</Heading>
      {description && <p className={styles.description}>{description}</p>}
      {children}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
