import type { RequestHandler } from 'express';
import { HttpError } from '../lib/http.ts';

/** Small in-memory limiter, enough for a single local process. */
export function rateLimit(options: { max: number; windowMinutes: number; message: string }): RequestHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req, res, next) => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
    const key = req.ip ?? 'unknown';
    const entry = hits.get(key) ?? { count: 0, resetAt: now + options.windowMinutes * 60_000 };
    entry.count += 1;
    hits.set(key, entry);
    if (entry.count > options.max) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      throw new HttpError(429, options.message);
    }
    next();
  };
}
