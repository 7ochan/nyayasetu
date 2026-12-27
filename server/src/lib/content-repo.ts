import type { z } from 'zod';
import type { Database, Params } from '../db/connection.ts';
import { HttpError } from './http.ts';
import type { rightsSchema } from './schemas.ts';

type Row = Record<string, unknown>;

/** Turns JSON text columns into values and 0/1 columns into booleans. */
function decode(row: Row, json: string[], booleans: string[] = []): Row {
  const out = { ...row };
  for (const key of json) if (typeof out[key] === 'string') out[key] = JSON.parse(out[key]);
  for (const key of booleans) out[key] = out[key] === 1;
  return out;
}

const RIGHTS_SUMMARY = `id, slug, title, summary, is_featured AS isFeatured, is_published AS isPublished,
  reviewed_on AS reviewedOn, updated_at AS updatedAt`;
const RIGHTS_FULL = `${RIGHTS_SUMMARY}, explanation, why_it_matters AS whyItMatters, provisions, examples, actions,
  assistance, sources`;
const RIGHTS_BOOLEANS = ['isFeatured', 'isPublished'];
const RIGHTS_JSON = ['provisions', 'examples', 'actions', 'assistance', 'sources'];

export function listRights(db: Database, options: { q?: string; featured?: boolean; includeDrafts?: boolean } = {}) {
  const where = options.includeDrafts ? ['1 = 1'] : ['is_published = 1'];
  const params: Params = [];
  if (options.featured) where.push('is_featured = 1');
  for (const term of (options.q ?? '').split(/\s+/).filter(Boolean)) {
    const like = `%${term.replace(/[\\%_]/g, '\\$&')}%`;
    where.push(`(title LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\' OR explanation LIKE ? ESCAPE '\\'
      OR examples LIKE ? ESCAPE '\\' OR provisions LIKE ? ESCAPE '\\')`);
    params.push(like, like, like, like, like);
  }
  return db
    .all<Row>(`SELECT ${RIGHTS_SUMMARY} FROM rights_articles WHERE ${where.join(' AND ')} ORDER BY sort_order, id`, params)
    .map((row) => decode(row, [], RIGHTS_BOOLEANS));
}

export function getPublishedRight(db: Database, slug: string) {
  const row = db.get<Row>(`SELECT ${RIGHTS_FULL} FROM rights_articles WHERE slug = ? AND is_published = 1`, [slug]);
  if (!row) throw new HttpError(404, 'This rights guide was not found.');
  return decode(row, RIGHTS_JSON, RIGHTS_BOOLEANS);
}

export function getRightById(db: Database, id: number) {
  const row = db.get<Row>(`SELECT ${RIGHTS_FULL} FROM rights_articles WHERE id = ?`, [id]);
  if (!row) throw new HttpError(404, 'This rights guide was not found.');
  return decode(row, RIGHTS_JSON, RIGHTS_BOOLEANS);
}

export function saveRight(db: Database, input: z.output<typeof rightsSchema>, existingId?: number) {
  if (db.count('rights_articles', 'slug = ? AND id <> ?', [input.slug, existingId ?? 0]) > 0) {
    throw new HttpError(409, 'Please check the highlighted fields and try again.', {
      slug: 'Another guide already uses this web address name.',
    });
  }
  const values: Params = [
    input.slug, input.title, input.summary, input.explanation, input.whyItMatters, JSON.stringify(input.provisions),
    JSON.stringify(input.examples), JSON.stringify(input.actions), JSON.stringify(input.assistance),
    JSON.stringify(input.sources), input.isFeatured ? 1 : 0, input.isPublished ? 1 : 0,
    new Date().toISOString().slice(0, 10),
  ];
  if (!existingId) {
    const { id } = db.run(
      `INSERT INTO rights_articles (slug, title, summary, explanation, why_it_matters, provisions, examples, actions,
         assistance, sources, is_featured, is_published, reviewed_on, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM rights_articles))`,
      values,
    );
    return getRightById(db, id);
  }
  const { changes } = db.run(
    `UPDATE rights_articles SET slug = ?, title = ?, summary = ?, explanation = ?, why_it_matters = ?, provisions = ?,
       examples = ?, actions = ?, assistance = ?, sources = ?, is_featured = ?, is_published = ?, reviewed_on = ?,
       updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?`,
    [...values, existingId],
  );
  if (changes === 0) throw new HttpError(404, 'This rights guide was not found.');
  return getRightById(db, existingId);
}

export function listResources(db: Database) {
  return db.all('SELECT id, slug, kind, title, summary, url, source_name AS sourceName FROM legal_resources ORDER BY sort_order');
}

export function getResource(db: Database, slug: string) {
  const row = db.get<Row>(
    `SELECT id, slug, kind, title, summary, body, url, source_name AS sourceName, sources
     FROM legal_resources WHERE slug = ? AND body IS NOT NULL`,
    [slug],
  );
  if (!row) throw new HttpError(404, 'This guide was not found.');
  return decode(row, ['body', 'sources']);
}

export function listFaqs(db: Database, featured: boolean) {
  return db
    .all<Row>(`SELECT id, question, answer, sources FROM faqs ${featured ? 'WHERE is_featured = 1' : ''} ORDER BY sort_order`)
    .map((row) => decode(row, ['sources']));
}
