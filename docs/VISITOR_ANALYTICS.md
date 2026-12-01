# Visitor analytics

This extends GAS Minerali's existing reporting with the same separation used by OnlyWorld: website visitors, page views, acquisition and engagement have different meanings.

- A visitor is a random browser identifier per domain, stored locally for up to 90 days. Different domains, devices and cleared storage count separately. The all-market total counts `(site_id, visitor_id)` pairs, not identified people.
- A visit uses a separate identifier and expires after 30 minutes without a measured action. Acquisition is retained for that visit instead of turning internal navigation into a new source.
- A page view is one visible public-page navigation. Event IDs make transport retries idempotent. Repeated page loads remain page views.
- Recently active means a measured page/contact action within five minutes. It is not a continuous online-presence heartbeat.
- Multi-page visits have at least two measured page views. Contact clicks and form openings are separate from submitted enquiries.
- Browser automation, common bot user agents, previews, audit URLs, DNT/GPC and signed-in administrator browsers are excluded. Administrators also receive a persistent internal-traffic exclusion on that domain. Available Cloudflare bot signals add server-side filtering. These are heuristics, not proof that every remaining browser is human.
- Source names distinguish Google, Bing, DuckDuckGo, LinkedIn, Facebook, Instagram, WhatsApp, email and AI referrals. Paid campaign tags are separate from channel attribution. Only bounded campaign labels are retained, without arbitrary referrer URLs or click-ID values.
- Country is copied from trusted Cloudflare request metadata. The Worker removes any incoming country override before passing the request to intake. Unknown locations remain unknown.
- `?analytics=off` stores an opt-out; `?analytics=on` clears it. Privacy preferences continue to override opt-in. Clearing local storage resets browser identity and preferences.

## History and business results

The original `pet_page_events` rows remain separate, labelled as historical page counts. They cannot supply visitor or visit identities and are never backfilled with invented identifiers.

`pet_admin_dashboard_v2` is admin-only. Its visitor/visit/view metrics come from `pet_traffic_events`, not old counts. Its enquiry and subscriber totals exclude rows explicitly marked `is_test`. The two known deployment enquiries are marked using their exact company labels and technical-test notes; their records are retained.

## Release and validation

Apply `20261130162000_pet_visitor_analytics.sql` before promoting the new Worker. The change is additive, and the old recording/reporting functions remain available to the prior release. Build and upload through the existing manual Cloudflare Builds pipeline, then promote only the tested version. There are no domain or DNS changes.

Unit tests cover browser/session reuse, expiry, source retention, campaign classification, privacy/admin exclusions, intake filters and trusted edge country. Database tests cover distinct browsers versus sessions, retry deduplication, contact clicks, date/market filters, retention, anonymous/non-admin isolation and legacy history. The admin browser fixture covers responsive dashboards, range/market changes, CSV export and failure states.

## Attribution review — 1 December 2026

Google web and local-domain referrers are recognised without UTM tags. The Android Google app referrer is also recognised. Google Ads identifiers (`gclid`, `dclid`, `wbraid`, `gbraid`) identify paid traffic without retaining their values. A newly identifiable source upgrades an active direct/unknown session while retaining its browser/session identity; subsequent internal navigation retains that source.

The dashboard labels missing attribution as “Neposredno / neznan vir”. This includes requests whose source was suppressed, not just typed URLs. Existing records contain only the classified source, so no historical direct visits can honestly be reassigned to Google. One page view per browser/session, geographic mismatch and absent contact actions suggest low-quality or automated traffic but do not prove that an individual visit is a bot.

Google's documented referrer patterns and limitations: https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic/
