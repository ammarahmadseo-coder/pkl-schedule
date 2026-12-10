PKL Schedule (pklschedule.org) - static website files
======================================================

How to upload
1. Unzip this file on your computer.
2. Upload EVERYTHING inside the folder (index.html, nx, teams, players, ...)
   to your hosting's web root, usually "public_html" (cPanel / Hostinger),
   or drag the folder into Netlify Drop / Cloudflare Pages.
3. Open your domain. The home page is index.html.

No database, PHP or Node.js is needed. All links are relative, so the site
also works inside a sub-folder (for example example.com/pkl/).
sitemap.xml and robots.txt are included for the pklschedule.org domain.

What works: every page (553), menus, tabs, filters, player search, team
comparison, charts and site search.

What needs the full Next.js version (GitHub repo, Vercel + Supabase):
- Contact form sending messages (here it shows a note instead)
- Admin panel for editing articles and Season 13 updates
- Automatic data refresh; this copy is a snapshot taken on 10 December 2026
