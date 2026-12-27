import type { z } from 'zod';
import type { Database, Params } from '../db/connection.ts';
import { HttpError } from './http.ts';
import type { serviceListSchema, serviceSchema } from './schemas.ts';

const SELECT = `
  SELECT s.id, s.name, s.district, s.address, s.phone, s.email, s.website, s.description,
         s.is_verified AS isVerified, s.source_url AS sourceUrl, s.verified_on AS verifiedOn,
         s.is_featured AS isFeatured, s.updated_at AS updatedAt,
         t.id AS typeId, t.slug AS typeSlug, t.name AS typeName, st.id AS stateId, st.name AS stateName,
         (SELECT json_group_array(json_object('id', c.id, 'slug', c.slug, 'name', c.name))
            FROM (SELECT c.* FROM service_categories sc JOIN legal_categories c ON c.id = sc.category_id
                  WHERE sc.service_id = s.id ORDER BY c.sort_order) c) AS categories
  FROM legal_aid_services s
  JOIN service_types t ON t.id = s.service_type_id
  LEFT JOIN states st ON st.id = s.state_id`;

interface ServiceRow {
  isVerified: number;
  isFeatured: number;
  categories: string;
}

const toService = (row: ServiceRow) => ({
  ...row,
  isVerified: row.isVerified === 1,
  isFeatured: row.isFeatured === 1,
  categories: JSON.parse(row.categories) as { id: number; slug: string; name: string }[],
});

const likePattern = (term: string) => `%${term.replace(/[\\%_]/g, '\\$&')}%`;

export function listServices(db: Database, filters: z.output<typeof serviceListSchema>) {
  const where: string[] = [];
  const params: Params = [];
  const add = (sql: string, ...values: Params) => {
    where.push(sql);
    params.push(...values);
  };

  // Every word must match somewhere, so "legal aid mysuru" and "mysuru legal aid" behave alike.
  for (const term of filters.q.split(/\s+/).filter(Boolean)) {
    const like = likePattern(term);
    add(
      `(s.name LIKE ? ESCAPE '\\' OR s.description LIKE ? ESCAPE '\\' OR s.address LIKE ? ESCAPE '\\'
        OR s.district LIKE ? ESCAPE '\\' OR st.name LIKE ? ESCAPE '\\' OR t.name LIKE ? ESCAPE '\\'
        OR EXISTS (SELECT 1 FROM service_categories sc JOIN legal_categories c ON c.id = sc.category_id
                   WHERE sc.service_id = s.id AND (c.name LIKE ? ESCAPE '\\' OR c.keywords LIKE ? ESCAPE '\\')))`,
      like, like, like, like, like, like, like, like,
    );
  }
  if (filters.state === 'national') add('s.state_id IS NULL');
  else if (filters.state) add('s.state_id = ?', filters.state);
  if (filters.district) add('s.district = ? COLLATE NOCASE', filters.district);
  if (filters.type) add('t.slug = ?', filters.type);
  if (filters.category) {
    add(
      `EXISTS (SELECT 1 FROM service_categories sc JOIN legal_categories c ON c.id = sc.category_id
               WHERE sc.service_id = s.id AND c.slug = ?)`,
      filters.category,
    );
  }
  if (filters.featured) add('s.is_featured = 1');

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db.get<{ n: number }>(
    `SELECT COUNT(*) AS n FROM legal_aid_services s JOIN service_types t ON t.id = s.service_type_id
     LEFT JOIN states st ON st.id = s.state_id ${clause}`,
    params,
  )!.n;
  const items = db.all<ServiceRow>(
    `${SELECT} ${clause}
     ORDER BY s.is_verified DESC, s.state_id IS NOT NULL, t.sort_order, st.name, s.name, s.id LIMIT ? OFFSET ?`,
    [...params, filters.pageSize, (filters.page - 1) * filters.pageSize],
  );
  return { items: items.map(toService), total, page: filters.page, pageSize: filters.pageSize };
}

export function getService(db: Database, id: number) {
  const row = db.get<ServiceRow>(`${SELECT} WHERE s.id = ?`, [id]);
  if (!row) throw new HttpError(404, 'This legal aid record was not found.');
  return toService(row);
}

type ServiceInput = z.output<typeof serviceSchema>;

export function requireLookup(db: Database, table: 'states' | 'service_types' | 'legal_categories', id: number, field: string) {
  if (db.count(table, 'id = ?', [id]) === 0) {
    const message = 'Choose an option from the list.';
    throw new HttpError(400, 'Please check the highlighted fields and try again.', { [field]: message });
  }
}

export function saveService(db: Database, input: ServiceInput, existingId?: number) {
  requireLookup(db, 'service_types', input.typeId, 'typeId');
  if (input.stateId) requireLookup(db, 'states', input.stateId, 'stateId');
  const categoryIds = [...new Set(input.categoryIds)];
  for (const id of categoryIds) requireLookup(db, 'legal_categories', id, 'categoryIds');

  const values: Params = [
    input.name, input.typeId, input.stateId, input.district, input.address, input.phone, input.email, input.website,
    input.description, input.isVerified ? 1 : 0, input.sourceUrl,
    input.isVerified ? new Date().toISOString().slice(0, 10) : null, input.isFeatured ? 1 : 0,
  ];
  const id = db.transaction(() => {
    let serviceId = existingId;
    if (serviceId) {
      const { changes } = db.run(
        `UPDATE legal_aid_services SET name = ?, service_type_id = ?, state_id = ?, district = ?, address = ?, phone = ?,
           email = ?, website = ?, description = ?, is_verified = ?, source_url = ?, verified_on = ?, is_featured = ?,
           updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?`,
        [...values, serviceId],
      );
      if (changes === 0) throw new HttpError(404, 'This legal aid record was not found.');
      db.run('DELETE FROM service_categories WHERE service_id = ?', [serviceId]);
    } else {
      serviceId = db.run(
        `INSERT INTO legal_aid_services (name, service_type_id, state_id, district, address, phone, email, website,
           description, is_verified, source_url, verified_on, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        values,
      ).id;
    }
    for (const categoryId of categoryIds) {
      db.run('INSERT INTO service_categories (service_id, category_id) VALUES (?, ?)', [serviceId, categoryId]);
    }
    return serviceId;
  });
  return getService(db, id);
}
