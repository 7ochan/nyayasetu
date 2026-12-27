import type { Database } from './connection.ts';
import { config, onVercel } from '../config.ts';
import { hashPassword } from '../lib/password.ts';
import { categories, serviceTypes, states } from './seed-data/lookups.ts';
import { services } from './seed-data/services.ts';
import { rightsArticles } from './seed-data/rights.ts';
import { resources } from './seed-data/resources.ts';
import { faqs, helplines } from './seed-data/faqs.ts';

/**
 * Fills each table only when it is empty, so running it again never duplicates
 * records or overwrites edits made in the admin dashboard.
 */
export function seed(db: Database): string[] {
  const seeded: string[] = [];
  const fill = (table: string, work: () => void) => {
    if (db.count(table) > 0) return;
    work();
    seeded.push(table);
  };

  db.transaction(() => {
    fill('states', () =>
      states.forEach(([name, kind]) => db.run('INSERT INTO states (name, kind) VALUES (?, ?)', [name, kind])),
    );
    fill('service_types', () =>
      serviceTypes.forEach(([slug, name], i) =>
        db.run('INSERT INTO service_types (slug, name, sort_order) VALUES (?, ?, ?)', [slug, name, i]),
      ),
    );
    fill('legal_categories', () =>
      categories.forEach((c, i) =>
        db.run('INSERT INTO legal_categories (slug, name, description, keywords, sort_order) VALUES (?, ?, ?, ?, ?)', [
          c.slug, c.name, c.description, c.keywords, i,
        ]),
      ),
    );

    fill('legal_aid_services', () => {
      const idOf = (table: string, column: string, value: string): number => {
        const row = db.get<{ id: number }>(`SELECT id FROM ${table} WHERE ${column} = ?`, [value]);
        if (!row) throw new Error(`Seed data refers to unknown ${table}: ${value}`);
        return row.id;
      };
      for (const s of services) {
        const { id } = db.run(
          `INSERT INTO legal_aid_services
             (name, service_type_id, state_id, district, address, phone, email, website, description,
              is_verified, source_url, verified_on, is_featured)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            s.name, idOf('service_types', 'slug', s.type), s.state ? idOf('states', 'name', s.state) : null,
            s.district ?? null, s.address ?? null, s.phone ?? null, s.email ?? null, s.website ?? null, s.description,
            s.source ? 1 : 0, s.source ?? null, s.source ? s.verifiedOn ?? null : null, s.featured ? 1 : 0,
          ],
        );
        for (const slug of s.categories) {
          db.run('INSERT INTO service_categories (service_id, category_id) VALUES (?, ?)', [
            id, idOf('legal_categories', 'slug', slug),
          ]);
        }
      }
    });

    fill('rights_articles', () =>
      rightsArticles.forEach((a, i) =>
        db.run(
          `INSERT INTO rights_articles
             (slug, title, summary, explanation, why_it_matters, provisions, examples, actions, assistance, sources,
              is_featured, is_published, sort_order, reviewed_on)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
          [
            a.slug, a.title, a.summary, a.explanation, a.whyItMatters, JSON.stringify(a.provisions),
            JSON.stringify(a.examples), JSON.stringify(a.actions), JSON.stringify(a.assistance),
            JSON.stringify(a.sources), a.featured ? 1 : 0, i, a.reviewedOn,
          ],
        ),
      ),
    );
    fill('legal_resources', () =>
      resources.forEach((r, i) =>
        db.run(
          `INSERT INTO legal_resources (slug, kind, title, summary, body, url, source_name, sources, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            r.slug, r.kind, r.title, r.summary, r.body ? JSON.stringify(r.body) : null, r.url ?? null, r.sourceName,
            JSON.stringify(r.sources ?? []), i,
          ],
        ),
      ),
    );
    fill('faqs', () =>
      faqs.forEach((f, i) =>
        db.run('INSERT INTO faqs (question, answer, sources, is_featured, sort_order) VALUES (?, ?, ?, ?, ?)', [
          f.question, f.answer, JSON.stringify(f.sources), f.featured ? 1 : 0, i,
        ]),
      ),
    );
    fill('helplines', () =>
      helplines.forEach((h, i) =>
        db.run('INSERT INTO helplines (number, name, description, source_url, sort_order) VALUES (?, ?, ?, ?, ?)', [
          h.number, h.name, h.description, h.source, i,
        ]),
      ),
    );
    const { email, password } = config.admin;
    if (onVercel && (!email || !password)) {
      console.warn('ADMIN_EMAIL and ADMIN_PASSWORD are not set, so admin login is turned off.');
      return;
    }
    fill('admin_users', () => {
      if (!email || !password) {
        throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env to create the first administrator.');
      }
      db.run('INSERT INTO admin_users (email, password_hash) VALUES (?, ?)', [email, hashPassword(password)]);
    });
  });
  return seeded;
}
