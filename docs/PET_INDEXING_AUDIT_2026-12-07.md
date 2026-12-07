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

## Next indexing queue

The order below is an editorial recommendation based on commercial intent and current indexing state, not measured search volume. Deploy the regional content first. Then use Search Console's ordinary URL Inspection request-indexing workflow for this queue. Requests are not confirmations of indexing; inspect again after Google recrawls.

| Priority | URL | Current state | Google-selected counterpart | Why it matters |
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

Search Console cleanup: submit each clean endpoint, verify its registration, then remove only its old `?v=20261130` submission. This removes old sitemap reports/counts, not website pages. The dated endpoints remain readable for crawlers. After explicit user approval, all nine clean submissions were registered and all nine dated submissions were removed. Final readback verified exactly one clean submission and no dated submission per property. The new submissions are pending Google download; this is not confirmation of recrawl or indexing. No page-level indexing requests have been sent.

| Property | Clean submission | Old submission to remove |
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

## Prepared changes

- Full-locale public copy selection, with distinct German/Austrian home and trade copy, metadata, material guidance and all six regional articles. The other seven markets retain their existing content.
- Region-specific article titles, descriptions and body content stay consistent between cards, article pages, head metadata and BlogPosting schema.
- Original article publication date remains 29 November. Revised regional articles visibly show 7 December as their update date and publish matching `dateModified`.
- Regional sitemap entries use the actual editorial revision date, 7 December, rather than a changing request/build date. Unverified dates on other pages remain omitted.
- Sitemap responses identify the stable clean endpoint in a canonical HTTP Link header on production origins. Previously submitted dated endpoints remain available with identical entries. Preview sitemaps stay empty with no production canonical header.
- Whole PET preforms remain purchase-only. The content identifies Koper as the business location and makes no claim of German/Austrian premises, guaranteed stock, certification, delivery time or price.

## Validation and release boundary

Node 24.23.0, lockfile installation, **211 unit/integration tests**, TypeScript and the production Worker/client build passed. The build used all nine configured market domains and no hosted intake credentials. The new tests cover regional content separation, purchase-only permissions, schema/revision consistency, unchanged other-market fallback and all 90 canonical sitemap entries.

Local production-Worker checks passed for all **90 rendered public pages** (HTTP 200, one H1, description and preview noindex). The connected browser then passed **74 layout checks**: every German/Austrian public page at 320, 390 and 1440 pixels, plus the other seven homepages at 320 and 1440 pixels. No document/text overflow or browser errors were observed. Mobile and desktop visual review, the Austrian whole-preform seller-only action and German article publication/update dates were also verified. A standalone headless Chrome launch was blocked by the local environment; the layout checks were completed with the connected in-app browser instead. This audit's live findings describe production before this change. Code preparation does not establish that Google has accepted different canonicals or indexed an excluded URL. Publication, Search Console cleanup and recrawl requests are separately tracked actions.

## Primary guidance

- [Google: canonicalization troubleshooting](https://developers.google.com/search/docs/crawling-indexing/canonicalization-troubleshooting)
- [Google: managing regional sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- [Google: sitemap contents and accurate lastmod](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: Indexing API eligibility](https://developers.google.com/search/apis/indexing-api/v3/using-api) — the API supports JobPosting and eligible livestream pages, not these ordinary PET pages.
