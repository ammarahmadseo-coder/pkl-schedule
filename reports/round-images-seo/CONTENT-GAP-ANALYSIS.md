# Content Gap Analysis — pklschedule.org

Date: 12 December 2026

## How this was done, and what it cannot tell you

- **Search results:** live web searches on 12 Dec 2026 for six intents:
  - "PKL schedule 2027 season 13"
  - "pro kabaddi points table season 12"
  - "PKL records most raid points all time"
  - "प्रो कबड्डी लीग सीजन 13 शेड्यूल"
  - "PKL 13 auction date retained players list"
  - "pro kabaddi winners list all seasons"

  These results come from a general web search tool. They are **not** a Google India SERP export, and they are **not** ranking positions.
- **Pages inspected:** five competitor pages were downloaded and parsed (title, meta description, H1–H3, schema types, tables, word count, FAQ). Sportskeeda answered 405 and Wikipedia answered 429 to automated fetches, so neither was inspected; they appear below from search listings only.
- **No metrics available:** search volume, keyword difficulty, competitor traffic and ranking positions were not available to this session. None are given here. Use Google Search Console, plus a keyword tool if you have one, to put numbers on these gaps.

## Who shows up for each intent

| Intent | Domains that appeared repeatedly | What the inspected page does |
|---|---|---|
| Season 13 start date (EN/HI) | khelnow.com (EN + Hindi), sportsdigest.in, technosports.co.in | Khel Now Hindi report: NewsArticle, FAQPage, SpeakableSpecification, named Person author, 1,113 words, 4 H3 question-style subheads |
| Points table | mykhel.com, thebridge.in, sportscafe.in, ESPN, khelnow (one article per matchday) | myKhel: 13 tables, FAQPage, 3,158 words, "Results" and "Player Comparison" widgets |
| All-time raid points | sportskeeda.com (many URLs), prokabaddi.com, dream11.com, mykhel.com, khelnow.com, thebridge.in | prokabaddi.com "1000 Raid Points Club": one table, NewsArticle, related-tags hub |
| Auction / retention | khelnow.com, prokabaddi.com, ESPN, mykhel.com, tribuneindia, outlookindia | Khel Now: 580 words, NewsArticle + FAQPage, question H3s |
| Winners list | mykhel.com, sportskeeda.com, prokabaddi.com, dream11, business-standard, insidesport, Wikipedia | myKhel: one H2 per season (12 H2s), FAQPage, 1 table |

## Where pklschedule.org already matches or leads

- **Season 13 status:** the delay story is up to date in English and Hindi:
  - `/news/pkl-season-13-start-date-latest/`
  - `/news/pkl-13-kab-shuru-hoga/`
  - `/news/why-pkl-season-13-delayed/`
  - the media-rights and auction-status posts

  It cites the same 1 Nov 2026 Khel Now report and labels it as a report, not a confirmed date. Competitors carry the same news in a single article; we also have a dated timeline and a placeholder schedule clearly marked TBA.
- **Points table and results:** the Season 12 table is built from the database, with every match on its own page (117 matches), H2H, and form. The coverage on mykhel and Khel Now is spread across one article per matchday.
- **Records and stats:** all-time records and Season 12 category leaderboards are built from imported data and link to player pages. Several competitors quote different all-time totals depending on when they published (for example 1,718 vs 1,759 vs 1,801 for Pardeep Narwal). One source with a single date is an advantage, so long as each page shows its "data as of" date.
- **Winners list:** in English and Hindi, now joined with hreflang.

## Gaps worth closing (ordered by expected value; no volume data)

1. **FAQPage markup: already in place, no gap.** Every Khel Now and myKhel page inspected carries it. pklschedule.org already emits FAQPage for every article with a visible FAQ and for the schedule, points-table and records hubs (see SCHEMA-VALIDATION-REPORT.md).
2. **A "1000 raid points club" / milestone list.**
   - prokabaddi.com ranks a standalone page for it.
   - We hold the career data to build it from the database. It must use the same "as of" date as the records pages.
3. **PKL MVP winners by season.** prokabaddi.com has a feature on it. We have no page. The data must be checked against official season awards before publishing; it is not in our DB today.
4. **Player comparison tool.**
   - myKhel shows a "Player Comparison" widget on its points-table and winners pages.
   - A `/players/compare/` tool built on existing career stats would be a genuine tool page, not thin content.
5. **Commonwealth Kabaddi Championship 2026 (India squads, top raiders and defenders).**
   - prokabaddi.com is publishing on this, and four of our pages mention the event.
   - It is off-league, so only cover it if the site wants to broaden beyond PKL. Otherwise link out.
6. **Season 12 do-or-die and super-tackle leaders as standalone articles.** prokabaddi.com runs "Top 5 most do-or-die raid points S12". Our stats pages already hold this data, so a short article linking to the stats page would answer the query directly.
7. **Speakable markup.** Khel Now uses SpeakableSpecification. It is low priority (Google uses it only for news publishers in limited regions). Not added.

## Things competitors do that we should not copy

- **One article per matchday points table** (Khel Now): this creates near-duplicate URLs. Our single, updated table with dated match pages is the better structure.
- **Mixed or stale figures with no date:** myKhel's points-table page mixes match labels and dates, and several record pages quote outdated totals. Keep showing "data as of".

## Next steps

1. Build the 1000-raid-points page and the player comparison tool from DB data. These are not done this round: both need a new template, and the prompt forbids thin or unverified pages.
2. Track impressions for "pkl 13 kab shuru hoga" and "pkl season 13 start date" in Search Console after deployment.
