# Supabase and the internal portal

Gas Minerali adapts Onlyworld's tenant-first Supabase architecture: one `sites` directory, `site_id` on business records, Supabase Auth, manually assigned staff roles, and a shared admin inbox. It uses a separate database. No Onlyworld connection settings, accounts, or business data are included.

Gas Minerali buys and sells **PET flakes** (`flakes`) and **ground PET preforms** (`regrind`). It also **buys intact PET preforms** (`preforms`) from suppliers: that material is accepted only with `role: 'sell'` (the visitor offers material to Gas Minerali). Requests with `role: 'buy'` cannot select intact preforms and are rejected by both the API and the database intake RPC. Historical intact-preform records remain unchanged and readable by authorized admins; no migration deletes or converts them.

## Connect a dedicated project

1. Create a dedicated Supabase project for Gas Minerali.
2. Apply every SQL file in `supabase/migrations/` in filename order through the project's SQL editor or your migration workflow. The `001` baseline is for a fresh Gas Minerali project, not an existing Onlyworld database. If the Gas Minerali baseline is already installed, apply every remaining unapplied migration through `004` in filename order before deploying the updated application. `002` preserves existing quantities and statuses while adding trade details; `003` hardens public payload validation and adds idempotent request handling through an optional `_request_id` UUID. `004` accepts intact-preform offers from suppliers while rejecting buyer-role requests for that material; it preserves the hardened validation, quotas, and idempotency contract. Two-argument RPC callers remain supported. Record applied migrations and take a recoverable backup before changing an existing project; do not blindly rerun the baseline.
3. Configure these public project settings in the environment or an ignored `.env.local` file:

   ```dotenv
   VITE_SUPABASE_URL=
   VITE_SUPABASE_PUBLISHABLE_KEY=
   ```

   Use the project's URL and **publishable** key from Supabase project settings. Never put a service-role/secret key in a `VITE_` variable. This application does not require a service-role key.

4. Restart development after changing the variables. Set them before building a deployment: the browser's `VITE_` configuration is embedded at build time. The API also accepts runtime `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; these must identify the same project as the browser settings.

Without this configuration, valid form submissions return HTTP 503 and are not recorded. The admin portal displays its setup state. There are no sample inquiries or default staff credentials.

## Grant operator access

Keep staff provisioning invite-only: disable public Auth signup and create or invite the operator through **Supabase Auth → Users**, then obtain the new user's UUID. Configure the approved production origins and `/admin` return URLs in Supabase Auth, and verify invitation/password setup through the project’s configured account flow; the app does not provide a public signup wizard. Using the SQL editor as the project owner, grant that user the admin role:

```sql
insert into public.user_roles (user_id, role)
values ('<auth-user-uuid>'::uuid, 'admin')
on conflict do nothing;
```

The operator can then sign in at `/admin` with their email and password. There is no public administrator signup or automatic first-user/owner-email grant. One admin team can filter inquiries across all configured sites.

## Markets and domains

The baseline seeds `si`, `it`, `hu`, `hr`, `cz`, `sk`, `rs`, `at`, `de`, and `global`, matching `src/tenants`. Their domains start as `null`; no domains are invented or activated by the migration. Configure actual hostnames using `VITE_MARKET_DOMAINS` as described in the main README, and update the matching `sites.domain` rows when those domains are connected. The request hostname determines the record's `site_id`; the form's country is the partner's location and can differ from that market.

## Data flow and access

- Forms post to the same-origin `/api/inquiries` route. It resolves the market, validates the payload and size, then calls `submit_pet_inquiry` with the dedicated project's publishable key.
- The database repeats validation, limits public submission bursts, and inserts records with status `new`. Public users can submit through the RPC but cannot read or write the inquiry table directly.
- Authenticated accounts without an admin role cannot see inquiries. Admins can read and filter the inbox; the application grants updates only to the `status` column (`new`, `contacted`, `closed`).
- Contact information is not saved in browser storage. Supabase stores the operator's authentication session in `localStorage` using its standard browser client.

## Quantities and trade details

Seller offers optionally accept up to four material photos (JPEG, PNG or WebP)
and one technical data sheet (PDF or one of those image formats), up to 5 MiB per
file and 20 MiB combined. Apply both `20261203093449_pet_inquiry_attachments.sql`
and `20261203094211_attachment_storage_probe.sql` before deploying this UI.
The private `pet-inquiry-attachments` bucket is insert-only for an unguessable,
reserved object path. Reservation requires both the seller inquiry reference and
its idempotency key and expires after 24 hours. Neither reference alone grants
read access. Only the existing administrator role can read metadata or download
files. No service-role key is used by the app.

The form keeps selected files in memory, confirms the actual stored objects
before showing its final receipt, and reuses the same inquiry and reservations
on unchanged retries. An interrupted upload leaves the received offer in the
inbox with a pending attachment indicator. File removal and retention operations
must remove the corresponding Storage objects through the Storage API as well as
the inquiry records; SQL row deletion alone does not delete stored bytes.

The inquiry API and `submit_pet_inquiry` RPC accept `quantityTonnes` as a positive number up to 1,000,000. `frequency` is `one-off`, `recurring`, or `to-confirm`; it defaults to `to-confirm` for new-format requests. Optional `location` (seller loading point or buyer delivery destination) and `timing` (availability or required timing) accept up to 200 characters each. These details appear in the admin inbox without assuming every transaction is monthly.

For compatibility with earlier clients, `monthlyTonnes` is accepted only when the `quantityTonnes` key is absent, with frequency defaulting to `recurring`. A present invalid or null canonical quantity is rejected rather than replaced by a legacy value. An explicitly supplied valid frequency takes precedence over either default. Successful intake still returns HTTP 201 with `{ "id": "<inquiry-uuid>" }`.

## Validation

```sh
npm run test:db
npm run typecheck
npm run build
```

The database suite executes all actual migrations in local PGlite/PostgreSQL and checks seller/buyer intake, supplier-only intact-preform offers, buyer-role preform rejection, idempotent preform retries, one-off and recurring quantities, unknown frequency, legacy compatibility and data preservation, invalid payloads, anonymous and non-admin restrictions, admin site filtering, status-only updates, controlled initial status, and rate limits. It does not connect to a hosted Supabase project or verify its Auth/deployment configuration.

After connecting a real project, verify one clearly identified test submission from a public form, sign in as the provisioned operator, find it in the correct market, and change its status. Hosted authentication and end-to-end persistence remain unverified until that check succeeds.


Production readiness also requires the business identity and privacy settings from `.env.example`. See [the release runbook](RELEASE.md) for provider agreements/region, retention and deletion operations, backups, monitoring, hosted acceptance and rollback. Local test results do not establish those external prerequisites.
