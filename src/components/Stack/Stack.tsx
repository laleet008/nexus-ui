import type { ElementType } from 'react';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import { responsiveVars, spaceVar, type Responsive, type SpaceToken } from '../../utils/tokens';
import styles from './Stack.module.css';

export type StackDirection = 'row' | 'column' | 'row-reverse' | 'column-reverse';
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

const ALIGN: Record<StackAlign, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
  baseline: 'baseline',
};

const JUSTIFY: Record<StackJustify, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
};

export interface StackOwnProps {
  /** Main axis. Accepts a breakpoint map, e.g. `{ base: 'column', md: 'row' }`. */
  direction?: Responsive<StackDirection>;
  /** Space between children. Accepts a breakpoint map. */
  gap?: Responsive<SpaceToken>;
  align?: StackAlign;
  justify?: StackJustify;
  /** Allow children to wrap onto new lines. */
  wrap?: boolean;
  /**
   * Draw a divider line between children. The line follows the base direction:
   * horizontal lines for columns, vertical lines for rows.
   */
  dividers?: boolean;
  /** Make the stack an inline-level element. */
  inline?: boolean;
}

export type StackProps<E extends ElementType = 'div'> = PolymorphicProps<E, StackOwnProps>;

/**
 * Arranges children in a row or column with consistent token gaps.
 * Direction and gap can change per breakpoint.
 */
export function Stack<E extends ElementType = 'div'>({
  as,
  direction = 'column',
  gap = '3',
  align,
  justify,
  wrap = false,
  dividers = false,
  inline = false,
  className,
  style,
  ...props
}: StackProps<E>) {
  const Component: ElementType = as ?? 'div';
  const baseDirection = typeof direction === 'string' ? direction : (direction.base ?? 'column');
  const dividerAxis = baseDirection.startsWith('row') ? 'vertical' : 'horizontal';
  return (
    <Component
      className={cx(styles.stack, className)}
      data-wrap={wrap || undefined}
      data-dividers={dividers ? dividerAxis : undefined}
      data-inline={inline || undefined}
      style={{
        ...responsiveVars('nx-stack-direction', direction, (value) => value),
        ...responsiveVars('nx-stack-gap', gap, spaceVar),
        ...(align ? { alignItems: ALIGN[align] } : {}),
        ...(justify ? { justifyContent: JUSTIFY[justify] } : {}),
        ...style,
      }}
      {...props}
    />
  );
}

export type DirectionalStackProps<E extends ElementType = 'div'> = Omit<StackProps<E>, 'direction'>;

/** Horizontal stack: children in a row, vertically centred. */
export function HStack<E extends ElementType = 'div'>(props: DirectionalStackProps<E>) {
  const stackProps = { align: 'center', ...props, direction: 'row' } as StackProps<E>;
  return <Stack<E> {...stackProps} />;
}

/** Vertical stack: children in a column. */
export function VStack<E extends ElementType = 'div'>(props: DirectionalStackProps<E>) {
  const stackProps = { ...props, direction: 'column' } as StackProps<E>;
  return <Stack<E> {...stackProps} />;
}
