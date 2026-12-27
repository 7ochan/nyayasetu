# NyayaSetu: Project Facts

Reference notes for the college report, prepared on 27 December 2026 from the code at commit `6b048db`. Record counts describe a newly set up database. Passwords and `.env` values are left out.

## 1. Project name, purpose and working features

**Name:** NyayaSetu – Legal Aid & Citizen Rights Awareness Portal. "Nyaya" means justice and "setu" means bridge.

**Purpose:** To help people in India find free legal aid services, understand common legal rights in simple language, and see how a request for legal assistance is recorded and tracked. It is an academic prototype. It is not connected to NALSA or any government body and does not give legal advice.

**Features that work now:**

- Searchable directory of 77 legal aid records (69 verified, 8 demo) with five ways to narrow results
- 10 rights guides with provisions, examples, next steps and references
- 15 legal resources: 3 guides, 2 articles, 6 official links and 4 educational materials
- 10 FAQs and 6 national helplines
- Assistance request form with validation, database storage and a reference number
- Admin dashboard to manage directory records, requests and rights guides
- Loading, empty and error states, and layouts for desktop, tablet and mobile

## 2. Tech stack and versions

Installed versions, read with `npm ls`.

| Area | Technology | Version |
| --- | --- | --- |
| Frontend | React and React DOM | 19.3.1 |
| Frontend | React Router | 8.5.5 |
| Frontend | Tailwind CSS, with `@tailwindcss/vite` | 4.3.5 |
| Frontend | Lucide React (icons) | 1.96.0 |
| Frontend | Public Sans font (`@fontsource-variable/public-sans`) | 6.0.1 |
| Build tool | Vite | 8.4.6 |
| Build tool | `@vitejs/plugin-react` | 6.4.0 |
| Language | TypeScript, in both frontend and backend | 7.1.2 |
| Backend | Node.js | 26.9.0 on the development computer; 22.18 or newer required |
| Backend | Express | 5.3.0 |
| Backend | Zod (input validation) | 4.6.7 |
| Database | SQLite, through Node's built-in `node:sqlite` module | 3.53.4 |
| Tool | concurrently (runs both servers together) | 10.1.0 |
| Tool | npm, using workspaces | 11.19.1 |
| Tool | Node.js built-in test runner | Part of Node.js |
| Types | `@types/node`, `@types/express`, `@types/react`, `@types/react-dom` | 26.6.12, 5.0.6, 19.3.4, 19.3.0 |

No cloud service, paid API or ORM is used. The backend runs TypeScript directly in Node.js without a build step.

## 3. Folder structure

```text
NyayaSetu/
  package.json              Root commands and the two workspaces
  package-lock.json         Exact dependency versions
  .env.example              Template for local settings
  .gitignore                Keeps .env, the database, builds and node_modules out of Git
  README.md                 Setup, commands, API and troubleshooting
  client/                   Frontend
    index.html              HTML page that loads the app
    vite.config.ts          Dev server settings; forwards /api to the backend
    tsconfig.json           TypeScript settings for the frontend
    public/favicon.svg      Browser tab icon
    src/main.tsx            Starts React
    src/App.tsx             All public routes, plus the admin area
    src/index.css           Colours, font and shared styles
    src/components/         Shared interface parts
    src/lib/                API calls, types, formatting
    src/pages/              Public pages
    src/pages/admin/        Admin login and dashboard pages
  server/                   Backend
    tsconfig.json           TypeScript settings for the backend
    src/index.ts            Prepares the database and starts the server
    src/app.ts              Builds the Express app and connects the routes
    src/config.ts           Reads settings from .env
    src/routes/             public.ts and admin.ts
    src/lib/                Database queries, validation, password hashing
    src/middleware/         Login sessions, rate limits, error handling
    src/db/                 Connection, migration and seeding code
    src/db/migrations/      SQL schema files
    src/db/seed-data/       Starting content: lookups, services, rights, resources, FAQs
    src/scripts/db.ts       Database commands: init, migrate, seed, reset
    test/api.test.ts        API tests
```

`server/data/` (the SQLite file), `client/dist/` (the build) and `.env` are created locally and are not in Git.

## 4. Pages and routes

### Public pages

| Route | Page | What the user can do |
| --- | --- | --- |
| `/` | Home | Search by problem and state, call helplines, browse 10 problem categories, read the 3 steps, open featured guides, services and FAQs |
| `/find-legal-aid` | Find Legal Aid | Search, filter, page through results, call, email or open websites, view the official source |
| `/know-your-rights` | Know Your Rights | Browse and search the rights guides |
| `/know-your-rights/:slug` | Rights guide | Read one guide and jump between its sections |
| `/resources` | Legal Resources | Open guides, articles, official links and educational materials |
| `/resources/:slug` | Guide or article | Read one guide or article |
| `/faqs` | FAQs | Expand questions and open official references |
| `/contact` | Helplines and contact | Call national helplines, see the NALSA office, go to the directory or request form |
| `/request-assistance` | Request legal assistance | Submit a request and receive a reference number |
| `/about` | About, disclaimer and privacy notice | Read about the project, its sources, disclaimer and privacy notice |
| Any other address | Page not found | Go to the homepage or directory |

### Admin pages

| Route | Page | What the admin can do |
| --- | --- | --- |
| `/admin/login` | Admin login | Log in |
| `/admin` | Overview | See totals, requests by status and the 5 latest requests |
| `/admin/requests` | Requests | Filter by status, read details, change status, add notes, delete |
| `/admin/directory` | Directory | Search, open for editing, delete |
| `/admin/directory/new`, `/admin/directory/:id` | Record form | Add or edit a record |
| `/admin/rights` | Rights guides | View, open for editing, delete |
| `/admin/rights/new`, `/admin/rights/:id` | Guide form | Add or edit a guide, publish it or keep it as a draft |

## 5. API endpoints

### Public

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that the API and database respond |
| GET | `/api/lookups` | States, service types, legal categories and listed districts |
| GET | `/api/services` | Directory list. Query: `q`, `state`, `district`, `category`, `type`, `featured`, `page`, `pageSize` |
| GET | `/api/services/:id` | One directory record |
| GET | `/api/rights` | Published guides. Query: `q`, `featured` |
| GET | `/api/rights/:slug` | One published guide |
| GET | `/api/resources` | All legal resources |
| GET | `/api/resources/:slug` | One guide or article |
| GET | `/api/faqs` | FAQs. Query: `featured` |
| GET | `/api/helplines` | National helplines |
| POST | `/api/requests` | Submit an assistance request |

### Admin

| Method | Path | Purpose | Login needed |
| --- | --- | --- | --- |
| POST | `/api/admin/login` | Start a session | No |
| POST | `/api/admin/logout` | End the session | No |
| GET | `/api/admin/session` | Check who is logged in | No |
| GET | `/api/admin/overview` | Dashboard totals and latest requests | Yes |
| POST | `/api/admin/services` | Add a directory record | Yes |
| PUT | `/api/admin/services/:id` | Edit a directory record | Yes |
| DELETE | `/api/admin/services/:id` | Delete a directory record | Yes |
| GET | `/api/admin/requests` | List requests. Query: `status` | Yes |
| PATCH | `/api/admin/requests/:id` | Change status and notes | Yes |
| DELETE | `/api/admin/requests/:id` | Delete a request | Yes |
| GET | `/api/admin/rights` | List all guides, including drafts | Yes |
| GET | `/api/admin/rights/:id` | One guide, including drafts | Yes |
| POST | `/api/admin/rights` | Add a guide | Yes |
| PUT | `/api/admin/rights/:id` | Edit a guide | Yes |
| DELETE | `/api/admin/rights/:id` | Delete a guide | Yes |

Status codes used: 200, 201 (created), 204 (deleted or logged out), 400 (invalid input), 401 (login needed or wrong password), 404 (not found), 409 (web address name already used), 429 (too many attempts) and 500 (server error).

## 6. Database

One SQLite file, by default at `server/data/nyayasetu.db`. The schema is in `server/src/db/migrations/001_initial_schema.sql`.

### Relationships

- A service has one service type, and may have one state. No state means it covers all of India.
- Services and legal categories are many-to-many, joined by `service_categories`.
- An assistance request belongs to one state and one legal category.
- An admin session belongs to one admin user.
- `rights_articles`, `legal_resources`, `faqs` and `helplines` are independent tables.

### Rules enforced by the database

- A verified service must have a source link and a checked date.
- Request status must be `new`, `in_review`, `referred` or `closed`.
- Preferred contact must be `phone`, `email` or `sms`.
- Lists such as provisions and examples are stored as JSON text and must be valid JSON.
- Yes/no fields are stored as 0 or 1.
- Deleting a service or category deletes its links in `service_categories`. Deleting an admin user deletes their sessions.

### Tables
#### `states` (36 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `name` | TEXT | Yes | unique |
| `kind` | TEXT | Yes | - |

#### `service_types` (5 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `slug` | TEXT | Yes | unique |
| `name` | TEXT | Yes | - |
| `sort_order` | INTEGER | Yes | - |

#### `legal_categories` (10 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `slug` | TEXT | Yes | unique |
| `name` | TEXT | Yes | - |
| `description` | TEXT | Yes | - |
| `keywords` | TEXT | Yes | - |
| `sort_order` | INTEGER | Yes | - |

#### `legal_aid_services` (77 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `name` | TEXT | Yes | - |
| `service_type_id` | INTEGER | Yes | references service_types.id |
| `state_id` | INTEGER | No | references states.id |
| `district` | TEXT | No | - |
| `address` | TEXT | No | - |
| `phone` | TEXT | No | - |
| `email` | TEXT | No | - |
| `website` | TEXT | No | - |
| `description` | TEXT | Yes | - |
| `is_verified` | INTEGER | Yes | - |
| `source_url` | TEXT | No | - |
| `verified_on` | TEXT | No | - |
| `is_featured` | INTEGER | Yes | - |
| `created_at` | TEXT | Yes | - |
| `updated_at` | TEXT | Yes | - |

#### `service_categories` (690 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `service_id` | INTEGER | Yes | primary key, references legal_aid_services.id |
| `category_id` | INTEGER | Yes | primary key, references legal_categories.id |

#### `rights_articles` (10 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `slug` | TEXT | Yes | unique |
| `title` | TEXT | Yes | - |
| `summary` | TEXT | Yes | - |
| `explanation` | TEXT | Yes | - |
| `why_it_matters` | TEXT | Yes | - |
| `provisions` | TEXT | Yes | - |
| `examples` | TEXT | Yes | - |
| `actions` | TEXT | Yes | - |
| `assistance` | TEXT | Yes | - |
| `sources` | TEXT | Yes | - |
| `is_featured` | INTEGER | Yes | - |
| `is_published` | INTEGER | Yes | - |
| `sort_order` | INTEGER | Yes | - |
| `reviewed_on` | TEXT | Yes | - |
| `updated_at` | TEXT | Yes | - |

#### `legal_resources` (15 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `slug` | TEXT | Yes | unique |
| `kind` | TEXT | Yes | - |
| `title` | TEXT | Yes | - |
| `summary` | TEXT | Yes | - |
| `body` | TEXT | No | - |
| `url` | TEXT | No | - |
| `source_name` | TEXT | Yes | - |
| `sources` | TEXT | Yes | - |
| `sort_order` | INTEGER | Yes | - |

#### `faqs` (10 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `question` | TEXT | Yes | unique |
| `answer` | TEXT | Yes | - |
| `sources` | TEXT | Yes | - |
| `is_featured` | INTEGER | Yes | - |
| `sort_order` | INTEGER | Yes | - |

#### `helplines` (6 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `number` | TEXT | Yes | - |
| `name` | TEXT | Yes | - |
| `description` | TEXT | Yes | - |
| `source_url` | TEXT | Yes | - |
| `sort_order` | INTEGER | Yes | - |

#### `assistance_requests` (0 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `reference_code` | TEXT | Yes | unique |
| `full_name` | TEXT | Yes | - |
| `email` | TEXT | Yes | - |
| `phone` | TEXT | Yes | - |
| `state_id` | INTEGER | Yes | references states.id |
| `district` | TEXT | Yes | - |
| `category_id` | INTEGER | Yes | references legal_categories.id |
| `description` | TEXT | Yes | - |
| `preferred_contact` | TEXT | Yes | - |
| `status` | TEXT | Yes | - |
| `admin_notes` | TEXT | Yes | - |
| `created_at` | TEXT | Yes | - |
| `updated_at` | TEXT | Yes | - |

#### `admin_users` (1 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `id` | INTEGER | Yes | primary key |
| `email` | TEXT | Yes | unique |
| `password_hash` | TEXT | Yes | - |
| `created_at` | TEXT | Yes | - |

#### `admin_sessions` (0 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `token_hash` | TEXT | Yes | primary key |
| `admin_id` | INTEGER | Yes | references admin_users.id |
| `expires_at` | INTEGER | Yes | - |

#### `schema_migrations` (1 rows after setup)

| Field | Type | Required | Key |
| --- | --- | --- | --- |
| `name` | TEXT | Yes | primary key |
| `applied_at` | TEXT | Yes | - |

## 7. Modules and how they connect

```text
Browser page -> useApi / api (client/src/lib/api.ts) -> /api route (server/src/routes)
  -> validation (schemas.ts) -> queries (services-repo.ts, content-repo.ts) -> SQLite
```

In development, Vite serves the website and forwards `/api` to Express. After a build, Express serves both.

### Frontend

| Module | Role | Used by |
| --- | --- | --- |
| `App.tsx` | Matches addresses to pages; loads admin code only when opened | `main.tsx` |
| `components/Layout.tsx` | Header, navigation, footer, brand, disclaimer, scroll position | All public pages |
| `components/ui.tsx` | Buttons, notices, page headers, links, loading, empty and error states | Most pages |
| `components/form.tsx` | Labelled inputs, checkbox and error summary | Request form, filters, admin forms |
| `components/content.tsx` | Category grid, rights list, FAQ list, helpline list | Home, Rights, FAQs, Contact |
| `components/ServiceItem.tsx` | One directory record, its phone links and verified or demo label | Home, Directory, Contact; the label is also used in admin |
| `components/Article.tsx` | Reading layout with an "On this page" menu | Rights guides and resources |
| `lib/api.ts` | The only place that calls the backend | All pages with data |
| `lib/types.ts` | Shapes of the data returned by the API | Pages and components |
| `lib/format.ts` | Dates, status names, page titles | Pages |
| `pages/admin/Admin.tsx` | Checks the session, admin routes, admin layout, delete confirmation | All admin pages |

### Backend

| Module | Role | Connects to |
| --- | --- | --- |
| `index.ts` | Opens and prepares the database, starts the server | `app.ts`, `db/` |
| `app.ts` | Security headers, JSON parsing, routes, error handling, built website | `routes/`, `middleware/` |
| `config.ts` | Reads settings | `index.ts`, `app.ts`, `auth.ts`, `seed.ts`, `scripts/db.ts` |
| `routes/public.ts` | Public endpoints | Query modules, `schemas.ts`, rate limit |
| `routes/admin.ts` | Login and admin endpoints | `auth.ts`, query modules, `schemas.ts`, rate limit |
| `lib/services-repo.ts` | Directory search, filters, saving | `db/connection.ts` |
| `lib/content-repo.ts` | Rights, resources and FAQs | `db/connection.ts` |
| `lib/schemas.ts` | Validation rules for all input | Both route files |
| `lib/http.ts` | Error type and validation helper | Routes, queries, middleware |
| `lib/password.ts` | Password hashing and checking | `routes/admin.ts`, `seed.ts` |
| `middleware/auth.ts` | Sessions and login checks | `routes/admin.ts` |
| `middleware/rate-limit.ts` | Limits repeated attempts | Login and request form |
| `middleware/errors.ts` | Turns errors into JSON replies | `app.ts` |
| `db/connection.ts`, `migrate.ts`, `seed.ts` | Database access, schema setup, starting data | `index.ts`, `scripts/db.ts` |

## 8. Legal content

### Rights topics (10)
#### 1. Fundamental Rights

Route: `/know-your-rights/fundamental-rights`. The basic rights the Constitution guarantees, and what you can do when the State violates them.

Provisions cited:

- **Constitution, Articles 14 to 18**: Right to equality.
- **Constitution, Articles 19 to 22**: Right to freedom, including life, personal liberty and protection on arrest.
- **Constitution, Articles 23 and 24**: Protection from trafficking, forced labour and hazardous child labour.
- **Constitution, Articles 25 to 28**: Freedom of religion.
- **Constitution, Articles 29 and 30**: Cultural and educational rights of minorities.
- **Constitution, Articles 32 and 226**: The right to approach the Supreme Court, and the power of High Courts to issue writs.

Sources given: [Legislative Department: Constitution of India (as on 1 May 2024)](https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf); [National Human Rights Commission](https://nhrc.nic.in/)

#### 2. Right to Equality

Route: `/know-your-rights/right-to-equality`. The law must treat you equally, and the State cannot discriminate because of who you are.

Provisions cited:

- **Constitution, Article 14**: Equality before the law and equal protection of the laws.
- **Constitution, Article 15**: No discrimination on grounds only of religion, race, caste, sex or place of birth; also covers access to shops, restaurants, wells and other public places.
- **Constitution, Article 16**: Equality of opportunity in public employment.
- **Constitution, Article 17**: Untouchability is abolished and its practice in any form is forbidden.
- **Scheduled Castes and the Scheduled Tribes (Prevention of Atrocities) Act, 1989**: Makes specified acts against members of Scheduled Castes and Scheduled Tribes punishable offences.

Sources given: [Legislative Department: Constitution of India (as on 1 May 2024)](https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf); [India Code (search for “Scheduled Castes and the Scheduled Tribes (Prevention of Atrocities) Act”)](https://www.indiacode.nic.in/); [NALSA: Frequently asked questions](https://nalsa.gov.in/faqs/)

#### 3. Right to Freedom

Route: `/know-your-rights/right-to-freedom`. Your freedoms of speech, movement, association and work, and the limits the law can place on them.

Provisions cited:

- **Constitution, Article 19**: Six freedoms of citizens, and the grounds on which each can be reasonably restricted.
- **Constitution, Article 20**: No punishment under a law made after the act, no double punishment for the same offence, and no one accused can be compelled to be a witness against themselves.
- **Constitution, Article 21**: Protection of life and personal liberty.
- **Constitution, Article 21A**: Free and compulsory education for children aged six to fourteen.
- **Constitution, Article 22**: Protections on arrest and detention.

Sources given: [Legislative Department: Constitution of India (as on 1 May 2024)](https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf)

#### 4. Consumer Rights

Route: `/know-your-rights/consumer-rights`. What you can do about defective goods, poor service, false claims and unfair charges.

Provisions cited:

- **Consumer Protection Act, 2019, section 2(9)**: Consumer rights: protection from hazardous goods, information, access to choice, being heard, seeking redress, and consumer awareness.
- **Consumer Protection Act, 2019, sections 34 and 35**: Who can file with a District Commission and where, including electronic filing.
- **Consumer Protection (Jurisdiction) Rules, 2021**: District Commission: up to ₹50 lakh paid. State Commission: above ₹50 lakh and up to ₹2 crore. National Commission: above ₹2 crore.
- **Consumer Protection Act, 2019, section 69**: File within two years of the cause of action. A Commission can accept a late complaint if there was sufficient cause.

Sources given: [National Consumer Helpline](https://consumerhelpline.gov.in/); [e-Jagriti](https://e-jagriti.gov.in/); [India Code (search for “Consumer Protection Act, 2019”)](https://www.indiacode.nic.in/)

#### 5. Women’s Legal Rights

Route: `/know-your-rights/womens-legal-rights`. Protection from violence at home and harassment at work, and the right to free legal aid.

Provisions cited:

- **Legal Services Authorities Act, 1987, section 12(c)**: Women are entitled to free legal services, without an income test.
- **Protection of Women from Domestic Violence Act, 2005, sections 12, 17 and 18**: Application to a Magistrate, the right to live in the shared household, and protection orders.
- **Sexual Harassment of Women at Workplace Act, 2013, sections 4, 6 and 9**: Internal and Local Committees. A written complaint is due within three months of the incident, which can be extended by up to three months for recorded reasons.
- **Bharatiya Nagarik Suraksha Sanhita, 2023, section 43(5)**: Except in exceptional circumstances and with a Magistrate’s prior permission, a woman cannot be arrested after sunset and before sunrise.
- **Dowry Prohibition Act, 1961**: Giving, taking or demanding dowry is an offence.

Sources given: [NALSA: Legal Services Authorities Act, 1987](https://nalsa.gov.in/the-legal-services-authorities-act-1987/); [National Commission for Women: Domestic Violence Act, 2005 (PDF)](https://cdn.ncw.gov.in/wp-content/uploads/2022/12/TheProtectionofWomenfromDomesticViolenceAct2005_0.pdf); [Delhi Police: Workplace harassment Act and Rules (PDF)](https://delhipolice.gov.in/doc/POSH/POSH_ActRulesSO.pdf); [National Commission for Women](https://ncw.gov.in/)

#### 6. Children’s Rights

Route: `/know-your-rights/childrens-rights`. Every child’s right to schooling, safety and protection from work, abuse and early marriage.

Provisions cited:

- **Constitution, Article 21A**: Free and compulsory education from six to fourteen years.
- **Constitution, Article 24**: No child below fourteen may work in a factory, mine or other hazardous employment.
- **Child and Adolescent Labour (Prohibition and Regulation) Act, 1986, sections 3 and 3A**: Ban on employing children, with narrow exceptions, and on hazardous work for adolescents.
- **Protection of Children from Sexual Offences (POCSO) Act, 2012, section 19**: Duty to report sexual offences against children to the police.
- **Prohibition of Child Marriage Act, 2006**: Prohibits marriage where the woman is under eighteen or the man is under twenty-one.
- **Legal Services Authorities Act, 1987, section 12(c)**: Children are entitled to free legal services.

Sources given: [Legislative Department: Constitution of India (as on 1 May 2024)](https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf); [National Commission for Protection of Child Rights](https://ncpcr.gov.in/); [India Code (search for “Protection of Children from Sexual Offences Act, 2012”)](https://www.indiacode.nic.in/); [NALSA: Legal Services Authorities Act, 1987](https://nalsa.gov.in/the-legal-services-authorities-act-1987/)

#### 7. Labour and Employment Rights

Route: `/know-your-rights/labour-and-employment-rights`. Minimum wages, payment on time, equal pay and what to do when an employer does not pay.

Provisions cited:

- **Code on Wages, 2019, section 3**: No discrimination on the ground of gender in wages or recruitment for the same or similar work.
- **Code on Wages, 2019, sections 5 and 9**: Minimum wages for employees, supported by a national floor wage.
- **Code on Wages, 2019, section 14**: Overtime at not less than twice the normal rate.
- **Code on Wages, 2019, section 17**: Time limits for paying wages, including two working days after an employee leaves.
- **Code on Wages, 2019, section 45**: Claims are decided by an appointed authority and can be filed within three years.
- **Occupational Safety, Health and Working Conditions Code, 2020, section 6**: Employers must issue a letter of appointment.

Sources given: [Press Information Bureau: Labour Codes made effective](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2192463); [Press Information Bureau: Code on Wages, 2019 explained (PDF)](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251123703501.pdf); [Ministry of Labour and Employment](https://labour.gov.in/); [Samadhan portal](https://samadhan.labour.gov.in/)

#### 8. Rights during Police Interaction

Route: `/know-your-rights/rights-during-police-interaction`. What the police must tell you, who you can call and how long you can be held after an arrest.

Provisions cited:

- **Constitution, Article 22**: Right to be told the grounds of arrest, to consult a lawyer, and to be produced before a Magistrate within twenty-four hours.
- **Constitution, Article 20(3)**: No person accused of an offence can be compelled to be a witness against themselves.
- **Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023, section 36**: Arresting officers must wear clear name identification and prepare a memorandum of arrest signed by a witness and by you.
- **BNSS, sections 38, 47 and 48**: Meeting an advocate during interrogation, being told the grounds and any right to bail, and informing a relative or friend.
- **BNSS, sections 53 and 58**: Medical examination after arrest, and the twenty-four-hour limit.
- **BNSS, section 173**: Information about a cognizable offence can be given at any police station, orally or electronically. The informant gets a free copy.
- **BNSS, section 179**: Women, men under fifteen or over sixty, and people with a disability or acute illness cannot be required to attend as witnesses anywhere other than where they live.

Sources given: [Legislative Department: Constitution of India (as on 1 May 2024)](https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf); [Press Information Bureau: CrPC and BNSS compared (PDF)](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/may/doc2024522337501.pdf); [India Code (search for “Bharatiya Nagarik Suraksha Sanhita, 2023”)](https://www.indiacode.nic.in/); [NALSA: Legal Services Authorities Act, 1987](https://nalsa.gov.in/the-legal-services-authorities-act-1987/)

#### 9. Right to Legal Representation

Route: `/know-your-rights/right-to-legal-representation`. You can choose your lawyer. If you cannot afford one, the State has a duty to help.

Provisions cited:

- **Constitution, Article 22(1)**: Right to consult and be defended by a legal practitioner of your choice.
- **Constitution, Article 39A**: The State shall provide free legal aid so that justice is not denied because of economic or other disabilities.
- **Legal Services Authorities Act, 1987, sections 12 and 13**: Who is entitled to free legal services, and that an affidavit is usually enough to prove income.
- **Bharatiya Nagarik Suraksha Sanhita, 2023, section 341**: Court to assign an advocate at the State’s expense where the accused cannot afford one.
- **Hussainara Khatoon v. Home Secretary, State of Bihar (1979)**: Supreme Court: free legal services for the poor are implicit in Article 21.
- **Khatri v. State of Bihar (decided 1980)**: Supreme Court: legal aid is due from first production before the Magistrate, who must tell the accused about it.

Sources given: [NALSA: Legal Services Authorities Act, 1987](https://nalsa.gov.in/the-legal-services-authorities-act-1987/); [NALSA: Frequently asked questions](https://nalsa.gov.in/faqs/); [Legislative Department: Constitution of India (as on 1 May 2024)](https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf); [Supreme Court of India](https://www.sci.gov.in/)

#### 10. Cybercrime Awareness

Route: `/know-your-rights/cybercrime-awareness`. What to do in the first minutes after online fraud, and how to report harassment or a hacked account.

Provisions cited:

- **Information Technology Act, 2000, section 66C**: Punishment for identity theft, such as misusing another person’s password or electronic signature.
- **Information Technology Act, 2000, section 66D**: Punishment for cheating by personation using a computer resource.
- **Information Technology Act, 2000, section 66E**: Punishment for violating privacy, such as capturing or sharing private images without consent.
- **Information Technology Act, 2000, sections 67, 67A and 67B**: Punishment for publishing obscene or sexually explicit material, including material depicting children.
- **Bharatiya Nyaya Sanhita, 2023, sections 78 and 318**: Stalking, which includes monitoring a woman’s use of the internet, and cheating.

Sources given: [National Cyber Crime Reporting Portal](https://cybercrime.gov.in/); [Cyber Swachhta Kendra (CERT-In)](https://www.csk.gov.in/); [India Code (search for “Information Technology Act, 2000”)](https://www.indiacode.nic.in/)

### Legal aid contacts (77)

"Not given" means the record has no such detail. Verified records were checked on 27 December 2026.
#### National and other organisations (verified)

| Name | Place | Phone | Website | Source |
| --- | --- | --- | --- | --- |
| National Legal Services Authority (NALSA) | All India | 15100 (toll-free helpline), 011-23382778, 011-23071450, 011-23382121 | https://nalsa.gov.in/ | https://nalsa.gov.in/contact-us/ |
| National Consumer Helpline | All India | 1915, 1800-11-4000 | https://consumerhelpline.gov.in/ | https://consumerhelpline.gov.in/ |
| Supreme Court Legal Services Committee | All India | Not given | https://sclsc.gov.in/ | https://sclsc.gov.in/legal-services/Entitlement |
| Tele-Law | All India | Not given | https://www.tele-law.in/ | https://www.tele-law.in/ |
| Women Helpline 181 | All India | 181 | https://www.myscheme.gov.in/schemes/whl-181 | https://www.myscheme.gov.in/schemes/whl-181 |

#### State Legal Services Authorities (verified)

| Name | Place | Phone | Website | Source |
| --- | --- | --- | --- | --- |
| Andhra Pradesh State Legal Services Authority | Andhra Pradesh | 0863-2341400 | https://andhrapradesh.nalsa.gov.in/ | https://andhrapradesh.nalsa.gov.in/contact-us/ |
| Arunachal Pradesh State Legal Services Authority | Arunachal Pradesh | Not given | https://arunachalpradesh.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Assam State Legal Services Authority | Assam | 0361-2601843, 0361-2516367, +91 6901281650 | https://assam.nalsa.gov.in/ | https://assam.nalsa.gov.in/contact-us/ |
| Bihar State Legal Services Authority | Bihar | Not given | https://patnahighcourt.gov.in/bslsa/ | https://nalsa.gov.in/ |
| Chandigarh State Legal Services Authority | Chandigarh | 0172-2742999, +91 7087112348 (24-hour free legal advice) | https://chandigarh.nalsa.gov.in/ | https://chandigarh.nalsa.gov.in/contact-us/ |
| Chhattisgarh State Legal Services Authority | Chhattisgarh | Not given | https://chhattisgarh.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Dadra and Nagar Haveli State Legal Services Authority | Dadra and Nagar Haveli and Daman and Diu | Not given | https://dadraandnagarhaveli.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Daman and Diu State Legal Services Authority | Dadra and Nagar Haveli and Daman and Diu | Not given | https://damananddiu.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Delhi State Legal Services Authority | Delhi | Not given | https://delhi.nalsa.gov.in/ | https://delhi.nalsa.gov.in/contact-us/ |
| Goa State Legal Services Authority | Goa | 0832-2492664 (office hours) | https://goa.nalsa.gov.in/ | https://goa.nalsa.gov.in/contact-us/ |
| Gujarat State Legal Services Authority | Gujarat | 079-27664964, 079-27665296 | https://gujarat.nalsa.gov.in/ | https://gujarat.nalsa.gov.in/contact-us/ |
| Haryana State Legal Services Authority | Haryana | 15100 | https://haryana.nalsa.gov.in/ | https://haryana.nalsa.gov.in/contact-us/ |
| Himachal Pradesh State Legal Services Authority | Himachal Pradesh | 0177-2623862 | https://himachalpradesh.nalsa.gov.in/ | https://himachalpradesh.nalsa.gov.in/contact-us/ |
| Jammu and Kashmir State Legal Services Authority | Jammu and Kashmir | Not given | https://jammukashmir.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Jharkhand State Legal Services Authority | Jharkhand | Not given | https://jhalsa.org/ | https://nalsa.gov.in/ |
| Karnataka State Legal Services Authority | Karnataka | 080-22111730 | https://karnataka.nalsa.gov.in/ | https://karnataka.nalsa.gov.in/contact-us/ |
| Kerala State Legal Services Authority | Kerala | 0484-2396717, 0484-2395717 | https://kerala.nalsa.gov.in/ | https://kerala.nalsa.gov.in/contact-us/ |
| Ladakh State Legal Services Authority | Ladakh | Not given | https://ladakh.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Madhya Pradesh State Legal Services Authority | Madhya Pradesh | 0761-2678352, 0761-2624537 | https://madhyapradesh.nalsa.gov.in/ | https://madhyapradesh.nalsa.gov.in/contact-us/ |
| Maharashtra State Legal Services Authority | Maharashtra | 022-22691395, 022-22631358, 1800-222-324 (toll-free) | https://maharashtra.nalsa.gov.in/ | https://maharashtra.nalsa.gov.in/contact-us/ |
| Manipur State Legal Services Authority | Manipur | Not given | https://manipur.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Meghalaya State Legal Services Authority | Meghalaya | Not given | https://meghalaya.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Mizoram State Legal Services Authority | Mizoram | Not given | https://mizoram.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Nagaland State Legal Services Authority | Nagaland | Not given | https://nagaland.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Odisha State Legal Services Authority | Odisha | Not given | Not given | https://nalsa.gov.in/ |
| Puducherry State Legal Services Authority | Puducherry | Not given | https://puducherry.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Punjab State Legal Services Authority | Punjab | 0172-2216690, 0172-2216750 | https://punjab.nalsa.gov.in/ | https://punjab.nalsa.gov.in/contact-us/ |
| Rajasthan State Legal Services Authority | Rajasthan | 0141-2227481, 9928900900 (helpline) | https://rajasthan.nalsa.gov.in/ | https://rajasthan.nalsa.gov.in/contact-us/ |
| Sikkim State Legal Services Authority | Sikkim | Not given | https://sikkim.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Tamil Nadu State Legal Services Authority | Tamil Nadu | 044-25342834, 044-25343353, 1800-4252-441 (toll-free) | https://tamilnadu.nalsa.gov.in/ | https://tamilnadu.nalsa.gov.in/contact-us/ |
| Telangana State Legal Services Authority | Telangana | 040-23446723 | https://telangana.nalsa.gov.in/ | https://telangana.nalsa.gov.in/contact-us/ |
| Tripura State Legal Services Authority | Tripura | Not given | https://tripura.nalsa.gov.in/ | https://nalsa.gov.in/ |
| Uttar Pradesh State Legal Services Authority | Uttar Pradesh | 0522-2286395, 0522-2286265, 1800-419-0234 (toll-free) | https://uttarpradesh.nalsa.gov.in/ | https://uttarpradesh.nalsa.gov.in/contact-us/ |
| Uttarakhand State Legal Services Authority | Uttarakhand | Not given | https://uttarakhand.nalsa.gov.in/ | https://nalsa.gov.in/ |
| West Bengal State Legal Services Authority | West Bengal | 033-22481828 (helpline) | https://westbengal.nalsa.gov.in/ | https://westbengal.nalsa.gov.in/contact-us/ |

#### District Legal Services Authorities (verified)

| Name | Place | Phone | Website | Source |
| --- | --- | --- | --- | --- |
| District Legal Services Authority, Guntur | Guntur, Andhra Pradesh | 0863-2323886 | Not given | https://andhrapradesh.nalsa.gov.in/dlsas/ |
| District Legal Services Authority, Kurnool | Kurnool, Andhra Pradesh | 08518-248821 | Not given | https://andhrapradesh.nalsa.gov.in/dlsas/ |
| District Legal Services Authority, Nellore | Nellore, Andhra Pradesh | 0861-2330579 | Not given | https://andhrapradesh.nalsa.gov.in/dlsas/ |
| District Legal Services Authority, Visakhapatnam | Visakhapatnam, Andhra Pradesh | 0891-2575046 | Not given | https://andhrapradesh.nalsa.gov.in/dlsas/ |
| District Legal Services Authority, Cachar | Cachar, Assam | 6901281622 | Not given | https://assam.nalsa.gov.in/district-legal-services-authorities-dlsas/ |
| District Legal Services Authority, Dibrugarh | Dibrugarh, Assam | 6901281627 | Not given | https://assam.nalsa.gov.in/district-legal-services-authorities-dlsas/ |
| District Legal Services Authority, Jorhat | Jorhat, Assam | 6901281634 | Not given | https://assam.nalsa.gov.in/district-legal-services-authorities-dlsas/ |
| District Legal Services Authority, Kamrup | Kamrup, Assam | 6901281635 | Not given | https://assam.nalsa.gov.in/district-legal-services-authorities-dlsas/ |
| District Legal Services Authority, Sivasagar | Sivasagar, Assam | 6901281644 | Not given | https://assam.nalsa.gov.in/district-legal-services-authorities-dlsas/ |
| District Legal Services Authority, Central Delhi | Central Delhi, Delhi | 011-20832847 | Not given | https://delhi.nalsa.gov.in/directory/ |
| District Legal Services Authority, New Delhi | New Delhi, Delhi | 011-23072418 | Not given | https://delhi.nalsa.gov.in/directory/ |
| District Legal Services Authority, North Delhi | North Delhi, Delhi | 011-27557310 | Not given | https://delhi.nalsa.gov.in/directory/ |
| District Legal Services Authority, South Delhi | South Delhi, Delhi | 011-29562440 | Not given | https://delhi.nalsa.gov.in/directory/ |
| District Legal Services Authority, West Delhi | West Delhi, Delhi | 011-23968052 | Not given | https://delhi.nalsa.gov.in/directory/ |
| District Legal Services Authority, Bengaluru Urban | Bengaluru Urban, Karnataka | 080-22215143 | https://bengaluru.dcourts.gov.in/dlsa/ | https://karnataka.nalsa.gov.in/district-legal-services-authority/ |
| District Legal Services Authority, Dakshina Kannada | Dakshina Kannada, Karnataka | 0824-2448111 | https://dk.dcourts.gov.in/dlsa-tlsc/ | https://karnataka.nalsa.gov.in/district-legal-services-authority/ |
| District Legal Services Authority, Dharwad | Dharwad, Karnataka | 0836-2740128 | https://dharwad.dcourts.gov.in/dlsa-tlsc/ | https://karnataka.nalsa.gov.in/district-legal-services-authority/ |
| District Legal Services Authority, Kalaburagi | Kalaburagi, Karnataka | 08472-253370 | https://kalaburagi.dcourts.gov.in/publication/dlsa-tlsa/ | https://karnataka.nalsa.gov.in/district-legal-services-authority/ |
| District Legal Services Authority, Mysuru | Mysuru, Karnataka | 0821-2330040, 0821-2330130 | https://mysuru.dcourts.gov.in/Judges/dlsa-tlsc/ | https://karnataka.nalsa.gov.in/district-legal-services-authority/ |
| District Legal Services Authority, Ernakulam | Ernakulam, Kerala | 0484-2344223 | Not given | https://kerala.nalsa.gov.in/dlsa/ |
| District Legal Services Authority, Kollam | Kollam, Kerala | 0474-2791399 | Not given | https://kerala.nalsa.gov.in/dlsa/ |
| District Legal Services Authority, Kozhikode | Kozhikode, Kerala | 0495-2365048 | Not given | https://kerala.nalsa.gov.in/dlsa/ |
| District Legal Services Authority, Thiruvananthapuram | Thiruvananthapuram, Kerala | 0471-2467700 | Not given | https://kerala.nalsa.gov.in/dlsa/ |
| District Legal Services Authority, Thrissur | Thrissur, Kerala | 0487-2363770 | Not given | https://kerala.nalsa.gov.in/dlsa/ |
| District Legal Services Authority, Akola | Akola, Maharashtra | 0724-2410145 | Not given | https://maharashtra.nalsa.gov.in/directory/ |
| District Legal Services Authority, Amravati | Amravati, Maharashtra | 0721-2667175 | Not given | https://maharashtra.nalsa.gov.in/directory/ |
| District Legal Services Authority, Aurangabad | Aurangabad, Maharashtra | 0240-2363778 | Not given | https://maharashtra.nalsa.gov.in/directory/ |
| District Legal Services Authority, Chandrapur | Chandrapur, Maharashtra | 07172-271679 | Not given | https://maharashtra.nalsa.gov.in/directory/ |
| District Legal Services Authority, Dhule | Dhule, Maharashtra | 02562-237436 | Not given | https://maharashtra.nalsa.gov.in/directory/ |

#### Demo records (invented, not real organisations)

| Name | Place | Phone | Website | Source |
| --- | --- | --- | --- | --- |
| Sample Legal Aid Clinic, Patna | Patna, Bihar | Not given | Not given | Not given |
| Sample Legal Aid Clinic, Bhopal | Bhopal, Madhya Pradesh | Not given | Not given | Not given |
| Sample Legal Aid Clinic, Pune | Pune, Maharashtra | Not given | Not given | Not given |
| Sample Legal Aid Clinic, Jaipur | Jaipur, Rajasthan | Not given | Not given | Not given |
| Sample Legal Aid Clinic, Chennai | Chennai, Tamil Nadu | Not given | Not given | Not given |
| Sample Legal Aid Clinic, Lucknow | Lucknow, Uttar Pradesh | Not given | Not given | Not given |
| Sample Legal Support Organisation, Hyderabad | Hyderabad, Telangana | Not given | Not given | Not given |
| Sample Legal Support Organisation, Kolkata | Kolkata, West Bengal | Not given | Not given | Not given |

### National helplines (6)

| Number | Name | Purpose | Source |
| --- | --- | --- | --- |
| 15100 | NALSA legal aid helpline | Free legal aid, anywhere in India. Toll-free. | https://nalsa.gov.in/ |
| 112 | Emergency response | One number for all emergencies, including police. | https://pib.gov.in/PressReleasePage.aspx?PRID=2116557 |
| 181 | Women helpline | Round-the-clock help and referrals for women. | https://pib.gov.in/PressReleasePage.aspx?PRID=2116557 |
| 1098 | Child helpline | Round-the-clock help for children in need or danger. | https://www.ncw.gov.in/other-useful-helplines/ |
| 1930 | Cyber fraud helpline | Report online financial fraud as soon as it happens. | https://cybercrime.gov.in/ |
| 1915 | National Consumer Helpline | Complaints about goods and services, 8 am to 8 pm. | https://consumerhelpline.gov.in/ |

### Legal resources (15)

| Type | Title | Location |
| --- | --- | --- |
| Citizen guide | How to apply for free legal aid | `/resources/how-to-apply-for-free-legal-aid` |
| Citizen guide | Income limits for free legal aid, by state | `/resources/income-limits-by-state` |
| Citizen guide | How to file an FIR, and what to do if it is refused | `/resources/how-to-file-an-fir` |
| Awareness article | Lok Adalats: settling a dispute without a trial | `/resources/understanding-lok-adalats` |
| Awareness article | What free legal aid covers | `/resources/what-legal-aid-covers` |
| Official link | National Legal Services Authority | https://nalsa.gov.in/ |
| Official link | India Code | https://www.indiacode.nic.in/ |
| Official link | Department of Justice | https://doj.gov.in/ |
| Official link | eCourts Services | https://services.ecourts.gov.in/ |
| Official link | National Cyber Crime Reporting Portal | https://cybercrime.gov.in/ |
| Official link | e-Jagriti | https://e-jagriti.gov.in/ |
| Educational material | NALSA brochures | https://nalsa.gov.in/brochures/ |
| Educational material | NALSA training modules | https://nalsa.gov.in/training-modules/ |
| Educational material | The Constitution of India | https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf |
| Educational material | Important bare Acts | https://nalsa.gov.in/important-bare-acts/ |

### FAQs (10)

1. What is free legal aid?
2. Who is eligible for free legal aid in India?
3. Can women receive free legal assistance?
4. What should I do if I cannot afford a lawyer?
5. How can I contact a Legal Services Authority?
6. How do I find a legal aid office?
7. How do I request legal assistance?
8. Is there an income limit?
9. Can legal aid be refused or withdrawn?
10. Does NyayaSetu give legal advice?

## 9. Roles and features

| Feature | Status |
| --- | --- |
| Visitor | Can use every public page without an account |
| Admin | One role, with full access to the dashboard |
| Visitor accounts, or lawyer accounts | Not implemented |
| Admin login | Email and password, with a session that expires |
| Admin features | Totals; add, edit and delete directory records and rights guides; publish or draft guides; view, update and delete requests |
| Managing FAQs, resources, helplines, states or categories in the dashboard | Not implemented |
| Adding admins, changing or resetting a password in the site | Not implemented |
| Languages | English only. Other languages: Not implemented |
| Chatbot or AI | Not implemented |
| Email or SMS notifications | Not implemented |
| Visitors tracking a request by reference number | Not implemented |

**Search:** The directory search checks the name, description, address, district, state, service type and legal category. Every word typed must match. Hidden category keywords let everyday words such as "divorce" or "salary" find relevant services. A directory search also suggests related rights guides. Rights guides have their own search, and the admin directory has a search box.

**Directory filters:** state (or services covering all India), district, legal category and service type. Filters can be combined, are kept in the page address, and can be cleared together. Results show 10 per page.

**Legal categories (10):** Family and marriage, Women’s safety and rights, Children, Work and wages, Consumer complaints, Property and land, Police and criminal cases, Cybercrime, Pensions and welfare schemes, Caste and other discrimination.

**Service types (5):** National Legal Services Authority (NALSA), State Legal Services Authority (SLSA), District Legal Services Authority (DLSA), Legal aid clinic, Other legal assistance organisation.

## 10. User flow: from opening the site to finding help

1. The user opens the homepage and sees the search box and national helplines.
2. In an emergency, they can call a helpline straight away.
3. Otherwise they type a problem, choose a state and select "Search legal aid", or choose a category under "Browse by problem".
4. The directory opens with matching services.
5. They narrow the results by district, category or service type.
6. They check whether a record is labelled "Verified contact" or "Demo record, not real".
7. They call, email or open the website of the office. If nothing matches, the page suggests clearing the filters or calling 15100.
8. To understand the law first, they read a rights guide, which ends with where to get help.
9. To prepare, they read "How to apply for free legal aid" and the income limits by state.
10. They can also submit the request form. It is saved in this prototype and gives a reference number, but it does not contact a lawyer or authority.
11. An admin can see the request in the dashboard, change its status and add notes.

## 11. Security and accessibility

### Security

- Admin password stored as a salted scrypt hash
- Random session token in an HttpOnly, SameSite=Strict cookie; only its SHA-256 hash is stored in the database
- All admin data routes require a valid session
- Limits per connection: 10 login attempts in 15 minutes and 20 form submissions in an hour
- All input validated on the server with Zod, and values passed to SQL as parameters
- Website and source links must start with `http://` or `https://`
- JSON requests limited to 100 KB
- Security headers: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`; admin replies are not cached
- Server accepts connections only from the same computer by default
- Internal errors are logged on the server and not shown to users
- Privacy notice, consent checkbox and warnings not to submit passwords or bank details
- `.env` and the database are excluded from Git

Not implemented: HTTPS (the secure cookie option exists for it), encryption of stored requests, Content Security Policy, two-factor login, audit log, automatic deletion of old requests.

### Accessibility

- Skip link, page landmarks, page titles and page language (`en-IN`)
- Visible keyboard focus outlines
- Form labels, hints and errors linked to their fields
- Error summary that receives focus and links to each field
- Status and error messages announced to screen readers
- Labelled icon buttons; decorative icons hidden from screen readers
- Built-in browser elements for FAQs and delete confirmation, which support the keyboard
- Loading animation only for users who have not asked for reduced motion
- Verified and demo labels use words and icons, not colour alone

Contrast ratios calculated from the theme colours (WCAG AA asks for at least 4.5:1 for normal text):

| Text | Background | Contrast ratio |
| --- | --- | --- |
| Body text | White | 16.4:1 |
| Secondary text | White | 6.6:1 |
| Secondary text | Off-white | 6.2:1 |
| White | Navy | 14.7:1 |
| White | Green button | 6.6:1 |
| Error text | Light red | 6.7:1 |
| Demo label | Light amber | 7.3:1 |

A formal accessibility audit and screen reader testing: Not implemented.

## 12. Tests

11 automated API tests in `server/test/api.test.ts`, run against a temporary database:

1. Seeding twice does not duplicate records
2. Verified records name a source, and demo records cannot be mistaken for real ones
3. Search, filters and paging work together
4. Public content is served, and unknown items return 404
5. Invalid requests are rejected field by field
6. Admin routes need a login
7. Login sets a protected cookie, and the password is stored hashed
8. A submitted request reaches the dashboard and can be updated and deleted
9. Directory records can be created, edited and deleted
10. Draft rights guides stay private until published
11. Data and sessions survive a restart, and logout ends the session

Output of `npm test` on 27 December 2026:

```text
> nyayasetu@1.0.0 test
> npm run test -w server


> @nyayasetu/server@1.0.0 test
> node --disable-warning=ExperimentalWarning --test "test/*.test.ts"

✔ seeding twice does not duplicate records (4.092875ms)
✔ directory: verified records name a source, demo records cannot be mistaken for real ones (24.40725ms)
✔ directory: search, filters and paging work together (12.167625ms)
✔ public content is served and unknown items return 404 (8.765417ms)
✔ assistance request: invalid input is rejected field by field (10.2195ms)
✔ admin routes need a login (133.284834ms)
✔ admin login sets a protected cookie; the password is stored hashed (64.209792ms)
✔ a submitted request reaches the dashboard and can be updated and deleted (4.930916ms)
✔ directory records can be created, edited and deleted (6.482458ms)
✔ rights guides: drafts stay private until published (5.489125ms)
✔ data and sessions survive a restart, and logout ends the session (72.345375ms)
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 714.393542
```

`npm run typecheck` and `npm run build` also completed without errors.

The website was also checked during development with a scripted browser walkthrough of the public pages, form, admin dashboard and mobile layout. That script is not in the project. Frontend tests in the project: Not implemented.

## 13. Known limitations and dummy data

### Dummy data

- 8 directory records are invented: 6 clinics and 2 organisations. Each has "Sample" in its name, no phone number, an `example.org` email and a "Demo record, not real" label.
- There are no real legal aid clinics in the directory.
- The admin account is a local demo account.
- No sample assistance requests are included.

### Directory limits

- District offices are listed for 6 places only: Andhra Pradesh, Assam, Delhi, Karnataka, Kerala and Maharashtra, and not for every district in them.
- 20 of the 69 verified records have no phone number. They are 18 State Authorities, the Supreme Court Legal Services Committee and Tele-Law.
- 17 State Authorities have no address, phone or email. For 16 of them only a website is given.
- The Odisha authority's website was not responding when checked, so its record has no website and points to 15100.
- No State Authority is listed for Andaman and Nicobar Islands or Lakshadweep, because NALSA's website list did not include them.
- Contact details do not update automatically.

### Legal content limits

- No lawyer has reviewed the content.
- These were cited without reading the full Act or judgment: Bharatiya Nyaya Sanhita, Information Technology Act, POCSO Act, Prohibition of Child Marriage Act, SC/ST (Prevention of Atrocities) Act, Dowry Prohibition Act, *Hussainara Khatoon* and *Khatri*. Check them on India Code or in the judgments before quoting them.
- BNSS, Code on Wages and Occupational Safety Code sections were read in the Bill versions, not the final Acts.
- The 1930 helpline is linked to cybercrime.gov.in, but the number was confirmed from other sources because that page's text could not be read.
- Several references link to the India Code homepage, not to the exact Act.

### Technical limits

- Runs on one computer and has not been tested under heavy use.
- Rate limits are kept in memory, so they reset when the server restarts.
- The request form does not send anything to a lawyer, authority or outside service.
- Features marked "Not implemented" in sections 9 and 11 are missing.

## 14. How to run it, and deployment

Requires Node.js 22.18 or newer.

```bash
npm run setup   # first time only
npm run dev     # starts the website and API
```

- Website: http://localhost:5173
- Admin: http://localhost:5173/admin (demo login details are in the README)
- API: http://localhost:4000/api

To run the built version, use `npm run build` and then `npm start`, and open http://localhost:4000.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the API tests |
| `npm run typecheck` | Check TypeScript types |
| `npm run db:migrate` | Apply new schema files |
| `npm run db:seed` | Fill empty tables |
| `npm run db:reset` | Delete all data and start again |

**Environment variables (names only):** `PORT`, `HOST`, `DATABASE_PATH`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_HOURS`, `COOKIE_SECURE`

**Deployment:** Not implemented. The site runs locally and has no public URL.

**GitHub:** https://github.com/7ochan/nyayasetu (private, so a reader needs to be given access)

## 15. Sample data record

A verified directory record, with its main fields:

```json
{
  "name": "District Legal Services Authority, Ernakulam",
  "serviceType": "District Legal Services Authority (DLSA)",
  "state": "Kerala",
  "district": "Ernakulam",
  "address": "ADR Centre, District Court Annex Buildings, Kaloor, Ernakulam 682017",
  "phone": "0484-2344223",
  "email": "dlsaekm@gmail.com",
  "website": null,
  "isVerified": true,
  "sourceUrl": "https://kerala.nalsa.gov.in/dlsa/",
  "verifiedOn": "2026-12-27"
}
```
