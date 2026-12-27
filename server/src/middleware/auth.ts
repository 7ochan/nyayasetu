import { createHash, randomBytes } from 'node:crypto';
import type { Request, RequestHandler, Response } from 'express';
import type { Database } from '../db/connection.ts';
import { config } from '../config.ts';
import { HttpError } from '../lib/http.ts';

const COOKIE = 'nyayasetu_admin';

export interface Admin {
  id: number;
  email: string;
}

const digest = (token: string) => createHash('sha256').update(token).digest('hex');

function readToken(req: Request): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const [name, value] = part.trim().split('=');
    if (name === COOKIE && value) return value;
  }
  return undefined;
}

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: config.cookieSecure,
  path: '/api',
});

export function startSession(db: Database, res: Response, adminId: number): void {
  const token = randomBytes(32).toString('hex');
  const lifetime = config.sessionHours * 3_600_000;
  db.run('DELETE FROM admin_sessions WHERE expires_at <= ?', [Date.now()]);
  db.run('INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)', [
    digest(token), adminId, Date.now() + lifetime,
  ]);
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: lifetime });
}

export function endSession(db: Database, req: Request, res: Response): void {
  const token = readToken(req);
  if (token) db.run('DELETE FROM admin_sessions WHERE token_hash = ?', [digest(token)]);
  res.clearCookie(COOKIE, cookieOptions());
}

export function currentAdmin(db: Database, req: Request): Admin | undefined {
  const token = readToken(req);
  if (!token) return undefined;
  return db.get<Admin>(
    `SELECT u.id, u.email FROM admin_sessions s JOIN admin_users u ON u.id = s.admin_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
    [digest(token), Date.now()],
  );
}

export function requireAdmin(db: Database): RequestHandler {
  return (req, _res, next) => {
    if (!currentAdmin(db, req)) throw new HttpError(401, 'Please log in to continue.');
    next();
  };
}
