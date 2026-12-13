import type { CSSProperties } from 'react';

export type SpaceToken =
  | '0'
  | '0-5'
  | '1'
  | '1-5'
  | '2'
  | '2-5'
  | '3'
  | '4'
  | '5'
  | '6'
  | '8'
  | '10'
  | '12'
  | '16'
  | '20'
  | '24';

export type RadiusToken = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
export type ShadowToken = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const BREAKPOINTS = ['base', 'sm', 'md', 'lg', 'xl'] as const;
export type Breakpoint = (typeof BREAKPOINTS)[number];

/** A value, or a map of values per breakpoint (mobile-first, min-width). */
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>;

export function spaceVar(token: SpaceToken): string {
  return `var(--nx-space-${token})`;
}

export function radiusVar(token: RadiusToken): string {
  return `var(--nx-radius-${token})`;
}

export function shadowVar(token: ShadowToken): string {
  return `var(--nx-shadow-${token})`;
}

function isResponsiveMap<T>(value: Responsive<T>): value is Partial<Record<Breakpoint, T>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Converts a responsive prop into custom properties such as
 * `--nx-stack-direction-base` and `--nx-stack-direction-md`.
 * Component CSS reads them inside min-width media queries.
 */
export function responsiveVars<T>(
  name: string,
  value: Responsive<T> | undefined,
  toCss: (value: T) => string,
): CSSProperties {
  if (value === undefined) return {};
  const vars: Record<string, string> = {};
  if (isResponsiveMap(value)) {
    for (const breakpoint of BREAKPOINTS) {
      const entry = value[breakpoint];
      if (entry !== undefined) vars[`--${name}-${breakpoint}`] = toCss(entry);
    }
  } else {
    vars[`--${name}-base`] = toCss(value);
  }
  return vars;
}
