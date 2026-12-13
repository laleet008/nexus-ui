import { startOfDay } from 'date-fns';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { CalendarIcon } from '../../icons';
import { FloatingPanel } from '../../primitives/FloatingPanel';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import { Button } from '../Button';
import { Calendar } from '../Calendar';
import {
  formatDate,
  getDatePattern,
  getPatternPlaceholder,
  isDateUnavailable,
  parseDate,
  type DateConstraints,
  type WeekStart,
} from '../Calendar/dateUtils';
import { useFieldControl } from '../FormField';
import { IconButton } from '../IconButton';
import styles from './DatePicker.module.css';

export interface DatePickerProps
  extends
    DateConstraints,
    Omit<
      ComponentPropsWithRef<'input'>,
      'value' | 'defaultValue' | 'onChange' | 'size' | 'min' | 'max' | 'type'
    > {
  /** Selected date (controlled). */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  /** BCP 47 locale for the text format and calendar. Defaults to the browser locale. */
  locale?: string;
  weekStartsOn?: WeekStart;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  /** Message shown when typed text is not a valid, available date. */
  invalidDateMessage?: string;
  /** Show "Today" and "Clear" buttons under the calendar. */
  showFooter?: boolean;
}

/**
 * Date field that accepts typed dates in the locale's numeric format and
 * offers a calendar in a dialog for browsing.
 */
export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  locale,
  weekStartsOn,
  min,
  max,
  isDateDisabled,
  size = 'md',
  invalid,
  invalidDateMessage,
  showFooter = true,
  required,
  disabled,
  readOnly,
  name,
  id,
  className,
  placeholder,
  ref,
  onBlur,
  onKeyDown,
  'aria-describedby': ariaDescribedBy,
  ...props
}: DatePickerProps) {
  const pattern = getDatePattern(locale);
  const hint = getPatternPlaceholder(pattern);
  const constraints: DateConstraints = { min, max, isDateDisabled };
  const [selected, setSelected] = useControllableState<Date | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [text, setText] = useState(() => (selected ? formatDate(selected, pattern) : ''));
  const [textError, setTextError] = useState(false);
  const [open, setOpen] = useState(false);
  const formatHintId = useId();
  const errorId = useId();
  const dialogLabelId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);

  const field = useFieldControl({
    id,
    invalid: invalid ?? (textError ? true : undefined),
    required,
    disabled,
    readOnly,
    describedBy: [ariaDescribedBy, formatHintId, textError ? errorId : undefined]
      .filter(Boolean)
      .join(' '),
  });

  // Reflect a value changed from outside in the text.
  const selectedTime = selected?.getTime();
  useEffect(() => {
    setText(selectedTime === undefined ? '' : formatDate(new Date(selectedTime), pattern));
    setTextError(false);
  }, [selectedTime, pattern]);

  function commitText() {
    const trimmed = text.trim();
    if (trimmed === '') {
      setTextError(false);
      if (selected) setSelected(null);
      return;
    }
    const parsed = parseDate(trimmed, pattern);
    if (!parsed || isDateUnavailable(parsed, constraints)) {
      setTextError(true);
      return;
    }
    setTextError(false);
    setText(formatDate(parsed, pattern));
    if (!selected || parsed.getTime() !== selected.getTime()) setSelected(parsed);
  }

  function choose(date: Date | null) {
    setSelected(date);
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'Enter') commitText();
    if (event.key === 'ArrowDown' && event.altKey && !field.disabled && !field.readOnly) {
      event.preventDefault();
      setOpen(true);
    }
  }

  const errorMessage =
    invalidDateMessage ??
    `Enter a valid date as ${hint}${min || max || isDateDisabled ? ' that can be selected' : ''}.`;

  return (
    <div className={cx(styles.root, className)}>
      <div
        ref={anchorRef}
        className={cx(shared.control, styles.control)}
        data-size={size}
        data-invalid={field.invalid || undefined}
        data-disabled={field.disabled || undefined}
        data-readonly={field.readOnly || undefined}
      >
        <input
          {...props}
          ref={mergedRef}
          id={field.id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className={cx(shared.controlInput, styles.input)}
          placeholder={placeholder ?? hint}
          value={text}
          required={field.required}
          disabled={field.disabled}
          readOnly={field.readOnly}
          aria-invalid={field.invalid || undefined}
          aria-describedby={field.describedBy}
          onChange={(event) => {
            setText(event.target.value);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            commitText();
          }}
          onKeyDown={handleKeyDown}
        />
        <IconButton
          ref={buttonRef}
          size="sm"
          label={
            selected ? `Choose date, selected ${formatDate(selected, pattern)}` : 'Choose date'
          }
          icon={<CalendarIcon />}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={field.disabled || field.readOnly}
          className={styles.trigger}
          onClick={() => {
            setOpen((previous) => !previous);
          }}
        />
      </div>
      <span id={formatHintId} hidden>
        Format: {hint}
      </span>
      {textError && (
        <span id={errorId} className={styles.error} role="alert">
          {errorMessage}
        </span>
      )}
      {name && (
        <input
          type="hidden"
          name={name}
          value={selected ? formatDate(selected, 'yyyy-MM-dd') : ''}
        />
      )}
      <FloatingPanel
        open={open}
        onDismiss={() => {
          setOpen(false);
        }}
        anchorRef={anchorRef}
        finalFocusRef={buttonRef}
        placement="bottom-end"
        role="dialog"
        aria-modal="false"
        aria-labelledby={dialogLabelId}
        className={styles.panel}
      >
        <span id={dialogLabelId} hidden>
          Choose date
        </span>
        <Calendar
          initialFocus
          value={selected}
          onValueChange={choose}
          locale={locale}
          weekStartsOn={weekStartsOn}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          footer={
            showFooter ? (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={isDateUnavailable(startOfDay(new Date()), constraints)}
                  onClick={() => {
                    choose(startOfDay(new Date()));
                  }}
                >
                  Today
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!selected}
                  onClick={() => {
                    choose(null);
                  }}
                >
                  Clear
                </Button>
              </>
            ) : undefined
          }
        />
      </FloatingPanel>
    </div>
  );
}
