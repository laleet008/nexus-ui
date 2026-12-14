import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, openStory } from './helpers';

test.describe('Admin dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await openStory(page, 'examples-admin-dashboard--admin-dashboard');
  });

  test('opens the command palette with the keyboard shortcut', async ({ page }) => {
    // The page picks ⌘ or Ctrl from its user agent, which device presets may set to another OS.
    const apple = await page.evaluate(() => /mac|iphone|ipad|ipod/i.test(navigator.userAgent));
    await page.keyboard.press(apple ? 'Meta+k' : 'Control+k');
    const palette = page.getByRole('dialog', { name: 'Command palette' });
    await expect(palette).toBeVisible();
    await page.keyboard.type('last 7');
    await page.keyboard.press('Enter');
    await expect(palette).toBeHidden();
    await expect(page.getByRole('button', { name: '7 days' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('navigates, sorts and selects in the data grid with the keyboard', async ({ page }) => {
    const grid = page.getByRole('grid', { name: 'Customers' });
    await grid.scrollIntoViewIfNeeded();
    await grid.getByRole('columnheader', { name: 'Customer' }).click();
    await expect(grid.getByRole('columnheader', { name: 'Customer' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await expect(grid.getByRole('row').nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('status').filter({ hasText: 'selected' })).toContainText(
      '1 selected',
    );

    await page.keyboard.press('ControlOrMeta+End');
    const last = grid.locator('[aria-rowindex="241"]');
    await expect(last).toBeVisible();
    await expect(last.locator('[tabindex="0"]')).toBeFocused();
  });

  test('has no accessibility violations in light and dark themes', async ({ page }) => {
    await expectNoA11yViolations(page);
    await openStory(page, 'examples-admin-dashboard--admin-dashboard', { theme: 'dark' });
    await expectNoA11yViolations(page);
  });
});
