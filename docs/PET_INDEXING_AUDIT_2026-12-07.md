# PET indexing audit — 7 December 2026

## Live result before this release

Read all 90 sitemap URLs with Google Search Console URL Inspection through the connected personal Google account. This is URL-level evidence, not an inference from sitemap counts or a `site:` search.

| Market | Domain | Indexed | Excluded as duplicate | Unknown to Google |
| --- | --- | ---: | ---: | ---: |
| Slovenia | petplastika-si.eu | 10 | 0 | 0 |
| Italy | petplastica-it.eu | 10 | 0 | 0 |
| Hungary | petmuanyag-hu.eu | 10 | 0 | 0 |
| Croatia | petplastika-hr.eu | 10 | 0 | 0 |
| Czechia | petplast-cz.eu | 10 | 0 | 0 |
| Slovakia | petplast-sk.eu | 10 | 0 | 0 |
| Serbia | petplastika-rs.eu | 10 | 0 | 0 |
| Austria | petkunststoff-at.eu | 6 | 4 | 0 |
| Germany | petkunststoff-de.eu | 5 | 4 | 1 |
| **Total** | **9 supported, configured domains** | **81** | **8** | **1** |

All 90 live pages returned HTTP 200, `index, follow`, a self-canonical URL and nine alternate-language links. All ten German/Austrian counterpart pages had identical extracted visible text before this change. Google selected a counterpart canonical for eight of those URLs, despite the declared self-canonical. The ten routes per market are the homepage, seller page, buyer page, three material pages, blog index and three articles. The optional international market is not configured and is outside this audit.

Search Analytics, 6 November–4 December 2026, returned page rows totaling **6 clicks and 40 impressions** across the nine properties. Data after 4 December was not treated as zero. The sample is too small to rank market potential or estimate keyword demand. Absence of a query/page row is not evidence that a URL is unindexed.

## Priority indexing queue — submitted

The priority order below is an editorial recommendation based on commercial intent and the audited indexing state, not measured search volume. After the regional production release, all nine URLs were submitted once through Search Console's ordinary URL Inspection request-indexing workflow on 7 December. Each returned the explicit **Indexing requested** confirmation. Requests are not confirmations of indexing; inspect again after Google recrawls.

| Priority | URL | State before request | Google-selected counterpart | Why it matters |
| --- | --- | --- | --- | --- |
| 1 | https://petkunststoff-de.eu/ | Duplicate | https://petkunststoff-at.eu/ | Main German commercial/category landing page. |
| 2 | https://petkunststoff-de.eu/pet-kaufen | Duplicate | https://petkunststoff-at.eu/pet-kaufen | Direct buying intent for flakes and regrind. |
| 3 | https://petkunststoff-at.eu/pet-verkaufen | Duplicate | https://petkunststoff-de.eu/pet-verkaufen | Supplier offers and material acquisition in Austria. |
| 4 | https://petkunststoff-at.eu/materialien/preform-mahlgut | Duplicate | https://petkunststoff-de.eu/materialien/preform-mahlgut | Specific material intent; relevant to the advertised regrind lot. |
| 5 | https://petkunststoff-at.eu/materialien/pet-flakes | Duplicate | https://petkunststoff-de.eu/materialien/pet-flakes | Core material for buyer and seller enquiries. |
| 6 | https://petkunststoff-de.eu/materialien/pet-preforms | Duplicate | https://petkunststoff-at.eu/materialien/pet-preforms | Whole-preform procurement; purchase-only. |
| 7 | https://petkunststoff-de.eu/blog/pet-preforms-verkaufen | Duplicate | https://petkunststoff-at.eu/blog/pet-preforms-verkaufen | Supports whole-preform supplier acquisition. |
| 8 | https://petkunststoff-at.eu/blog/preform-mahlgut-und-pet-flakes | Duplicate | https://petkunststoff-de.eu/blog/preform-mahlgut-und-pet-flakes | Supports the material page and relevant enquiries. |
| 9 | https://petkunststoff-de.eu/blog/pet-flakes-qualitaet | Unknown to Google | — | Discovery and quality guidance supporting flakes procurement. |

Do not spend the next batch requesting the 70 already-indexed pages in the other seven markets. Slovenia's homepage and buying page are already indexed; their next work is improving relevant visibility and enquiries, not another initial indexing submission. The 11 other German/Austrian URLs also receive regional revisions in this release; monitor their canonicals after recrawl.

## Sitemap findings and cleanup

Every property has one submitted sitemap at `https://DOMAIN/sitemap.xml?v=20261130`. All nine were successfully downloaded, report ten URLs and show zero errors/warnings. Latest downloads observed: Slovenia/Italy/Hungary/Germany/Austria/Slovakia/Czechia 5 December; Croatia 3 December; Serbia 6 December. These files are readable, and the sitemap report's zero indexed count conflicts with URL Inspection: it must not be used as the site indexing total.

The clean `https://DOMAIN/sitemap.xml` endpoint already returns the same valid, ten-URL XML and is advertised in robots.txt. There are no unused, private, retired or cross-domain URLs inside the current sitemap contents. Keep all ten public URLs per market. Do not remove region pages merely because Google currently treats them as duplicates.

Search Console cleanup: submit each clean endpoint, verify its registration, then remove only its old `?v=20261130` submission. This removes old sitemap reports/counts, not website pages. The dated endpoints remain readable for crawlers. After explicit user approval, all nine clean submissions were registered and all nine dated submissions were removed. Final readback verified exactly one clean submission and no dated submission per property. The new submissions are pending Google download; this is not confirmation of recrawl or indexing. All nine prioritized page-level requests were subsequently accepted; see the manual-request results below.

| Property | Clean submission | Old submission removed |
| --- | --- | --- |
| sc-domain:petplastika-si.eu | https://petplastika-si.eu/sitemap.xml | https://petplastika-si.eu/sitemap.xml?v=20261130 |
| sc-domain:petplastica-it.eu | https://petplastica-it.eu/sitemap.xml | https://petplastica-it.eu/sitemap.xml?v=20261130 |
| sc-domain:petmuanyag-hu.eu | https://petmuanyag-hu.eu/sitemap.xml | https://petmuanyag-hu.eu/sitemap.xml?v=20261130 |
| sc-domain:petplastika-hr.eu | https://petplastika-hr.eu/sitemap.xml | https://petplastika-hr.eu/sitemap.xml?v=20261130 |
| sc-domain:petplast-cz.eu | https://petplast-cz.eu/sitemap.xml | https://petplast-cz.eu/sitemap.xml?v=20261130 |
| sc-domain:petplast-sk.eu | https://petplast-sk.eu/sitemap.xml | https://petplast-sk.eu/sitemap.xml?v=20261130 |
| sc-domain:petplastika-rs.eu | https://petplastika-rs.eu/sitemap.xml | https://petplastika-rs.eu/sitemap.xml?v=20261130 |
| sc-domain:petkunststoff-at.eu | https://petkunststoff-at.eu/sitemap.xml | https://petkunststoff-at.eu/sitemap.xml?v=20261130 |
| sc-domain:petkunststoff-de.eu | https://petkunststoff-de.eu/sitemap.xml | https://petkunststoff-de.eu/sitemap.xml?v=20261130 |

## Released changes

- Full-locale public copy selection, with distinct German/Austrian home and trade copy, metadata, material guidance and all six regional articles. The other seven markets retain their existing content.
- Region-specific article titles, descriptions and body content stay consistent between cards, article pages, head metadata and BlogPosting schema.
- Original article publication date remains 29 November. Revised regional articles visibly show 7 December as their update date and publish matching `dateModified`.
- Regional sitemap entries use the actual editorial revision date, 7 December, rather than a changing request/build date. Unverified dates on other pages remain omitted.
- Sitemap responses identify the stable clean endpoint in a canonical HTTP Link header on production origins. Previously submitted dated endpoints remain available with identical entries. Preview sitemaps stay empty with no production canonical header.
- Whole PET preforms remain purchase-only. The content identifies Koper as the business location and makes no claim of German/Austrian premises, guaranteed stock, certification, delivery time or price.

## Validation and release boundary

Node 24.23.0, lockfile installation, **211 unit/integration tests**, TypeScript and the production Worker/client build passed. The build used all nine configured market domains and no hosted intake credentials. The new tests cover regional content separation, purchase-only permissions, schema/revision consistency, unchanged other-market fallback and all 90 canonical sitemap entries.

Local production-Worker checks passed for all **90 rendered public pages** (HTTP 200, one H1, description and preview noindex). The connected browser then passed **74 layout checks**: every German/Austrian public page at 320, 390 and 1440 pixels, plus the other seven homepages at 320 and 1440 pixels. No document/text overflow or browser errors were observed. Mobile and desktop visual review, the Austrian whole-preform seller-only action and German article publication/update dates were also verified. A standalone headless Chrome launch was blocked by the local environment; the layout checks were completed with the connected in-app browser instead. The indexing totals at the start of this audit describe Google's state before this change; publication does not establish that Google has accepted different canonicals or indexed an excluded URL.

## Production release — 7 December 2026

- Published at **10:57 CET** through the existing Cloudflare manual release pipeline, preserving all 18 existing apex/www custom domains.
- Source commit: `90b1f10bb1f052d0afab8055d8736a70b56f388a`.
- Successful Cloudflare build: `6e50d3dd-b3b7-4eed-a68f-e2894caa7a73`. The version-to-build API confirmed this exact commit produced the promoted artifact.
- Worker version: `51529526-860c-4061-a9ca-cfef59af80cd`.
- Deployment: `66ad9f76-b9c5-4106-97ac-d5eb489a4e3e`, read back at 100% traffic.
- Prior compatible version retained for rollback: `a4dc512b-6ded-4cff-846f-a0e4657546ee`. No database migration or resource-binding change was made.
- Hosted validation passed: **211 application tests, 48 local database checks, 18 server-rendered search pages, 9 buyer journeys, 72 search-content layouts, 45 offer layouts and 16 isolated admin scenarios**, plus production build, TypeScript and Worker packaging. The PET browser suite verifies that regional headings retain the PET-Kunststoff category term and guides retain the rPET definition.
- Post-release read-only checks passed at 10:58 CET: **90 public pages**, all ten distinct German/Austrian content pairs, nine clean sitemaps, nine readable dated sitemap aliases, 18 canonical HTTP/www redirects, 18 nonindexable admin/privacy pages and nine robots files. All sitemap entries retain their own market's canonical origin.
- All **nine clean sitemap URLs were resubmitted after publication**, with accepted receipts. Google download/recrawl/indexing remains pending. All nine prioritized page-level requests were subsequently accepted; see the manual-request results below.

GitHub Actions could not start its verification job because of the account billing lock. The established Cloudflare release pipeline performed the successful hosted checks above. The existing npm audit advisory concerns the unchanged Wrangler/Miniflare/ws build and development toolchain; this content release does not update dependencies.

## Manual indexing requests — 7 December 2026

Completed in the user's connected Chrome profile on the Austrian and German Search Console properties, after the production deployment. Each URL was inspected in its own property, submitted once, and counted only after Google displayed **Indexing requested** and confirmed addition to a priority crawl queue.

| Property | Accepted requests | URLs |
| --- | ---: | --- |
| sc-domain:petkunststoff-at.eu | 4 | `/pet-verkaufen`, `/materialien/preform-mahlgut`, `/materialien/pet-flakes`, `/blog/preform-mahlgut-und-pet-flakes` |
| sc-domain:petkunststoff-de.eu | 5 | `/`, `/pet-kaufen`, `/materialien/pet-preforms`, `/blog/pet-preforms-verkaufen`, `/blog/pet-flakes-qualitaet` |
| **Total** | **9 of 9** | **All accepted; no remaining requests in this batch.** |

The stored inspections still showed the eight pre-release duplicate exclusions and one unknown URL before these requests. They do not establish the post-release indexing outcome. Recheck these same nine URLs after recrawl for a crawl date after the release, Google-selected canonical and indexing verdict, then monitor impressions and enquiries. Do not repeatedly resubmit accepted URLs: Google's confirmation states that doing so does not change their queue position or priority.

This report update changes documentation only; the deployed source commit and Worker version above remain unchanged.

## Primary guidance

- [Google: canonicalization troubleshooting](https://developers.google.com/search/docs/crawling-indexing/canonicalization-troubleshooting)
- [Google: managing regional sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- [Google: sitemap contents and accurate lastmod](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: Indexing API eligibility](https://developers.google.com/search/apis/indexing-api/v3/using-api) — the API supports JobPosting and eligible livestream pages, not these ordinary PET pages.
