import type { CSSProperties, ElementType } from 'react';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import styles from './Typography.module.css';

export type TextSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold';
export type TextTone =
  'default' | 'muted' | 'subtle' | 'accent' | 'success' | 'warning' | 'danger' | 'inherit';
export type TextAlign = 'start' | 'center' | 'end';

interface SharedTypographyProps {
  /** Font size token. */
  size?: TextSize;
  /** Font weight token. */
  weight?: TextWeight;
  /** Semantic colour. */
  tone?: TextTone;
  /** Logical text alignment (respects RTL). */
  align?: TextAlign;
  /** `true` truncates to one line with an ellipsis; a number clamps to that many lines. */
  truncate?: boolean | number;
}

function typographyData({ size, weight, tone, align, truncate }: SharedTypographyProps) {
  const clamp = typeof truncate === 'number' && truncate > 1 ? truncate : undefined;
  return {
    'data-size': size,
    'data-weight': weight,
    'data-tone': tone,
    'data-align': align,
    'data-truncate': truncate === true || truncate === 1 ? 'line' : clamp ? 'lines' : undefined,
    style: clamp ? ({ '--nx-text-lines': clamp } as CSSProperties) : undefined,
  };
}

export type TextProps<E extends ElementType = 'p'> = PolymorphicProps<
  E,
  SharedTypographyProps & {
    /** Render in the monospace font with tabular numbers. */
    mono?: boolean;
  }
>;

/** Body text with token-based size, weight and tone. Renders a `<p>` by default. */
export function Text<E extends ElementType = 'p'>({
  as,
  size = 'md',
  weight,
  tone = 'default',
  align,
  truncate,
  mono = false,
  className,
  style,
  ...props
}: TextProps<E>) {
  const Component: ElementType = as ?? 'p';
  const data = typographyData({ size, weight, tone, align, truncate });
  return (
    <Component
      className={cx(styles.root, styles.text, mono && styles.mono, className)}
      {...data}
      style={{ ...data.style, ...style }}
      {...props}
    />
  );
}

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const DEFAULT_HEADING_SIZE: Record<HeadingLevel, TextSize> = {
  1: '4xl',
  2: '3xl',
  3: '2xl',
  4: 'xl',
  5: 'lg',
  6: 'md',
};

export type HeadingProps<E extends ElementType = 'h2'> = PolymorphicProps<
  E,
  SharedTypographyProps & {
    /** Document outline level. Sets the element (`h1`–`h6`) and the default size. */
    level?: HeadingLevel;
  }
>;

/**
 * Section heading. `level` controls semantics; `size` controls appearance,
 * so the outline stays correct whatever the visual hierarchy.
 */
export function Heading<E extends ElementType = 'h2'>({
  as,
  level = 2,
  size,
  weight = 'semibold',
  tone = 'default',
  align,
  truncate,
  className,
  style,
  ...props
}: HeadingProps<E>) {
  const Component: ElementType = as ?? (`h${String(level)}` as ElementType);
  const data = typographyData({
    size: size ?? DEFAULT_HEADING_SIZE[level],
    weight,
    tone,
    align,
    truncate,
  });
  return (
    <Component
      className={cx(styles.root, styles.heading, className)}
      {...data}
      style={{ ...data.style, ...style }}
      {...props}
    />
  );
}
