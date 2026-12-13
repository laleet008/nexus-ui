import {
  addDays,
  endOfDay,
  format,
  isValid,
  parse,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface DateConstraints {
  min?: Date | undefined;
  max?: Date | undefined;
  /** Return true for dates that cannot be chosen (holidays, booked days). */
  isDateDisabled?: ((date: Date) => boolean) | undefined;
}

interface LocaleWithWeekInfo extends Intl.Locale {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
}

/** First day of the week for a locale (0 = Sunday), from Intl when the browser supports it. */
export function getWeekStart(locale: string | undefined): WeekStart {
  try {
    const intlLocale = new Intl.Locale(
      locale ?? new Intl.DateTimeFormat().resolvedOptions().locale,
    ) as LocaleWithWeekInfo;
    const info = intlLocale.getWeekInfo?.() ?? intlLocale.weekInfo;
    if (info) return (info.firstDay % 7) as WeekStart;
  } catch {
    // Invalid locale tags fall back to Monday below.
  }
  return 1;
}

/** Weekday names in display order, short ("Mo") and long ("Monday"). */
export function getWeekdays(locale: string | undefined, weekStartsOn: WeekStart) {
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const long = new Intl.DateTimeFormat(locale, { weekday: 'long' });
  const start = startOfWeek(new Date(2024, 0, 10), { weekStartsOn });
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(start, index);
    return { short: short.format(day), long: long.format(day) };
  });
}

/** Six weeks of dates covering `month`, so every month grid has the same height. */
export function getMonthGrid(month: Date, weekStartsOn: WeekStart): Date[][] {
  const first = startOfWeek(startOfMonth(month), { weekStartsOn });
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day)),
  );
}

export function formatMonthYear(date: Date, locale: string | undefined): string {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
}

export function formatFullDate(date: Date, locale: string | undefined): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** A date-fns pattern matching the locale's numeric date order, e.g. "dd/MM/yyyy". */
export function getDatePattern(locale: string | undefined): string {
  const parts = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(2024, 10, 22));
  const tokens: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {
    year: 'yyyy',
    month: 'MM',
    day: 'dd',
  };
  return parts
    .map((part) =>
      part.type === 'literal' ? part.value.replace(/[a-zA-Z]/g, '') : (tokens[part.type] ?? ''),
    )
    .join('');
}

/** Placeholder text for a pattern, e.g. "dd/mm/yyyy". */
export function getPatternPlaceholder(pattern: string): string {
  return pattern.toLowerCase();
}

export function formatDate(date: Date, pattern: string): string {
  return format(date, pattern);
}

/** Parses typed text in the locale pattern (single-digit day and month allowed) or ISO format. */
export function parseDate(text: string, pattern: string, reference = new Date()): Date | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const lenient = pattern.replace('MM', 'M').replace('dd', 'd');
  for (const candidate of [pattern, lenient]) {
    const parsed = parse(trimmed, candidate, reference);
    if (isValid(parsed) && parsed.getFullYear() >= 1000) return startOfDay(parsed);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const iso = parseISO(trimmed);
    if (isValid(iso)) return startOfDay(iso);
  }
  return null;
}

export function isDateUnavailable(
  date: Date,
  { min, max, isDateDisabled }: DateConstraints,
): boolean {
  if (min && date < startOfDay(min)) return true;
  if (max && date > endOfDay(max)) return true;
  return isDateDisabled?.(date) ?? false;
}

/** Stable key for a calendar day, used for data attributes and React keys. */
export function dayKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/** Puts a range in chronological order. */
export function orderRange(a: Date, b: Date): { start: Date; end: Date } {
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}
