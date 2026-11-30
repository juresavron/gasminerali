# GAS Minerali: localized organic search strategy

Updated: 30 November 2026. Current scope: GAS purchases PET flakes, preform regrind and intact preforms; sales remain flakes/regrind to industrial buyers principally producing strapping or film. Pellets, other polymers and consumer waste collection remain outside the confirmed portfolio. The accepted architecture is nine localized `.eu` market sites sharing the GAS identity and application. The original folder comparison below remains reference analysis.

## Current indexing and query targeting

All nine selected domains are live. On 30 November, read-only checks found their homepages, `robots.txt` and `sitemap.xml` returned HTTPS 200. Homepages have native language, self-canonicals, nine alternate-language links and index/follow metadata. Each current sitemap contains ten same-market public URLs: six commercial pages, the blog index and three native articles. Ordinary, Googlebot and Google-InspectionTool user agents received valid XML on the tested Slovenian, Italian and German domains; HEAD and compressed responses also succeeded. Simulated user agents do not prove genuine Google crawler access.

The user reports the nine Search Console properties verified and sitemaps submitted, and confirms that GAS sitemaps are working. No public GAS sitemap-accessibility defect was reproduced. These checks do not establish Google-selected canonicals, indexed-page counts, keyword demand or ranking positions. Use the actual Search Console indexing and Performance reports for those measurements.

The current copy change targets the broad PET-plastic phrase naturally in each language's home title, description, visible trading label and introductory paragraph. Existing material headings, commercial landing pages, purchasing permissions, routes and page structure remain intact. See [SEO_QUERY_PLAN.md](SEO_QUERY_PLAN.md) for candidate product and trading queries; the plan is editorial vocabulary, not measured search volume. The user's first-place goal is a target, not a guaranteed result. The screenshot records one Slovene search with mixed informational, engineering-plastic and packaging intent; it is not a baseline for all markets.

After publication, measure query/page/country combinations and qualified inquiries. Improve relevant material documentation and genuine commercial information, and earn relevant industry references. Do not add repetitive keyword lists, unsupported local offices or rankings, or duplicate synonym pages.

## Accepted business decision — separate localized domains

The user has chosen **one localized `.eu` domain per market**, sharing one codebase, Cloudflare Worker, protected admin portal and dedicated Supabase backend. This is the implementation decision for Cloudflare preparation. The original single-domain/folder recommendation and Google analysis below remain as reference analysis; separate keyword domains do not gain a promised ranking advantage.

The supported ten market ids remain `si`, `it`, `hu`, `hr`, `cz`, `sk`, `rs`, `at`, `de` and international English `global`. The nine core market domains in `config/markets.selected.json` are live; [DEPLOYMENT_2026-11-29.md](DEPLOYMENT_2026-11-29.md) records deployment and hosted acceptance. The broader proposal additionally contains the optional international domain, which remains unconfigured. Local missing credentials/settings are not evidence that the separately configured live release is blocked. UK is optional and is not configured.

Use the current hostname-based market routing and native paths for this decision. Each domain serves its assigned language without a public country/language selector. Development market previews are not public navigation. Native content, canonicals, hreflang and sitemaps are deployed; shared infrastructure does not replace the continuing work of building relevant business visibility. New content changes need publication through the existing reviewed deployment path before they affect the live sites.

## Selected nine-domain cart assessment

On 29 November 2026, the supplied registration cart contained all nine core market names from the proposal: `petplastica-it.eu`, `petmuanyag-hu.eu`, `petplastika-hr.eu`, `petplast-cz.eu`, `petplast-sk.eu`, `petplastika-rs.eu`, `petkunststoff-at.eu`, `petkunststoff-de.eu` and `petplastika-si.eu`. The cart is evidence of the selected names, not confirmation of registration or ownership. The optional international domain is not required to launch these nine market sites.

The names are reasonable, readable choices for the accepted separate-market strategy. Their localized terms and country suffixes communicate the intended audience. There is no evidence that changing this list to longer, more keyword-heavy names would materially improve rankings. Google's current SEO Starter Guide says domain/path keywords alone have hardly any ranking effect; its international-site guidance treats `.eu` as geographically generic. A suffix such as `-it` does not itself establish Italian country targeting.

The work that makes this setup useful for organic search is:

- Native, useful buying/selling and material pages, using industrial vocabulary such as Italian *scaglie PET*, German *PET-Flakes/PET-Mahlgut* and Czech *PET vločky*. These are vocabulary examples, not measured keyword demand. Intact-preform pages describe GAS purchasing those lots.
- The same recognizable GAS MINERALI identity and verified company details across every domain, plus genuine delivery/pickup and commercial information where it differs by market. German-language Austria/Germany pages especially need a real market purpose.
- Self-canonical native URLs, reciprocal `hreflang` and a sitemap/Search Console property for each domain. Each domain serves its assigned language without a selector.
- Relevant industry references and earned links for each site. A link earned by one domain does not automatically give the other eight equivalent search visibility.

The cart's first-year total is €44.91 including VAT for nine registrations. Its €19.99 comparison prices do not establish renewal terms; those must be checked at the registrar. No keyword volumes, ranking forecasts, live indexing or domain ownership were verified in this assessment.

Official guidance rechecked for this assessment: [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) and [Managing multi-regional and multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).

## Original architecture comparison (reference)

Use one durable primary business domain with permanent, fully localized market folders. `petplastic.eu` is a possible name if available and suitable for the chosen brand; this analysis has not checked availability or brand rights. A different clear brand domain can use exactly the same strategy.

The earlier `petplastic-{country}.eu` list was a naming proposal, not the strongest SEO architecture recommendation. Do not buy a network of those domains expecting a keyword-ranking advantage. Google says domain-name keywords have very little independent ranking effect, and explicitly treats `.eu` as a geographically generic regional TLD. Adding a country name to a `.eu` hostname does not turn it into that country's ccTLD.

For this business, one site is a practical default because there are two material forms, one company, a shared inquiry operation, and limited verified product information. It concentrates content maintenance, internal navigation, brand recognition and outreach effort. This is our business judgment, not a Google rule that folders always rank above separate domains.

| Structure | Assessment for GAS |
| --- | --- |
| One primary domain + localized folders | Recommended starting point. One coherent business identity and easier maintenance across all markets. Each locale still needs good content and relevant links. |
| Separate keyword/country `.eu` domains | Technically possible, but no special country-code targeting or dependable exact-match advantage. More sites to develop and promote. Cheap registration does not reduce native editing and acquisition work. |
| Real country domains such as `.it`, `.de`, `.si` | A legitimate alternative with clear country targeting. More compelling when separate regional operations, content and acquisition resources justify them. Not a guarantee of higher rankings. |
| Locale subdomains | Supported by Google, but GAS currently has no operational reason to prefer them. No automatic ranking advantage. |

Both folder and separate-domain models need approximately the same set of localized core pages. The current application already shares one codebase, Worker and backend across domains; separate country domains do not require ten independent hosting stacks. The recommendation concerns sustained content/brand/acquisition management, not a claim that domain-based delivery is technically impossible or that folders receive an automatic ranking bonus.

If country domains are desirable for marketing or brand protection, selected domains can permanently redirect to their equivalent market folders. They then act as entry aliases rather than additional independently optimized websites. Do not create multiple indexable copies or redirect every old material URL to a generic home page.

Sources: [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [exact-match domain system](https://developers.google.com/search/docs/appearance/ranking-systems-guide#exact-match), [multi-regional URL structures and generic regional TLDs](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).

## Localization for every market

The following is a proposed URL design. The existing application currently resolves markets by separate hostnames; these folders are not live routes yet.

| Market | Proposed prefix | Hreflang |
| --- | --- | --- |
| International English | `/` | `en`, also `x-default` |
| Slovenia | `/sl-si/` | `sl-SI` |
| Italy | `/it-it/` | `it-IT` |
| Hungary | `/hu-hu/` | `hu-HU` |
| Croatia | `/hr-hr/` | `hr-HR` |
| Czechia | `/cs-cz/` | `cs-CZ` |
| Slovakia | `/sk-sk/` | `sk-SK` |
| Serbia, Latin script | `/sr-rs/` | `sr-Latn-RS` |
| Austria | `/de-at/` | `de-AT` |
| Germany | `/de-de/` | `de-DE` |

The UK is optional and outside the current ten-market configuration. If activated, use a real English UK version such as `/en-gb/` with `en-GB`, not `en-UK`. Do not use `en-EU`; `EU` is not a supported country target in hreflang. Folder labels themselves are a maintainability choice, not a ranking trick.

Localization must include visible material terminology, buying/selling intent, title and description, main copy, useful country information, forms, validation and contact/privacy information. Google determines page language from visible content; changing the URL, menu or HTML language attribute alone does not localize a page.

Localize what the business can actually support: loading/delivery information, quote inputs, available documentation, trading terms and a real contact route. Do not invent local warehouses, offices, staff, telephone numbers, stock, approvals or delivery promises to make a country page appear local. Serbia-related cross-border arrangements must be confirmed before being described as a service.

Germany and Austria need special care. They currently share the same German copy. Both markets can receive German-language service, but identical regional pages do not guarantee two separately indexed search results. Use useful, truthful regional differences where they exist. If there are no differences, one general German version may be preferable; if equivalent regional URLs remain, deliberately handle their preferred canonical and hreflang relationships using Google's same-language regional guidance. Do not canonicalize all translated languages to the English or Slovenian home page.

Use stable native URLs, crawlable internal links and reciprocal hreflang including self-reference. The current product decision fixes language to each market domain and omits a public selector. Avoid forced IP redirects or serving different languages at one URL. A shared backend does not make a localized site a doorway. Thin regional clones created only to funnel search traffic are the concern.

Sources: [managing multilingual and multi-regional sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites), [localized versions and hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions), [locale-adaptive pages](https://developers.google.com/search/docs/specialty/international/locale-adaptive-pages), [doorway abuse](https://developers.google.com/search/docs/essentials/spam-policies#doorways).

## Match commercial intent before chasing traffic

There are two different search audiences:

1. **Buyers looking for feedstock:** PET flakes suppliers, PET preform regrind, purchasing material for strapping or film, and technical compatibility/lot questions.
2. **Suppliers looking for a purchaser:** selling flakes, ground preforms or intact PET preforms, finding a business that buys their material, and understanding what information a purchaser needs.

Broad phrases such as "plastic recycling", "PET scrap", "PET bottles" or "plastic products" can attract collection, machinery, household recycling or finished-product searches. Those visits are not automatically useful inquiries. Copy should clearly state the two material forms and the industrial offer/request process. Do not target intact preform sales or recycled granules as though GAS sells them.

Candidate native terms must be validated by market, not translated mechanically. Industrial vocabulary differs: for example, PET flakes, scaglie PET, PET pehely, PET vločky, PET fleks and PET-Flakes. A supplier's use of a term establishes terminology, not its search volume or ranking difficulty.

The next research step is a native keyword sheet per language/market using relevant live search results, Google Ads Keyword Planner country/language settings where available, and later Search Console queries. Record intent, terminology, likely relevance, suitable landing page, current results and validation status. No keyword volumes, CPCs, ranking positions or traffic forecasts have been established in this analysis.

These are candidate queries for that sheet, not measured demand:

| Market | Supplier queries: GAS buys | Buyer queries: GAS sells |
| --- | --- | --- |
| Slovenia | `odkup PET kosmičev`; `odkup mletih PET predoblik` | `PET kosmiči prodaja`; `dobavitelj mletih PET predoblik` |
| Italy | `vendere scaglie PET`; `acquisto macinato di preforme PET` | `scaglie PET in vendita`; `fornitore macinato di preforme PET` |
| Hungary | `PET pehely felvásárlás`; `PET előforma darálék felvásárlás` | `PET pehely vásárlás`; `PET előforma darálék beszállító` |
| Croatia | `otkup PET pahuljica`; `otkup mljevenih PET predformi` | `PET pahuljice prodaja`; `dobavljač PET mljevenca` |
| Czechia | `výkup PET vloček`; `výkup PET drtě z předlisků` | `PET vločky na prodej`; `dodavatel PET drtě z předlisků` |
| Slovakia | `výkup PET vločiek`; `výkup PET drviny z predliskov` | `PET vločky na predaj`; `dodávateľ PET drviny z predliskov` |
| Serbia | `otkup PET fleksa`; `otkup mlevenih PET predformi` | `PET fleks prodaja`; `dobavljač mlevenih PET predformi` |
| Germany / Austria | `PET-Flakes verkaufen`; `Ankauf PET-Preform-Mahlgut` | `PET-Flakes kaufen`; `Preform-Mahlgut Lieferant` |
| International English | `sell PET flakes`; `sell PET preform regrind` | `buy PET flakes`; `PET preform regrind supplier` |

Intent cannot be classified by translating a single verb: terms such as Ankauf/odkup/výkup/felvásárlás often describe a purchasing business and therefore attract suppliers. Make the company's direction explicit in the opening sentence and inquiry action.

Terminology corroborated on industrial companies' own pages includes Italian scaglie R-PET ([Dentis](https://www.dentispet.it/)), Croatian PET mljevenac ([Drava](https://drava-international.hr/proizvodi/pet-proizvod/pet-mljevenac/)), Czech PET vločky ([rPET InWaste](https://www.rpet-inwaste.com/zakladni-pojmy/)), Slovak PET vločky/PET drvina ([General Plastic](https://generalplastic.sk/recyklacia-a-vykup-pet-flias/)), Serbian PET fleks ([Greentech](https://www.greentech.rs/)) and German PET Flakes ([Texplast](https://texplast.de/)). These are vocabulary examples, not verified search demand or evidence of GAS stock.

Specific editing issues deserve review before launch: check Croatian preform naming against native industrial usage; the current Slovak route `/materialy/drt-z-predforiem` needs native review; Serbian PET fleks is a useful synonym to evaluate on the existing flakes page. Hungarian PET-specific compounds remain uncorroborated hypotheses. Slovak drvina and Croatian mljevenac are broader material terms, so preform origin must remain explicit. Put synonyms on the same relevant material page rather than creating duplicate pages for every noun.

Example editorial directions, subject to native review:

- Slovenian seller page: `Odkup PET kosmičev in mletih predoblik`.
- Italian buyer page: `Vendita di scaglie PET e macinato di preforme`.
- German seller page: `Ankauf von PET-Flakes und Preform-Mahlgut`.

Titles can append the chosen consistent brand. Do not force a character count or repeatedly rename otherwise useful URLs for marginal keyword changes.

## Keep the simple home page; deepen the useful landing pages

The current architecture has ten public pages per market: home, sell PET, buy PET, PET flakes, preform regrind, purchase-only intact preforms, the blog index and three material guides. Keep the existing homepage hierarchy and use the blog for longer explanations instead of adding repetitive SEO blocks. Preform pages target businesses offering intact preforms to GAS, not searches for buying preforms from GAS.

| Page | Primary job | Useful substantive content |
| --- | --- | --- |
| Home | Identify the business and the two materials; separate suppliers and buyers | Clear trade statement, material links, real identity and inquiry paths. |
| Sell PET | Help an industrial supplier determine whether to offer a lot | Accepted forms/origins when confirmed; information required; quantity/frequency, location, readiness, photos/documents and actual assessment process. |
| Buy PET | Help a manufacturer describe a requirement | Material options, application/quality requirements, lot and delivery inputs, documentation and actual qualification process. |
| PET flakes | Answer material-specific procurement questions | Verified source/condition, colour, relevant specifications and methods, packaging, documentation and commercial inquiry. |
| Preform regrind | Explain this distinct feedstock and its qualification | Documented preform origin, form/colour, contamination and technical requirements, lot information and inquiry. |

The read-only audit found approximately 111–119 words of main English content on each current page, excluding navigation/footer. This is not a word-count failure: Google has no preferred minimum word count. The substantive gap is that material details currently contain only PET/form identity plus the same five information prompts. There are no published numeric specifications, verified lot examples, TDS/COA, actual stock or customer evidence.

Improve those pages using real information before creating dozens more pages. Useful fields to obtain from GAS include:

- Documented source and production history; distinguish bottle-derived flakes from ground preforms without assuming all lots share one origin.
- Actual condition, washing information where applicable, colour and particle-size information when documented.
- IV with test method, moisture/contamination information and applicable measurement conditions where known. Do not copy an HDPE page's MFI template into a PET specification.
- Packaging, lot quantity and frequency, loading location and actual timing/availability.
- What sample, specification or batch documentation can actually be provided; label typical values separately from measured lot values.
- How an offer or requirement is assessed and what happens next. Do not promise a response time or logistics service until it is operationally supported.

When numerical values are not available, clearly explain the information needed to assess the lot; do not invent a polished specification table. Actual material photos and permissioned, redacted documents are stronger evidence than presenting stock images as GAS stock. A secure attachment workflow would be a future feature, not something the current form should imply it already supports.

Later, add substantive strapping/film application pages or technical guides only where GAS can provide useful, reviewed information. Examples: information needed to quote a PET lot; interpreting IV/contamination information; questions for qualifying flakes or preform regrind for a specific process. Suitability is lot- and process-dependent, not a blanket approval. Do not create every keyword combination, city page or near-identical buy/sell/material variant without distinct intent and useful content.

Source: [Google's people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). Competitor material fields are research references, not evidence of GAS capabilities.

Live competitor references checked in this review include [Vanden's recycled resins page](https://vandenrecycling.com/what-we-do/recycled-resins/) and [PET catalogue, pages 2–3](https://vandenrecycling.com/wp-content/uploads/2025/11/VANDEN-PET-Catalogue-2025.pdf#page=2), which expose grade/application, origin, colour, size, IV/method, contamination and commercial fields; [Uberplas regrind](https://uberplas.com/products/polymers/regrind/), which distinguishes material conditions and commercial questions; and [PET Recycling Team products](https://www.petrecyclingteam.com/en/products), which separates flakes from regranulate. [Resinex's HDPE example](https://resinex.com/en-GB/products/578-dow-hdpe-kt-10000-ue) is useful for property/unit/method/document layout, but not for copying PET fields or values. These observations do not establish that any company ranks first or that its layout causes rankings.

## Establish a recognizable, credible business

Publish the confirmed legal business identity and actual address/contact details. Clearly explain the relationship if PETPlastic becomes the public brand and Gas minerali d.o.o. remains the operating company. Use one consistent company identity across the site, relevant public records, partner references and structured data.

Relevant industry links and references are an important development area: genuine supplier/customer relationships with permission, legitimate industry/member directories where GAS qualifies, useful technical contributions and documented trade examples. Focus on relevance and credibility, not a target count or third-party "domain authority" score. Purchased ranking links, bulk directory packages and invented foreign business listings are not a durable strategy.

Google uses links both for discovery and as a relevance signal. Natural contextual links should connect material descriptions with the buyer/supplier pages. Use clear anchor text and ordinary href links. Memberships, testimonials and certifications must be real and publishable.

Sources: [link best practices](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [spam policies](https://developers.google.com/search/docs/essentials/spam-policies), [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization).

## Technical SEO and actual launch readiness

Already implemented and locally tested: server-rendered content, native paths, localized metadata, configured-host canonicals, reciprocal hreflang, sitemaps, real 404 responses and private/non-indexable utility areas. The site currently has no configured production domains; previews intentionally return noindex, robots disallow-all and empty sitemaps. That is correct for drafts and does not establish any live indexing or rankings.

For the recommended shared-domain folders, the current host-based implementation needs a real change: locale-prefix resolution and rewriting; canonical/hreflang/sitemap generation; selector links and redirects; and form submission market context. The fixed `/api/inquiries` endpoint currently derives its site from hostname. Adding folders without carrying a validated market through intake would misattribute inquiries. The current domain parser also prevents multiple markets sharing a hostname. This proposal is not an environment-variable-only switch.

Before launch, configure the primary owned domain, HTTPS, the dedicated inquiry backend, real controller details and confirmed receipt in the correct inbox. Verify production indexing directives, canonical selection, reciprocal alternates, XML sitemaps, robots and error responses on the actual URLs. Register a Search Console domain property and submit the sitemap. Sitemap submission does not guarantee indexing.

Maintain accurate Organization/WebSite data and consider useful breadcrumbs. Product-rich-result markup is not a substitute for product information. Google product snippets require a review, aggregate rating or an eligible offer in addition to the name; offers require real pricing information. Do not invent ratings, stock or a zero price for a quote-only material. Basic structured data does not promise a rich result or ranking improvement.

Measure mobile performance on the actual deployment. Target good Core Web Vitals: LCP 2.5 seconds or less, INP 200ms or less and CLS 0.1 or less, assessed at the 75th percentile of visits, with particular attention to mobile visitors. Lighthouse is diagnostic; local screenshots and responsive checks do not prove real-user Core Web Vitals. Low traffic may mean field data is initially unavailable. Address real slowness and unstable layout, but do not trade substantial content work for chasing a perfect synthetic score.

Sources: [product snippets](https://developers.google.com/search/docs/appearance/structured-data/product-snippet), [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals), [Web Vitals measurement](https://web.dev/articles/vitals), [page experience](https://developers.google.com/search/docs/appearance/page-experience).

## Measure qualified trading opportunities

Use Search Console to monitor indexing, Google-selected canonicals, relevant queries, landing pages and country/device performance. Separate brand visibility from non-brand material/trading queries. Clicks or positions alone are not business outcomes.

Measure confirmed seller offers and buyer requirements, then their quality: material fit, plausible quantity/frequency, location, documentation and commercial suitability. Track qualified leads, quotes and won business/traded tonnes/value through the actual sales process. The current inbox's new/contacted/closed statuses are not a qualified/quoted/won revenue model. Do not count a form open as a received inquiry or a closed status as a sale.

Add privacy-appropriate source/landing-page attribution and consent handling where needed. Never send contact names, email addresses or free-text inquiries to analytics. Keep market, intent and actual receipt tracking consistent with the chosen URL architecture. No analytics account, live query data or organic conversion rate has been verified here.

## Order of work

1. Decide the primary brand/domain and shared-folder versus separate-domain architecture before registration and launch. The one-domain folder proposal is the recommended default for GAS.
2. Obtain the actual company/contact and material information needed to make the core pages useful and credible.
3. Validate native terminology/search intent in every language; review all market copy with a competent industry speaker.
4. Implement the chosen routing/intake/SEO structure and launch the reviewed core pages for supported markets, preserving the simple home page.
5. Establish Search Console and qualified-lead measurement; verify real receipt and indexability.
6. Develop genuine industry references/links and selected technical/application content; prioritize markets based on actual supply/buyer capability and lead economics.
7. Iterate using real queries and qualified outcomes. This sequence is a work plan, not a promise of rankings or a fixed time to results.

Separate country websites remain a valid business choice when there is a reason to sustain them. For GAS's present scope, more useful localized content, real trading evidence and relevant industry relationships are a better investment than multiplying keyword domains.
