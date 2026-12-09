import { expect, test } from '@playwright/test';
import { connect } from '../db';
import { loadRun, type RunData } from '../run';
import { rowFor, shot, signIn } from './helpers';

// Read after global setup has written the run file; test listing loads specs before it runs.
let run: RunData;
test.beforeAll(() => {
  run = loadRun();
});
const descFor = (project: string) => `parity appointment ${project} ${run.stamp}`;

test.beforeEach(async ({ page }) => {
  await signIn(page, run.admin);
  await page.getByRole('link', { name: 'Appointment' }).click();
  await expect(page).toHaveURL(/\/appointment$/);
  await expect(page.getByRole('heading', { name: 'Appointment List Page' })).toBeVisible();
});

test('appointment list shows seeded appointments', async ({ page }, testInfo) => {
  for (const h of ['Appointment Id', 'User Name', 'Date', 'Description', 'Confirmed?', 'Action']) {
    await expect(page.getByRole('columnheader', { name: h, exact: true })).toBeVisible();
  }
  const row = rowFor(page, descFor('baseline'));
  await expect(row).toHaveCount(1);
  await expect(row).toContainText(run.customers.baseline.username);
  await expect(row).toContainText('03/15/2027 - 10:30');
  await expect(row).toContainText('false');
  await expect(row.getByText('Confirm', { exact: true })).toBeVisible();
  await shot(page, testInfo, '06-appointments');
});

test('confirm an appointment', async ({ page }) => {
  const desc = descFor(test.info().project.name);
  await rowFor(page, desc).getByText('Confirm', { exact: true }).click();
  await expect(rowFor(page, desc)).toContainText('true');
  await expect(rowFor(page, desc).getByText('Confirm', { exact: true })).toBeHidden();

  const db = await connect();
  await db.query('UPDATE appointment SET confirmed = 0 WHERE description = ?', [desc]);
  await db.end();
});
