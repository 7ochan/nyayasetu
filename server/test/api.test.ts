import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.ts';
import { Database } from '../src/db/connection.ts';
import { migrate } from '../src/db/migrate.ts';
import { seed } from '../src/db/seed.ts';

process.env.ADMIN_EMAIL = 'tester@example.org';
process.env.ADMIN_PASSWORD = 'correct horse battery';

const dir = mkdtempSync(join(tmpdir(), 'nyayasetu-test-'));
const dbPath = join(dir, 'test.db');
let db: Database;
let server: Server;
let base = '';
let cookie = '';

async function start() {
  db = new Database(dbPath);
  migrate(db);
  seed(db);
  server = createApp(db).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
}
async function stop() {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  db.close();
}

before(start);
after(async () => {
  await stop();
  rmSync(dir, { recursive: true, force: true });
});

async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  // Test-only: response shapes are asserted below.
  return { status: res.status, body: text ? (JSON.parse(text) as any) : null, headers: res.headers };
}
const admin = (method: string, path: string, body?: unknown) => call(method, `/admin${path}`, body, { Cookie: cookie });

const validRequest = {
  fullName: 'Test Person', email: 'person@example.org', phone: '+91 98765-43210', stateId: 1, district: 'Test District',
  categoryId: 1, description: 'I need help understanding how to apply for legal aid.', preferredContact: 'email', consent: true,
};

test('seeding twice does not duplicate records', () => {
  const count = db.count('legal_aid_services');
  assert.deepEqual(seed(db), []);
  assert.equal(db.count('legal_aid_services'), count);
});

test('directory: verified records name a source, demo records cannot be mistaken for real ones', async () => {
  const { body } = await call('GET', '/services?pageSize=100');
  assert.equal(body.items.length, body.total);
  for (const s of body.items) {
    if (s.isVerified) assert.match(s.sourceUrl, /^https:\/\//, s.name);
    else {
      assert.match(s.name, /^Sample /);
      assert.equal(s.phone, null);
      assert.match(s.email, /@example\.org$/);
    }
  }
});

test('directory: search, filters and paging work together', async () => {
  const { body: lookups } = await call('GET', '/lookups');
  const kerala = lookups.states.find((s: any) => s.name === 'Kerala').id;

  const byState = (await call('GET', `/services?state=${kerala}&pageSize=100`)).body;
  assert.equal(byState.total, 6);
  assert.ok(byState.items.every((s: any) => s.stateName === 'Kerala'));

  const combined = (await call('GET', `/services?state=${kerala}&type=dlsa&district=Kollam&category=family`)).body;
  assert.deepEqual(combined.items.map((s: any) => s.district), ['Kollam']);

  assert.ok((await call('GET', '/services?q=mysuru%20legal')).body.items.some((s: any) => s.district === 'Mysuru'));
  assert.ok((await call('GET', '/services?q=divorce')).body.total > 0, 'everyday words match a category');
  assert.equal((await call('GET', '/services?q=%25')).body.total, 0, 'wildcards are treated as text');
  assert.equal((await call('GET', '/services?q=nothingmatchesthis')).body.total, 0);
  assert.ok((await call('GET', '/services?state=national')).body.items.every((s: any) => s.stateName === null));

  const first = (await call('GET', '/services?pageSize=5&page=1')).body.items.map((s: any) => s.id);
  const second = (await call('GET', '/services?pageSize=5&page=2')).body.items.map((s: any) => s.id);
  assert.equal(new Set([...first, ...second]).size, 10);
});

test('public content is served and unknown items return 404', async () => {
  const rights = (await call('GET', '/rights')).body;
  assert.equal(rights.length, 10);
  for (const { slug } of rights) {
    const article = (await call('GET', `/rights/${slug}`)).body;
    for (const key of ['provisions', 'examples', 'actions', 'assistance', 'sources']) {
      assert.ok(article[key].length > 0, `${slug} has ${key}`);
    }
  }
  assert.ok((await call('GET', '/faqs')).body.length >= 7);
  assert.ok((await call('GET', '/helplines')).body.length > 0);
  const guide = (await call('GET', '/resources')).body.find((r: any) => r.kind === 'guide');
  assert.ok((await call('GET', `/resources/${guide.slug}`)).body.body.length > 0);
  for (const path of ['/rights/none', '/resources/none', '/services/999999', '/services/abc', '/nope']) {
    assert.equal((await call('GET', path)).status, 404, path);
  }
});

test('assistance request: invalid input is rejected field by field', async () => {
  const empty = await call('POST', '/requests', {});
  assert.equal(empty.status, 400);
  for (const field of ['fullName', 'email', 'phone', 'stateId', 'district', 'categoryId', 'description', 'preferredContact', 'consent']) {
    assert.ok(empty.body.error.fields[field], field);
  }
  assert.ok((await call('POST', '/requests', { ...validRequest, email: 'nope' })).body.error.fields.email);
  assert.ok((await call('POST', '/requests', { ...validRequest, phone: '12345' })).body.error.fields.phone);
  assert.ok((await call('POST', '/requests', { ...validRequest, stateId: 9999 })).body.error.fields.stateId);
  assert.equal(db.count('assistance_requests'), 0);

  const malformed = await fetch(`${base}/requests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(malformed.status, 400);
});

test('admin routes need a login', async () => {
  for (const [method, path] of [
    ['GET', '/overview'], ['GET', '/requests'], ['PATCH', '/requests/1'], ['DELETE', '/requests/1'], ['POST', '/services'],
    ['PUT', '/services/1'], ['DELETE', '/services/1'], ['GET', '/rights'], ['POST', '/rights'], ['DELETE', '/rights/1'],
  ] as const) {
    assert.equal((await call(method, `/admin${path}`)).status, 401, `${method} ${path}`);
  }
  assert.equal((await call('GET', '/admin/overview', undefined, { Cookie: 'nyayasetu_admin=forged' })).status, 401);
  assert.equal((await call('POST', '/admin/login', { email: 'tester@example.org', password: 'wrong' })).status, 401);
  assert.equal((await call('POST', '/admin/login', { email: 'nobody@example.org', password: 'wrong' })).status, 401);
});

test('admin login sets a protected cookie; the password is stored hashed', async () => {
  const res = await call('POST', '/admin/login', { email: 'Tester@Example.org', password: 'correct horse battery' });
  assert.equal(res.status, 200);
  const header = res.headers.get('set-cookie')!;
  assert.match(header, /HttpOnly/);
  assert.match(header, /SameSite=Strict/);
  cookie = header.split(';')[0]!;
  assert.equal((await admin('GET', '/session')).body.email, 'tester@example.org');
  const { password_hash } = db.get<{ password_hash: string }>('SELECT password_hash FROM admin_users')!;
  assert.ok(!password_hash.includes('correct horse'));
});

test('a submitted request reaches the dashboard and can be updated and deleted', async () => {
  const created = await call('POST', '/requests', validRequest);
  assert.equal(created.status, 201);
  assert.match(created.body.referenceCode, /^NS-\d{4}-[2-9A-HJ-NP-Z]{6}$/);

  const [request] = (await admin('GET', '/requests?status=new')).body;
  assert.equal(request.referenceCode, created.body.referenceCode);
  assert.equal(request.phone, '9876543210');

  assert.equal((await admin('PATCH', `/requests/${request.id}`, { status: 'invalid' })).status, 400);
  const updated = await admin('PATCH', `/requests/${request.id}`, { status: 'referred', adminNotes: 'Shared DLSA contact.' });
  assert.equal(updated.body.status, 'referred');
  assert.equal((await admin('GET', '/overview')).body.requestsByStatus.referred, 1);
  assert.equal((await admin('GET', '/requests?status=new')).body.length, 0);

  assert.equal((await admin('DELETE', `/requests/${request.id}`)).status, 204);
  assert.equal((await admin('DELETE', `/requests/${request.id}`)).status, 404);
});

test('directory records can be created, edited and deleted', async () => {
  const input = {
    name: 'New Test Clinic', typeId: 4, stateId: 2, district: 'Testpur', description: 'A clinic made by the tests.',
    categoryIds: [1, 2], isVerified: false, website: '', phone: '',
  };
  assert.ok((await admin('POST', '/services', { ...input, isVerified: true })).body.error.fields.sourceUrl, 'verified needs a source');
  assert.ok((await admin('POST', '/services', { ...input, website: 'javascript:alert(1)' })).body.error.fields.website);
  assert.ok((await admin('POST', '/services', { ...input, categoryIds: [] })).body.error.fields.categoryIds);

  const created = await admin('POST', '/services', input);
  assert.equal(created.status, 201);
  assert.equal(created.body.phone, null);
  const { id } = created.body;

  const edited = await admin('PUT', `/services/${id}`, { ...input, name: 'Renamed Clinic', categoryIds: [3] });
  assert.equal(edited.body.name, 'Renamed Clinic');
  assert.deepEqual(edited.body.categories.map((c: any) => c.id), [3]);
  assert.equal((await call('GET', '/services?q=renamed')).body.total, 1);

  assert.equal((await admin('DELETE', `/services/${id}`)).status, 204);
  assert.equal((await call('GET', `/services/${id}`)).status, 404);
});

test('rights guides: drafts stay private until published', async () => {
  const input = {
    title: 'Test right', slug: 'test-right', summary: 'A summary for the tests.', explanation: 'A long enough explanation.',
    whyItMatters: 'It matters because tests matter.', provisions: [{ law: 'Test Act', detail: 'Section 1' }],
    examples: ['One'], actions: ['Two'], assistance: ['Three'], sources: [{ label: 'India Code', url: 'https://www.indiacode.nic.in/' }],
    isPublished: false,
  };
  const created = await admin('POST', '/rights', input);
  assert.equal(created.status, 201);
  assert.equal((await call('GET', '/rights/test-right')).status, 404);
  assert.equal((await admin('POST', '/rights', input)).status, 409, 'slug must be unique');

  assert.equal((await admin('PUT', `/rights/${created.body.id}`, { ...input, isPublished: true })).status, 200);
  assert.equal((await call('GET', '/rights/test-right')).status, 200);
  assert.equal((await admin('DELETE', `/rights/${created.body.id}`)).status, 204);
});

test('data and sessions survive a restart, and logout ends the session', async () => {
  const { referenceCode } = (await call('POST', '/requests', validRequest)).body;
  await stop();
  await start();
  const requests = (await admin('GET', '/requests')).body;
  assert.ok(requests.some((r: any) => r.referenceCode === referenceCode));

  assert.equal((await admin('POST', '/logout')).status, 204);
  assert.equal((await admin('GET', '/overview')).status, 401);
});
