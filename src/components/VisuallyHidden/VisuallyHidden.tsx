import type { ElementType } from 'react';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import styles from './VisuallyHidden.module.css';

export type VisuallyHiddenProps<E extends ElementType = 'span'> = PolymorphicProps<
  E,
  {
    /** Reveal the content while it (or a descendant) has keyboard focus, e.g. skip links. */
    focusable?: boolean;
  }
>;

/**
 * Hides content visually while keeping it available to screen readers.
 * Use it for extra context that sighted users get from layout or icons.
 */
export function VisuallyHidden<E extends ElementType = 'span'>({
  as,
  focusable = false,
  className,
  ...props
}: VisuallyHiddenProps<E>) {
  const Component: ElementType = as ?? 'span';
  return (
    <Component className={cx(styles.root, focusable && styles.focusable, className)} {...props} />
  );
}
