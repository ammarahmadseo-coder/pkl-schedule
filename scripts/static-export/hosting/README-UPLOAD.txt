PKL Schedule (pklschedule.org) - hosting upload package (SEO version)
=====================================================================

For Apache or LiteSpeed hosting with PHP (cPanel, Hostinger and most
shared hosts). This file is blocked from web access by .htaccess.

Upload
1. Unzip on your computer.
2. Upload EVERYTHING inside the folder, including the hidden files
   .htaccess and nx/.htaccess, to the web root of pklschedule.org
   (usually public_html). In cPanel File Manager, turn on
   "Show Hidden Files" to check they are there.
3. Make sure SSL (https) is active for the domain, then open
   https://pklschedule.org/

This package must sit at the domain root (not in a sub-folder): links,
canonical tags and the sitemap use https://pklschedule.org/ addresses.
It will not work by double-clicking index.html on your computer.

Contact form (contact.php)
- Every message is saved first, to a private folder NEXT TO public_html:
  pklschedule-contact-messages/messages.jsonl (one message per line).
  If the host does not allow that folder, it uses public_html/contact-data/,
  which .htaccess blocks from the web.
- To also get each message by email, edit contact-config.php and put your
  address in 'to' => '...'. Your host's PHP mail must be working; send a
  test message from /contact-us/ after upload.
- The visitor sees "received" only when the message was really saved or
  sent. Spam protection: hidden trap field, minimum time on the page,
  5 messages per hour per connection.

SEO parts included
- Clean URLs (/teams/dabang-delhi/) matching every page's canonical tag
- .htaccess: https + non-www redirect, /index.html -> / redirect,
  trailing-slash redirect, real 404 status with a custom 404 page,
  caching, compression, security headers
- Caching: hashed JS/CSS in /nx/static/ for 1 year; images and icons for
  7 days (so a replaced logo or image shows within a week; rename the
  file if it must change at once); HTML re-checked on every visit
- sitemap.xml (545 indexable URLs, 76 with image entries), robots.txt
  pointing to it, and llms.txt (a short factual summary for AI answer engines)
- Unique title, meta description, canonical, Open Graph and X card on
  every page; social images in images/og/ (1200x628), including one per
  player, team and article
- JSON-LD structured data (Organization, WebSite, BreadcrumbList,
  SportsTeam, SportsEvent, Person, Article/NewsArticle, FAQPage)
- noindex on /search/ and the 404 page; thin player pages are noindex
  and left out of the sitemap
- Favicon, Apple touch icon, featured images with alt text

After upload
- Add the site to Google Search Console and submit
  https://pklschedule.org/sitemap.xml
- Check: http://pklschedule.org/ and https://www.pklschedule.org/ should
  both redirect to https://pklschedule.org/, and a made-up address such
  as https://pklschedule.org/test-404/ should show the 404 page.
- Nginx hosting: .htaccess is ignored. Ask your host to set
  "error_page 404 /404.html;", the https/non-www redirects, PHP for
  contact.php, and to deny contact-config.php and contact-data/.

What this package cannot do (needs the full Next.js version on
Vercel + Supabase, in the separate source package)
- Admin panel, and pages that update themselves when data changes. This
  is a snapshot of the site; to publish new data, rebuild the package
  from the source and upload it again.
