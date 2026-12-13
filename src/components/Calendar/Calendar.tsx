import {
  addDays,
  addMonths,
  addYears,
  differenceInCalendarMonths,
  endOfWeek,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { isRtl } from '../../utils/dom';
import { IconButton } from '../IconButton';
import {
  dayKey,
  formatFullDate,
  formatMonthYear,
  getMonthGrid,
  getWeekdays,
  getWeekStart,
  isDateUnavailable,
  orderRange,
  type DateConstraints,
  type DateRange,
  type WeekStart,
} from './dateUtils';
import styles from './Calendar.module.css';

interface DayState {
  selected: boolean;
  rangeStart?: boolean;
  rangeEnd?: boolean;
  inRange?: boolean;
}

export interface CalendarBaseProps
  extends DateConstraints, Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** First visible month (controlled). */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** BCP 47 locale for names and week start. Defaults to the browser locale. */
  locale?: string;
  /** Override the locale's first day of the week (0 = Sunday). */
  weekStartsOn?: WeekStart;
  /** Months shown side by side. */
  numberOfMonths?: 1 | 2;
  /** Move focus to the focused date on mount (used by picker panels). */
  initialFocus?: boolean;
  /** Content under the grid, such as a "Today" button. */
  footer?: ReactNode;
}

interface CalendarCoreProps extends CalendarBaseProps {
  /** Date that should be reachable with Tab when the calendar first renders. */
  anchorDate: Date | null;
  getDayState: (date: Date, hovered: Date | null) => DayState;
  onSelectDate: (date: Date) => void;
}

const today = () => startOfDay(new Date());

function clampToConstraints(date: Date, { min, max }: DateConstraints): Date {
  if (min && date < startOfDay(min)) return startOfDay(min);
  if (max && date > startOfDay(max)) return startOfDay(max);
  return date;
}

function CalendarCore({
  anchorDate,
  getDayState,
  onSelectDate,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  locale,
  weekStartsOn: weekStartsOnProp,
  numberOfMonths = 1,
  initialFocus = false,
  footer,
  min,
  max,
  isDateDisabled,
  className,
  'aria-label': ariaLabel,
  ...props
}: CalendarCoreProps) {
  const constraints: DateConstraints = { min, max, isDateDisabled };
  const startDate = clampToConstraints(anchorDate ?? defaultMonth ?? today(), constraints);
  const [month, setMonth] = useControllableState({
    value: monthProp ? startOfMonth(monthProp) : undefined,
    defaultValue: startOfMonth(defaultMonth ?? startDate),
    onChange: onMonthChange,
  });
  const [focusedDate, setFocusedDate] = useState(startDate);
  const [hovered, setHovered] = useState<Date | null>(null);
  const shouldFocus = useRef(initialFocus);
  const rootRef = useRef<HTMLDivElement>(null);
  const headingBaseId = useId();
  const weekStartsOn = weekStartsOnProp ?? getWeekStart(locale);
  const weekdays = getWeekdays(locale, weekStartsOn);
  const months = Array.from({ length: numberOfMonths }, (_, index) => addMonths(month, index));
  const lastMonth = months[months.length - 1] ?? month;

  // Keep the roving tab stop inside the visible months.
  const visibleFocus =
    differenceInCalendarMonths(focusedDate, month) >= 0 &&
    differenceInCalendarMonths(focusedDate, lastMonth) <= 0
      ? focusedDate
      : month;

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-day="${dayKey(visibleFocus)}"]:not([data-outside])`)
      ?.focus();
  });

  function moveFocus(date: Date) {
    const target = clampToConstraints(date, constraints);
    setFocusedDate(target);
    if (differenceInCalendarMonths(target, month) < 0) setMonth(startOfMonth(target));
    else if (differenceInCalendarMonths(target, lastMonth) > 0)
      setMonth(startOfMonth(addMonths(target, -(numberOfMonths - 1))));
    shouldFocus.current = true;
  }

  function changeMonth(delta: number) {
    setMonth(addMonths(month, delta));
    setFocusedDate(addMonths(visibleFocus, delta));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const rtl = isRtl(event.currentTarget);
    const { key, shiftKey } = event;
    let next: Date | null = null;
    switch (key) {
      case 'ArrowRight':
        next = addDays(visibleFocus, rtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        next = addDays(visibleFocus, rtl ? 1 : -1);
        break;
      case 'ArrowDown':
        next = addDays(visibleFocus, 7);
        break;
      case 'ArrowUp':
        next = addDays(visibleFocus, -7);
        break;
      case 'Home':
        next = startOfWeek(visibleFocus, { weekStartsOn });
        break;
      case 'End':
        next = startOfDay(endOfWeek(visibleFocus, { weekStartsOn }));
        break;
      case 'PageUp':
        next = shiftKey ? addYears(visibleFocus, -1) : addMonths(visibleFocus, -1);
        break;
      case 'PageDown':
        next = shiftKey ? addYears(visibleFocus, 1) : addMonths(visibleFocus, 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!isDateUnavailable(visibleFocus, constraints)) onSelectDate(visibleFocus);
        return;
      default:
        return;
    }
    event.preventDefault();
    moveFocus(next);
  }

  const canGoBack = !min || startOfMonth(min) < month;
  const canGoForward = !max || startOfMonth(max) > lastMonth;
  const todayDate = today();

  return (
    <div
      {...props}
      ref={rootRef}
      role="group"
      aria-label={ariaLabel}
      className={cx(styles.root, className)}
      data-months={numberOfMonths}
    >
      <div className={styles.months}>
        {months.map((displayMonth, monthIndex) => {
          const headingId = `${headingBaseId}-${String(monthIndex)}`;
          const isFirst = monthIndex === 0;
          const isLast = monthIndex === months.length - 1;
          return (
            <div key={dayKey(displayMonth)} className={styles.month}>
              <div className={styles.header}>
                {isFirst ? (
                  <IconButton
                    size="sm"
                    label="Previous month"
                    icon={<ChevronLeftIcon data-directional="" />}
                    disabled={!canGoBack}
                    onClick={() => {
                      changeMonth(-1);
                    }}
                  />
                ) : (
                  <span className={styles.navSpacer} />
                )}
                <h2 id={headingId} className={styles.heading} aria-live="polite">
                  {formatMonthYear(displayMonth, locale)}
                </h2>
                {isLast ? (
                  <IconButton
                    size="sm"
                    label="Next month"
                    icon={<ChevronRightIcon data-directional="" />}
                    disabled={!canGoForward}
                    onClick={() => {
                      changeMonth(1);
                    }}
                  />
                ) : (
                  <span className={styles.navSpacer} />
                )}
              </div>
              <table
                role="grid"
                aria-labelledby={headingId}
                className={styles.grid}
                onKeyDown={handleKeyDown}
                onMouseLeave={() => {
                  setHovered(null);
                }}
              >
                <thead>
                  <tr>
                    {weekdays.map((weekday) => (
                      <th
                        key={weekday.long}
                        scope="col"
                        abbr={weekday.long}
                        className={styles.weekday}
                      >
                        {weekday.short}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {getMonthGrid(displayMonth, weekStartsOn).map((week) => (
                    <tr key={dayKey(week[0] ?? displayMonth)}>
                      {week.map((date) => {
                        const outside = !isSameMonth(date, displayMonth);
                        // With two months, adjacent-month days would repeat, so leave them blank.
                        if (outside && numberOfMonths > 1) {
                          return <td key={dayKey(date)} className={styles.empty} />;
                        }
                        const unavailable = isDateUnavailable(date, constraints);
                        const state = getDayState(date, hovered);
                        const focusable = !outside && isSameDay(date, visibleFocus);
                        return (
                          <td
                            key={dayKey(date)}
                            role="gridcell"
                            tabIndex={focusable ? 0 : -1}
                            aria-selected={state.selected}
                            aria-disabled={unavailable || undefined}
                            aria-current={isSameDay(date, todayDate) ? 'date' : undefined}
                            aria-label={formatFullDate(date, locale)}
                            className={styles.day}
                            data-day={dayKey(date)}
                            data-outside={outside || undefined}
                            data-range-start={state.rangeStart || undefined}
                            data-range-end={state.rangeEnd || undefined}
                            data-in-range={state.inRange || undefined}
                            onClick={() => {
                              if (unavailable) return;
                              setFocusedDate(date);
                              if (outside) setMonth(startOfMonth(date));
                              onSelectDate(date);
                            }}
                            onMouseEnter={() => {
                              setHovered(date);
                            }}
                            onFocus={() => {
                              if (!outside) setFocusedDate(date);
                            }}
                          >
                            <span className={styles.dayNumber}>{date.getDate()}</span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}

export interface CalendarProps extends CalendarBaseProps {
  /** Selected date (controlled). */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date) => void;
}

/**
 * A month grid for choosing a date, following the WAI-ARIA date picker grid:
 * arrows move by day and week, Page Up/Down by month, Shift+Page Up/Down by year.
 */
export function Calendar({ value, defaultValue = null, onValueChange, ...props }: CalendarProps) {
  const [selected, setSelected] = useControllableState<Date | null>({
    value,
    defaultValue,
    onChange: (date) => {
      if (date) onValueChange?.(date);
    },
  });
  return (
    <CalendarCore
      {...props}
      anchorDate={selected}
      getDayState={(date) => ({ selected: selected !== null && isSameDay(date, selected) })}
      onSelectDate={setSelected}
    />
  );
}

export interface RangeCalendarProps extends CalendarBaseProps {
  /** Selected range (controlled). */
  value?: DateRange;
  defaultValue?: DateRange;
  /** Called after each click: first with only `start`, then with both ends. */
  onValueChange?: (range: DateRange) => void;
}

/** A calendar for choosing a start and end date. Hovering previews the range. */
export function RangeCalendar({
  value,
  defaultValue = { start: null, end: null },
  onValueChange,
  ...props
}: RangeCalendarProps) {
  const [range, setRange] = useControllableState<DateRange>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  function getDayState(date: Date, hovered: Date | null): DayState {
    const { start, end } = range;
    if (!start) return { selected: false };
    const previewEnd = end ?? hovered;
    if (!previewEnd) {
      const isStart = isSameDay(date, start);
      return { selected: isStart, rangeStart: isStart, rangeEnd: isStart };
    }
    const ordered = orderRange(start, previewEnd);
    const isStart = isSameDay(date, ordered.start);
    const isEnd = isSameDay(date, ordered.end);
    const inRange = date >= ordered.start && date <= ordered.end;
    return {
      selected: end ? inRange : isSameDay(date, start),
      rangeStart: isStart,
      rangeEnd: isEnd,
      inRange,
    };
  }

  return (
    <CalendarCore
      {...props}
      anchorDate={range.start}
      getDayState={getDayState}
      onSelectDate={(date) => {
        if (!range.start || range.end) {
          setRange({ start: date, end: null });
        } else {
          setRange(orderRange(range.start, date));
        }
      }}
    />
  );
}
