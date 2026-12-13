/** Locale-aware number parsing and formatting for NumberInput. */

export interface NumberFormatter {
  format: (value: number) => string;
  parse: (text: string) => number | null;
}

function getSeparators(locale: string | undefined) {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  return {
    group: parts.find((part) => part.type === 'group')?.value ?? ',',
    decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
  };
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a formatter for a locale and Intl options. Parsing accepts the
 * locale's group and decimal separators, a leading minus sign and ignores
 * currency symbols, percent signs and spaces.
 */
export function createNumberFormatter(
  locale?: string,
  options: Intl.NumberFormatOptions = {},
): NumberFormatter {
  const formatter = new Intl.NumberFormat(locale, options);
  const { group, decimal } = getSeparators(locale);
  const isPercent = options.style === 'percent';
  // Group separators are often non-breaking spaces; treat any whitespace as one.
  const groupPattern = new RegExp(`${escapeRegExp(group)}|\\s`, 'g');

  return {
    format: (value) => formatter.format(value),
    parse: (text) => {
      const trimmed = text.trim();
      if (trimmed === '' || trimmed === '-') return null;
      const negative = /^[-−]/.test(trimmed) || /^\(.*\)$/.test(trimmed);
      const normalised = trimmed
        .replace(groupPattern, '')
        .replace(new RegExp(escapeRegExp(decimal), 'g'), '.')
        .replace(/[^\d.]/g, '');
      if (normalised === '' || normalised === '.') return null;
      if ((normalised.match(/\./g) ?? []).length > 1) return null;
      const parsed = Number(normalised) * (negative ? -1 : 1);
      if (!Number.isFinite(parsed)) return null;
      return isPercent ? parsed / 100 : parsed;
    },
  };
}
