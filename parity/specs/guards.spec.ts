import { expect, test } from '@playwright/test';
import { rowFor } from './helpers';

test('lists stay empty without a signed-in admin', async ({ page }) => {
  await page.goto('/userAccount');
  await expect(page.getByRole('heading', { name: 'User Account Page' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expect(rowFor(page, '@example.test')).toHaveCount(0);
  await page.goto('/appointment');
  await expect(page.getByRole('heading', { name: 'Appointment List Page' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expect(rowFor(page, 'parity appointment')).toHaveCount(0);
});
