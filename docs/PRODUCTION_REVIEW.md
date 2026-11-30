# Production review

Review date: 29 November 2026. **Release is blocked; this is not a live-production readiness claim.** The legal name supplied for the business is **Gas minerali d.o.o.** The user reports adding the nine selected domains to Cloudflare, and their local production mapping is prepared. Cloudflare account/zone authorization, a dedicated Supabase deployment, the business address and privacy contact email still need completion. The privacy notice must be completed and reviewed before publication.

## Reproducible validation

Use Node.js 24 and the repository's npm lockfile. The verification sequence is:

```sh
npm ci --no-audit --no-fund
npm audit --audit-level=high
npm run build
npm run typecheck
npm test
npm run test:db
MOBILE_TEST_ENGINES=chromium,webkit npm run test:production
```

Install both browser engines when they are not already available:

```sh
npx playwright install --with-deps chromium webkit
```

The production runner discovers system Chromium or Playwright's installed browser. `CHROMIUM_PATH` can select a specific installed executable, and `WEBKIT_EXECUTABLE_PATH` can select a compatible WebKit launcher. It resolves the checkout from its own `import.meta.url`, so `node /path/to/checkout/scripts/test-production.mjs` also works from another directory. See [the latest mobile and brand review](MOBILE_REVIEW.md) for the new design, material scope and browser matrix.

The GitHub workflow in `.github/workflows/ci.yml` runs this sequence on Ubuntu with Node 24. It installs Playwright Chromium and WebKit, enables both engines, and exports Chromium's actual executable path. The job limit is 30 minutes. Its fixture has no Supabase settings or production domains. The workflow has read-only repository permission and does not deploy or change DNS.

## What the runner proves

`scripts/test-production.mjs` requires an existing `dist/server/wrangler.json` from `npm run build`. It starts that built Cloudflare Worker through local Wrangler on loopback port **3001**, checks bounded HTTP readiness, then runs:

1. Built Worker status/security-header probes, including HTTP 413 followed by a healthy GET.
2. `scripts/smoke.mjs` against the built Worker: SSR pages, retired/unknown routes, validation, browser journeys, and responsive layouts.
3. `scripts/test-inquiry-ui.mjs` against the same built Worker. Inquiry POSTs in this frontend regression script are intercepted locally; success/error/retry behavior does not prove database persistence.
4. `scripts/test-mobile-ui.mjs` against the same built Worker: localized public pages, utility/error layouts, role/material permissions, real emulated touch input, menu/inquiry handoff and reduced viewport height. CI runs Chromium and WebKit; this is browser emulation, not physical-device testing.
5. `scripts/test-admin-ui.mjs` against a separately owned **Vite development server on port 3002**. That script replaces a development module with an isolated Supabase mock. These admin scenarios verify frontend state/authorization handling, not deployed bundle authentication or hosted access control. There is no production debug/mock hook.

The runner sets the scripts' real base-URL variables: `SMOKE_BASE_URL`, `UI_BASE_URL`, and `ADMIN_TEST_BASE_URL`. Both servers bind to `127.0.0.1`. It prechecks its ports and refuses an occupied port without stopping its listener. Override `PRODUCTION_TEST_PORT` and `ADMIN_TEST_PORT` to use two other unused ports. Startup and individual script deadlines can be set with `PRODUCTION_STARTUP_TIMEOUT_MS` and `PRODUCTION_SCRIPT_TIMEOUT_MS`. The mobile script has a separate `PRODUCTION_MOBILE_TIMEOUT_MS` deadline, defaulting to 900,000 ms (15 minutes) for CI headroom. The isolated admin fixture intentionally uses Vite's `--bypass-lock` option and a separate dependency cache so an existing development preview can keep running; its listener/cache is never reused or stopped. Its temporary config imports the real project configuration and changes only the cache directory and log clearing.

Wrangler state, XDG configuration, and logs live in a unique ignored `.wrangler/production-tests/run-*` directory. The runner supplies an empty environment file, disables automatic developer-variable loading, clears inherited Supabase variables, and gives the local Worker deliberately invalid non-secret runtime bindings. This prevents a real intake RPC even if someone accidentally tests a browser build with project settings embedded. Build this suite's fixture with public Supabase settings empty: the smoke suite expects the honest absent-configuration state. No hosted credentials, live customer records, hosted authentication, or external database writes belong in these tests.

The runner tracks only subprocesses it starts, stops its owned process groups on failure or SIGINT/SIGTERM, and preserves a failing test command's exit status. Process-group cleanup and CI are designed for the project's Linux/POSIX workflow; Windows process-tree behavior has not been validated. Logs remain available for diagnosis. A successful local run does not prove that GitHub Actions itself ran.

## Evidence and current limits

The completed local checks include a fresh Cloudflare Worker/client build, TypeScript checks, **157 unit/integration tests across 13 files**, **27 local database tests**, and a local Wrangler upload-bundle dry run. The dependency audit reported **zero vulnerabilities** for the patched dependency set; repeat it in CI because the advisory database can change. The workflow has been parsed and reviewed locally; it has not been executed by GitHub Actions during this review.

The final application build passed the following local browser checks:

- Worker boundary probes for validation/method/error statuses, security headers, nonce-based script CSP, and a healthy GET after an oversized HTTP 413 request.
- **60 SSR pages and 40 core responsive layouts**, with native-language routing and no market chooser, both trading journeys, purchase-only preform scope, preview indexing behavior and the unconfigured admin state.
- The full inquiry frontend regression suite: validation, duplicate prevention, idempotent retries, malformed/network/429/503 responses, buyer/seller receipts, timeout/abort behavior, memory-only contact state, localized privacy links, focus/inert restoration and mobile scrolling. POST responses were intercepted HTTP mocks.
- **14 admin UI scenarios** against the separate development-module fixture. These cover frontend authorization/session/error states using local Supabase mocks, without hosted authentication or database writes.
- Separate completed Chromium and WebKit mobile phases: **600 touch-emulated layouts, 80 utility/error pages, 240 material/role checks, 10 sticky-menu/inquiry journeys, two reduced-height forms and 10 trusted-touch checks** in total.

The Chromium mobile phase completed in `.wrangler/production-tests/run-51iJK4`; that combined invocation later stopped during WebKit navigation readiness. After test-readiness corrections, the WebKit-only full production harness in `.wrangler/production-tests/run-TdI1ki` completed with exit status **0**, using the same unchanged application build. Its WebKit mobile phase took **325.309 seconds**. A separate actual-native-navigation check passed three of three cases. This evidence does not claim that one combined two-engine invocation passed.

Per-engine results are retained in `test-results/mobile-v2/final/chromium-completed.json` and `webkit-completed.json`. `test-results/mobile-v2/summary.json` currently records the passing WebKit-only phase. Full script/server diagnostics are retained in the two run directories above. These ignored local artifacts are not hosted CI or deployment records. The runner keeps full per-script logs and emits bounded console tails so data-URI browser errors cannot overwhelm failure diagnostics.

WebKit runs as the Linux browser engine with mobile emulation, not on a physical iPhone. Reduced visual-viewport tests simulate available-height changes rather than proving real-device keyboard behavior. Neither browser mocks nor local engine checks verify hosted inquiry receipt or authentication.

Already checked during this review: runner syntax, workflow YAML parsing, installed tool entry points, and occupied-port refusal from a different working directory (the existing listener remained alive). Eight isolated Vite-configuration probes accepted empty settings, a synthetic publishable pair, and a synthetic legacy anon pair; they rejected incomplete pairs, a synthetic secret key, a synthetic service-role JWT, and a cleartext remote endpoint before any application build. The built Worker artifact was unchanged by these configuration probes. No real credential values were used or logged.

The existing database suite runs actual migrations and access-control checks in **local PGlite/PostgreSQL**. The isolated admin/inquiry browser fixtures exercise error handling and state transitions. Neither establishes that a hosted Supabase project has the migrations, Auth users, roles, or configuration applied.

The public database submission RPC remains intentionally callable with a public key. The website binds submissions to its resolved domain, but a direct RPC caller can choose a supported market id. Treat that field as lead attribution, not proof of the caller's origin; the RPC still validates payloads, limits submissions and denies access to private records. The local database suite uses one connection and does not establish real multi-session hosted concurrency or load performance.

## Release prerequisites

- Select and configure real, owned production hostnames through `VITE_MARKET_DOMAINS`. Verify public DNS/TLS, canonical URLs, reciprocal hreflang, robots, and sitemaps on those actual hosts. Current draft hosts remain unindexed and do not invent production URLs.
- Configure a dedicated Gas Minerali Supabase project with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; never use a service-role key in the browser. Apply all migrations in filename order and manually provision operator access as described in `docs/SUPABASE.md`.
- Complete the business address and privacy contact email for Gas minerali d.o.o.; review the published privacy notice, retention/process disclosures, and any other applicable company details. These facts must come from the business, not sample values added by setup.
- After those prerequisites, verify one explicitly identified public inquiry reaches the correct market's hosted inbox, an authorized operator can review/update it, and anonymous/non-admin access remains denied. This hosted acceptance check has not been performed.
- Deploy and check the real Cloudflare configuration and domains. No deployment, DNS change, publication, or live release is performed by this review or its CI workflow.

Until these steps have evidence, describe the result as a tested local application with a reproducible validation pipeline, not as a production-ready/live business service.

`npm run preflight` separately checks the real release settings without deploying, making DNS changes, or applying migrations. Failure is expected while the required configuration above is absent. The unconfigured regression workflow intentionally does not require that release gate to pass. Follow [RELEASE.md](RELEASE.md) when the actual business and service settings are available.
