import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import type { SpaceToken } from '../../utils/tokens';
import styles from './Divider.module.css';

export type DividerOrientation = 'horizontal' | 'vertical';

export interface DividerProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  orientation?: DividerOrientation;
  variant?: 'solid' | 'dashed';
  /** Text in the middle of a horizontal divider, e.g. "or". */
  label?: ReactNode;
  labelPosition?: 'start' | 'center' | 'end';
  /** Space around the line (margin on the block axis, or inline axis when vertical). */
  spacing?: SpaceToken;
  /**
   * Purely visual: hidden from assistive technology. Use when the divider only
   * decorates and does not separate distinct sections.
   */
  decorative?: boolean;
}

/**
 * Separates content. Exposed as a `separator` to assistive technology unless
 * decorative; labelled dividers read their label as normal text.
 */
export function Divider({
  orientation = 'horizontal',
  variant = 'solid',
  label,
  labelPosition = 'center',
  spacing = '4',
  decorative = false,
  className,
  style,
  ...props
}: DividerProps) {
  const spacingStyle = { '--nx-divider-spacing': `var(--nx-space-${spacing})`, ...style };
  if (label !== undefined && label !== null && orientation === 'horizontal') {
    return (
      <div
        className={cx(styles.labelled, className)}
        data-variant={variant}
        data-position={labelPosition}
        style={spacingStyle}
        {...props}
      >
        <span className={styles.line} aria-hidden="true" />
        <span className={styles.label}>{label}</span>
        <span className={styles.line} aria-hidden="true" />
      </div>
    );
  }
  const semantics = decorative
    ? { role: 'none' as const }
    : {
        role: 'separator' as const,
        'aria-orientation': orientation === 'vertical' ? ('vertical' as const) : undefined,
      };
  return (
    <div
      className={cx(styles.divider, className)}
      data-orientation={orientation}
      data-variant={variant}
      style={spacingStyle}
      {...semantics}
      {...props}
    />
  );
}
