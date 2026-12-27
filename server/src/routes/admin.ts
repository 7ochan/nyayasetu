import { Router } from 'express';
import type { Database } from '../db/connection.ts';
import { getRightById, listRights, saveRight } from '../lib/content-repo.ts';
import { HttpError, idParam, parse } from '../lib/http.ts';
import { hashPassword, verifyPassword } from '../lib/password.ts';
import {
  loginSchema, REQUEST_STATUSES, requestListSchema, requestUpdateSchema, rightsSchema, serviceSchema,
} from '../lib/schemas.ts';
import { getService, saveService } from '../lib/services-repo.ts';
import { currentAdmin, endSession, requireAdmin, startSession } from '../middleware/auth.ts';
import { rateLimit } from '../middleware/rate-limit.ts';

const REQUEST_SELECT = `
  SELECT r.id, r.reference_code AS referenceCode, r.full_name AS fullName, r.email, r.phone, s.name AS stateName,
         r.district, c.name AS categoryName, r.description, r.preferred_contact AS preferredContact, r.status,
         r.admin_notes AS adminNotes, r.created_at AS createdAt, r.updated_at AS updatedAt
  FROM assistance_requests r
  JOIN states s ON s.id = r.state_id
  JOIN legal_categories c ON c.id = r.category_id`;

export function adminRoutes(db: Database): Router {
  const router = Router();
  // Checked when the email is unknown, so both failures take the same time.
  const dummyHash = hashPassword('no-such-account');

  const limitLogins = rateLimit({
    max: 10,
    windowMinutes: 15,
    message: 'Too many login attempts. Please wait 15 minutes and try again.',
  });
  router.post('/login', limitLogins, (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    const user = db.get<{ id: number; email: string; hash: string }>(
      'SELECT id, email, password_hash AS hash FROM admin_users WHERE email = ?',
      [email],
    );
    const valid = verifyPassword(password, user?.hash ?? dummyHash);
    if (!user || !valid) throw new HttpError(401, 'The email or password is incorrect.');
    startSession(db, res, user.id);
    res.json({ email: user.email });
  });
  router.post('/logout', (req, res) => {
    endSession(db, req, res);
    res.status(204).end();
  });
  /** Answers 200 either way: being logged out is a normal state for this question. */
  router.get('/session', (req, res) => {
    res.json({ email: currentAdmin(db, req)?.email ?? null });
  });

  // Every route below needs a valid session.
  router.use(requireAdmin(db));

  router.get('/overview', (_req, res) => {
    const byStatus = Object.fromEntries(
      REQUEST_STATUSES.map((status) => [status, db.count('assistance_requests', 'status = ?', [status])]),
    );
    res.json({
      services: db.count('legal_aid_services'),
      verifiedServices: db.count('legal_aid_services', 'is_verified = 1'),
      requests: db.count('assistance_requests'),
      requestsByStatus: byStatus,
      publishedRights: db.count('rights_articles', 'is_published = 1'),
      draftRights: db.count('rights_articles', 'is_published = 0'),
      recentRequests: db.all(`${REQUEST_SELECT} ORDER BY r.created_at DESC, r.id DESC LIMIT 5`),
    });
  });

  router.post('/services', (req, res) => {
    res.status(201).json(saveService(db, parse(serviceSchema, req.body)));
  });
  router.put('/services/:id', (req, res) => {
    const id = idParam(req);
    getService(db, id);
    res.json(saveService(db, parse(serviceSchema, req.body), id));
  });
  router.delete('/services/:id', (req, res) => {
    if (db.run('DELETE FROM legal_aid_services WHERE id = ?', [idParam(req)]).changes === 0) {
      throw new HttpError(404, 'This legal aid record was not found.');
    }
    res.status(204).end();
  });

  router.get('/requests', (req, res) => {
    const { status } = parse(requestListSchema, req.query);
    res.json(
      db.all(
        `${REQUEST_SELECT} ${status ? 'WHERE r.status = ?' : ''} ORDER BY r.created_at DESC, r.id DESC`,
        status ? [status] : [],
      ),
    );
  });
  router.patch('/requests/:id', (req, res) => {
    const id = idParam(req);
    const { status, adminNotes } = parse(requestUpdateSchema, req.body);
    const { changes } = db.run(
      `UPDATE assistance_requests SET status = ?, admin_notes = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
       WHERE id = ?`,
      [status, adminNotes, id],
    );
    if (changes === 0) throw new HttpError(404, 'This request was not found.');
    res.json(db.get(`${REQUEST_SELECT} WHERE r.id = ?`, [id]));
  });
  router.delete('/requests/:id', (req, res) => {
    if (db.run('DELETE FROM assistance_requests WHERE id = ?', [idParam(req)]).changes === 0) {
      throw new HttpError(404, 'This request was not found.');
    }
    res.status(204).end();
  });

  router.get('/rights', (_req, res) => {
    res.json(listRights(db, { includeDrafts: true }));
  });
  router.get('/rights/:id', (req, res) => {
    res.json(getRightById(db, idParam(req)));
  });
  router.post('/rights', (req, res) => {
    res.status(201).json(saveRight(db, parse(rightsSchema, req.body)));
  });
  router.put('/rights/:id', (req, res) => {
    res.json(saveRight(db, parse(rightsSchema, req.body), idParam(req)));
  });
  router.delete('/rights/:id', (req, res) => {
    if (db.run('DELETE FROM rights_articles WHERE id = ?', [idParam(req)]).changes === 0) {
      throw new HttpError(404, 'This rights guide was not found.');
    }
    res.status(204).end();
  });

  return router;
}
