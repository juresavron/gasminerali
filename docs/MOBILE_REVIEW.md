# Mobile component review

29 November 2026. The official GM symbol and GAS MINERALI wordmark now use azure blue, black and white; the three-section homepage is retained. Each market domain serves its assigned language without a country/language selector. This review covers mobile design and the user's additional material-image/preform-purchasing request. Domain ownership, Cloudflare authorization and hosted Supabase setup remain separate launch prerequisites.

## Components refined

- **Header and menu:** consistent touch targets, compact short-landscape geometry, visible open/pressed states, scrolling menu content and reliable focus restoration. Opening the menu after scrolling no longer moves the sticky header offscreen.
- **Hero and public content:** 16px mobile reading text, consistent action sizing/arrows, tighter detail-page openings and height-aware landscape spacing. The landscape hero no longer retains the desktop 560px minimum height.
- **Material catalogue/detail:** consistent reserved image frames, lazy catalogue images, material-specific detail images and accessible labels. Home/supplier pages contain three material categories; buyer pages contain two.
- **Inquiry form:** compact persistent close toolbar and form-associated submit/privacy footer; title and fields scroll between them. Touch inputs remain at least 16px, including landscape/tablet. Initial heading focus avoids automatically opening a phone keyboard. Visual-viewport changes keep focused fields visible; error, receipt and completion states remain usable.
- **Contrast:** functional blue has 4.95:1 contrast with white. Required input and outlined-action boundaries use a separate `#7a8d9b` token (3.25:1 against the paper surface), leaving decorative separators light.
- **Admin:** clearer mobile filters, 16px touch input text, larger controls, contained table scrolling, readable long-company details and a full-width mobile status control. Auth/cache/status safeguards remain intact.
- **Footer and utilities:** standalone links have at least 44px targets; privacy and photo-credit pages use readable text, wrapping controller facts, localized return links and proper icon glyphs. Compact error pages fit narrow/short screens.
- **Shared overlay ownership:** menu and inquiry use one reference-counted lock. There is no country dialog. Root overflow is locked; supported body clipping avoids creating a new sticky scroll ancestor. Cleanup restores previous inline values/priorities and does not override native anchor scrolling.

## Material images and purchasing scope

GAS purchases PET flakes, preform regrind and intact PET preforms. GAS's buyer-facing supply offer remains flakes and preform regrind.

- Flakes use the existing licensed TOP PLASTIC image.
- Intact preforms use a licensed Wikimedia Commons photograph, attributed on the credits page.
- Regrind uses an original AI-generated material illustration, visibly labelled in all nine languages. It is not presented as a photograph of GAS stock or a measured/available lot.

The added preform photograph is about 15KB and the regrind illustration about 147KB in WebP. Dimensions and frame ratios reserve layout space. See [ASSETS.md](ASSETS.md) and `/photo-credits` for provenance.

Intact preforms have a purchase-only page in every market, relevant lot questions, supplier-only actions/options and matching API/RPC validation. Buyer-role preform requests are rejected. Migration `202611290004_supplier_preforms.sql` is additive and preserves existing rows, statuses and receipt fingerprints. Apply all unapplied migrations 001–004 before hosted acceptance.

## Verification

The final azure design and selector removal passed TypeScript, **157 unit/integration tests across 13 files**, **27 local PostgreSQL/PGlite tests**, a fresh Cloudflare Worker/client build and a local Wrangler upload-bundle dry run. Core browser checks passed **60 SSR pages and 40 responsive layouts**, the full inquiry UI regression suite and **14 isolated development-server admin scenarios**.

Both mobile engines completed against the same frozen application build, in separate runs:

- Chromium completed its full mobile phase in `.wrangler/production-tests/run-51iJK4`. That combined invocation later stopped during WebKit navigation readiness; it is not recorded as a fully passing combined run.
- The WebKit-only full production harness completed with exit status **0** in `.wrangler/production-tests/run-TdI1ki`. Its mobile phase took **325.309 seconds**. Test readiness handling was corrected without changing the application build; a separate check of actual native navigation passed all three cases.

Across the completed engine phases, **600 touch-emulated layouts, 80 utility/error pages, 240 material/role checks, 10 sticky-menu/inquiry journeys, two reduced-height forms and 10 trusted-touch checks passed**. Public country/language selectors were absent. Per-engine evidence is retained in `test-results/mobile-v2/final/chromium-completed.json` and `webkit-completed.json`; `test-results/mobile-v2/summary.json` currently records the successful WebKit-only phase. These ignored artifacts are local evidence, not a hosted CI or deployment record.

Inquiry/admin fixtures use local mocks; they do not establish hosted receipt or authorization. WebKit is the Linux browser engine with mobile emulation, not a physical iPhone. Reduced visual-viewport checks simulate available-height changes rather than proving real-device keyboard behavior.

Reproduce both engine phases after building:

```sh
MOBILE_TEST_ENGINES=chromium,webkit npm run test:production
```

CI installs Chromium and WebKit and enables both engines with a 30-minute job limit. The runner's mobile-script deadline defaults to **900,000 ms** for CI headroom and can be overridden with `PRODUCTION_MOBILE_TIMEOUT_MS`. The standalone suite is `npm run test:ui:mobile`, targeting a loopback server through `MOBILE_TEST_BASE_URL`; it refuses hosted endpoints. `WEBKIT_EXECUTABLE_PATH` can select a compatible locally installed launcher; normal CI uses Playwright's official browser installation.

Before real publication, complete the company/privacy details and service configuration, then verify actual HTTPS, inquiry persistence, authorized admin behavior and physical-device interaction using [RELEASE.md](RELEASE.md).
