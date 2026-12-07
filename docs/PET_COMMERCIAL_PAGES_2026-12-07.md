# PET commercial pages — 7 December 2026

The existing stock card now has a dedicated native-language page on each of the nine market domains. All 27 material pages add material-specific technical guidance, lot photo/document requirements, packaging and transport details. The one recorded lot is 22 t of clear PET preform regrind, with FCA/DAP terms and film/sheet use. Its original publication date remains 30 November 2026.

## Public pages

| Market | Offer page |
| --- | --- |
| Slovenia | https://petplastika-si.eu/ponudbe/prozorni-mlevec-pet-predform-22t |
| Italy | https://petplastica-it.eu/offerte/macinato-preforme-pet-trasparente-22t |
| Hungary | https://petmuanyag-hu.eu/ajanlatok/atlatszo-pet-eloforma-daralek-22t |
| Croatia | https://petplastika-hr.eu/ponude/prozirne-mljevene-pet-predforme-22t |
| Czechia | https://petplast-cz.eu/nabidky/cira-drt-z-pet-preforem-22t |
| Slovakia | https://petplast-sk.eu/ponuky/cira-drt-z-pet-predliskov-22t |
| Serbia | https://petplastika-rs.eu/ponude/providne-mlevene-pet-predforme-22t |
| Austria | https://petkunststoff-at.eu/angebote/transparentes-pet-preform-mahlgut-22t |
| Germany | https://petkunststoff-de.eu/angebote/transparentes-pet-preform-mahlgut-22t |

Home, buying and regrind pages link to the offer. Its native path is registered for canonical URLs, reciprocal language alternates, URL redirects and sitemap discovery. Each sitemap grows from 10 to 11 public URLs, for 99 across the nine markets. Unknown lots return 404/noindex. Preview pages remain noindex. German/Austrian quotation guidance is distinct.

Both offer-page enquiry buttons prefill buy/regrind, 22 tonnes, clear colour and the stable original offer reference. Whole preforms remain purchase-only, with supplier enquiries and no buyer option. No database migration or resource-binding change is required.

## Evidence and remaining product inputs

The image is explicitly illustrative. No real batch photograph, downloadable batch TDS, measured IV, moisture, particle size, contamination result, packaging, price, loading location or new dispatch date is invented. The material-page sections explain what must be agreed or provided, rather than presenting unmeasured values as specifications. Published quantity and remaining availability are distinguished; the latter and shipping date are confirmed with the quotation.

For richer stock evidence, the next input is actual photographs and available batch-linked technical documents, plus confirmed packaging and loading place. Product suitability and any sampling remain part of the commercial review.

## Validation

- Local Node 24 production build, TypeScript and 216 unit/integration tests passed.
- All 99 candidate public pages returned 200 after following native-path redirects, with one H1, a description and preview noindex.
- Connected-browser review passed 27 offer layouts and 54 material layouts at mobile/desktop sizes, 9 prefilled offer enquiries and 9 whole-preform supplier journeys. Desktop/mobile visual review and a missing-lot 404 were inspected.
- An additional release browser suite exercises all nine SSR offer pages, 81 responsive layouts, 27 enquiry journeys and nine missing-lot 404s against isolated local fixtures. It does not submit production enquiries.
- Separate content/routing review found an inactive-offer metadata mismatch; it was corrected before the release build.

## Release

Source: `943b99d346478b49600e731e5676524ba6d6fa8b`.
Cloudflare build: `82671087-2beb-4ff5-ba0b-0470a5ef1426`.

Published on 7 December 2026 at **11:47 CET**. Worker version `0252312d-cf6d-4947-93be-5bc9671e1b03` serves 100% of traffic in deployment `47ce5803-a762-4186-a732-1236b8b32045`. The version-to-build API confirmed the exact source commit above. The previous compatible version `51529526-860c-4061-a9ca-cfef59af80cd` remains available for rollback.

The existing Cloudflare manual pipeline passed **216 application tests, 48 database checks, 18 SSR search pages, 72 search layouts, 45 existing offer layouts, 81 new commerce layouts, 27 commerce enquiry journeys, 9 unknown-lot 404s and 16 isolated admin scenarios**, plus production build, TypeScript and Worker packaging. Browser and database checks use isolated local fixtures; no production enquiry was submitted.

Post-release read-only checks passed **all 99 public pages**, all nine new offer pages and all nine expanded sitemaps: HTTP 200, one H1, nonempty description, index/follow, own-market canonical and nine language alternates. Material pages contain the new guidance, and all nine domains return 404/noindex for an unknown offer. The code-only upload verified the exact existing 18 apex/www custom domains.

All **nine existing clean sitemap endpoints** were subsequently resubmitted through the connected Search Console account and each returned an accepted receipt. These submissions contain 11 public URLs per market. Google download, crawl and indexing of the nine new offer pages remain pending; successful sitemap submission is not confirmation of indexing. The earlier nine priority page requests were not repeated.

GitHub Actions remains subject to the pre-existing account billing restriction; the established Cloudflare release pipeline provided the successful hosted validation and artifact provenance. This report is a documentation-only follow-up; it does not change the deployed source or Worker version.
