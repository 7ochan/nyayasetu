import { createApp } from './app.ts';
import { config, ensureEnvFile, onVercel } from './config.ts';
import { Database } from './db/connection.ts';
import { migrate } from './db/migrate.ts';
import { seed } from './db/seed.ts';

ensureEnvFile();
const db = new Database(config.databasePath);
migrate(db);
seed(db);

const app = createApp(db);

/** Vercel calls the exported app itself. Everywhere else, this file starts the server. */
export default app;

if (!onVercel) {
  const server = app.listen(config.port, config.host, (error?: Error) => {
    if (error) {
      const inUse = (error as NodeJS.ErrnoException).code === 'EADDRINUSE';
      console.error(inUse ? `Port ${config.port} is already in use. Set a different PORT in .env.` : error);
      process.exit(1);
    }
    console.log(`NyayaSetu API ready at http://localhost:${config.port}/api/health`);
  });

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => {
      server.closeAllConnections();
      server.close(() => {
        db.close();
        process.exit(0);
      });
    });
  }
}
