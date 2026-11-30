// Runs the real migration against isolated PostgreSQL in WASM. No hosted project,
// account, credential, or production data is used by this workflow test.
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

const adminId = '00000000-0000-0000-0000-000000000001';
const userId = '00000000-0000-0000-0000-000000000002';
const supplier = {
  role: 'sell',
  company: 'Workflow PET Supplier',
  contactName: 'Test Supplier',
  email: 'supplier@example.invalid',
  country: 'IT',
  material: 'flakes',
  monthlyTonnes: 20,
  color: 'clear',
  application: 'bottler',
  notes: 'A test offer of PET flakes for further processing.',
  language: 'it',
};
const buyer = {
  ...supplier,
  role: 'buy',
  company: 'Workflow PET Buyer',
  contactName: 'Test Buyer',
  email: 'buyer@example.invalid',
  country: 'DE',
  application: 'strapping',
  language: 'de',
};

async function applyMigrations(db, after = '', through = '') {
  const directory = new URL('../supabase/migrations/', import.meta.url);
  const names = (await readdir(directory)).filter(name => name.endsWith('.sql') && name > after && (!through || name <= through)).sort();
  assert.ok(names.length > 0, 'Exercise actual application migrations');
  for (const name of names) await db.exec(await readFile(new URL(name, directory), 'utf8'));
}

test('PET intake and admin workflows enforce PostgreSQL permissions', async t => {
  const db = new PGlite();
  t.after(() => db.close());

  // The Supabase-managed auth schema and roles are the only test fixtures.
  // All public application tables, functions, and policies come from the migration.
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('test.uid', true), '')::uuid
    $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    insert into auth.users(id) values ('${adminId}'), ('${userId}');
  `);
  await applyMigrations(db);
  await db.query('insert into public.user_roles(user_id, role) values ($1, $2)', [adminId, 'admin']);

  const submit = async (site, payload) => {
    const result = await db.query('select public.submit_pet_inquiry($1, $2::jsonb) as id', [site, JSON.stringify(payload)]);
    return result.rows[0].id;
  };
  const asRole = async (role, id = '') => {
    await db.exec('reset role');
    await db.query("select set_config('test.uid', $1, false)", [id]);
    // Role names are fixed test constants, never user-controlled SQL.
    await db.exec(`set role ${role}`);
  };

  let sellerInquiry;
  let buyerInquiry;
  await t.test('anonymous suppliers and buyers can submit to their local sites', async () => {
    await asRole('anon');
    sellerInquiry = await submit('it', supplier);
    buyerInquiry = await submit('de', buyer);
    assert.match(sellerInquiry, /^[0-9a-f-]{36}$/i);
    assert.match(buyerInquiry, /^[0-9a-f-]{36}$/i);
    assert.notEqual(sellerInquiry, buyerInquiry);
  });

  await t.test('public intake rejects malformed contact details, quantities, roles, and sites', async () => {
    await asRole('anon');
    for (const override of [
      { company: '' },
      { contactName: '' },
      { email: 'not-an-email' },
      { monthlyTonnes: -2 },
      { monthlyTonnes: 0 },
      { role: 'admin' },
      { application: 'strapping' },
      { material: 'unsupported' },
    ]) {
      await assert.rejects(() => submit('it', { ...supplier, ...override }), `Invalid ${Object.keys(override)[0]} must be rejected`);
    }
    await assert.rejects(() => submit('unknown-country', supplier), 'Only configured sites may receive inquiries');
  });

  await t.test('anonymous visitors cannot read or directly write private inquiries', async () => {
    await asRole('anon');
    await assert.rejects(() => db.query('select * from public.pet_inquiries'), /permission denied|row.level security/i);
    await assert.rejects(() => db.query('update public.pet_inquiries set status=$1 where id=$2', ['closed', sellerInquiry]), /permission denied|row.level security/i);
    await assert.rejects(() => db.query(`
      insert into public.pet_inquiries(site_id, role, company, contact_name, email, country, material, quantity_tonnes, color, application, language)
      values ('it', 'sell', 'Direct insert', 'Caller', 'caller@example.invalid', 'IT', 'flakes', 12, 'clear', 'bottler', 'it')
    `), /permission denied|row.level security/i);
  });

  await t.test('an authenticated account without admin role cannot see or change submissions', async () => {
    await asRole('authenticated', userId);
    const records = await db.query('select * from public.pet_inquiries');
    assert.equal(records.rows.length, 0, 'RLS must hide all contacts from non-admin accounts');
    const changes = await db.query('update public.pet_inquiries set status=$1 where id=$2 returning id', ['closed', sellerInquiry]);
    assert.equal(changes.rows.length, 0, 'Non-admin accounts must not update inquiries');
    await assert.rejects(() => db.query('insert into public.user_roles(user_id, role) values ($1, $2)', [userId, 'admin']), /permission denied|row.level security/i);
  });

  await t.test('an admin sees both workflows and can filter by local site', async () => {
    await asRole('authenticated', adminId);
    const records = await db.query('select * from public.pet_inquiries order by site_id');
    assert.equal(records.rows.length, 2, 'Rejected submissions must not enter the admin inbox');
    const italian = await db.query('select * from public.pet_inquiries where site_id=$1', ['it']);
    const german = await db.query('select * from public.pet_inquiries where site_id=$1', ['de']);
    assert.equal(italian.rows.length, 1);
    assert.equal(german.rows.length, 1);
    assert.equal(italian.rows[0].role, 'sell');
    assert.equal(german.rows[0].role, 'buy');
    assert.equal(italian.rows[0].email, supplier.email);
    assert.equal(german.rows[0].application, buyer.application);
    assert.equal(italian.rows[0].status, 'new');
    assert.equal(Number(italian.rows[0].quantity_tonnes), supplier.monthlyTonnes, 'Legacy payload quantity must be retained');
    assert.equal(italian.rows[0].frequency, 'recurring', 'Legacy monthly quantities retain their recurring meaning');
  });

  await t.test('admins can manage workflow status and invalid status values are rejected', async () => {
    await asRole('authenticated', adminId);
    const changed = await db.query('update public.pet_inquiries set status=$1 where id=$2 returning status', ['contacted', sellerInquiry]);
    assert.equal(changed.rows[0].status, 'contacted');
    await assert.rejects(() => db.query('update public.pet_inquiries set status=$1 where id=$2', ['published', sellerInquiry]));
    const current = await db.query('select status from public.pet_inquiries where id=$1', [sellerInquiry]);
    assert.equal(current.rows[0].status, 'contacted');
    await assert.rejects(() => db.query('update public.pet_inquiries set email=$1 where id=$2', ['changed@example.invalid', sellerInquiry]), /permission denied/i);
  });

  await t.test('public submissions cannot preselect an internal closed status', async () => {
    await asRole('anon');
    let id;
    try {
      id = await submit('it', { ...supplier, status: 'closed' });
    } catch {
      // Rejecting an internal-only payload field is also a safe outcome.
      return;
    }
    await asRole('authenticated', adminId);
    const result = await db.query('select status from public.pet_inquiries where id=$1', [id]);
    assert.equal(result.rows[0].status, 'new', 'Only the admin workflow may change submission status');
  });

  await t.test('quantity can describe a one-off batch, recurring supply, or frequency to confirm', async () => {
    const { monthlyTonnes: _legacyQuantity, ...currentSupplier } = supplier;
    const examples = [
      { frequency: 'one-off', quantityTonnes: 24, location: '  Trieste  ', timing: '  Available next week  ' },
      { frequency: 'recurring', quantityTonnes: 40 },
      { frequency: 'to-confirm', quantityTonnes: 16.5, location: null, timing: null },
      { quantityTonnes: 8 },
    ];
    for (const [index, details] of examples.entries()) {
      await asRole('anon');
      const id = await submit('si', { ...currentSupplier, ...details, email: `quantity-${index}@example.invalid` });
      await asRole('authenticated', adminId);
      const result = await db.query('select * from public.pet_inquiries where id=$1', [id]);
      assert.equal(result.rows.length, 1);
      const inquiry = result.rows[0];
      assert.equal(Number(inquiry.quantity_tonnes), details.quantityTonnes);
      assert.equal(inquiry.frequency, details.frequency ?? 'to-confirm');
      assert.equal(inquiry.location, details.location?.trim() ?? '');
      assert.equal(inquiry.timing, details.timing?.trim() ?? '');
    }
  });

  await t.test('new quantity takes precedence and explicit frequency works with legacy clients', async () => {
    await asRole('anon');
    const preferredId = await submit('si', { ...supplier, email: 'preferred-quantity@example.invalid', quantityTonnes: 7.5, frequency: 'one-off' });
    const legacyId = await submit('si', { ...supplier, email: 'legacy-frequency@example.invalid', frequency: 'to-confirm' });
    await asRole('authenticated', adminId);
    const preferred = (await db.query('select quantity_tonnes, frequency from public.pet_inquiries where id=$1', [preferredId])).rows[0];
    const legacy = (await db.query('select quantity_tonnes, frequency from public.pet_inquiries where id=$1', [legacyId])).rows[0];
    assert.equal(Number(preferred.quantity_tonnes), 7.5, 'quantityTonnes must override an older monthlyTonnes value');
    assert.equal(preferred.frequency, 'one-off');
    assert.equal(Number(legacy.quantity_tonnes), supplier.monthlyTonnes);
    assert.equal(legacy.frequency, 'to-confirm', 'A legacy format must respect an explicitly chosen frequency');
  });

  await t.test('invalid trade details and an explicitly null quantity cannot use a legacy fallback', async () => {
    await asRole('anon');
    for (const override of [
      { quantityTonnes: -1 },
      { quantityTonnes: 0 },
      { quantityTonnes: null },
      { frequency: 'daily' },
      { frequency: null },
      { location: 'x'.repeat(201) },
      { timing: 'x'.repeat(201) },
    ]) {
      await assert.rejects(() => submit('si', { ...supplier, ...override, email: 'invalid-trade@example.invalid' }), `Invalid ${Object.keys(override)[0]} must be rejected even when legacy quantity exists`);
    }
  });

  await t.test('preform regrind is accepted alongside PET flakes', async () => {
    await asRole('anon');
    const id = await submit('si', { ...supplier, email: 'regrind@example.invalid', material: 'regrind', quantityTonnes: 12, frequency: 'one-off' });
    await asRole('authenticated', adminId);
    const inquiry = (await db.query('select material, quantity_tonnes from public.pet_inquiries where id=$1', [id])).rows[0];
    assert.equal(inquiry.material, 'regrind');
    assert.equal(Number(inquiry.quantity_tonnes), 12);
  });

  await t.test('intact preforms are accepted only as supplier offers', async () => {
    await asRole('anon');
    const id = await submit('si', {
      ...supplier, email: 'preform-offer@example.invalid', material: 'preforms',
      application: 'preform-manufacturer', quantityTonnes: 8, frequency: 'one-off',
    });
    await assert.rejects(() => submit('si', {
      ...buyer, email: 'preform-buyer@example.invalid', material: 'preforms',
    }), /Invalid inquiry/, 'Direct anonymous RPC must reject buyer-role intact preforms');
    await asRole('authenticated', adminId);
    const inquiry = (await db.query('select role, material, application, status from public.pet_inquiries where id=$1', [id])).rows[0];
    assert.deepEqual(inquiry, { role: 'sell', material: 'preforms', application: 'preform-manufacturer', status: 'new' });
    assert.equal((await db.query('select id from public.pet_inquiries where email=$1', ['preform-buyer@example.invalid'])).rows.length, 0);
  });

  await t.test('repeated intake is limited without exposing earlier contact data', async () => {
    await asRole('anon');
    const repeat = { ...supplier, email: 'repeat@example.invalid' };
    for (let index = 0; index < 3; index++) await submit('hr', repeat);
    await assert.rejects(() => submit('hr', repeat), /rate_limited/i);
    await assert.rejects(() => db.query('select email from public.pet_inquiries'), /permission denied/i);
  });
});

test('the trade-detail migration preserves existing monthly inquiries and workflow state', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('test.uid', true), '')::uuid
    $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  await db.exec(await readFile(new URL('../supabase/migrations/202611270001_gasminerali_baseline.sql', import.meta.url), 'utf8'));
  const original = (await db.query(`
    insert into public.pet_inquiries
      (site_id, role, company, contact_name, email, country, material, monthly_tonnes, color, application, language, status)
    values ('it', 'sell', 'Existing PET Company', 'Existing Contact', 'existing@example.invalid', 'IT', 'flakes', 32.25, 'clear', 'bottler', 'it', 'contacted')
    returning id, created_at, updated_at
  `)).rows[0];
  const historicalPreforms = (await db.query(`
    insert into public.pet_inquiries
      (site_id, role, company, contact_name, email, country, material, monthly_tonnes, color, application, language, status)
    values ('it', 'sell', 'Historical PET Company', 'Historical Contact', 'historical@example.invalid', 'IT', 'preforms', 11.5, 'clear', 'preform-manufacturer', 'it', 'closed')
    returning *
  `)).rows[0];
  await applyMigrations(db, '202611270001_gasminerali_baseline.sql');
  const upgraded = (await db.query('select * from public.pet_inquiries where id=$1', [original.id])).rows[0];
  assert.equal(Number(upgraded.quantity_tonnes), 32.25);
  assert.equal(upgraded.frequency, 'recurring');
  assert.equal(upgraded.location, '');
  assert.equal(upgraded.timing, '');
  assert.equal(upgraded.status, 'contacted');
  assert.equal(upgraded.email, 'existing@example.invalid');
  assert.deepEqual(upgraded.created_at, original.created_at);
  assert.deepEqual(upgraded.updated_at, original.updated_at);
  assert.equal(Object.hasOwn(upgraded, 'monthly_tonnes'), false, 'The upgraded schema uses neutral quantity terminology');
  await db.query('insert into auth.users(id) values ($1)', [adminId]);
  await db.query('insert into public.user_roles(user_id, role) values ($1, $2)', [adminId, 'admin']);
  await db.query("select set_config('test.uid', $1, false)", [adminId]);
  await db.exec('set role authenticated');
  const historical = (await db.query('select * from public.pet_inquiries where id=$1', [historicalPreforms.id])).rows[0];
  assert.ok(historical, 'Admins must still be able to read historical intact-preform inquiries');
  assert.equal(historical.material, 'preforms');
  assert.equal(Number(historical.quantity_tonnes), 11.5);
  assert.equal(historical.frequency, 'recurring');
  assert.equal(historical.status, 'closed');
  assert.equal(historical.company, historicalPreforms.company);
  assert.equal(historical.email, historicalPreforms.email);
  assert.deepEqual(historical.created_at, historicalPreforms.created_at);
  assert.deepEqual(historical.updated_at, historicalPreforms.updated_at);
});

test('public intake rejects adversarial data and safely deduplicates retries', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('test.uid', true), '')::uuid
    $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  await applyMigrations(db);
  await db.query('insert into auth.users(id) values ($1)', [adminId]);
  await db.query('insert into public.user_roles(user_id, role) values ($1, $2)', [adminId, 'admin']);

  const submit = async (site, payload, requestId = null) => {
    const result = await db.query('select public.submit_pet_inquiry($1, $2::jsonb, $3::uuid) as id', [site, JSON.stringify(payload), requestId]);
    return result.rows[0].id;
  };
  const asRole = async (role = null, id = '') => {
    await db.exec('reset role');
    await db.query("select set_config('test.uid', $1, false)", [id]);
    if (role) await db.exec(`set role ${role}`);
  };

  await t.test('direct anonymous RPC callers cannot bypass JSON types or normalized required fields', async () => {
    await asRole('anon');
    for (const override of [
      { company: 12 }, { company: { name: 'Not a string' } }, { contactName: ['Some', 'Person'] },
      { email: ['person@example.invalid'] }, { quantityTonnes: '14' }, { monthlyTonnes: '14' },
      { notes: true }, { notes: { text: 'Not a string' } }, { location: {} }, { timing: [] },
      { frequency: false }, { company: '\t\n \u00a0\ufeff' }, { contactName: '\r\n' }, { color: '\t' },
    ]) {
      await assert.rejects(() => submit('it', { ...supplier, ...override }), `Reject malformed ${Object.keys(override)[0]}`);
    }
  });

  await t.test('intake bounds the entire UTF-8 payload, including ignored keys', async () => {
    await asRole('anon');
    await assert.rejects(() => submit('it', { ...supplier, ignored: 'x'.repeat(40_000) }));
    await assert.rejects(() => submit('it', { ...supplier, ignored: 'é'.repeat(17_000) }));
  });

  await t.test('mailbox syntax rejects query-bearing domains without dropping legitimate local parts', async () => {
    await asRole('anon');
    for (const email of [
      'victim@example.invalid?bcc=attacker%40evil.invalid', 'victim@example.invalid#fragment',
      'first..last@example.invalid', '.first@example.invalid', 'last.@example.invalid',
      'person@-bad.example', 'person@bad-.example', `${'a'.repeat(65)}@example.invalid`,
      `person@${'a'.repeat(64)}.invalid`,
    ]) await assert.rejects(() => submit('it', { ...supplier, email }));
    const id = await submit('it', { ...supplier, email: "o'connor+pet@sub-domain.example.invalid" });
    await asRole('authenticated', adminId);
    const row = (await db.query('select email from public.pet_inquiries where id=$1', [id])).rows[0];
    assert.equal(row.email, "o'connor+pet@sub-domain.example.invalid");
  });

  await t.test('normalization trims Unicode edges while preserving multiline business notes', async () => {
    await asRole('anon');
    const id = await submit('it', {
      ...supplier, company: '\u00a0\t Example PET \ufeff', contactName: '\n Contact \r',
      email: '  NORMALIZED@example.invalid ', notes: '\n Line one\n  Line two \n',
    });
    await asRole('authenticated', adminId);
    const row = (await db.query('select company, contact_name, email, notes from public.pet_inquiries where id=$1', [id])).rows[0];
    assert.deepEqual(row, { company: 'Example PET', contact_name: 'Contact', email: 'normalized@example.invalid', notes: 'Line one\n  Line two' });
  });

  await t.test('identical retries return one receipt and changed normalized details conflict', async () => {
    const key = 'de649888-0457-489f-ab1d-fea1f0e74ee7';
    const body = { ...supplier, email: 'deduplicated@example.invalid', quantityTonnes: 2, notes: 'Lot notes' };
    await asRole('anon');
    // PGlite queues one connection. This exercises repeated callers; actual
    // multi-session scheduling is protected by the SQL lock and unique index.
    const receipts = await Promise.all(Array.from({ length: 6 }, () => submit('sk', body, key)));
    assert.equal(new Set(receipts).size, 1);
    const normalized = { ...body, company: `\u00a0${body.company} `, email: ' DEDUPLICATED@example.invalid ', location: null, timing: '', status: 'closed' };
    const raw = JSON.stringify(normalized).replace('"quantityTonnes":2', '"quantityTonnes":2.0');
    const replay = await db.query('select public.submit_pet_inquiry($1, $2::jsonb, $3::uuid) as id', ['sk', raw, key]);
    assert.equal(replay.rows[0].id, receipts[0], 'Semantic numeric equality and harmless normalization must replay');
    await assert.rejects(() => submit('sk', { ...body, quantityTonnes: 3 }, key), /idempotency_conflict/);
    await asRole();
    const rows = await db.query('select id, status from public.pet_inquiries where site_id=$1 and request_id=$2', ['sk', key]);
    assert.deepEqual(rows.rows, [{ id: receipts[0], status: 'new' }]);
  });

  await t.test('idempotency is scoped to the site and receipt replay survives rate limits', async () => {
    const key = '059f70bf-b0e7-4bc8-969e-29306f950e65';
    const body = { ...supplier, email: 'retry-quota@example.invalid', quantityTonnes: 5 };
    await asRole('anon');
    const original = await submit('hr', body, key);
    await submit('hr', body, '5ef7377f-4eb2-4428-9732-f66b8538aad0');
    await submit('hr', body, 'd4202d9c-3539-4b94-b95d-4b84d9dd3fce');
    await assert.rejects(() => submit('hr', body, '244a2aa9-d1c7-40e8-b65e-129b0ca891e1'), /rate_limited/);
    assert.equal(await submit('hr', body, key), original);
    const anotherSite = await submit('de', { ...body, email: 'other-market@example.invalid' }, key);
    assert.notEqual(anotherSite, original, 'Another site must not acknowledge an unrelated existing receipt');
  });

  await t.test('supplier preform retries retain idempotency and material changes conflict', async () => {
    const key = '609e8c78-592d-44af-8c04-0751d4c851de';
    const body = { ...supplier, email: 'preforms-retry@example.invalid', material: 'preforms', application: 'preform-manufacturer' };
    await asRole('anon');
    const original = await submit('cz', body, key);
    assert.equal(await submit('cz', { ...body, material: ' preforms ' }, key), original);
    await assert.rejects(() => submit('cz', { ...body, material: 'regrind' }, key), /idempotency_conflict/);
    await assert.rejects(() => submit('cz', { ...body, role: 'buy', application: 'other' }, key), /Invalid inquiry/);
    await asRole('authenticated', adminId);
    const rows = (await db.query('select id, role, material from public.pet_inquiries where site_id=$1 and request_id=$2', ['cz', key])).rows;
    assert.deepEqual(rows, [{ id: original, role: 'sell', material: 'preforms' }]);
  });

  await t.test('email quotas apply across markets with normalized casing', async () => {
    await asRole('anon');
    await submit('si', { ...supplier, email: 'CROSS-MARKET@example.invalid' });
    await submit('it', { ...supplier, email: ' cross-market@example.invalid ' });
    await submit('de', { ...supplier, email: 'cross-market@example.invalid' });
    await assert.rejects(() => submit('rs', { ...supplier, email: 'cross-market@example.invalid' }), /rate_limited/);
  });

  await t.test('the public per-site burst quota rejects a 31st distinct partner', async () => {
    await asRole('anon');
    for (let index = 0; index < 30; index++) await submit('at', { ...supplier, email: `burst-${index}@example.invalid` });
    await assert.rejects(() => submit('at', { ...supplier, email: 'burst-over-limit@example.invalid' }), /rate_limited/);
  });

  await t.test('receipt metadata stays private and cannot be modified by an operator', async () => {
    await asRole('anon');
    await assert.rejects(() => db.query('select request_id, request_fingerprint from public.pet_inquiries'), /permission denied/);
    await assert.rejects(() => db.query("select public.inquiry_trim('test')"), /permission denied/);
    await asRole('authenticated', adminId);
    await assert.rejects(() => db.query('update public.pet_inquiries set request_id=$1', ['244a2aa9-d1c7-40e8-b65e-129b0ca891e1']), /permission denied/);
  });
});


test('the supplier-preform migration preserves hardened receipts and existing workflow data', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('test.uid', true), '')::uuid
    $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  const previousMigration = '202611290003_harden_public_intake.sql';
  await applyMigrations(db, '', previousMigration);
  const key = '962c310f-a4da-4ed6-bdd0-3f2ca53af5b1';
  const body = { ...supplier, email: 'existing-hardened@example.invalid' };
  await db.exec('set role anon');
  const receipt = (await db.query('select public.submit_pet_inquiry($1, $2::jsonb, $3::uuid) as id', ['it', JSON.stringify(body), key])).rows[0].id;
  await db.exec('reset role');
  await db.query('update public.pet_inquiries set status=$1 where id=$2', ['contacted', receipt]);
  const before = (await db.query('select * from public.pet_inquiries where id=$1', [receipt])).rows[0];

  await applyMigrations(db, previousMigration);
  const after = (await db.query('select * from public.pet_inquiries where id=$1', [receipt])).rows[0];
  assert.deepEqual(after, { ...before, is_test: false }, 'Migrations preserve stored business data and receipt metadata, adding the non-test default');
  await db.exec('set role anon');
  const replay = (await db.query('select public.submit_pet_inquiry($1, $2::jsonb, $3::uuid) as id', ['it', JSON.stringify(body), key])).rows[0].id;
  assert.equal(replay, receipt, 'Retries issued before 004 must keep the same receipt afterward');
  await assert.rejects(() => db.query('select email from public.pet_inquiries'), /permission denied/);
});
