import {
  useRef,
  type ComponentPropsWithRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import shared from '../../styles/shared.module.css';
import { useFieldControl } from '../FormField';
import styles from './Input.module.css';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'prefix'> {
  size?: InputSize;
  /** Marks the value as invalid (also inherited from FormField `error`). */
  invalid?: boolean;
  /** Content before the text: an icon, a currency symbol or a short unit. */
  startAdornment?: ReactNode;
  /** Content after the text: an icon, a unit or a small action button. */
  endAdornment?: ReactNode;
  /** Native `size` attribute (visible character width). */
  htmlSize?: number;
  /** Props for the outer wrapper that draws the border. */
  wrapperProps?: HTMLAttributes<HTMLDivElement> & { 'data-testid'?: string };
}

/**
 * Single-line text field. Reads label, description and error wiring from
 * FormField, and supports start/end adornments for icons, units and actions.
 */
export function Input({
  size = 'md',
  invalid,
  startAdornment,
  endAdornment,
  htmlSize,
  wrapperProps,
  id,
  required,
  disabled,
  readOnly,
  className,
  type = 'text',
  ref,
  'aria-describedby': ariaDescribedBy,
  ...props
}: InputProps) {
  const field = useFieldControl({
    id,
    invalid,
    required,
    disabled,
    readOnly,
    describedBy: ariaDescribedBy,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);

  function handleWrapperMouseDown(event: MouseEvent<HTMLDivElement>) {
    wrapperProps?.onMouseDown?.(event);
    const target = event.target as HTMLElement;
    if (target === inputRef.current || target.closest('button, a, input, select, textarea')) return;
    event.preventDefault();
    inputRef.current?.focus();
  }

  return (
    // Pointer convenience: clicking the padding focuses the input, which stays the keyboard target.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      {...wrapperProps}
      className={cx(shared.control, styles.wrapper, wrapperProps?.className)}
      data-size={size}
      data-invalid={field.invalid || undefined}
      data-disabled={field.disabled || undefined}
      data-readonly={field.readOnly || undefined}
      onMouseDown={handleWrapperMouseDown}
    >
      {startAdornment && (
        <span className={cx(shared.controlAddon, styles.adornment)} data-position="start">
          {startAdornment}
        </span>
      )}
      <input
        ref={mergedRef}
        id={field.id}
        type={type}
        size={htmlSize}
        className={cx(shared.controlInput, styles.input, className)}
        required={field.required}
        disabled={field.disabled}
        readOnly={field.readOnly}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
        {...props}
      />
      {endAdornment && (
        <span className={cx(shared.controlAddon, styles.adornment)} data-position="end">
          {endAdornment}
        </span>
      )}
    </div>
  );
}
