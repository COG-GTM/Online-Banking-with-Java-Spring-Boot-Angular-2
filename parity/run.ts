import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const RUN_FILE = join(__dirname, '.run.json');

export interface Credentials { username: string; password: string }
export interface RunData {
  stamp: string;
  admin: Credentials;
  customers: { baseline: Credentials; upgraded: Credentials };
}

export const loadRun = (): RunData => JSON.parse(readFileSync(RUN_FILE, 'utf8'));
