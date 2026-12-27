import { randomInt } from 'node:crypto';
import { Router } from 'express';
import type { Database } from '../db/connection.ts';
import { getPublishedRight, getResource, listFaqs, listResources, listRights } from '../lib/content-repo.ts';
import { idParam, parse } from '../lib/http.ts';
import { requestSchema, serviceListSchema } from '../lib/schemas.ts';
import { getService, listServices, requireLookup } from '../lib/services-repo.ts';
import { rateLimit } from '../middleware/rate-limit.ts';

// No 0/O or 1/I, so the code can be read out over the phone.
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const referenceCode = () =>
  `NS-${new Date().getFullYear()}-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;

export function publicRoutes(db: Database): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    db.get('SELECT 1');
    res.json({ status: 'ok' });
  });

  /** Everything needed to build filters and form dropdowns. */
  router.get('/lookups', (_req, res) => {
    res.json({
      states: db.all('SELECT id, name, kind FROM states ORDER BY name'),
      serviceTypes: db.all('SELECT id, slug, name FROM service_types ORDER BY sort_order'),
      categories: db.all('SELECT id, slug, name, description FROM legal_categories ORDER BY sort_order'),
      districts: db.all(
        `SELECT DISTINCT state_id AS stateId, district AS name FROM legal_aid_services
         WHERE district IS NOT NULL AND state_id IS NOT NULL ORDER BY district`,
      ),
    });
  });

  router.get('/services', (req, res) => {
    res.json(listServices(db, parse(serviceListSchema, req.query)));
  });
  router.get('/services/:id', (req, res) => {
    res.json(getService(db, idParam(req)));
  });

  router.get('/rights', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 100) : '';
    res.json(listRights(db, { q, featured: req.query.featured === 'true' }));
  });
  router.get('/rights/:slug', (req, res) => {
    res.json(getPublishedRight(db, req.params.slug));
  });

  router.get('/resources', (_req, res) => {
    res.json(listResources(db));
  });
  router.get('/resources/:slug', (req, res) => {
    res.json(getResource(db, req.params.slug));
  });

  router.get('/faqs', (req, res) => {
    res.json(listFaqs(db, req.query.featured === 'true'));
  });
  router.get('/helplines', (_req, res) => {
    res.json(db.all('SELECT id, number, name, description, source_url AS sourceUrl FROM helplines ORDER BY sort_order'));
  });

  const limitRequests = rateLimit({
    max: 20,
    windowMinutes: 60,
    message: 'Too many requests were sent from this connection. Please try again in an hour, or call 15100.',
  });
  router.post('/requests', limitRequests, (req, res) => {
    const input = parse(requestSchema, req.body);
    requireLookup(db, 'states', input.stateId, 'stateId');
    requireLookup(db, 'legal_categories', input.categoryId, 'categoryId');
    const code = referenceCode();
    db.run(
      `INSERT INTO assistance_requests
         (reference_code, full_name, email, phone, state_id, district, category_id, description, preferred_contact)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code, input.fullName, input.email, input.phone, input.stateId, input.district, input.categoryId,
        input.description, input.preferredContact,
      ],
    );
    res.status(201).json({ referenceCode: code });
  });

  return router;
}
