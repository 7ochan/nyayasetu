import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import express, { type Express } from 'express';
import { onVercel, projectRoot } from './config.ts';
import type { Database } from './db/connection.ts';
import { apiNotFound, errorHandler } from './middleware/errors.ts';
import { adminRoutes } from './routes/admin.ts';
import { publicRoutes } from './routes/public.ts';

export function createApp(db: Database): Express {
  const app = express();
  app.disable('x-powered-by');
  // Vercel's proxy passes on the visitor's address, which the rate limits need.
  if (onVercel) app.set('trust proxy', 1);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/admin', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/admin', adminRoutes(db));
  app.use('/api', publicRoutes(db));
  app.use('/api', apiNotFound);

  // After `npm run build`, the same server also serves the website.
  const site = resolve(projectRoot, 'client/dist');
  if (existsSync(resolve(site, 'index.html'))) {
    app.use(express.static(site));
    app.get('/{*path}', (_req, res) => res.sendFile(resolve(site, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
