import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { ChevronDownIcon, ChevronUpIcon } from '../../icons';
import { clamp, getPrecision, snapToStep } from '../../utils/number';
import { useMergedRefs } from '../../utils/refs';
import { Input, type InputProps } from '../Input';
import { createNumberFormatter } from './numberFormat';
import styles from './NumberInput.module.css';

export interface NumberInputProps extends Omit<
  InputProps,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step' | 'endAdornment'
> {
  /** Current value (controlled). `null` means empty. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Amount for arrow keys and the stepper buttons. */
  step?: number;
  /** Amount for Page Up / Page Down and Shift + arrows. */
  largeStep?: number;
  /** BCP 47 locale for formatting and parsing. Defaults to the browser locale. */
  locale?: string;
  /** Intl.NumberFormat options, e.g. `{ style: 'currency', currency: 'EUR' }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Hide the increment and decrement buttons. */
  hideStepper?: boolean;
  /** Clamp to min/max and snap to step when the field loses focus. */
  clampOnBlur?: boolean;
  incrementLabel?: string;
  decrementLabel?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * Numeric field following the WAI-ARIA spinbutton pattern: arrow keys,
 * Page Up/Down, Home/End, locale-aware formatting and bounds.
 */
export function NumberInput({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  largeStep,
  locale,
  formatOptions,
  hideStepper = false,
  clampOnBlur = true,
  incrementLabel = 'Increase',
  decrementLabel = 'Decrease',
  name,
  disabled,
  readOnly,
  onKeyDown,
  onBlur,
  onFocus,
  ref,
  ...props
}: NumberInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const [current, setCurrent] = useControllableState<number | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const formatter = useMemo(
    () => createNumberFormatter(locale, { maximumFractionDigits: 20, ...formatOptions }),
    [formatOptions, locale],
  );
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? (current === null ? '' : formatter.format(current));
  const bigStep = largeStep ?? step * 10;
  const lower = min ?? Number.NEGATIVE_INFINITY;
  const upper = max ?? Number.POSITIVE_INFINITY;
  const precision = getPrecision(step);

  function normalise(next: number): number {
    const snapped = snapToStep(next, step, Number.isFinite(lower) ? lower : 0);
    return Number(clamp(snapped, lower, upper).toFixed(Math.max(precision, 0)));
  }

  function commit(next: number | null) {
    setDraft(null);
    setCurrent(next === null ? null : normalise(next));
  }

  function increment(amount: number) {
    if (disabled || readOnly) return;
    const base = draft !== null ? formatter.parse(draft) : current;
    const start = base ?? (amount > 0 ? Math.max(0, lower) : Math.min(0, upper));
    commit(base === null ? clamp(start, lower, upper) : start + amount);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const nextText = event.target.value;
    setDraft(nextText);
    const parsed = formatter.parse(nextText);
    if (parsed !== null || nextText.trim() === '') setCurrent(parsed);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    onBlur?.(event);
    if (draft === null) return;
    const parsed = formatter.parse(draft);
    if (parsed === null) commit(null);
    else if (clampOnBlur) commit(parsed);
    else {
      setDraft(null);
      setCurrent(parsed);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const keyActions: Record<string, () => void> = {
      ArrowUp: () => increment(event.shiftKey ? bigStep : step),
      ArrowDown: () => increment(-(event.shiftKey ? bigStep : step)),
      PageUp: () => increment(bigStep),
      PageDown: () => increment(-bigStep),
      Home: () => {
        if (min !== undefined) commit(min);
      },
      End: () => {
        if (max !== undefined) commit(max);
      },
      Enter: () => {
        if (draft !== null) commit(formatter.parse(draft));
      },
    };
    const action = keyActions[event.key];
    if (!action) return;
    if ((event.key === 'Home' && min === undefined) || (event.key === 'End' && max === undefined)) {
      return;
    }
    event.preventDefault();
    action();
  }

  const atMin = current !== null && current <= lower;
  const atMax = current !== null && current >= upper;
  const inactive = Boolean(disabled) || Boolean(readOnly);

  const stepper = hideStepper ? undefined : (
    <span className={styles.stepper}>
      <button
        type="button"
        tabIndex={-1}
        className={styles.stepButton}
        aria-label={incrementLabel}
        disabled={inactive || atMax}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          increment(step);
          inputRef.current?.focus();
        }}
      >
        <ChevronUpIcon />
      </button>
      <button
        type="button"
        tabIndex={-1}
        className={styles.stepButton}
        aria-label={decrementLabel}
        disabled={inactive || atMin}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          increment(-step);
          inputRef.current?.focus();
        }}
      >
        <ChevronDownIcon />
      </button>
    </span>
  );

  return (
    <>
      <Input
        {...props}
        ref={mergedRef}
        type="text"
        role="spinbutton"
        inputMode={precision > 0 || formatOptions?.style === 'percent' ? 'decimal' : 'numeric'}
        autoComplete="off"
        value={text}
        disabled={disabled}
        readOnly={readOnly}
        aria-valuenow={current ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={current === null ? undefined : formatter.format(current)}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        onFocus={onFocus}
        endAdornment={stepper}
      />
      {name && <input type="hidden" name={name} value={current ?? ''} />}
    </>
  );
}
