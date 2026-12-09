import { expect, test } from '@playwright/test';
import { loadRun, type RunData } from '../run';
import { rowFor, shot, signIn } from './helpers';

// Read after global setup has written the run file; test listing loads specs before it runs.
let run: RunData;
test.beforeAll(() => {
  run = loadRun();
});

test.beforeEach(async ({ page }) => {
  await signIn(page, run.admin);
  await page.getByRole('link', { name: 'User Account' }).click();
  await expect(page).toHaveURL(/\/userAccount$/);
  await expect(page.getByRole('heading', { name: 'User Account Page' })).toBeVisible();
});

test('user list shows seeded customers with balances', async ({ page }, testInfo) => {
  for (const h of ['User Name', 'First Name', 'Last Name', 'Email', 'Phone', 'Primary Account', 'Savings Account', 'Enabled', 'Action']) {
    await expect(page.getByRole('columnheader', { name: h, exact: true })).toBeVisible();
  }
  const b = rowFor(page, run.customers.baseline.username);
  await expect(b).toHaveCount(1);
  await expect(b).toContainText('Parity');
  await expect(b).toContainText('Baseline');
  await expect(b).toContainText(`${run.customers.baseline.username}@example.test`);
  await expect(b).toContainText('1250');
  await expect(b).toContainText('800');
  await expect(b).toContainText('true');
  await expect(b.getByText('Disable', { exact: true })).toBeVisible();
  await expect(b.getByText('Enable', { exact: true })).toBeHidden();
  await expect(rowFor(page, run.admin.username)).toHaveCount(1);
  await shot(page, testInfo, '03-user-accounts');
});

test('primary balance drills into primary transactions', async ({ page }, testInfo) => {
  const user = run.customers.baseline.username;
  await rowFor(page, user).getByText('1250', { exact: false }).click();
  await expect(page).toHaveURL(new RegExp(`/primaryTransaction/${user}$`));
  await expect(page.getByRole('heading', { name: 'Primary Account Transaction List' })).toBeVisible();
  await expect(page.getByRole('row').filter({ hasText: 'Deposit to Primary Account' })).toHaveCount(1);
  await expect(page.getByRole('row').filter({ hasText: 'Withdraw from Primary Account' })).toHaveCount(1);
  await expect(page.getByRole('row').filter({ hasText: 'Deposit to Primary Account' })).toContainText('1500');
  await expect(page.getByRole('row').filter({ hasText: 'Withdraw from Primary Account' })).toContainText('1250');
  await expect(page.getByRole('row').filter({ hasText: 'Finished' })).toHaveCount(2);
  await shot(page, testInfo, '04-primary-transactions');
});

test('savings balance drills into savings transactions', async ({ page }, testInfo) => {
  const user = run.customers.baseline.username;
  await rowFor(page, user).getByText('800', { exact: false }).click();
  await expect(page).toHaveURL(new RegExp(`/savingsTransaction/${user}$`));
  await expect(page.getByRole('heading', { name: 'Savings Account Transaction List' })).toBeVisible();
  const rows = page.getByRole('row').filter({ hasText: 'Deposit to savings Account' });
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('800');
  await shot(page, testInfo, '05-savings-transactions');
});

test('disable then enable a customer', async ({ page }) => {
  const user = run.customers[test.info().project.name as 'baseline' | 'upgraded'].username;
  const row = () => rowFor(page, user);
  await row().getByText('Disable', { exact: true }).click();
  await expect(row()).toContainText('false');
  await expect(row().getByText('Enable', { exact: true })).toBeVisible();
  await expect(row().getByText('Disable', { exact: true })).toBeHidden();
  await row().getByText('Enable', { exact: true }).click();
  await expect(row()).toContainText('true');
  await expect(row().getByText('Disable', { exact: true })).toBeVisible();
});
