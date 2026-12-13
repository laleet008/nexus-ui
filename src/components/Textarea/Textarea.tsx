import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
} from 'react';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import { useFieldControl } from '../FormField';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Textarea.module.css';

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  /** Grow with the content between `minRows` and `maxRows`. */
  autoResize?: boolean;
  minRows?: number;
  maxRows?: number;
  /** Show a character counter. Requires `maxLength` to show the limit. */
  showCount?: boolean;
  /** Announce the remaining characters once this many or fewer are left. */
  countWarningThreshold?: number;
  /** Allow manual resizing. Ignored with autoResize. */
  resize?: 'none' | 'vertical' | 'both';
}

/**
 * Multi-line text field with optional auto-resize and an accessible
 * character counter.
 */
export function Textarea({
  size = 'md',
  invalid,
  autoResize = false,
  minRows = 3,
  maxRows = 12,
  showCount = false,
  countWarningThreshold = 20,
  resize = 'vertical',
  id,
  required,
  disabled,
  readOnly,
  maxLength,
  value,
  defaultValue,
  onChange,
  className,
  rows,
  ref,
  'aria-describedby': ariaDescribedBy,
  ...props
}: TextareaProps) {
  const counterId = useId();
  const field = useFieldControl({
    id,
    invalid,
    required,
    disabled,
    readOnly,
    describedBy:
      [ariaDescribedBy, showCount ? counterId : undefined].filter(Boolean).join(' ') || undefined,
  });
  const localRef = useRef<HTMLTextAreaElement>(null);
  const mergedRef = useMergedRefs(localRef, ref);
  const isControlled = value !== undefined;
  const [uncontrolledLength, setUncontrolledLength] = useState(
    typeof defaultValue === 'string' ? defaultValue.length : 0,
  );
  const length = isControlled ? String(value).length : uncontrolledLength;

  const fitContent = useCallback(() => {
    const element = localRef.current;
    if (!element || !autoResize) return;
    const style = window.getComputedStyle(element);
    const lineHeight = Number.parseFloat(style.lineHeight) || 20;
    const padding =
      Number.parseFloat(style.paddingTop || '0') + Number.parseFloat(style.paddingBottom || '0');
    const border =
      Number.parseFloat(style.borderTopWidth || '0') +
      Number.parseFloat(style.borderBottomWidth || '0');
    element.style.height = 'auto';
    const min = minRows * lineHeight + padding + border;
    const max = maxRows * lineHeight + padding + border;
    const next = Math.min(Math.max(element.scrollHeight + border, min), max);
    element.style.height = `${String(next)}px`;
    element.style.overflowY = element.scrollHeight + border > max ? 'auto' : 'hidden';
  }, [autoResize, maxRows, minRows]);

  useLayoutEffect(() => {
    fitContent();
  }, [fitContent, value]);

  useEffect(() => {
    if (!autoResize) return;
    window.addEventListener('resize', fitContent);
    return () => window.removeEventListener('resize', fitContent);
  }, [autoResize, fitContent]);

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    if (!isControlled) setUncontrolledLength(event.target.value.length);
    onChange?.(event);
    fitContent();
  }

  const remaining = maxLength !== undefined ? maxLength - length : undefined;
  const nearLimit = remaining !== undefined && remaining <= countWarningThreshold;

  return (
    <div className={styles.root}>
      <div
        className={cx(shared.control, styles.control)}
        data-size={size}
        data-invalid={field.invalid || undefined}
        data-disabled={field.disabled || undefined}
        data-readonly={field.readOnly || undefined}
      >
        <textarea
          ref={mergedRef}
          id={field.id}
          className={cx(shared.controlInput, styles.textarea, className)}
          rows={rows ?? minRows}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          required={field.required}
          disabled={field.disabled}
          readOnly={field.readOnly}
          aria-invalid={field.invalid || undefined}
          aria-describedby={field.describedBy}
          data-resize={autoResize ? 'none' : resize}
          onChange={handleChange}
          {...props}
        />
      </div>
      {showCount && (
        <>
          <span
            id={counterId}
            className={styles.counter}
            data-warning={nearLimit || undefined}
            data-over={remaining !== undefined && remaining < 0 ? true : undefined}
          >
            {maxLength !== undefined
              ? `${String(length)} / ${String(maxLength)} characters`
              : `${String(length)} characters`}
          </span>
          <VisuallyHidden aria-live="polite">
            {nearLimit ? `${String(Math.max(remaining, 0))} characters remaining` : ''}
          </VisuallyHidden>
        </>
      )}
    </div>
  );
}
