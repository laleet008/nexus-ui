import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const srcDir = join(import.meta.dirname, '..');

function collectCss(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return collectCss(path);
    return name.endsWith('.css') ? [path] : [];
  });
}

const tokenSource = ['tokens/primitives.css', 'tokens/semantic.css']
  .map((file) => readFileSync(join(srcDir, file), 'utf8'))
  .join('\n');
const definedTokens = new Set(
  Array.from(tokenSource.matchAll(/(--nx-[a-z0-9-]+)\s*:/g), (match) => match[1]),
);
const componentCss = [
  ...collectCss(join(srcDir, 'components')),
  ...collectCss(join(srcDir, 'primitives')),
  join(srcDir, 'styles/shared.module.css'),
];

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

describe('design tokens', () => {
  it('defines a full scale for every token group', () => {
    for (const prefix of [
      '--nx-color-',
      '--nx-space-',
      '--nx-font-size-',
      '--nx-radius-',
      '--nx-shadow-',
      '--nx-z-',
      '--nx-duration-',
      '--nx-ease-',
    ]) {
      const count = [...definedTokens].filter((token) => token?.startsWith(prefix)).length;
      expect(count, prefix).toBeGreaterThanOrEqual(5);
    }
  });

  it('collapses every duration under reduced motion', () => {
    const durations = [...definedTokens].filter((token) => token?.startsWith('--nx-duration-'));
    const reduced = /\[data-motion='reduce'\]\s*{([^}]*)}/.exec(tokenSource)?.[1] ?? '';
    for (const token of durations) expect(reduced, token).toContain(`${token ?? ''}:`);
  });

  it.each(componentCss.map((path) => [relative(srcDir, path), path]))(
    '%s only references defined tokens',
    (_name, path) => {
      const css = stripComments(readFileSync(path, 'utf8'));
      const local = new Set(Array.from(css.matchAll(/(--nx-[a-z0-9-]+)\s*:/g), (m) => m[1]));
      // var(--x, fallback) is an optional hook set by inline styles; only
      // references without a fallback must resolve to a defined token.
      const used = Array.from(css.matchAll(/var\((--nx-[a-z0-9-]+)\s*\)/g), (m) => m[1]);
      const missing = used.filter((token) => !definedTokens.has(token) && !local.has(token));
      expect(missing).toEqual([]);
      // Global design-token names must exist even when a fallback is given.
      const globalGroups =
        /^--nx-(color|space|font|line-height|letter-spacing|radius|shadow|z|duration|ease|size|border-width|focus)-/;
      const withFallback = Array.from(
        css.matchAll(/var\((--nx-[a-z0-9-]+)\s*,/g),
        (m) => m[1] ?? '',
      ).filter((token) => globalGroups.test(token));
      expect(withFallback.filter((token) => !definedTokens.has(token))).toEqual([]);
    },
  );

  it.each(componentCss.map((path) => [relative(srcDir, path), path]))(
    '%s has no hard-coded colours, z-indices or durations',
    (_name, path) => {
      const css = stripComments(readFileSync(path, 'utf8'));
      expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
      expect(css).not.toMatch(/\b(rgba?|hsla?|oklch)\(/i);
      expect(css).not.toMatch(/z-index:\s*-?\d/);
      expect(css).not.toMatch(/\b\d+m?s\b(?![^(]*\))/);
    },
  );
});
