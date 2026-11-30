# Gas Minerali

Multilingual B2B PET trading website. Suppliers (bottlers and preform manufacturers) offer material; buyers (strapping and film manufacturers) submit requirements. Both workflows arrive in one protected admin inbox, filtered by market and partner type. Quantity supports one-off lots, recurring supply, or frequency to be confirmed; role-specific location and timing accompany the request.

GAS purchases PET flakes, preform regrind and intact PET preforms. Its sales offer contains flakes and preform regrind. Intact preforms are purchase-only in the catalogue, form, API and database RPC.

## Development

Requires **Node.js 24**, pinned in `.nvmrc`.

```sh
npm ci
npm run dev
```

In this cloud workspace, `npm ci --cache /workspace/.cache/npm` can use the writable dependency cache.

The development server listens on port **3000**. This cloud environment is already isolated: use the existing checkout, without creating a Git worktree. For a hosted preview, configure HTTP preview port 3000 in the environment settings. Cloud localhost is only reachable from inside the cloud machine.

Copy `.env.example` to the ignored `.env.local` and supply the **dedicated Gas Minerali** Supabase URL and public publishable key to enable real intake and admin login. See [database setup](docs/SUPABASE.md). No default account, simulated inbox or fallback to the Onlyworld database is provided. Without configuration, public content runs, the admin explains its setup state, and form submission returns HTTP 503 without claiming a successful send. Production intake also requires the confirmed controller name, actual business address and privacy contact from `.env.example`. The privacy page remains a marked draft while those details are incomplete.

## Architecture inherited from Onlyworld

Reference inspected: `juresavron/onlyworld`, commit `9cb145f4b944a223c928c3acc9d285f2251a1678`.

- React 19 / TypeScript / Vite 8, TanStack Start SSR and generated file routes.
- A per-request React Query client and bidirectional native-language URL rewrites.
- Domain-resolved tenant registry, SSR/browser parity and unknown production host rejection.
- Shared Supabase Auth, manually assigned administrator roles, PostgreSQL row-level access policies, tenant-scoped inbox and workflow statuses.
- One Cloudflare Worker build serving all configured country domains.

PET copy, branding, schema, buyer/seller workflows and pages are specific to Gas Minerali. Onlyworld's project credentials, customer records, adult-industry content, analytics/import systems and destructive DNS deployment scripts are not copied. This repository is a business-specific application on the same core architecture, not a deployment of every unrelated Onlyworld feature.

## Visual design

The homepage is deliberately limited to three sections: what GAS trades, a material overview with photographs/illustration, and one buyer/seller contact section. The official GAS identity uses its GM symbol, azure blue, black and white, with one consistent sticky header and clear source/recipient language. There are no process cards, FAQ or repeated contact banner on home. The material overview includes the two supply forms plus clearly labelled purchase-only intact preforms. The supplied [research](docs/research/GAS_Minerali_Plastics_Reseller_Research_2026-11-29.md) remains reference context; the user's later confirmation that GAS buys intact preforms extends its original two-form scope.

`PublicPages.tsx` defines home, trade and material page compositions; `App.tsx` owns the inquiry dialog, localized links and structured data. The mobile menu and inquiry share reference-counted scroll locking. Trade-page material inquiries retain the buyer/seller role. Material pages retain known identity facts and lot prompts without invented specifications. See [the component structure](docs/COMPONENT_STRUCTURE.md) and [design brief](docs/DESIGN_BRIEF.md).

Current typography uses locally hosted Manrope (license in `public/licenses/Manrope-OFL.txt`). Licensed PET photographs and the visibly labelled AI-generated regrind illustration are documented on `/photo-credits`.

## Markets and domains

Italy, Hungary, Croatia, Czechia, Slovakia, Serbia, Austria and Germany are included, plus Slovenian and international entry points. Copy and inquiry forms support Slovenian, English, Italian, Hungarian, Croatian, Czech, Slovak, Serbian Latin and German. Austrian and German tenants share German copy with distinct regional hreflang tags. Each market domain serves its assigned language. There is no public country/language switcher or country dialog; the homepage has no separate markets section.

Each production market needs its own **owned domain**, mapped through the build variable `VITE_MARKET_DOMAINS`, and attached as a Cloudflare custom domain. No domain ownership or registration is assumed. Do not copy example or unrelated Onlyworld domain routes into `wrangler.jsonc`. A hostname can belong to only one market.

For local review, use `?market=it`, `?market=hu`, etc. or a market prefix such as `it.localhost`. The market query is ignored on production domains. Local, preview and unconfigured sites are marked **noindex**; unknown production domains return 404. Test translations should be reviewed by a native speaker before launch.

## Search engine optimization

Each market has six server-rendered public pages: home, sell PET, buy PET, PET flakes, preform regrind and purchase-only intact preforms. Titles, descriptions, H1 content and URLs are localized. Pages link directly to the indexable material and commercial-intent landing pages; content does not depend on client JavaScript.

On a configured production domain, the app emits self-canonical URLs, reciprocal hreflang links, Organization/WebSite structured data, `robots.txt` and a localized XML sitemap. Preview pages emit noindex and empty sitemaps. Admin and API responses are private/non-indexable. No fabricated prices, stock levels, certifications or aggregate reviews are included.

Before launch, verify the public pages on each real domain, connect each domain to Google Search Console and submit its `/sitemap.xml`. Add verified business identity/contact/privacy details and build material-specific, locally relevant content over time. Rankings and indexing are not guaranteed by technical metadata.

## Validation

```sh
npm run build         # Generates routeTree.gen.ts, client assets and SSR Worker
npm run typecheck
npm test              # Tenant resolution, URL rewriting and SEO safety
npm run test:db       # Real PostgreSQL migration/RLS workflows in isolated PGlite
npm run test:smoke    # Running dev server + installed Chromium/CHROMIUM_PATH
MOBILE_TEST_ENGINES=chromium,webkit npm run test:production  # Built Worker + both mobile engines
```

The final azure design and domain-fixed language navigation passed TypeScript, 157 unit/integration tests across 13 files, 27 local database tests, a fresh Cloudflare build and a local upload-bundle dry run. Browser checks passed 60 SSR pages, 40 core responsive layouts, the inquiry suite and 14 isolated admin scenarios. Chromium and WebKit mobile phases passed separately on the same frozen application build: 600 layouts, 80 utility/error pages, 240 material/role checks and 10 menu/inquiry journeys. See [production review](docs/PRODUCTION_REVIEW.md) for the separate-run evidence and local-mock limitations.

Run a build or development startup once before typechecking a clean checkout so TanStack can generate the route tree. `test:db` verifies the SQL schema and role policies without a hosted account; it does not verify Supabase hosting, Auth credentials or a real remote submission.

## Production release

Production settings are checked before building:

```sh
npm run preflight
npm run build
```

The preflight uses Vite’s **production** env-file precedence. It rejects missing or placeholder business details, empty/unknown/duplicate/local/reserved/preview domains, unsafe or incomplete public Supabase configuration, and inconsistent optional server settings. It prints variable names and fixed reasons, never values. The nine selected domains are prepared locally; preflight still fails for the dedicated Supabase URL/public key, business address and privacy email. A static pass does not verify ownership, DNS/TLS, hosted Auth/migrations or actual receipt of an inquiry.

The build outputs `dist/client` and `dist/server/wrangler.json`. Use `npm run preview` for the local built Worker (port 3000, or `PORT`). Local/browser and database validation are documented in [production review](docs/PRODUCTION_REVIEW.md). Build isolated regression fixtures without hosted project settings; they are not live inquiry tests.

The accepted domain plan is one translated `.eu` hostname per market, with a shared Worker and admin portal. The user reports adding the nine selected domains to Cloudflare; their map is recorded in [markets.selected.json](config/markets.selected.json) and prepared in the Git-ignored local production env file. Configure the same `VITE_MARKET_DOMAINS` JSON in CI/deployment settings. [markets.proposed.json](config/markets.proposed.json) also contains the optional international domain, which remains unconfigured. Public nameserver checks and authenticated Cloudflare deployment verification are separate from selecting the names.

Prepare Cloudflare locally with:

```sh
npm run cloudflare:check     # Build, typecheck and local upload-bundle dry run
npm run cloudflare:prepare   # Full production gate, fresh build and domain config
```

`cloudflare:check` works without an account. `cloudflare:prepare` correctly stops until production application settings are supplied. It generates ignored `.wrangler/release/wrangler.json` and `plan.json`, disables public Worker/preview URLs, and covers configured canonical hosts plus `www` aliases.

Follow [the Cloudflare guide](docs/CLOUDFLARE.md) and [release runbook](docs/RELEASE.md) for migrations **001–004**, invite-only staff provisioning, owned domains, DNS/TLS, provider/privacy decisions, staged receipt/status checks and rollback. After those checks and operator authorization, publish with:

```sh
npm run cloudflare:deploy
```

The live command requires a scoped environment token and account id, rebuilds from validated production values, checks account/zone/domain/DNS conflicts and then publishes. The separate `Deploy Gas Minerali to Cloudflare` GitHub workflow can be dispatched manually on `main` after configuring the `production` environment; it runs the verification workflow before publishing. Pushes do not automatically deploy.

No deployment or DNS changes are performed by preflight, preparation, tests or this review. Publishing a cloud environment snapshot does not publish the business website.
