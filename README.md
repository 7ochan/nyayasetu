# NyayaSetu – Legal Aid & Citizen Rights Awareness Portal

NyayaSetu helps people in India find free legal aid, understand common legal rights and see how a request for legal assistance works. It is an academic prototype that runs on your own computer.

> NyayaSetu is an educational legal awareness and legal aid discovery platform. It does not provide legal advice or replace consultation with a qualified legal professional.

It is not affiliated with NALSA or any government body.

## Run it

You need [Node.js](https://nodejs.org/) 22.18 or newer. Check with `node -v`.

```bash
npm run setup   # installs packages, creates .env, creates and fills the database
npm run dev     # starts the website and the API together
```

Open **http://localhost:5173**. Press `Ctrl+C` in the terminal to stop.

### Admin dashboard

Open **http://localhost:5173/admin**.

| Email | Password |
| --- | --- |
| `admin@nyayasetu.local` | `NyayaSetu@Demo2026` |

These are local demo credentials, read from `.env` when the database is first created. To use your own, edit `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, then run `npm run db:reset`.

## What it does

- **Find Legal Aid**: search by name, place or everyday words such as "divorce", and filter by state, district, legal category and service type.
- **Know Your Rights**: ten guides, each with a simple explanation, legal provisions, examples, next steps and official references.
- **Legal Resources and FAQs**: citizen guides, articles, official links and common questions.
- **Request help**: a validated form that saves to the database and gives a reference number. It does not contact a lawyer or any authority.
- **Admin dashboard**: totals, directory records, assistance requests and rights guides.

## Commands

| Command | What it does |
| --- | --- |
| `npm run setup` | First-time setup. Safe to run again. |
| `npm run dev` | Website on port 5173, API on port 4000. Both reload as you edit. |
| `npm run build` then `npm start` | Builds the website and serves everything from http://localhost:4000 |
| `npm test` | API tests, using a temporary database |
| `npm run typecheck` | Checks types in both packages |
| `npm run db:migrate` | Applies new files in `server/src/db/migrations` |
| `npm run db:seed` | Fills any empty table. Never overwrites existing data. |
| `npm run db:reset` | **Deletes all data**, including submitted requests, and starts again |

## Deploy on Vercel

`vercel.json` sets up the website and the API as two services in one project.

1. Import the repository on Vercel, choose the multi-service project, and leave the root directory unchanged.
2. Under Environment Variables, add `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Use a new, strong password, not the demo one above. Without both, the site works but admin login is off.
3. Deploy.

**Data does not last on Vercel.** SQLite needs a permanent disk, and Vercel only offers temporary space. Submitted requests, admin edits and logins can disappear at any time, or be missing from one page load to the next. The directory and guides are always there, because they are filled in again at each start. Use the deployed site to show the public pages, and run it locally to demonstrate requests and the admin dashboard. Lasting data would need a hosted database.

## How it is built

| Part | Technology |
| --- | --- |
| Website | React, TypeScript, Vite, Tailwind CSS, React Router, Lucide icons |
| API | Node.js, Express, Zod for validation |
| Database | SQLite, through Node's built-in `node:sqlite` driver, so nothing needs compiling |

```text
client/src
  components/     shared interface parts
  lib/            API client, types, formatting
  pages/          public pages, and pages/admin for the dashboard
server/src
  routes/         public.ts and admin.ts
  lib/            queries, validation, password hashing
  middleware/     login sessions, rate limits, errors
  db/             migrations, seeding and seed-data
server/test       API tests
```

### API

All routes start with `/api`. Errors look like `{ "error": { "message": "...", "fields": { "email": "..." } } }`.

| Route | Purpose |
| --- | --- |
| `GET /services` | Directory. Query: `q`, `state`, `district`, `category`, `type`, `featured`, `page`, `pageSize` |
| `GET /services/:id` | One directory record |
| `GET /rights`, `/rights/:slug` | Published rights guides. Query: `q`, `featured` |
| `GET /resources`, `/resources/:slug` | Legal resources |
| `GET /faqs`, `/helplines`, `/lookups`, `/health` | FAQs, helplines, filter options, status |
| `POST /requests` | Submit an assistance request |
| `POST /admin/login`, `/admin/logout`, `GET /admin/session` | Admin session |
| `GET /admin/overview` | Dashboard totals |
| `POST /admin/services`, `PUT` and `DELETE /admin/services/:id` | Manage the directory |
| `GET /admin/requests`, `PATCH` and `DELETE /admin/requests/:id` | Manage requests |
| `GET` and `POST /admin/rights`, `GET`, `PUT` and `DELETE /admin/rights/:id` | Manage rights guides |

### Security

- The admin password is stored as a salted scrypt hash. Sessions use an HttpOnly, SameSite=Strict cookie, and only a hash of the session token is stored.
- Every admin route except login, logout and the session check needs a valid session.
- Login attempts and form submissions are rate limited. All input is validated on the server and all SQL is parameterised.
- The server accepts connections only from your own computer unless you change `HOST`. Before using it anywhere else, change the admin password, serve it over HTTPS and set `COOKIE_SECURE=true`.

## Data and legal accuracy

**Directory.** Records marked "Verified contact" were read from the official page linked on each record on 27 December 2026. Records marked "Demo record, not real" are invented. They have "Sample" in the name, no phone number and an `example.org` email. The database refuses a verified record without a source.

**Legal content.** Checked on 27 December 2026:

- Read in the text: the Constitution, the Legal Services Authorities Act, the Domestic Violence Act, the workplace harassment Act, the Consumer Protection Act and its 2021 jurisdiction rules, and the 2016 child labour amendment.
- BNSS, Code on Wages and OSH Code sections were read in the Bill text and, for the main BNSS and wages provisions, compared with government summaries.
- Not read in the text: the Bharatiya Nyaya Sanhita, Information Technology Act, POCSO, Prohibition of Child Marriage, SC/ST (Prevention of Atrocities) and Dowry Prohibition Acts, and the two Supreme Court judgments. Confirm these on [India Code](https://www.indiacode.nic.in/) before relying on them.

Laws, income limits and phone numbers change. The content has not been reviewed by a lawyer.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Unknown file extension ".ts"` or `No such built-in module: node:sqlite` | Your Node.js is too old. Install 22.18 or newer. |
| `Port 4000 is already in use` | Change `PORT` in `.env`. The website picks it up when restarted. |
| `Port 5173 is already in use` | Another copy is running. Stop it, or change `port` in `client/vite.config.ts`. |
| "This could not be loaded" on every page | The API is not running. Use `npm run dev` and check the terminal for errors. |
| Admin password does not work | `.env` is only read when the admin is first created. Run `npm run db:reset`, which deletes all data. |
| "Too many login attempts" | Wait 15 minutes, or restart the server. |
