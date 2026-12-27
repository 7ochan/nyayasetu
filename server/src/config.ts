import { copyFileSync, existsSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const serverRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const projectRoot = resolve(serverRoot, '..');

const envPath = resolve(projectRoot, '.env');

/** Vercel sets this. Its disk is read-only except /tmp, and settings come from the project's dashboard. */
export const onVercel = Boolean(process.env.VERCEL);

/** Creates .env from the example on first setup, so nothing has to be configured by hand. */
export function ensureEnvFile(): boolean {
  if (onVercel || existsSync(envPath)) return false;
  copyFileSync(resolve(projectRoot, '.env.example'), envPath);
  process.loadEnvFile(envPath);
  return true;
}

if (existsSync(envPath)) process.loadEnvFile(envPath);

function positiveNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) throw new Error(`${name} must be a positive number, got "${raw}"`);
  return value;
}

/** Getters, so values reflect a .env file created during setup. */
export const config = {
  get port() {
    return positiveNumber('PORT', 4000);
  },
  /** Local only by default, because the demo admin password is public. */
  get host() {
    return process.env.HOST || '127.0.0.1';
  },
  get databasePath() {
    // Temporary on Vercel: each server instance has its own copy, lost when that instance stops.
    if (onVercel) return '/tmp/nyayasetu.db';
    const value = process.env.DATABASE_PATH || './data/nyayasetu.db';
    return value === ':memory:' || isAbsolute(value) ? value : resolve(serverRoot, value);
  },
  get sessionHours() {
    return positiveNumber('SESSION_HOURS', 8);
  },
  get cookieSecure() {
    return onVercel || process.env.COOKIE_SECURE === 'true';
  },
  get admin() {
    return { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD };
  },
};
