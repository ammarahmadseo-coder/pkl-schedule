PKL Schedule (pklschedule.org) - hosting upload package (SEO version)
=====================================================================

Upload
1. Unzip on your computer.
2. Upload EVERYTHING inside the folder, including the hidden file .htaccess,
   to the web root of pklschedule.org (usually public_html). In cPanel File
   Manager, turn on "Show Hidden Files" to check .htaccess is there.
3. Make sure SSL (https) is active for the domain, then open
   https://pklschedule.org/

This package must sit at the domain root (not in a sub-folder): links,
canonical tags and the sitemap use https://pklschedule.org/ addresses.
It will not work by double-clicking index.html on your computer.

SEO parts included
- Clean URLs (/teams/dabang-delhi/) matching every page's canonical tag
- .htaccess: https + non-www redirect, /index.html -> / redirect,
  trailing-slash redirect, custom 404 page, caching, compression
- sitemap.xml (530 indexable URLs) and robots.txt pointing to it
- Unique title, meta description, canonical, Open Graph and X card on
  every page; social images in images/og/ (1200x628)
- JSON-LD structured data (Organization, WebSite, BreadcrumbList,
  SportsTeam, SportsEvent, Person, Article/NewsArticle, FAQPage)
- noindex on /search/ and the 404 page; thin player pages are noindex
  and left out of the sitemap
- Favicon, Apple touch icon, featured images with alt text

After upload
- Add the site to Google Search Console and submit
  https://pklschedule.org/sitemap.xml
- Nginx hosting: .htaccess is ignored. Ask your host to set
  "error_page 404 /404.html;" and https/non-www redirects.

Needs the full Next.js version (Vercel + Supabase)
- Contact form sending (here it shows a note instead)
- Admin panel and automatic data refresh. This is a snapshot taken on
  10 December 2026.
