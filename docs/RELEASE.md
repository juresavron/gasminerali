# Production release runbook

The confirmed controller name is **Gas minerali d.o.o.** The user reports adding the nine selected domains to Cloudflare; `config/markets.selected.json` records the map, prepared in the Git-ignored local production env file. Cloudflare account/zone authorization, the dedicated Supabase connection, business address and privacy email still need completion. Nothing in this runbook deploys the site or establishes that hosted services work.

## 1. Prepare production configuration

Use Node **24** (`.nvmrc`) and the provided lockfile. Configure the public build variables listed in `.env.example` through the production environment or ignored env files:

- `VITE_MARKET_DOMAINS`: a nonempty JSON map containing only supported market ids (`si`, `it`, `hu`, `hr`, `cz`, `sk`, `rs`, `at`, `de`, `global`) and unique, actually owned hostnames. Activate only markets whose domains are ready; unconfigured markets are omitted from production alternates. Do not use example/preview domains as launch configuration.
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`: one dedicated Gas Minerali production project, using its HTTPS root and public publishable/legacy anon key. No service-role key belongs in a `VITE_` variable; this app does not require one.
- `VITE_COMPANY_LEGAL_NAME`, `VITE_COMPANY_ADDRESS`, `VITE_PRIVACY_EMAIL`: confirmed controller identity, full real address and a monitored privacy contact. Missing/placeholder details keep `/privacy` in draft and block normal production intake.

All `VITE_` settings are public and embedded during build. Rebuild after changes. If optional runtime `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` aliases are used, set both for the same project as the browser. Keep Cloudflare deployment authorization in operator/CI secrets, never browser variables or this repository.

Run `npm run preflight`. It loads Vite production settings (`.env`, `.env.local`, `.env.production`, `.env.production.local`, with process variables taking precedence). Exit 1 is expected until required configuration is complete. Errors show names/reasons, not values. A pass is a static check: it does **not** verify domain ownership, DNS/TLS, key authenticity, hosted database state or legal arrangements.

## 2. Prepare the dedicated database and staff access

Choose the project region and review provider processing terms before accepting personal data. Use a fresh Gas Minerali project, not Onlyworld. Record applied migrations and take a recoverable backup before modifying an existing project. Apply every **unapplied** file in filename order:

1. `202611270001_gasminerali_baseline.sql` — fresh-project schema, sites, roles, RLS and initial intake.
2. `202611290002_inquiry_trade_details.sql` — quantity/frequency/location/timing migration with prior data preserved.
3. `202611290003_harden_public_intake.sql` — public validation, limits and optional idempotent request id. Existing two-argument RPC calls remain compatible.
4. `202611290004_supplier_preforms.sql` — accepts intact PET preforms from suppliers only; preserves existing rows and receipt/idempotency behavior.

Do not rerun the baseline on an existing database or skip 003/004. Confirm all four applied in the intended project. GAS purchases flakes, preform regrind and intact preforms; its supply offer remains flakes and regrind. New buyer requests for intact preforms are rejected; historical records remain intact.

Disable public Supabase Auth signup. An owner creates/invites each operator and grants its UUID the `admin` role in `public.user_roles`, as described in [SUPABASE.md](SUPABASE.md). There is no automatic first-user admin grant. Set Supabase Auth’s Site URL and allowed redirect URLs to approved owned origins and their `/admin` return paths. Complete and verify the operator’s invitation/password setup through the project’s configured flow; the website has no public account-creation wizard. Verify that an authenticated account without the role cannot read inquiries.

## 3. Domains and hosting

Configure the same owned domains in the build map and the appropriate `sites.domain` records. Follow [CLOUDFLARE.md](CLOUDFLARE.md) to generate the custom-domain deployment plan with `npm run cloudflare:prepare`. Review existing DNS records before attachment; do not delete unrelated records or reuse Onlyworld’s deployment/DNS scripts. The plan includes canonical hosts and `www` aliases. Publish only through the reviewed deployment path and wait for active TLS certificates.

Keep an authorised operator responsible for Cloudflare account/zone selection and deployment. Check public HTTPS for each intended hostname. Verify redirects from HTTP, `www`, internal/alternate path forms and trailing slashes to the correct native canonical path. Unknown domains and unknown/retired material paths must not serve an indexable success page. Preview hosts remain noindex with empty sitemaps; do not treat that as production verification.

## 4. Privacy and operations decisions

Before live intake, the business must review `/privacy` and supply its actual controller details. Confirm Cloudflare/Supabase processor terms, project region, any subprocessors and applicable international-transfer arrangements; no storage-country or DPA guarantee is implied by the code. Decide and document retention criteria, who handles access/deletion/objection requests, and the monitored contact/escalation process.

Closing an inquiry changes its workflow status; it does **not** delete personal data. Establish authorised database deletion/anonymisation procedures and account for backup retention. The app does not implement automatic time-based deletion. Choose provider backup/recovery options appropriate to the project, document recovery objectives, and test restoration in a separate environment without overwriting production.

Monitor Worker availability/5xx, intake failures and rate limits, Auth failures and database capacity. Test that alerts reach the responsible operator. Logs/alerts should use status/error categories and necessary references, without complete inquiry bodies, contact details or credentials. Confirm which technical logs the providers retain and restrict access appropriately.

## 5. Validate the release and real receipt

Install with `npm ci`, run preflight with production settings, then build, typecheck, unit tests and the local database suite. Use [PRODUCTION_REVIEW.md](PRODUCTION_REVIEW.md) for isolated production-Worker/browser regressions. Their empty-config/mocked requests are not hosted acceptance tests and must not be redirected blindly at a live intake endpoint.

Retain the tested build identifier, lockfile and a securely managed configuration version. In an approved staging setup using the intended hosted project, verify:

- One clearly labelled seller offer and one buyer requirement receive real references and appear once in the correct market’s admin inbox, with the material, quantity/frequency and location/timing intact. Use approved test contact details and remove test records through the agreed procedure.
- An authorised operator can sign in and change `new` → `contacted` → `closed`; logout and refresh do not expose records. Anonymous/non-admin users remain denied.
- Repeating the same request id/payload does not duplicate the record; a conflicting payload does not overwrite it. Simulated network failure does not show false success.
- The completed privacy notice and links are present. Every configured domain serves the six native public pages with one H1, correct canonical/hreflang, robots and sitemap, while admin/API/error/utility pages remain non-indexable. The preforms page only accepts supplier offers and makes no sales claim.

After completing readiness, use the explicitly live `npm run cloudflare:deploy` command or the manual production GitHub workflow described in [CLOUDFLARE.md](CLOUDFLARE.md). The command rebuilds and checks existing remote ownership/DNS before publication; local dry runs do not establish remote readiness. After authorised deployment, repeat a controlled receipt/status check on the actual HTTPS domain, inspect operational logs, and verify provider health. Register the owned domains in Search Console and submit their sitemaps. Technical metadata does not guarantee indexing or ranking.

## 6. Rollback

Keep a known-good Worker artifact **compatible with the currently applied schema** and its configuration version. If release checks or intake fail, restore that compatible artifact through the authorised hosting workflow and verify pages, Auth and receipt again. Do not drop tables/columns, rerun the baseline or destroy new inquiries as an application rollback.

If no compatible artifact is available, use a controlled hosting maintenance response while preparing a forward fix. Preserve records and logs, diagnose the specific failure, and restore a database backup only under an explicit recovery plan with its data-loss implications understood. No deployment, migration, DNS write or rollback is performed by the preflight command.
