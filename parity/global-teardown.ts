import { existsSync } from 'node:fs';
import { connect } from './db';
import { loadRun, RUN_FILE } from './run';

// Revoke the run's admin grant so the seeded admin (whose password a failure trace may hold) keeps no admin access.
export default async function globalTeardown() {
  if (!existsSync(RUN_FILE)) return;
  const db = await connect();
  try {
    await db.query(
      "DELETE ur FROM user_role ur JOIN role r ON r.role_id = ur.role_id JOIN user u ON u.user_id = ur.user_id WHERE r.name = 'ROLE_ADMIN' AND u.username = ?",
      [loadRun().admin.username],
    );
  } finally {
    await db.end();
  }
}
