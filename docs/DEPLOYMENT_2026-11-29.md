# Gas Minerali deployment — 29 November 2026

The public application is live on all nine selected domains in `config/markets.selected.json`. Each apex and its `www` alias is attached to Cloudflare Worker `gas-minerali`; workers.dev and preview URLs are disabled. The optional international market remains unconfigured.

## Release identity

- Source: `daa5e163235f4aff2c2743ea6cefdbd869963251` on `codex/gas-minerali-website`.
- Cloudflare account: `a92371cf91375ec80a58c86db49c4cdb`.
- Worker ID: `c5a6922b7b2d4cb79fb5d447ed6c20ae`.
- Worker version: `f0e7898e-f63d-40ce-8c43-589f08352e4d`.
- Successful build: `355d35e6-d75e-4fd6-81e1-3046823f5336`.
- Manual build trigger: `d32cb4e4-fb5b-4ece-ac75-7aa067c80851`.
- Supabase project: `wcxdjxcxcthvweyhcgvr`, Gasminerali, `eu-west-1`, through the Jure333 connection.
- Public privacy contact: `damijan@gas-minerali.eu`.
- Public controller address: Ferrarska ulica 30, 6000 Koper – Capodistria, Slovenia. Verified against the Slovenian government's waste-trader register published 3 November 2026: https://www.gov.si/assets/ministrstva/MOP/Okolje/Odpadki/Podatki/Evidenca-trgovcev-z-odpadki.pdf (page 10).

## Deployment method and future updates

Cloudflare Workers Builds installed the pinned dependencies with Node 24, ran the application/database suites, and built/typechecked/dry-ran the production app. The build credential lacks the zone/DNS read scope required by the normal all-in-one deployment wrapper. Consequently `scripts/cloudflare-upload-initial.mjs` uploaded the code with an empty route set only after confirming this Worker had no custom domains and keeping workers.dev/previews disabled. The authorized Cloudflare account connection then performed fresh account/zone/custom-domain/DNS conflict checks and attached the 18 exact hostnames sequentially. No unrelated DNS records were deleted or replaced.

The initial upload script intentionally refuses to run once domains are attached. The build trigger remains manual: its reserved branch filter does not match the application branches. Do not rerun that initial-upload command for updates. For future releases, provide a scoped deployment credential with the read/write permissions in `CLOUDFLARE.md`, or use a reviewed upload/attachment workflow preserving the exact existing domain set. The ordinary remote verifier still stops on provider-managed address records as described in that guide; investigate and reconcile those records without deleting functioning DNS.

A hosted API response exposed that Cloudflare custom-domain reads legitimately return `errors: null` on success. The verifier now accepts that representation while still rejecting reported errors and malformed responses; two regression tests were added.

## Database and access

All four original migrations and `20261129162126_restrict_internal_function_execution.sql` are applied. Migration-history versions match the committed filenames. The extra migration explicitly removes anonymous execution of the internal role helper and removes direct trigger-function execution; new-project default grants had otherwise exposed those functions. RLS is enabled on all three application tables. Public intake remains intentionally executable; anonymous table reads/direct writes are denied, and ordinary authenticated users cannot insert inquiries or edit email data. Operators can update only status when authorized.

All nine `sites.domain` rows are configured and marked live. `global` has no domain and remains not live. Publishable browser settings are stored in the build variables; no private Supabase key is required by the app.

## Verified on the live release

- 159 application/unit/integration tests and 27 local PostgreSQL/PGlite tests passed on Cloudflare; build, typecheck and upload-bundle dry run passed.
- All 54 public pages loaded over HTTPS, each with one H1, a self-canonical, nine hreflang alternates and `index, follow`.
- All nine sitemaps contained six native canonical URLs; all nine robots responses pointed to the correct sitemap.
- All nine `www` aliases reached their canonical apex and HTTP navigation reached HTTPS.
- Material images loaded without broken image elements on all market homepages. The official blue design, refined logo and removed language selector are preserved.
- The privacy page displays the configured address/email. The admin route presents a sign-in screen and `noindex, nofollow`.
- Real public-form seller submission on Slovenia returned `aa653597-daae-46d9-b7bf-d33dc39a63e1` and stored supplier-only intact preforms, 12 tonnes, one-off, language `sl`, site `si`.
- Real public-form buyer submission on Italy returned `58e16997-31df-4ce1-a039-db07f482c81c` and stored flakes, 20 tonnes, recurring, language `it`, site `it`.
- Both records are clearly labelled GAS DEPLOYMENT TEST, use a synthetic invalid-domain email, and are marked `closed`.
- Separate hosted transaction checks verified idempotent retries, buyer-preform rejection, invalid quantity rejection, and denied anonymous inbox/role-helper access; those transaction-only records were rolled back.

Chrome's user profile automatically translated German pages to English during inspection (`translated-ltr`). Before that browser transformation the live HTML used `de-DE` and the German content. No application-language change was made in response to browser translation.

## Staff access setup — completed 29 November 2026

The project owner signed into the correct dashboard and privately created the selected operator account with a confirmed email and password. Administrator access was granted to that specific Auth user; no automatic first-user or email-based bootstrap was added. Operator identifiers and credentials are not recorded in this public repository.

Public signups are disabled; anonymous sign-ins and manual identity linking remain disabled. Email confirmation remains enabled. The Auth Site URL is `https://petplastika-si.eu/admin`, with nine exact owned-market `/admin` URLs in the redirect allowlist and no wildcard entries.

Hosted checks under the operator's authenticated database identity confirmed the admin-role query, access to all nine markets and both deployment-test receipts, and a permitted inquiry-status update. The status-update test was rolled back and both labelled test records remain closed. The administrator grant was read back and confirmed persisted.

The assistant did not enter, retrieve, or test the operator's password. A real interactive password sign-in remains for the operator at https://petplastika-si.eu/admin.

Search Console verification/submission and confirmed Google indexing were not performed in this deployment.
