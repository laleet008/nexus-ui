const MINUTES_PER_DAY = 24 * 60;

/** Minutes after midnight for an "HH:mm" string, or null if it is not one. */
export function timeToMinutes(time: string | null | undefined): number | null {
  if (!time) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/** "HH:mm" for minutes after midnight. */
export function minutesToTime(total: number): string {
  const wrapped = ((total % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = Math.floor(wrapped / 60);
  const minutes = wrapped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** Whether the locale writes times with AM/PM. */
export function usesTwelveHourClock(locale: string | undefined): boolean {
  const options = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions();
  return options.hour12 ?? false;
}

export function formatTime(total: number, locale: string | undefined, hour12?: boolean): string {
  const date = new Date(2000, 0, 1, Math.floor(total / 60), total % 60);
  const twelveHour = hour12 ?? usesTwelveHourClock(locale);
  // 24-hour clocks read best with two-digit hours ("08:00").
  return new Intl.DateTimeFormat(locale, {
    hour: twelveHour ? 'numeric' : '2-digit',
    minute: '2-digit',
    hour12: twelveHour,
  }).format(date);
}

/**
 * Reads loosely typed times: "9", "930", "9:30", "9.30", "21:30", "9pm",
 * "9:30 p.m.", "12am". Returns minutes after midnight, or null.
 */
export function parseTime(text: string): number | null {
  const cleaned = text.trim().toLowerCase().replace(/\./g, ':').replace(/\s+/g, '');
  const match = /^(\d{1,2})(?::?(\d{2}))?(?::\d{2})?(a|am|a:m:|p|pm|p:m:)?$/.exec(cleaned);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = match[2] === undefined ? 0 : Number(match[2]);
  const meridiem = match[3]?.[0];
  if (minutes > 59) return null;
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === 'p' && hours !== 12) hours += 12;
    if (meridiem === 'a' && hours === 12) hours = 0;
  } else if (hours > 23) {
    return null;
  }
  return hours * 60 + minutes;
}

/** Times from `min` to `max` (inclusive) every `step` minutes. */
export function generateTimes(step: number, min = 0, max = MINUTES_PER_DAY - 1): number[] {
  const safeStep = Math.max(1, Math.round(step));
  const times: number[] = [];
  for (let time = Math.ceil(min / safeStep) * safeStep; time <= max; time += safeStep) {
    times.push(time);
  }
  return times;
}
