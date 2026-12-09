import { request } from '@playwright/test';
import type { ResultSetHeader } from 'mysql2';
import { randomBytes } from 'node:crypto';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { connect } from './db';
import { RUN_FILE, type RunData } from './run';

const API = process.env.API_URL ?? 'http://localhost:8080';

async function signup(username: string, password: string, first: string, last: string) {
  const ctx = await request.newContext({ baseURL: API });
  const res = await ctx.post('/signup', {
    form: { username, password, firstName: first, lastName: last, email: `${username}@example.test`, phone: '5550100' },
    maxRedirects: 0,
  });
  if (res.status() !== 302) throw new Error(`signup ${username} failed: HTTP ${res.status()}`);
  await ctx.dispose();
}

async function asUser(username: string, password: string, steps: (post: (path: string, form: Record<string, string>) => Promise<void>) => Promise<void>) {
  const ctx = await request.newContext({ baseURL: API });
  const login = await ctx.post('/index', { form: { username, password }, maxRedirects: 0 });
  if (!String(login.headers()['location'] ?? '').endsWith('/userFront')) throw new Error(`login ${username} failed`);
  await steps(async (path, form) => {
    const res = await ctx.post(path, { form, maxRedirects: 0 });
    if (res.status() !== 302) throw new Error(`${path} failed for ${username}: HTTP ${res.status()}`);
  });
  await ctx.dispose();
}

export default async function globalSetup() {
  rmSync(join(__dirname, 'screenshots'), { recursive: true, force: true });
  const stamp = Date.now().toString(36);
  const pw = () => randomBytes(12).toString('base64url');
  const run: RunData = {
    stamp,
    admin: { username: `padmin${stamp}`, password: pw() },
    customers: {
      baseline: { username: `pcustb${stamp}`, password: pw() },
      upgraded: { username: `pcustu${stamp}`, password: pw() },
    },
  };

  const db = await connect();
  for (const [id, name] of [[1, 'ROLE_USER'], [2, 'ROLE_ADMIN']] as const) {
    await db.query('INSERT IGNORE INTO role (role_id, name) SELECT ?, ? FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM role WHERE name = ?)', [id, name, name]);
  }

  await signup(run.admin.username, run.admin.password, 'Parity', 'Admin');
  for (const [project, c] of Object.entries(run.customers)) {
    await signup(c.username, c.password, 'Parity', project === 'baseline' ? 'Baseline' : 'Upgraded');
    await asUser(c.username, c.password, async (post) => {
      await post('/account/deposit', { accountType: 'Primary', amount: '1500' });
      await post('/account/withdraw', { accountType: 'Primary', amount: '250' });
      await post('/account/deposit', { accountType: 'Savings', amount: '800' });
      await post('/appointment/create', {
        dateString: '2027-03-15 10:30',
        location: 'Chicago, IL',
        description: `parity appointment ${project} ${stamp}`,
      });
    });
  }

  writeFileSync(RUN_FILE, JSON.stringify(run, null, 2), { mode: 0o600 });

  const [grant] = await db.query<ResultSetHeader>(
    "INSERT INTO user_role (role_id, user_id) SELECT r.role_id, u.user_id FROM role r, user u WHERE r.name = 'ROLE_ADMIN' AND u.username = ?",
    [run.admin.username],
  );
  await db.end();
  if (grant.affectedRows === 0) {
    throw new Error(`Could not grant ROLE_ADMIN to ${run.admin.username}: check the role table has ROLE_USER and ROLE_ADMIN.`);
  }
}
