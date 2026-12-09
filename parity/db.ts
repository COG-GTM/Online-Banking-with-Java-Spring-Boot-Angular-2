import mysql from 'mysql2/promise';

// Connection comes from the environment only; nothing is committed.
export function connect() {
  const password = process.env.PARITY_DB_PASSWORD;
  if (password === undefined) {
    throw new Error('Set PARITY_DB_PASSWORD (and PARITY_DB_HOST/PORT/USER/NAME if not the defaults).');
  }
  return mysql.createConnection({
    host: process.env.PARITY_DB_HOST ?? '127.0.0.1',
    port: Number(process.env.PARITY_DB_PORT ?? 3306),
    user: process.env.PARITY_DB_USER ?? 'root',
    password,
    database: process.env.PARITY_DB_NAME ?? 'onlinebanking',
  });
}
