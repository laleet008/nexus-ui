import type { ComponentPropsWithRef, CSSProperties } from 'react';
import { cx } from '../../utils/cx';
import styles from './AspectRatio.module.css';

export interface AspectRatioProps extends ComponentPropsWithRef<'div'> {
  /** Width divided by height, e.g. `16 / 9` or `1`. */
  ratio?: number;
  /** How media children fill the box. */
  fit?: 'cover' | 'contain';
}

/**
 * Keeps content at a fixed width-to-height ratio. Images, video and iframes
 * inside fill the box, which prevents layout shift while media loads.
 */
export function AspectRatio({
  ratio = 16 / 9,
  fit = 'cover',
  className,
  style,
  ...props
}: AspectRatioProps) {
  const safeRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  return (
    <div
      className={cx(styles.root, className)}
      data-fit={fit}
      style={{ '--nx-aspect-ratio': String(safeRatio), ...style } as CSSProperties}
      {...props}
    />
  );
}
