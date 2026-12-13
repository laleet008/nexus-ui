import type { ElementType, MouseEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import { Spinner } from '../Spinner';
import { useButtonGroup, type ButtonSize, type ButtonVariant } from './buttonContext';
import styles from './Button.module.css';

export interface ButtonOwnProps {
  /** Visual emphasis. Use one `primary` button per view for the main action. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner, sets aria-busy and blocks clicks while keeping focus. */
  loading?: boolean;
  /** Replaces the label while loading, e.g. "Saving…". */
  loadingText?: string;
  /** Icon before the label (logical start, flips in RTL). */
  startIcon?: ReactNode;
  /** Icon after the label. */
  endIcon?: ReactNode;
  /** Stretch to the container width. */
  fullWidth?: boolean;
  disabled?: boolean;
  children?: ReactNode;
  /** Not called while the button is disabled or loading. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

export type ButtonProps<E extends ElementType = 'button'> = PolymorphicProps<E, ButtonOwnProps>;

/**
 * Triggers an action. Renders a native `<button type="button">` by default,
 * or another element (such as a link) through `as`.
 */
export function Button<E extends ElementType = 'button'>({
  as,
  variant,
  size,
  loading = false,
  loadingText,
  startIcon,
  endIcon,
  fullWidth = false,
  disabled,
  className,
  children,
  onClick,
  ...props
}: ButtonProps<E>) {
  const group = useButtonGroup();
  const Component: ElementType = as ?? 'button';
  const isNativeButton = Component === 'button';
  const isDisabled = disabled ?? group?.disabled ?? false;
  const resolvedVariant = variant ?? group?.variant ?? 'secondary';
  const resolvedSize = size ?? group?.size ?? 'md';
  const blocked = isDisabled || loading;

  function handleClick(event: MouseEvent<HTMLElement>) {
    if (blocked) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  }

  const nativeProps = isNativeButton
    ? {
        type: 'button' as const,
        disabled: isDisabled && !loading,
        'aria-disabled': loading ? true : undefined,
      }
    : {
        'aria-disabled': blocked ? true : undefined,
        tabIndex: isDisabled ? -1 : undefined,
      };

  return (
    <Component
      className={cx(styles.button, className)}
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      data-loading={loading || undefined}
      data-full-width={fullWidth || undefined}
      data-disabled={isDisabled || undefined}
      aria-busy={loading || undefined}
      {...nativeProps}
      {...props}
      onClick={handleClick}
    >
      {loading && (
        <span className={styles.spinner}>
          <Spinner size={resolvedSize === 'lg' ? 'md' : 'sm'} tone="current" decorative />
        </span>
      )}
      <span className={styles.content} data-hidden={loading && !loadingText ? true : undefined}>
        {startIcon && !loading && <span className={styles.icon}>{startIcon}</span>}
        {loading && loadingText ? loadingText : children}
        {endIcon && <span className={styles.icon}>{endIcon}</span>}
      </span>
    </Component>
  );
}
