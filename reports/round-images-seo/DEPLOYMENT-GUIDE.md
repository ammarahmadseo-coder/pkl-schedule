# Deployment Guide: this round

**Nothing has been deployed.** pklschedule.org still serves the earlier static build, last modified 10 December. Deploy only once you have approved it.

There are two ways to put this round live. The current live site uses Option A.

## Option A: static hosting (cPanel, Hostinger, any Apache or LiteSpeed host). Recommended for the current live site.

The package is `pklschedule-org-hosting.zip`, delivered with this round.

1. **Back up the current site first.** In cPanel File Manager, select everything in `public_html` and compress it (keep `contact-config.php` and the messages folder next to `public_html`).
2. Unzip the new package on your computer.
3. Upload **everything** inside it to `public_html`, including the hidden files `.htaccess` and `nx/.htaccess`. Turn on "Show Hidden Files" to check.
   - Replace the old files.
   - Old banner files that no longer exist in the package (`/images/banners/…`, some `/images/articles/…`) can be deleted. They are no longer linked, and leaving them does no harm.
4. If you had already set your email address in `contact-config.php`, re-enter it, or keep your old copy of that file.
5. Check these URLs:
   - `https://pklschedule.org/` (home banner)
   - `/stats/player-raid-points/` (banner on desktop only)
   - `/matches/18/`
   - `/news/pkl-13-kab-shuru-hoga/`: page language Hindi; link to the English version
   - `/sitemap.xml` (545 URLs)
   - `/llms.txt`
   - send a test message from `/contact-us/`
6. In Google Search Console, resubmit `sitemap.xml` and use URL Inspection on the home page and one Hindi article.

Caching: images are cached for 7 days. If a browser shows an old banner, a hard refresh fixes it. The new banners use new file names, so first-time visitors always get them.

## Option B: Node hosting (Vercel + Supabase)

Follow `docs/deployment-guide.md`. Two additions for this round:

1. **Content updates.** The seed does not overwrite articles or pages that may have been edited in the admin panel. To apply this round's title changes and the new "Related kabaddi guides" section, run the seed once with `FORCE_CONTENT=1`, **after backing up the database**:
   ```bash
   FORCE_CONTENT=1 npm run db:seed
   ```
   If you have edited articles in the admin panel, skip this step and make the six title changes by hand. They are listed in TECHNICAL-SEO-REPORT.md.
2. **Images.** The processed image variants are committed under `public/images/featured/` and `public/images/og/`, so the build does not need the masters. Re-running `npm run images:build` needs the original archive: unpack it to `assets-source/masters/`, or set `PKL_IMAGE_MASTERS`.

## Secrets

No secrets are in the repository or the packages. `.env.example` contains only placeholders. The Google Tag Manager ID is public by design.

## Rollback

- **Static:** restore the `public_html` backup from step 1.
- **Vercel:** promote the previous deployment.
