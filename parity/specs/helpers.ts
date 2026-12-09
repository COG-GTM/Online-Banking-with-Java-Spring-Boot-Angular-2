import { expect, type Page, type TestInfo } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Credentials } from '../run';

export async function signIn(page: Page, creds: Credentials) {
  await page.goto('/login');
  await page.getByPlaceholder('Username').fill(creds.username);
  await page.getByPlaceholder('Password').fill(creds.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome to Admin Portal!' })).toBeVisible();
}

export async function shot(page: Page, testInfo: TestInfo, name: string) {
  const dir = join(__dirname, '..', 'screenshots', testInfo.project.name);
  mkdirSync(dir, { recursive: true });
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: join(dir, `${name}.png`), fullPage: true, animations: 'disabled' });
}

export const rowFor = (page: Page, text: string) => page.getByRole('row').filter({ hasText: text });
