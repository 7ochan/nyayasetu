CREATE TABLE states (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL CHECK (kind IN ('state', 'union_territory'))
);

CREATE TABLE service_types (
  id         INTEGER PRIMARY KEY,
  slug       TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE legal_categories (
  id          INTEGER PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  keywords    TEXT NOT NULL DEFAULT '',
  sort_order  INTEGER NOT NULL DEFAULT 0
);

-- state_id is NULL for services that cover the whole country.
-- A verified record must always name the official page it was checked against.
CREATE TABLE legal_aid_services (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT NOT NULL,
  service_type_id INTEGER NOT NULL REFERENCES service_types(id),
  state_id        INTEGER REFERENCES states(id),
  district        TEXT,
  address         TEXT,
  phone           TEXT,
  email           TEXT,
  website         TEXT,
  description     TEXT NOT NULL,
  is_verified     INTEGER NOT NULL DEFAULT 0 CHECK (is_verified IN (0, 1)),
  source_url      TEXT,
  verified_on     TEXT,
  is_featured     INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  CHECK (is_verified = 0 OR (source_url IS NOT NULL AND verified_on IS NOT NULL))
);
CREATE INDEX idx_services_state ON legal_aid_services(state_id, district);
CREATE INDEX idx_services_type ON legal_aid_services(service_type_id);

CREATE TABLE service_categories (
  service_id  INTEGER NOT NULL REFERENCES legal_aid_services(id) ON DELETE CASCADE,
  category_id INTEGER NOT NULL REFERENCES legal_categories(id) ON DELETE CASCADE,
  PRIMARY KEY (service_id, category_id)
) WITHOUT ROWID;

-- List-shaped content is stored as JSON arrays; it is always read and written whole.
CREATE TABLE rights_articles (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  slug           TEXT NOT NULL UNIQUE,
  title          TEXT NOT NULL,
  summary        TEXT NOT NULL,
  explanation    TEXT NOT NULL,
  why_it_matters TEXT NOT NULL,
  provisions     TEXT NOT NULL CHECK (json_valid(provisions)),
  examples       TEXT NOT NULL CHECK (json_valid(examples)),
  actions        TEXT NOT NULL CHECK (json_valid(actions)),
  assistance     TEXT NOT NULL CHECK (json_valid(assistance)),
  sources        TEXT NOT NULL CHECK (json_valid(sources)),
  is_featured    INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  is_published   INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  sort_order     INTEGER NOT NULL DEFAULT 0,
  reviewed_on    TEXT NOT NULL,
  updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- Guides and articles have a body and are read on the site; links point elsewhere.
CREATE TABLE legal_resources (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  slug         TEXT NOT NULL UNIQUE,
  kind         TEXT NOT NULL CHECK (kind IN ('article', 'guide', 'official_link', 'educational')),
  title        TEXT NOT NULL,
  summary      TEXT NOT NULL,
  body         TEXT CHECK (body IS NULL OR json_valid(body)),
  url          TEXT,
  source_name  TEXT NOT NULL,
  sources      TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(sources)),
  sort_order   INTEGER NOT NULL DEFAULT 0,
  CHECK (body IS NOT NULL OR url IS NOT NULL)
);

CREATE TABLE faqs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  question    TEXT NOT NULL UNIQUE,
  answer      TEXT NOT NULL,
  sources     TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(sources)),
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE helplines (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  number      TEXT NOT NULL,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  source_url  TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE assistance_requests (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  reference_code    TEXT NOT NULL UNIQUE,
  full_name         TEXT NOT NULL,
  email             TEXT NOT NULL,
  phone             TEXT NOT NULL,
  state_id          INTEGER NOT NULL REFERENCES states(id),
  district          TEXT NOT NULL,
  category_id       INTEGER NOT NULL REFERENCES legal_categories(id),
  description       TEXT NOT NULL,
  preferred_contact TEXT NOT NULL CHECK (preferred_contact IN ('phone', 'email', 'sms')),
  status            TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'referred', 'closed')),
  admin_notes       TEXT NOT NULL DEFAULT '',
  created_at        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX idx_requests_status ON assistance_requests(status, created_at);

CREATE TABLE admin_users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- Only a hash of the session token is stored, so a leaked database cannot be used to log in.
CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id   INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
