import type { ElementType } from 'react';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import { responsiveVars, spaceVar, type Responsive, type SpaceToken } from '../../utils/tokens';
import styles from './Grid.module.css';

export interface GridOwnProps {
  /** Number of equal columns. Accepts a breakpoint map, e.g. `{ base: 1, md: 3 }`. */
  columns?: Responsive<number>;
  /**
   * Fluid columns: as many as fit with at least this width (CSS length).
   * Takes precedence over `columns`.
   */
  minChildWidth?: string;
  /** Gap between rows and columns. */
  gap?: Responsive<SpaceToken>;
  rowGap?: SpaceToken;
  columnGap?: SpaceToken;
  alignItems?: 'start' | 'center' | 'end' | 'stretch';
}

export type GridProps<E extends ElementType = 'div'> = PolymorphicProps<E, GridOwnProps>;

const repeatColumns = (count: number) => `repeat(${String(count)}, minmax(0, 1fr))`;

/** Two-dimensional layout with responsive column counts or fluid auto-fit columns. */
export function Grid<E extends ElementType = 'div'>({
  as,
  columns = 1,
  minChildWidth,
  gap = '4',
  rowGap,
  columnGap,
  alignItems,
  className,
  style,
  ...props
}: GridProps<E>) {
  const Component: ElementType = as ?? 'div';
  return (
    <Component
      className={cx(styles.grid, className)}
      data-fluid={minChildWidth ? true : undefined}
      style={{
        ...(minChildWidth
          ? { '--nx-grid-min': `min(${minChildWidth}, 100%)` }
          : responsiveVars('nx-grid-columns', columns, repeatColumns)),
        ...responsiveVars('nx-grid-gap', gap, spaceVar),
        ...(rowGap ? { rowGap: spaceVar(rowGap) } : {}),
        ...(columnGap ? { columnGap: spaceVar(columnGap) } : {}),
        ...(alignItems ? { alignItems } : {}),
        ...style,
      }}
      {...props}
    />
  );
}

export type GridSpan = number | 'full';

export interface GridItemOwnProps {
  /** Columns to span. Accepts a breakpoint map. `full` spans every column. */
  colSpan?: Responsive<GridSpan>;
  /** Rows to span. */
  rowSpan?: number;
}

export type GridItemProps<E extends ElementType = 'div'> = PolymorphicProps<E, GridItemOwnProps>;

const spanColumns = (span: GridSpan) => (span === 'full' ? '1 / -1' : `span ${String(span)}`);

/** A grid cell that can span several columns or rows. */
export function GridItem<E extends ElementType = 'div'>({
  as,
  colSpan,
  rowSpan,
  className,
  style,
  ...props
}: GridItemProps<E>) {
  const Component: ElementType = as ?? 'div';
  return (
    <Component
      className={cx(styles.item, className)}
      style={{
        ...responsiveVars('nx-grid-span', colSpan, spanColumns),
        ...(rowSpan ? { gridRow: `span ${String(rowSpan)}` } : {}),
        ...style,
      }}
      {...props}
    />
  );
}
