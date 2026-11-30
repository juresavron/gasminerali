# PET category targeting — 30 November 2026

The homepage previously led with specific material names without the broad PET-plastic category in its title or visible introduction. This change adds the natural category phrase while preserving GAS’s industrial buying/selling offer.

## Change

Four copy fields in each of nine languages change: home title, meta description, visible trading label and introductory paragraph. German serves Germany and Austria; English remains available for the optional international preview. The actual nine market domains remain unchanged.

The existing H1 material names, CTAs, material records, purchase-only permissions and commercial page copy are unchanged. GAS still purchases flakes, preform regrind and intact preforms, and supplies flakes and regrind. No new page, keyword list, schema, robots rule or sitemap handler is introduced. The tracked generated route registry is refreshed for blog, newsletter and analytics endpoints already implemented upstream.

See [SEO_QUERY_PLAN.md](SEO_QUERY_PLAN.md) for native phrases and intent candidates. Proposed query variations are editorial vocabulary, without measured volumes or ranking guarantees. The existing homepage structure, blog, newsletter and admin changes are preserved.

## Verification

- `npm run cloudflare:check`: fresh client/Worker build, TypeScript and local Wrangler upload-bundle dry run passed.
- `npm test`: 173 tests across 17 files passed.
- Ten raw server-rendered home responses matched the revised title, description, native trading label and paragraph, with one H1 each.
- Thirty Chromium layouts covered all ten supported market previews at 320, 390 and 1440 px. Twenty WebKit layouts covered all ten at 320 and 390 px.
- Two hundred images decoded successfully; no horizontal overflow, clipped text, console/CSP errors, failed requests or external requests were found. Phone reading text remains 16 px and checked standalone actions are at least 44 × 44 px.
- Existing floating WhatsApp placement is unchanged. The focused screenshots record its existing overlap with the next section at one 320 px scroll position; the copy layout itself remains readable by scrolling.

Local evidence is under `test-results/copy-qa-20261130/`, including `summary.json` and six screenshots. These are browser emulation and local preview results, not physical-device or hosted conversion tests. No database schema, intake or newsletter submission behavior changed in this pass.

## Live and release state

Read-only checks found all nine deployed GAS homepages, robots files and sitemaps return HTTPS 200. Homepages have self-canonicals, native language and nine alternate-language links; each sitemap contains ten public URLs. Sample Googlebot/InspectionTool user agents, HEAD and gzip also received valid sitemap responses. Simulated crawlers do not prove actual Google fetch history.

The user confirms the GAS Search Console properties are verified, sitemaps submitted and GAS sitemaps working. Actual indexing, impressions, queries and positions must be read from Search Console; first place is a business target and cannot be guaranteed. Deploy this source change through the existing manual release path before expecting Google to encounter the revised wording. No new Worker publication or DNS changes were performed in this pass.
