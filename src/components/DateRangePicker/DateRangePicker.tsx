import { differenceInCalendarDays } from 'date-fns';
import { useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { CalendarIcon } from '../../icons';
import { FloatingPanel } from '../../primitives/FloatingPanel';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { Button } from '../Button';
import { RangeCalendar } from '../Calendar';
import {
  formatDate,
  getDatePattern,
  getPatternPlaceholder,
  isDateUnavailable,
  parseDate,
  type DateConstraints,
  type DateRange,
  type WeekStart,
} from '../Calendar/dateUtils';
import { useFieldControl } from '../FormField';
import { IconButton } from '../IconButton';
import styles from './DateRangePicker.module.css';

export interface DateRangePreset {
  label: string;
  /** Called when the preset is chosen, so relative ranges use the current date. */
  getRange: () => { start: Date; end: Date };
}

export interface DateRangePickerProps
  extends DateConstraints, Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
  locale?: string;
  weekStartsOn?: WeekStart;
  /** Shortcuts such as "Last 7 days", listed beside the calendar. */
  presets?: readonly DateRangePreset[];
  /** Accessible names of the two text fields. */
  startLabel?: string;
  endLabel?: string;
  /** Form field names for the ISO start and end dates. */
  startName?: string;
  endName?: string;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  id?: string;
}

type Edge = 'start' | 'end';

/**
 * Start and end date fields with a two-month range calendar. Typing in either
 * field works, and presets cover common ranges.
 */
export function DateRangePicker({
  value,
  defaultValue = { start: null, end: null },
  onValueChange,
  locale,
  weekStartsOn,
  min,
  max,
  isDateDisabled,
  presets,
  startLabel = 'Start date',
  endLabel = 'End date',
  startName,
  endName,
  size = 'md',
  invalid,
  disabled,
  required,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ...props
}: DateRangePickerProps) {
  const pattern = getDatePattern(locale);
  const hint = getPatternPlaceholder(pattern);
  const constraints: DateConstraints = { min, max, isDateDisabled };
  const [range, setRange] = useControllableState<DateRange>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const format = (date: Date | null) => (date ? formatDate(date, pattern) : '');
  const [text, setText] = useState({ start: format(range.start), end: format(range.end) });
  const [errors, setErrors] = useState<Partial<Record<Edge | 'order', boolean>>>({});
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>(range);
  const isNarrow = useMediaQuery('(max-width: 40rem)');
  const anchorRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hintId = useId();
  const errorId = useId();
  const dialogLabelId = useId();
  const hasError = Boolean(errors.start || errors.end || errors.order);

  const field = useFieldControl({
    id,
    invalid: invalid ?? (hasError ? true : undefined),
    required,
    disabled,
    describedBy: [ariaDescribedBy, hintId, hasError ? errorId : undefined]
      .filter(Boolean)
      .join(' '),
  });

  const startTime = range.start?.getTime();
  const endTime = range.end?.getTime();
  useEffect(() => {
    const toText = (time: number | undefined) =>
      time === undefined ? '' : formatDate(new Date(time), pattern);
    setText({ start: toText(startTime), end: toText(endTime) });
  }, [startTime, endTime, pattern]);

  function commit(edge: Edge) {
    const raw = text[edge].trim();
    const parsed = raw === '' ? null : parseDate(raw, pattern);
    const valid = raw === '' || (parsed !== null && !isDateUnavailable(parsed, constraints));
    const next: DateRange = { ...range, [edge]: valid ? parsed : range[edge] };
    const outOfOrder =
      next.start !== null &&
      next.end !== null &&
      differenceInCalendarDays(next.end, next.start) < 0;
    setErrors({ ...errors, [edge]: !valid, order: outOfOrder });
    if (!valid || outOfOrder) return;
    if (parsed) setText((previous) => ({ ...previous, [edge]: formatDate(parsed, pattern) }));
    if (
      next.start?.getTime() !== range.start?.getTime() ||
      next.end?.getTime() !== range.end?.getTime()
    ) {
      setRange(next);
    }
  }

  function openPanel() {
    if (field.disabled) return;
    setDraft(range);
    setOpen(true);
  }

  function applyRange(next: { start: Date; end: Date }) {
    setRange(next);
    setErrors({});
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, edge: Edge) {
    if (event.key === 'Enter') commit(edge);
    if (event.key === 'ArrowDown' && event.altKey) {
      event.preventDefault();
      openPanel();
    }
  }

  const errorMessage = errors.order
    ? 'The end date must be on or after the start date.'
    : `Enter valid dates as ${hint}.`;

  function renderInput(edge: Edge) {
    return (
      <input
        id={edge === 'start' ? field.id : undefined}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        className={cx(shared.controlInput, styles.input)}
        aria-label={edge === 'start' ? startLabel : endLabel}
        aria-describedby={field.describedBy}
        aria-invalid={errors[edge] || errors.order || field.invalid || undefined}
        placeholder={hint}
        value={text[edge]}
        required={field.required}
        disabled={field.disabled}
        onChange={(event) => {
          setText((previous) => ({ ...previous, [edge]: event.target.value }));
        }}
        onBlur={() => {
          commit(edge);
        }}
        onKeyDown={(event) => {
          handleKeyDown(event, edge);
        }}
      />
    );
  }

  return (
    <div {...props} className={cx(styles.root, className)}>
      <div
        ref={anchorRef}
        role="group"
        aria-labelledby={field.labelledBy}
        className={cx(shared.control, styles.control)}
        data-size={size}
        data-invalid={field.invalid || undefined}
        data-disabled={field.disabled || undefined}
      >
        {renderInput('start')}
        <span className={styles.separator} aria-hidden="true">
          –
        </span>
        {renderInput('end')}
        <IconButton
          ref={buttonRef}
          size="sm"
          label="Choose dates"
          icon={<CalendarIcon />}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={field.disabled}
          onClick={() => {
            if (open) setOpen(false);
            else openPanel();
          }}
        />
      </div>
      <span id={hintId} hidden>
        Format: {hint}
      </span>
      {hasError && (
        <span id={errorId} className={styles.error} role="alert">
          {errorMessage}
        </span>
      )}
      {startName && (
        <input
          type="hidden"
          name={startName}
          value={range.start ? formatDate(range.start, 'yyyy-MM-dd') : ''}
        />
      )}
      {endName && (
        <input
          type="hidden"
          name={endName}
          value={range.end ? formatDate(range.end, 'yyyy-MM-dd') : ''}
        />
      )}
      <FloatingPanel
        open={open}
        onDismiss={() => {
          setOpen(false);
        }}
        anchorRef={anchorRef}
        finalFocusRef={buttonRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={dialogLabelId}
        className={styles.panel}
      >
        <span id={dialogLabelId} hidden>
          Choose dates
        </span>
        <div className={styles.panelBody}>
          {presets && presets.length > 0 && (
            <ul className={styles.presets} aria-label="Presets">
              {presets.map((preset) => (
                <li key={preset.label}>
                  <Button
                    size="sm"
                    variant="ghost"
                    fullWidth
                    className={styles.preset}
                    onClick={() => {
                      applyRange(preset.getRange());
                    }}
                  >
                    {preset.label}
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <RangeCalendar
            initialFocus
            value={draft}
            onValueChange={(next) => {
              setDraft(next);
              if (next.start && next.end) applyRange({ start: next.start, end: next.end });
            }}
            numberOfMonths={isNarrow ? 1 : 2}
            locale={locale}
            weekStartsOn={weekStartsOn}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
          />
        </div>
        <p className={styles.status} aria-live="polite">
          {draft.start && !draft.end
            ? `Start: ${formatDate(draft.start, pattern)}. Now choose the end date.`
            : 'Choose the start date.'}
        </p>
      </FloatingPanel>
    </div>
  );
}
