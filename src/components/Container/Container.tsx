import type { ElementType } from 'react';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import styles from './Container.module.css';

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

export type ContainerProps<E extends ElementType = 'div'> = PolymorphicProps<
  E,
  {
    /** Maximum content width. `sm` suits forms and prose, `xl` suits dashboards. */
    size?: ContainerSize;
    /** Remove the responsive inline padding (gutters). */
    disableGutters?: boolean;
    /** Center the content horizontally. */
    centered?: boolean;
  }
>;

/**
 * Constrains content to a readable maximum width with responsive gutters
 * that grow on larger screens.
 */
export function Container<E extends ElementType = 'div'>({
  as,
  size = 'lg',
  disableGutters = false,
  centered = true,
  className,
  ...props
}: ContainerProps<E>) {
  const Component: ElementType = as ?? 'div';
  return (
    <Component
      className={cx(styles.container, className)}
      data-size={size}
      data-gutters={disableGutters ? undefined : true}
      data-centered={centered || undefined}
      {...props}
    />
  );
}
