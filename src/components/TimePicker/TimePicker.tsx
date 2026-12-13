import { useId, useMemo, useState } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { ClockIcon } from '../../icons';
import type { ListboxOption } from '../../primitives/listbox';
import { Combobox, type ComboboxProps } from '../Combobox';
import {
  formatTime,
  generateTimes,
  minutesToTime,
  parseTime,
  timeToMinutes,
  usesTwelveHourClock,
} from './timeUtils';
import styles from './TimePicker.module.css';

export interface TimePickerProps extends Omit<
  ComboboxProps,
  | 'options'
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'filter'
  | 'allowCustomValue'
  | 'min'
  | 'max'
  | 'step'
> {
  /** Selected time as "HH:mm" (controlled). */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (time: string | null) => void;
  /** Minutes between suggested times. */
  step?: number;
  /** Earliest allowed time, "HH:mm". */
  min?: string;
  /** Latest allowed time, "HH:mm". */
  max?: string;
  /** BCP 47 locale for the display format. */
  locale?: string;
  /** Force a 12- or 24-hour clock instead of the locale default. */
  hourCycle?: 12 | 24;
  /** Message shown when typed text is not a time in range. */
  invalidTimeMessage?: string;
}

/**
 * Time field with suggestions every `step` minutes. People can also type a
 * time in many forms ("930", "9:30 pm", "21:30"); it is normalised to "HH:mm".
 */
export function TimePicker({
  value,
  defaultValue = null,
  onValueChange,
  step = 30,
  min,
  max,
  locale,
  hourCycle,
  invalidTimeMessage,
  name,
  invalid,
  className,
  'aria-describedby': ariaDescribedBy,
  ...props
}: TimePickerProps) {
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [error, setError] = useState(false);
  const errorId = useId();
  const hour12 = hourCycle === undefined ? usesTwelveHourClock(locale) : hourCycle === 12;
  const minMinutes = timeToMinutes(min) ?? 0;
  const maxMinutes = timeToMinutes(max) ?? 24 * 60 - 1;
  const selectedMinutes = timeToMinutes(selected);

  const options = useMemo<ListboxOption[]>(() => {
    const times = generateTimes(step, minMinutes, maxMinutes);
    // Keep a typed time that is off the step grid in the list so it can be shown.
    if (selectedMinutes !== null && !times.includes(selectedMinutes)) {
      times.push(selectedMinutes);
      times.sort((a, b) => a - b);
    }
    return times.map((minutes) => {
      const time = minutesToTime(minutes);
      return {
        value: time,
        label: formatTime(minutes, locale, hour12),
        keywords: [time, time.replace(':', ''), formatTime(minutes, 'en-US', true)],
      };
    });
  }, [step, minMinutes, maxMinutes, selectedMinutes, locale, hour12]);

  function handleValueChange(next: string | null) {
    if (next === null) {
      setError(false);
      setSelected(null);
      return;
    }
    const minutes = timeToMinutes(next) ?? parseTime(next);
    if (minutes === null || minutes < minMinutes || minutes > maxMinutes) {
      setError(true);
      return;
    }
    setError(false);
    setSelected(minutesToTime(minutes));
  }

  const range =
    min || max
      ? ` between ${formatTime(minMinutes, locale, hour12)} and ${formatTime(maxMinutes, locale, hour12)}`
      : '';

  return (
    <div className={styles.root}>
      <Combobox
        {...props}
        className={className}
        options={options}
        value={selected}
        onValueChange={handleValueChange}
        filter={(option, query) => {
          const needle = query.trim().toLowerCase().replace(/\s+/g, '');
          if (!needle) return true;
          const parsed = parseTime(query);
          if (parsed !== null && option.value === minutesToTime(parsed)) return true;
          return [option.label, ...(option.keywords ?? [])].some((text) =>
            text.toLowerCase().replace(/\s+/g, '').startsWith(needle),
          );
        }}
        allowCustomValue
        invalid={invalid ?? (error ? true : undefined)}
        aria-describedby={
          [ariaDescribedBy, error ? errorId : undefined].filter(Boolean).join(' ') || undefined
        }
        startAdornment={<ClockIcon />}
        placeholder={props.placeholder ?? (hour12 ? 'h:mm am' : 'hh:mm')}
        emptyMessage="Press Enter to use this time"
      />
      {error && (
        <span id={errorId} className={styles.error} role="alert">
          {invalidTimeMessage ??
            `Enter a time such as ${formatTime(9 * 60 + 30, locale, hour12)}${range}.`}
        </span>
      )}
      {name && <input type="hidden" name={name} value={selected ?? ''} />}
    </div>
  );
}
