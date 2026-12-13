export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Number of decimal places in a step, e.g. 0.05 → 2. */
export function getPrecision(step: number): number {
  if (!Number.isFinite(step)) return 0;
  const text = String(step);
  const exponent = /e-(\d+)$/.exec(text);
  if (exponent?.[1]) return Number(exponent[1]);
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
}

/** Snaps a value to the nearest step measured from min, avoiding float drift. */
export function snapToStep(value: number, step: number, min = 0): number {
  if (step <= 0) return value;
  const precision = getPrecision(step);
  const snapped = Math.round((value - min) / step) * step + min;
  return Number(snapped.toFixed(precision));
}

/** Maps a value to a percentage of the min→max range. */
export function toPercent(value: number, min: number, max: number): number {
  if (max === min) return 0;
  return ((clamp(value, min, max) - min) / (max - min)) * 100;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  // One decimal below 10, without a trailing ".0": 1.5 KB, 2 KB, 50 MB.
  return `${String(Number(value.toFixed(value < 10 ? 1 : 0)))} ${units[unit] ?? 'TB'}`;
}
