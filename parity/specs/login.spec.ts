import { expect, test } from '@playwright/test';
import { loadRun, type RunData } from '../run';
import { shot, signIn } from './helpers';

// Read after global setup has written the run file; test listing loads specs before it runs.
let run: RunData;
test.beforeAll(() => {
  run = loadRun();
});

test('root redirects to the login form', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
  const major = { baseline: '4', upgraded: '22' }[testInfo.project.name];
  await expect(page.locator('app-root')).toHaveAttribute('ng-version', new RegExp(`^${major}\\.`));
  await expect(page.getByRole('heading', { name: 'Please login' })).toBeVisible();
  await expect(page.getByPlaceholder('Username')).toBeEditable();
  await expect(page.getByPlaceholder('Password')).toBeEditable();
  await expect(page.getByText('Remember me')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Login' })).toBeEnabled();
  await expect(page.getByRole('link', { name: 'Admin Portal' })).toBeVisible();
  await shot(page, testInfo, '01-login');
});

test('admin signs in and sees the welcome page and menu', async ({ page }, testInfo) => {
  await signIn(page, run.admin);
  await expect(page.getByRole('heading', { name: 'Please login' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'User Account' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Appointment' })).toBeVisible();
  await expect(page.getByText('Logout', { exact: true })).toBeVisible();
  await shot(page, testInfo, '02-welcome');
});

test('signed-in state survives a reload', async ({ page }) => {
  await signIn(page, run.admin);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Welcome to Admin Portal!' })).toBeVisible();
});

// Legacy behavior kept as is: the form posts without client-side validation and the backend
// answers a failed login with a redirect to its own /index?error page (HTTP 200), so the portal
// shows the welcome page even though no session exists. The lists then stay empty.
test('rejected credentials still show welcome but grant no data', async ({ page }) => {
  await page.goto('/login');
  await page.getByPlaceholder('Username').fill(run.admin.username);
  await page.getByPlaceholder('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome to Admin Portal!' })).toBeVisible();
  await page.getByRole('link', { name: 'User Account' }).click();
  await expect(page.getByRole('heading', { name: 'User Account Page' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('row').filter({ hasText: '@example.test' })).toHaveCount(0);
});

// Legacy behavior kept as is: Logout fires the logout request and reloads the current page at
// once (the follow-up navigation to /login is lost to the reload), and the reload can cancel the
// request before the "logged in" flag is cleared. The deterministic part: the page reloads in place.
test('logout reloads the current page', async ({ page }, testInfo) => {
  await signIn(page, run.admin);
  await page.getByRole('link', { name: 'User Account' }).click();
  await expect(page).toHaveURL(/\/userAccount$/);
  const reloaded = page.waitForEvent('load');
  const logoutRequest = page.waitForRequest((req) => new URL(req.url()).pathname === '/logout');
  await page.getByText('Logout', { exact: true }).click();
  await logoutRequest;
  await reloaded;
  await expect(page).toHaveURL(/\/userAccount$/);
  await expect(page.getByRole('heading', { name: 'User Account Page' })).toBeVisible();
});
