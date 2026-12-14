import { createRequire } from 'node:module';
import { expect, type Page } from '@playwright/test';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');

export interface StoryOptions {
  theme?: 'light' | 'dark';
  direction?: 'ltr' | 'rtl';
}

/** Opens one story on its own, without the Storybook UI around it. */
export async function openStory(page: Page, id: string, options: StoryOptions = {}) {
  // Instant transitions, so checks never see a colour half-way through a theme change.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const globals = [
    options.theme && `theme:${options.theme}`,
    options.direction && `direction:${options.direction}`,
  ]
    .filter(Boolean)
    .join(';');
  await page.goto(`/iframe.html?id=${id}&viewMode=story${globals ? `&globals=${globals}` : ''}`);
  await page.locator('#storybook-root > *').first().waitFor();
  if (options.theme) {
    await expect(page.locator('html')).toHaveAttribute('data-theme', options.theme);
  }
}

interface AxeResult {
  violations: { id: string; help: string; nodes: { target: string[] }[] }[];
}

/**
 * Runs axe-core in the real browser, including colour contrast (which jsdom
 * cannot check), against WCAG 2.2 A and AA rules.
 */
export async function expectNoA11yViolations(page: Page) {
  await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(async () => {
    const { axe } = window as unknown as {
      axe: { run: (context: Element, options: object) => Promise<AxeResult> };
    };
    const root = document.querySelector('#storybook-root') ?? document.body;
    const options = {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    };
    // Storybook's a11y addon runs axe after each render too; only one run may be active.
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await axe.run(root, options);
      } catch (error) {
        if (attempt >= 20 || !String(error).includes('already running')) throw error;
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }
  });
  const report = result.violations.map(
    (violation) =>
      `${violation.id}: ${violation.help}\n${violation.nodes
        .map((node) => `  ${node.target.join(' ')}`)
        .join('\n')}`,
  );
  expect(report, report.join('\n\n')).toEqual([]);
}

/** A date `days` from today in the en-GB input format (dd/MM/yyyy). */
export function dateFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [date.getDate(), date.getMonth() + 1]
    .map((part) => String(part).padStart(2, '0'))
    .concat(String(date.getFullYear()))
    .join('/');
}
