import { rmSync } from 'node:fs';
import { config, ensureEnvFile } from '../config.ts';
import { Database } from '../db/connection.ts';
import { migrate } from '../db/migrate.ts';
import { seed } from '../db/seed.ts';

const command = process.argv[2];
if (!['init', 'migrate', 'seed', 'reset'].includes(command ?? '')) {
  console.error('Usage: db.ts <init | migrate | seed | reset>');
  process.exit(1);
}

if (ensureEnvFile()) console.log('Created .env from .env.example');

if (command === 'reset') {
  for (const suffix of ['', '-wal', '-shm']) rmSync(config.databasePath + suffix, { force: true });
  console.log('Deleted the existing database, including submitted requests and admin edits');
}

const db = new Database(config.databasePath);
const applied = migrate(db);
console.log(applied.length ? `Applied migrations: ${applied.join(', ')}` : 'Database schema is up to date');
if (command !== 'migrate') {
  const seeded = seed(db);
  console.log(seeded.length ? `Seeded: ${seeded.join(', ')}` : 'Seed data is already present');
}
db.close();
console.log(`Database: ${config.databasePath}`);
