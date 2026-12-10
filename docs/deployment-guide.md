# Deployment guide (Vercel + Supabase)

Status at the time of writing: the site builds and runs in production mode locally, but has **not** been deployed. No Vercel or Supabase account was connected to the build environment. Follow these steps to put it live.

Estimated time: 30 to 45 minutes.

## 1. Create the database (Supabase)

1. Sign in at supabase.com and create a project (region: Mumbai `ap-south-1` is closest to most readers).
2. Save the database password somewhere safe. Do not paste it into chats or commit it.
3. Open **Project Settings → Database → Connection string**:
   - Copy the **Transaction pooler** string (port 6543). This becomes `DATABASE_URL`; add `?pgbouncer=true&connection_limit=1` to the end.
   - Copy the **Direct connection** or **Session pooler** string (port 5432). This becomes `DIRECT_URL`. Prisma uses it for migrations.

## 2. Create the Vercel project

1. Sign in at vercel.com with the GitHub account that owns `ammarahmadseo-coder/pkl-schedule`.
2. **Add New → Project**, import the repository.
3. Framework preset: Next.js (detected). Leave the root directory as is.
4. Build command: `npm run vercel-build`. This generates the Prisma client, applies migrations, runs the seed and builds the site.
5. Production branch: choose `main` after the work branch is merged, or set it to `claude/pklschedule-org-build` for a first preview.

## 3. Environment variables

Add these in **Vercel → Project → Settings → Environment Variables** for Production (and Preview if wanted):

| Name | Value |
|---|---|
| `DATABASE_URL` | Supabase transaction pooler string with `?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL` | Supabase direct or session pooler string |
| `NEXT_PUBLIC_SITE_URL` | `https://pklschedule.org` (no trailing slash) |
| `ADMIN_SESSION_SECRET` | 32 or more random characters. Generate with `openssl rand -base64 48` |
| `ADMIN_EMAIL` | The first admin's email address |
| `ADMIN_PASSWORD` | A strong password (16+ characters). It is hashed when the seed runs |
| `IP_HASH_SALT` | Another random string (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_GA_ID` | Optional Google Analytics 4 ID |
| `NEXT_PUBLIC_CLARITY_ID` | Optional Microsoft Clarity ID |

Every value except the two `NEXT_PUBLIC_` analytics IDs and the site URL is secret. Never commit them.

## 4. First deploy

1. Click **Deploy**. The first build runs the migrations and imports all data (about a minute), then builds roughly 470 pages.
2. Open the `*.vercel.app` URL and check: the home page, a team page, `/points-table/`, an article, `/sitemap.xml`, and `/admin/` (it should send you to the login page).
3. Sign in at `/admin/login/` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Change nothing yet; confirm that the dashboard loads.

## 5. Connect pklschedule.org

1. **Vercel → Project → Settings → Domains → Add** `pklschedule.org` and `www.pklschedule.org`. Set `www` to redirect to the apex domain.
2. At your domain registrar, add the DNS records Vercel shows (usually an `A` record for the apex domain and a `CNAME` for `www`).
3. Wait for DNS to propagate and for Vercel to issue the SSL certificate (minutes to a few hours).
4. Check `https://pklschedule.org/` loads over HTTPS and that `http://` and `www.` both redirect to it.

## 6. After launch

1. Google Search Console: add `pklschedule.org` as a domain property, verify through DNS, and submit `https://pklschedule.org/sitemap.xml`. Do the same in Bing Webmaster Tools.
2. Run PageSpeed Insights on the home page and a team page.
3. Use **URL Inspection** on the home page and request indexing.
4. If pklschedule.com will be retired or merged, set up the 301 redirects listed in `reports/existing-website-audit.md`. Do not change pklschedule.com until you decide this.

## Updating the site

- **Content and Season 13 updates:** use `/admin/`. Changes are live within seconds; no deploy is needed.
- **Code changes:** push to the production branch; Vercel builds and deploys automatically. The seed runs on every build but does not overwrite anything edited in the admin panel.
- **Refreshing official data:** follow `docs/api-integration.md`, commit the new `data/*.json`, and push.

## Rollback

Vercel keeps every deployment. **Deployments → (previous build) → Promote to Production** restores the earlier version immediately. Database changes from migrations are not rolled back automatically; this project's migrations only add tables and columns.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Build fails at `prisma migrate deploy` | `DIRECT_URL` missing or pointing at the pooler | Use the direct or session connection (port 5432) |
| `prepared statement already exists` errors | `DATABASE_URL` without `pgbouncer=true` | Add `?pgbouncer=true&connection_limit=1` |
| Admin login always fails | Seed did not create the admin (for example `ADMIN_PASSWORD` left as `change-me`) | Check the two variables and redeploy. The import log in the build output warns when no admin was created |
| Admin pages redirect in a loop | `ADMIN_SESSION_SECRET` changed or missing | Set it and sign in again |
| Canonical URLs show localhost | `NEXT_PUBLIC_SITE_URL` not set at build time | Set it and redeploy |
