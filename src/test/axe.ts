import axe from 'axe-core';
import { expect } from 'vitest';

/**
 * Runs axe-core against a rendered container and fails with a readable report.
 * Colour contrast is checked in Storybook (real rendering) because jsdom has no layout.
 */
export async function expectNoA11yViolations(container: Element = document.body): Promise<void> {
  const results = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  const report = results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.help}\n${violation.nodes
        .map((node) => `  ${node.target.join(' ')}`)
        .join('\n')}`,
  );
  expect(report, report.join('\n\n')).toEqual([]);
}
