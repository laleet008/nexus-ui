import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, openStory } from './helpers';

test.describe('Settings page', () => {
  test.beforeEach(async ({ page }) => {
    await openStory(page, 'examples-settings-page--settings-page');
  });

  test('moves between tabs with arrow keys', async ({ page }) => {
    const profile = page.getByRole('tab', { name: 'Profile' });
    await profile.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('tab', { name: 'Notifications' })).toBeFocused();
    await expect(page.getByRole('tab', { name: 'Notifications' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page.getByRole('tabpanel', { name: 'Notifications' })).toBeVisible();
  });

  test('traps focus in the two-factor dialog and returns it on Escape', async ({ page }) => {
    await page.getByRole('tab', { name: 'Security' }).click();
    const toggle = page.getByRole('switch', { name: 'Require a code at sign-in' });
    await toggle.click();
    const dialog = page.getByRole('dialog', { name: 'Enter the 6-digit code' });
    await expect(dialog).toBeVisible();
    for (let index = 0; index < 10; index += 1) await page.keyboard.press('Tab');
    await expect(dialog.locator(':focus')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();
    await expect(toggle).not.toBeChecked();
  });

  test('confirms before deleting the account', async ({ page }) => {
    await page.getByRole('tab', { name: 'Security' }).click();
    await page.getByRole('button', { name: 'Delete account' }).click();
    const dialog = page.getByRole('alertdialog', { name: 'Delete your account?' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
  });

  test('has no accessibility violations in light and dark themes, and in RTL', async ({ page }) => {
    await expectNoA11yViolations(page);
    await openStory(page, 'examples-settings-page--settings-page', { theme: 'dark' });
    await expectNoA11yViolations(page);
    await openStory(page, 'examples-settings-page--settings-page', { direction: 'rtl' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expectNoA11yViolations(page);
  });
});
