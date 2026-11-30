# Cloudflare preparation and release

The accepted setup is **one Cloudflare Worker, one protected admin portal and one dedicated Supabase project**. Nine market domains are selected; international English remains an optional tenth market. Each selected market uses its own `.eu` domain and native page paths. The company remains Gas minerali d.o.o.; separate domains do not imply separate local offices.

## Current state and proposed names

On 29 November 2026, the user reported adding all nine selected market domains to Cloudflare. The selected map is recorded in `config/markets.selected.json`; the broader naming proposal remains in `config/markets.proposed.json`. A Git-ignored `.env.production.local` now supplies those nine domains to local production-mode preparation, alongside the confirmed legal name. The optional `global` domain is excluded. The public map file is not loaded automatically in another checkout or CI: configure `VITE_MARKET_DOMAINS` with its JSON there.

Cloudflare account access, zone status, registration ownership and binding/TLS readiness are not established by that local configuration. Public DNS checks are recorded separately; they do not authenticate the account or publish the website.

Public DNS check on 29 November 2026: Google and Cloudflare DNS-over-HTTPS both returned `ivy.ns.cloudflare.com` and `nikon.ns.cloudflare.com` for all nine selected domains. Delegation is therefore publicly visible at Cloudflare. HTTPS root requests failed at this environment's proxy tunnel before an origin response, so those requests establish no live TLS or application status. The local report is `test-results/cloudflare-domains-current.json`. Authenticated zone status, account membership and Worker bindings remain to be verified.

| Market id | Selected domain |
| --- | --- |
| `si` | `petplastika-si.eu` |
| `it` | `petplastica-it.eu` |
| `hu` | `petmuanyag-hu.eu` |
| `hr` | `petplastika-hr.eu` |
| `cz` | `petplast-cz.eu` |
| `sk` | `petplast-sk.eu` |
| `rs` | `petplastika-rs.eu` |
| `at` | `petkunststoff-at.eu` |
| `de` | `petkunststoff-de.eu` |
| `global` | Optional proposal `petplastic.eu`; not selected or configured |

UK is optional and is not a configured market. Its later addition would require a real market/domain decision and appropriate English UK configuration, not an alias that silently changes the international market.

Live release still requires Cloudflare zone/account verification and deployment authorization, dedicated Supabase settings, business address and privacy email. The confirmed legal name alone does not complete the business profile. No Cloudflare API token or account id is configured in the execution environment, so account authorization has not been verified.

## 1. Acquire domains and prepare DNS

Check availability, registration eligibility and ownership through the chosen registrar. Registration may remain with an external registrar; Cloudflare DNS does not require that the TLD be registered through Cloudflare Registrar.

For each purchased domain:

1. Add the owned domain to the intended Cloudflare account and choose the required DNS setup.
2. Review imported/existing records against the registrar or current DNS provider. Preserve required mail, verification and other service records. Resolve apex/`www` conflicts deliberately; do not blindly delete records or reuse another project's DNS-cleanup scripts.
3. If using Cloudflare's authoritative nameservers, set the exact assigned nameservers at the registrar and wait for the zone to become active. Keep a record of the previous DNS configuration and the responsible operator.
4. Add the actual hostname to `VITE_MARKET_DOMAINS` for its supported market id and align the corresponding `sites.domain` database value. Unpurchased/unready proposals stay outside the active map.

One Worker serves every selected market. The generated Worker custom-domain configuration covers the canonical apex host and its intended `www` alias. Cloudflare must provision valid TLS for both. The application redirects the alias to the market's canonical hostname; verify this on HTTPS after attachment. DNS conflicts or certificate provisioning are external prerequisites, not errors to bypass by deleting unrelated records.

## 2. Complete application and provider settings

Before `cloudflare:prepare`, supply the production settings described in `.env.example` and [RELEASE.md](RELEASE.md):

- The actual owned market-domain mapping.
- The dedicated Gas Minerali Supabase HTTPS URL and public publishable key; apply all unapplied migrations through **004** and provision staff access explicitly.
- Actual controller address and a monitored privacy email, alongside the confirmed legal name.

Review provider region/processing/transfer arrangements, retention/deletion operations and backups before live inquiry collection. GAS purchases PET flakes, preform regrind and intact preforms; only flakes and regrind are offered to buyers. `VITE_` settings are public build inputs; never put Cloudflare API tokens or Supabase private/service-role keys there or in Git. Rebuild when public production settings change.

## 3. Cloudflare authorization

For the current **custom-domain-only** deployment, use a revocable token with **Account → Workers Scripts → Edit**, plus **Zone → Zone → Read** and **Zone → DNS → Read** scoped to the intended account and purchased zones. The read permissions support the mandatory collision checks. DNS Write and ordinary Workers Routes Edit are not required for this path; introducing pattern routes would require a separate permission review. The [Custom Domains API](https://developers.cloudflare.com/api/resources/workers/subresources/domains/methods/update/) uses the Workers Scripts write permission. Avoid a Global API Key or unrelated account access. Set `CLOUDFLARE_API_TOKEN` securely and the verified 32-hex `CLOUDFLARE_ACCOUNT_ID` for the target account.

A noninteractive read-only authorization check is:

```sh
XDG_CONFIG_HOME="$PWD/.wrangler/config" WRANGLER_LOG_PATH="$PWD/.wrangler/logs" CI=true WRANGLER_SEND_METRICS=false npx --no-install wrangler whoami --json
```

Run it only with the existing authorised environment. If the token is absent or rejected, record the blocker; this preparation does not launch `wrangler login` or a browser OAuth flow. Token presence alone does not establish permission for every selected zone. Do not print token values, embed them in command arguments, or commit env files.

## 4. Review commands and their effects

| Command | Effect |
| --- | --- |
| `npm run cloudflare:check` | Fresh Worker build plus a **local Wrangler dry-run bundle**, even with incomplete production settings. No Cloudflare account or token is required; it does not upload or publish. |
| `npm run cloudflare:prepare` | Requires complete production application settings, then builds/typechecks, generates the reviewable deployment configuration and runs the local dry-run bundle. Account id/auth may remain absent for inspection. Passing does not prove ownership, hosted database receipt or authorization. |
| `npm run cloudflare:preview` | Runs the existing **local** built-Worker preview. Use the configured local port/Cloud preview connection; it is not a Cloudflare-hosted preview URL. |
| `npm run cloudflare:deploy` | Requires the real environment token and target account id, performs fresh preparation and mandatory remote conflict checks, then **publishes live**. This command has not been executed during preparation. |

Review the configuration and artifact paths printed by the commands before authorising release. Only actual configured domains belong in the generated live routes. A dry run or local preview does not create a hosted deployment, DNS records, TLS certificates or a public Cloudflare URL. A Cloudflare-hosted preview requires an explicit external upload/publish operation; no such URL is claimed here.

### Live custom-domain conflict checks

Wrangler’s noninteractive custom-domain publish path enables DNS/origin override behavior. The deployment wrapper therefore requires fresh read-only checks before publishing: reject a hostname attached to another Worker and reject an ordinary conflicting A, AAAA or CNAME record. It does not delete another service’s DNS records. Existing MX/TXT records at the apex are preserved and are not treated as ordinary address-record conflicts.

The configured domain list is also a replacement set for this Worker's bindings. If an existing production binding for this Worker is absent from the proposed plan, publication stops rather than silently detaching that domain. Retiring or migrating an existing binding needs a deliberate operator review.

Wrangler `--strict` guards deployment-configuration conflicts; it is not a DNS ownership check or a guarantee against DNS replacement. The remote checks and strict mode cannot eliminate a change between inspection and publication. An operator must still review the current target zones and records before dispatching CI, and stop if ownership or conflicts remain unresolved. No remote verification or publication is claimed while authorization is missing.

The verifier deliberately rejects ordinary A/AAAA/CNAME records even when an existing custom-domain binding names this Worker. Cloudflare-managed records are not exempted using undocumented metadata. If the account's DNS API represents its managed Worker record as an ordinary address record, the automated update will stop for manual investigation. The actual account representation and repeat-deployment behavior must be checked during hosted acceptance; do not remove a functioning managed record merely to make the check pass.

The GitHub release workflow is manually dispatched and targets a `production` environment after the verification workflow. The repository owner must configure that environment’s protection rules, production variables and Cloudflare secret before use. It does not deploy automatically on pushes. Review the exact ref/account/domains before dispatch. Creating workflow files does not mean GitHub Actions has run or that release authorization exists.

In GitHub repository **Settings → Environments → production**, configure:

- Secret: `CLOUDFLARE_API_TOKEN`.
- Variables: `CLOUDFLARE_ACCOUNT_ID`, `VITE_MARKET_DOMAINS`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_COMPANY_LEGAL_NAME`, `VITE_COMPANY_ADDRESS`, `VITE_PRIVACY_EMAIL`.

The domain map variable must be actual JSON containing only purchased, active domains. Use the **Deploy Gas Minerali to Cloudflare** workflow from **Actions**, selecting `main`. Its verification job uses an isolated empty configuration; the deploy job then rebuilds with the production environment's actual values. Missing settings stop publication before account changes. Local `cloudflare:deploy` also reads its API token from the process environment, not from a public build variable or a committed file.

## 5. Hosted acceptance and rollback

Once the external prerequisites are supplied and an authorised operator publishes, verify every actual domain's HTTPS, canonical redirects, native content, hreflang, robots and sitemap. Verify one clearly labelled seller offer and buyer inquiry reach the correct hosted admin market and that authorised status updates work; confirm anonymous/non-admin access remains denied. Preview hosts stay noindex. Neither local dry runs nor mocked browser tests prove hosted authentication or persistence.

Follow [RELEASE.md](RELEASE.md) for acceptance, monitoring and rollback. Retain a tested Worker/configuration version compatible with the applied database schema. Preserve business records; an application rollback must not drop the database or rerun its baseline. No domain purchase, DNS write, deployment, Auth invitation or hosted inquiry is performed by this guide.

## Local preparation evidence — 29 November 2026

- `npm run cloudflare:check` passed: fresh client/Worker build, TypeScript and Wrangler's local upload-bundle dry run.
- A separate synthetic fixture with ten markets and twenty exact custom-domain bindings passed an actual Wrangler dry run against the built Worker/assets. Its ignored files are under `.wrangler/check`; they are not production settings or evidence of domain ownership.
- `npm test` passed **128 tests across 11 files**, including configuration generation, command publication boundaries and 19 mocked remote-conflict tests.
- Workflow YAML and the reusable verification/manual-main-only release structure were checked locally. GitHub Actions has not executed this preparation.
- The read-only Wrangler identity check reported **not authenticated**. No live account/DNS inspection or publication occurred.
- The latest selected-domain preflight accepts the nine-market map and confirmed legal name. It correctly stops for four remaining application settings: Supabase URL/public key, controller address and privacy email. Cloudflare token/account id are also absent. Production release artifacts remain gated until real settings are supplied.
