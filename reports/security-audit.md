# Security audit

Date: 10 December 2026. Scope: the Next.js app (source) and the static hosting package. This is a code and configuration review plus the tests listed. It is not a penetration test.

## Secrets

| Check | Result |
|---|---|
| `.env` and `.env.*` in git | Ignored (`.gitignore`); only `.env.example` is committed, with no real values |
| Committed keys or passwords | `git grep` for common key and password patterns: none found |
| Delivered ZIP packages | Scanned: no secrets. The data dump leaves out the AdminUser, AuditLog, ContactMessage and RateLimit tables |
| Frontend bundles | No server environment variables are read in client components; analytics IDs are read only from `NEXT_PUBLIC_*` variables, which are empty unless the owner sets them |

## Next.js app

| Area | Implementation |
|---|---|
| Admin login | bcrypt password hashes (cost 12). Login limited to 5 attempts per 15 minutes per connection. Every login is written to the audit log |
| Admin session | Signed JWT (`jose`) in an `httpOnly`, `SameSite=Lax` cookie, marked `Secure` in production, with an 8-hour expiry. The app refuses to start sessions without `ADMIN_SESSION_SECRET` of 32 or more characters |
| Default credentials | None. An admin account is created only when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set and the password is not `change-me` |
| Roles | ADMIN and EDITOR; publishing status is checked per role (`allowedStatus`) |
| Contact form | zod validation, hidden spam-trap field, minimum time on the page, 5 messages per hour per connection. The IP address is stored only as a salted hash |
| Headers | `nosniff`, `X-Frame-Options: SAMEORIGIN`, strict referrer policy, Permissions-Policy, HSTS; `poweredByHeader` off |
| Database | Prisma queries only (parameterised); no raw SQL is built from user input |

## Hosting package

| Area | Implementation | Tested |
|---|---|---|
| `contact.php` | POST only (405 otherwise). Cross-site posts refused by an Origin check. Same validation, trap field, timing check and rate limit as the app. Header injection blocked (line breaks removed from mail headers). Messages are saved outside the web root when the host allows it | Yes, on Apache + PHP |
| Private files | `contact-config.php`, `README-UPLOAD.txt`, `messages.jsonl`, `rate-limit.json`, `.salt` and `contact-data/` are blocked by `.htaccess` | 403 confirmed |
| Directory listing | `Options -Indexes` | Yes |
| Headers | `nosniff`, `SAMEORIGIN`, referrer policy | Yes |
| HTTPS | 301 to `https://pklschedule.org` | Yes, on the local server |

## Open items

1. Content-Security-Policy is not set yet. Next.js inline scripts need a nonce or hash set-up first, so a careless policy would break pages.
2. HSTS is not set in the hosting `.htaccess`. Add it only after HTTPS is confirmed working on the live domain, because browsers remember it.
3. `npm audit --omit=dev` (10 Dec 2026) reports 6 advisories (5 high, 1 moderate):
   - `deepmerge-ts` and `effect` come through `@prisma/config`. They are used by the Prisma command-line tool when it reads its configuration, not when the site handles visitor input.
   - `postcss` comes bundled inside `next` and processes the project's own CSS at build time.
   - The fixes need major upgrades (Prisma 7, Next.js 16), which change APIs. Do them as a planned upgrade with a full re-test, not an automatic `npm audit fix --force`.
4. The admin panel has no two-factor login. Recommended before more editors are added.
