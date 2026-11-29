# Weekly PET availability and admin analytics

The weekly availability form is separate from commercial enquiries and appears above the footer on public pages. Each market uses its native copy, including the consent text, success/error states and unsubscribe page. It asks for an email address and a separate unchecked consent checkbox. Existing enquiry contacts are never added automatically.

## Subscriber handling

Subscribers are stored in the dedicated GAS Supabase project in `pet_newsletter_subscribers`. An address is normalized and deduplicated across markets. The original market/language, consent version and timestamp are retained. Repeat requests do not transfer an address, rotate its unsubscribe token, or reactivate an unsubscribed address. A fresh verified consent must be handled separately to resubscribe a suppressed address.

Anonymous users can submit a bounded, validated signup or an unsubscribe capability token. They cannot list subscribers, read tokens or modify subscription records directly. The existing administrator role and row-level security protect list/export access. Administrators can unsubscribe a contact, but cannot edit consent records through the browser.

The admin's Weekly availability screen provides market/status/search filters, pagination and an export of active subscribers for the selected market/search. Export before each campaign to get a fresh suppression-aware list. CSV exports contain email, market, language, consent timestamp and an individual `unsubscribe_url`. Each recipient's email must contain their own link. The capability is in the fragment so it is not sent in an HTTP page URL; opening/scanning the GET does not unsubscribe. The recipient confirms the explicit POST action. CSV cells are quoted and formula-like cells are neutralized for spreadsheet safety.

**This release collects and manages signups; it does not send email or schedule campaigns.** Weekly content must be prepared from confirmed available PET flakes/regrind. No sender service, invented inventory or automatic bulk send is configured. Single opt-in records consent; ownership of the mailbox is not independently verified by an email confirmation.

## Admin structure and metrics

Reference reviewed: `juresavron/onlyworld` at `9cb145f4b944a223c928c3acc9d285f2251a1678`, specifically its sidebar, top bar, site switcher, overview, analytics views and traffic components. GAS adapts the shared navigation, native market selector, period controls, cards, charts and explicit error states. Onlyworld data, credentials and unrelated operations are not copied.

The GAS portal has Overview, Analytics, Inbox and Weekly availability screens. A shared market selector scopes reports and subscriber/inquiry lists. Reports support 7/28/90-day periods, Ljubljana day boundaries, daily page-view/inquiry/signup counts, source/device/page/market breakdowns, current active subscribers and current open inquiries. Chart values are available in a data table. Failed queries are shown as errors rather than fabricated zeros.

Page measurement starts with this release. It counts views, not unique visitors or Google Search Console clicks. No cookie, browser-storage visitor ID, IP address, full referrer or URL parameter is stored in page events. Only fixed page/source/device categories and a per-event random nonce are accepted by the database. Known browser bots, automation, hidden pages and DNT/GPC preferences are excluded by the client. `audit=1` also excludes internal reviews. Counts remain approximate and can be reduced by blocking or disabled scripts. Raw events older than 90 days are removed during subsequent collection; reports cover at most 90 days.

## Verification

`npm test` covers API consent, host binding, malformed requests, honest error states and fixed event dimensions. `npm run test:db` runs the actual migrations in isolated PostgreSQL/PGlite, including suppression, token immutability, anonymous/non-admin denial, admin reporting and rate limits. The production browser runner includes the newsletter flow in all nine markets at four widths, existing mobile/inquiry checks, and the admin overview/menu/market/range/subscriber/export/access-loss regressions with isolated local backend fixtures. These tests do not send campaign email or create hosted subscriptions.

Database advisors intentionally flag the narrowly exposed anonymous intake functions as SECURITY DEFINER. Their public operation is deliberate; they validate/bound input and return no private list data. The admin reporting function explicitly verifies the existing administrator role. RLS remains enabled on both new tables.
