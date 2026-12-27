import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Database } from './connection.ts';

const migrationsDir = new URL('./migrations/', import.meta.url);

/** Applies, in filename order, every .sql migration that has not run yet. */
export function migrate(db: Database): string[] {
  db.raw.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  const applied = new Set(db.all<{ name: string }>('SELECT name FROM schema_migrations').map((row) => row.name));
  const pending = readdirSync(fileURLToPath(migrationsDir))
    .filter((file) => file.endsWith('.sql') && !applied.has(file))
    .sort();

  for (const file of pending) {
    db.transaction(() => {
      db.raw.exec(readFileSync(new URL(file, migrationsDir), 'utf8'));
      db.run('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)', [file, new Date().toISOString()]);
    });
  }
  return pending;
}
