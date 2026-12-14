import { expect, test } from '@playwright/test';
import { dateFromToday, expectNoA11yViolations, openStory } from './helpers';

test.describe('Booking flow', () => {
  test.beforeEach(async ({ page }) => {
    await openStory(page, 'examples-booking-flow--booking-flow');
  });

  test('books a stay from dates to confirmation', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Check-in' }).fill(dateFromToday(20));
    await page.getByRole('textbox', { name: 'Check-out' }).fill(dateFromToday(23));
    await page.getByRole('textbox', { name: 'Check-out' }).press('Enter');
    await page.getByRole('radio', { name: /Loft suite/ }).check();
    await page.getByRole('checkbox', { name: /Add breakfast/ }).check();

    const summary = page.getByRole('complementary', { name: 'Your booking' });
    await expect(summary).toContainText('3 nights');
    // 3 nights × €210 + breakfast for 2 guests × 3 nights × €18.
    await expect(summary).toContainText('€738.00');

    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Guest details' })).toBeFocused();
    await page.getByRole('textbox', { name: /Full name/ }).fill('Ada Lovelace');
    await page.getByRole('textbox', { name: /Email/ }).fill('ada@example.com');
    await page.getByRole('combobox', { name: /Country of residence/ }).fill('Port');
    await page.getByRole('option', { name: 'Portugal' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('textbox', { name: /Card number/ }).fill('4242424242424242');
    await expect(page.getByRole('textbox', { name: /Card number/ })).toHaveValue(
      '4242 4242 4242 4242',
    );
    await page.getByRole('textbox', { name: /Expiry date/ }).fill('12/29');
    await page.getByRole('checkbox', { name: /booking and cancellation terms/ }).check();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { level: 2, name: 'Review' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Guest' })).toContainText('•••• 4242');
    await page.getByRole('button', { name: 'Confirm booking' }).click();
    await expect(page.getByRole('heading', { name: 'You’re booked in' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Notifications' })).toContainText('confirmed');
  });

  test('blocks booked nights and explains what is missing', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Check-in' }).fill(dateFromToday(3));
    await page.getByRole('textbox', { name: 'Check-in' }).press('Tab');
    await expect(page.getByRole('textbox', { name: 'Check-in' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    await page.getByRole('button', { name: 'Continue' }).click();
    const summary = page
      .locator('form')
      .getByText(/problems? to continue/)
      .locator('..');
    await expect(summary).toContainText('Choose a room.');
    await expect(page.getByRole('textbox', { name: 'Check-in' })).toBeFocused();
    await expect(page.getByRole('list', { name: 'Booking steps' })).toContainText(
      'Your stay, has errors',
    );
    await expectNoA11yViolations(page);
  });

  test('can go back to an earlier step from the stepper', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Check-in' }).fill(dateFromToday(30));
    await page.getByRole('textbox', { name: 'Check-out' }).fill(dateFromToday(32));
    await page.getByRole('textbox', { name: 'Check-out' }).press('Enter');
    await page.getByRole('radio', { name: /Garden double/ }).check();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: /Your stay/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Your stay' })).toBeFocused();
    await expect(page.getByRole('radio', { name: /Garden double/ })).toBeChecked();
  });
});
