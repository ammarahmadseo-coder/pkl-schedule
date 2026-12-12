# Schema Validation Report

The tool is `scripts/qa/schema_check.py`, run on the HTML of all 545 sitemap pages. For each schema type it checks:
- that the JSON-LD parses
- that the required and recommended properties are present
- that breadcrumb positions are sequential
- that FAQ questions also appear in the visible page text
- that every `@id` reference resolves

Google's Rich Results Test could not be run from this environment, so these results come from this tool, not from Google.

## Result after fixes: 0 issues

| Type | Nodes |
|---|---|
| BreadcrumbList | 544 |
| WebPage | 495 |
| SportsTeam | 462 |
| Person | 337 |
| SportsEvent | 234 (117 matches, plus 117 season "superEvent" references) |
| FAQPage | 83 (369 questions) |
| CollectionPage | 15 |
| Article / NewsArticle | 22 / 10 |
| ImageObject | 33 |
| Organization, WebSite (with SearchAction), AboutPage, ContactPage, ProfilePage | 1 each |

- FAQ questions not visible on the page: **0**
- Unresolved `@id` references: **0**

## Fixes made in this round

| Problem found | Fix |
|---|---|
| Team pages: `SportsTeam` had no `url` (12) | Added the canonical URL |
| Match and player pages: nested `SportsTeam` nodes had no `sport` (450) | Added `sport: "Kabaddi"` |
| Match `SportsEvent` had no description, image or organizer | Added a result sentence, the generated match image and the league as `SportsOrganization` organizer |
| Article `image` pointed at the old generic social image | Article `image` now uses the mapped hero image, with a caption |

## Deliberate choices

- **`eventStatus`.** Completed Season 12 matches use `EventScheduled`. Schema.org has no "completed" status, and `EventScheduled` is correct for an event that took place as planned.
- **No `SportsEvent` for Season 13.** The fixtures have not been announced. The placeholder schedule is marked as TBA and carries no event markup ("Do not mark an unconfirmed match as a confirmed SportsEvent").
- **No `AggregateRating`, `Review` or `ClaimReview`.** The site has no genuine reviews.
- **Author.** `Person` (Vikas Sharma) links to `/author/vikas-sharma/`. No invented credentials.
- **Hindi articles.** `inLanguage: "hi-IN"` was already in place before this round and was confirmed.
- **`SpeakableSpecification`.** Not added; Google limits it to news publishers in some regions.
