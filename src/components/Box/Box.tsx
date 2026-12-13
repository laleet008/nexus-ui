import type { CSSProperties, ElementType } from 'react';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import {
  radiusVar,
  shadowVar,
  spaceVar,
  type RadiusToken,
  type ShadowToken,
  type SpaceToken,
} from '../../utils/tokens';
import styles from './Box.module.css';

export type BoxBackground =
  | 'bg'
  | 'subtle'
  | 'muted'
  | 'surface'
  | 'raised'
  | 'sunken'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

const BACKGROUNDS: Record<BoxBackground, string> = {
  bg: 'var(--nx-color-bg)',
  subtle: 'var(--nx-color-bg-subtle)',
  muted: 'var(--nx-color-bg-muted)',
  surface: 'var(--nx-color-surface)',
  raised: 'var(--nx-color-surface-raised)',
  sunken: 'var(--nx-color-surface-sunken)',
  accent: 'var(--nx-color-accent-subtle)',
  success: 'var(--nx-color-success-subtle)',
  warning: 'var(--nx-color-warning-subtle)',
  danger: 'var(--nx-color-danger-subtle)',
  info: 'var(--nx-color-info-subtle)',
};

export type BoxBorder = boolean | 'subtle' | 'strong';

const BORDERS: Record<'default' | 'subtle' | 'strong', string> = {
  default: 'var(--nx-color-border)',
  subtle: 'var(--nx-color-border-subtle)',
  strong: 'var(--nx-color-border-strong)',
};

export interface BoxOwnProps {
  /** Padding on all sides (space token). */
  padding?: SpaceToken;
  /** Inline (start/end) padding; overrides `padding` on that axis. */
  paddingInline?: SpaceToken;
  /** Block (top/bottom) padding; overrides `padding` on that axis. */
  paddingBlock?: SpaceToken;
  /** Margin on all sides. */
  margin?: SpaceToken;
  marginBlock?: SpaceToken;
  marginInline?: SpaceToken;
  background?: BoxBackground;
  radius?: RadiusToken;
  shadow?: ShadowToken;
  border?: BoxBorder;
}

export type BoxProps<E extends ElementType = 'div'> = PolymorphicProps<E, BoxOwnProps>;

/** Maps Box props to inline styles that reference design tokens. */
export function boxStyles({
  padding,
  paddingInline,
  paddingBlock,
  margin,
  marginBlock,
  marginInline,
  background,
  radius,
  shadow,
  border,
}: BoxOwnProps): CSSProperties {
  const style: CSSProperties = {};
  if (padding) style.padding = spaceVar(padding);
  if (paddingInline) style.paddingInline = spaceVar(paddingInline);
  if (paddingBlock) style.paddingBlock = spaceVar(paddingBlock);
  if (margin) style.margin = spaceVar(margin);
  if (marginInline) style.marginInline = spaceVar(marginInline);
  if (marginBlock) style.marginBlock = spaceVar(marginBlock);
  if (background) style.backgroundColor = BACKGROUNDS[background];
  if (radius) style.borderRadius = radiusVar(radius);
  if (shadow) style.boxShadow = shadowVar(shadow);
  if (border) {
    const tone = border === true ? 'default' : border;
    style.border = `var(--nx-border-width-thin) solid ${BORDERS[tone]}`;
  }
  return style;
}

/**
 * The lowest-level layout primitive: a polymorphic element whose spacing,
 * background, radius, shadow and border come from design tokens.
 */
export function Box<E extends ElementType = 'div'>({
  as,
  padding,
  paddingInline,
  paddingBlock,
  margin,
  marginBlock,
  marginInline,
  background,
  radius,
  shadow,
  border,
  className,
  style,
  ...props
}: BoxProps<E>) {
  const Component: ElementType = as ?? 'div';
  return (
    <Component
      className={cx(styles.box, className)}
      style={{
        ...boxStyles({
          padding,
          paddingInline,
          paddingBlock,
          margin,
          marginBlock,
          marginInline,
          background,
          radius,
          shadow,
          border,
        }),
        ...style,
      }}
      {...props}
    />
  );
}
