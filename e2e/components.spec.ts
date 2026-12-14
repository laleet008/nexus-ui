import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, openStory } from './helpers';

test.describe('Key component flows', () => {
  test('menu opens from the keyboard and returns focus', async ({ page }) => {
    await openStory(page, 'overlays-menu--default');
    const trigger = page.getByRole('button', { name: 'Actions' });
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: /Rename/ })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('menuitem', { name: /Delete/ })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('combobox filters options and selects with the keyboard', async ({ page }) => {
    await openStory(page, 'selection-and-dates-combobox--default');
    const input = page.getByRole('combobox').first();
    await input.fill('a');
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(input).not.toHaveValue('a');
  });

  test('data grid renders 10,000 rows without them all in the DOM', async ({ page }) => {
    await openStory(page, 'data-display-datagrid--ten-thousand-rows');
    const grid = page.getByRole('grid', { name: 'All employees' });
    await expect(grid).toHaveAttribute('aria-rowcount', '10001');
    expect(await grid.getByRole('row').count()).toBeLessThan(60);
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`core stories pass axe in the ${theme} theme`, async ({ page }) => {
      for (const id of [
        'inputs-button--variants',
        'data-display-badge--tones-and-variants',
        'data-display-table--sortable',
        'feedback-alert--tones',
      ]) {
        await openStory(page, id, { theme });
        await expectNoA11yViolations(page);
      }
    });
  }
});
