# PKL Schedule (pklschedule.org)

An independent, database-driven Pro Kabaddi League information site: Season 13 tracker, Season 12 results and standings, team and player pages, all-time records, statistics, news and guides.

PKL Schedule is not the official Pro Kabaddi League website and is not affiliated with Mashal Sports or the league. Official data comes from public pages on prokabaddi.com and is credited on every page that uses it.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript 5.9 |
| Styling | Tailwind CSS v4 with the typography plugin; self-hosted Inter and Manrope variable fonts via `next/font/local` |
| Database | PostgreSQL (Supabase in production) through Prisma 6 |
| Charts | Recharts, lazy-loaded on the client only |
| Auth (admin) | Signed HS256 session cookie (`jose`), bcrypt password hashes |
| Validation | zod |
| Hosting | Vercel (planned); see `docs/deployment-guide.md` |

## Quick start (local)

Requirements: Node 20+, PostgreSQL 14+, Python 3.10+ (only for the data pipeline).

```bash
npm install
```

```bash
cp .env.example .env
```

Edit `.env`: set `DATABASE_URL` and `DIRECT_URL` to your local database, and set `ADMIN_SESSION_SECRET` (32+ random characters), `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `IP_HASH_SALT`.

```bash
npx prisma migrate deploy
```

```bash
npm run db:seed
```

```bash
npm run dev
```

The site runs at http://localhost:3000. The editor panel is at http://localhost:3000/admin/.

## Useful scripts

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Import `data/*.json` and `content/**` into the database. Existing CMS edits are kept; run with `FORCE_CONTENT=1` to overwrite articles, pages, facts and announcements from the files |
| `npm run data:extract` / `data:normalize` / `data:alltime` | Rebuild `data/*.json` from saved official pages (see `docs/api-integration.md`) |
| `npm run vercel-build` | Generate the Prisma client, migrate, seed, then build (used by Vercel) |

## Project layout

```
app/                Routes (App Router). app/admin/ is the editor panel.
components/         UI components
lib/                Data access (queries.ts), SEO helpers, auth, security, markdown
prisma/             Schema, migrations and the seed/import script
data/               Normalised official data (JSON) used by the seed
content/            Markdown for teams, pages and articles, plus categories
scripts/data/       Python pipeline that turns saved official pages into data/*.json
docs/               Architecture, schema, data integration, SEO and deployment guides
reports/            Audit, import, SEO and testing reports
```

## Data rules

- Every fact shown on the site points to a `Source` row (official league page or named publication) with a verification date.
- Season 13 information carries a label: CONFIRMED (official), REPORTED (named media report) or EXPECTED (our reading of a pattern). Reported dates are never shown as confirmed.
- No fixtures, live scores, countdowns or results are shown for Season 13 until the league publishes them.
- Automated imports never publish. Tracker updates move through Pending, Verified, Published or Rejected, and every change is written to the audit log.

## Documentation

- `docs/architecture.md`: how the app is put together
- `docs/database-schema.md`: tables and relationships
- `docs/api-integration.md`: where the data comes from and how to refresh it
- `docs/seo-strategy.md`: search intent, page roles and technical SEO
- `docs/deployment-guide.md`: Vercel + Supabase setup step by step
- `docs/content-plan.md`: the 44-topic article plan and its status
- `reports/`: audit of pklschedule.com, data import, SEO audit, testing

## Author

Content is written and edited by Vikas Sharma (`/author/vikas-sharma/`).
