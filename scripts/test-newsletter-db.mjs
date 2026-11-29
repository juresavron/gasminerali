import { PGlite } from '@electric-sql/pglite';
import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';

test('newsletter consent, suppression, admin reports and anonymous page counts', async t => {
  const db = new PGlite(); t.after(() => db.close());
  const admin = '10000000-0000-0000-0000-000000000001';
  const normal = '10000000-0000-0000-0000-000000000002';
  await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$; grant usage on schema public,auth to anon,authenticated; grant execute on function auth.uid() to anon,authenticated; insert into auth.users values('${admin}'),('${normal}');`);
  const directory = new URL('../supabase/migrations/', import.meta.url);
  for (const name of (await readdir(directory)).filter(name => name.endsWith('.sql')).sort()) await db.exec(await readFile(new URL(name,directory),'utf8'));
  if (process.env.NEWSLETTER_SCHEMA_PENDING) await db.exec(await readFile(process.env.NEWSLETTER_SCHEMA_PENDING,'utf8'));
  await db.query("insert into public.user_roles values($1,'admin')",[admin]);
  const payload = { email: 'Buyer+weekly@Example.invalid', consent: true, consentVersion: 'weekly-pet-2026-11-29', unsubscribeToken: 'a'.repeat(64), website: '' };
  const subscribe = (value=payload, site='si', language='sl') => db.query('select public.subscribe_pet_newsletter($1,$2,$3::jsonb) result',[site,language,JSON.stringify(value)]);
  await db.exec('set role anon');
  await t.test('requires explicit, versioned consent and valid mailbox/types', async () => {
    for (const patch of [{consent:false},{consent:'true'},{email:'name@bad.invalid?bcc=bad'},{consentVersion:'old'},{unsubscribeToken:'short'},{email:{}},{website:'bot'}]) await assert.rejects(()=>subscribe({...payload,...patch}),/Invalid/);
    await assert.rejects(()=>subscribe(payload,'si','de'),/Invalid/);
    assert.equal((await subscribe()).rows[0].result,true);
  });
  await t.test('hides email addresses and unsubscribe tokens from anonymous readers', async () => {
    await assert.rejects(()=>db.query('select * from public.pet_newsletter_subscribers'),/permission denied/);
    await assert.rejects(()=>db.query("update public.pet_newsletter_subscribers set status='unsubscribed'"),/permission denied/);
    await assert.rejects(()=>db.query('select public.pet_admin_dashboard(null,28)'),/permission denied/);
  });
  await t.test('deduplicates globally and preserves the original market/token', async () => {
    await subscribe({...payload,email:' buyer+weekly@example.invalid ',unsubscribeToken:'b'.repeat(64)},'it','it');
    await db.exec('reset role');
    const rows=(await db.query('select email,site_id,unsubscribe_token from public.pet_newsletter_subscribers')).rows;
    assert.equal(rows.length,1);assert.equal(rows[0].site_id,'si');assert.equal(rows[0].unsubscribe_token,'a'.repeat(64));
    await db.exec('set role anon');
  });
  await t.test('unknown and repeated unsubscribe requests are uniform and do not reactivate', async () => {
    for (const token of ['f'.repeat(64),'a'.repeat(64),'a'.repeat(64)]) assert.equal((await db.query('select public.unsubscribe_pet_newsletter($1) result',[token])).rows[0].result,true);
    await subscribe();await db.exec('reset role');
    const row=(await db.query('select status,unsubscribed_at from public.pet_newsletter_subscribers')).rows[0];
    assert.equal(row.status,'unsubscribed');assert.ok(row.unsubscribed_at);await db.exec('set role anon');
  });
  await t.test('accepts only fixed non-personal analytics dimensions and deduplicates event IDs', async () => {
    const id='20000000-0000-0000-0000-000000000001';
    for(let i=0;i<2;i++)assert.equal((await db.query("select public.record_pet_page_view('si',$1,'/','search','mobile') result",[id])).rows[0].result,true);
    for(const args of [['/email@example.invalid','search','mobile'],['/','https://private.invalid','mobile'],['/','search','iPhone owner name']])await assert.rejects(()=>db.query("select public.record_pet_page_view('si',gen_random_uuid(),$1,$2,$3)",args),/Invalid/);
    await assert.rejects(()=>db.query('select * from public.pet_page_events'),/permission denied/);
  });
  await t.test('ordinary signed-in users cannot report, export or edit subscribers', async () => {
    await db.exec(`reset role;set test.uid='${normal}';set role authenticated`);
    assert.equal((await db.query('select * from public.pet_newsletter_subscribers')).rows.length,0);
    assert.equal((await db.query("update public.pet_newsletter_subscribers set status='unsubscribed' returning id")).rows.length,0);
    await assert.rejects(()=>db.query('select public.pet_admin_dashboard(null,28)'),/Admin access required/);
  });
  await t.test('admin reports use real rows, timezone buckets and market/date filters', async () => {
    await db.exec(`reset role;set test.uid='${admin}';set role authenticated`);
    const report=(await db.query('select public.pet_admin_dashboard(null,28) result')).rows[0].result;
    assert.equal(report.totals.pageViews,1);assert.equal(report.totals.newSubscribers,1);assert.equal(report.totals.activeSubscribers,0);assert.equal(report.totals.unsubscribed,1);assert.equal(report.series.length,28);assert.equal(report.sources[0].source,'search');assert.equal(report.devices[0].device,'mobile');assert.equal(report.timezone,'Europe/Ljubljana');
    assert.ok(!JSON.stringify(report).includes('@'));assert.ok(!JSON.stringify(report).includes('unsubscribe_token'));
    const italian=(await db.query("select public.pet_admin_dashboard('it',7) result")).rows[0].result;
    assert.equal(italian.totals.pageViews,0);assert.equal(italian.totals.newSubscribers,0);assert.equal(italian.series.length,7);
    await assert.rejects(()=>db.query('select public.pet_admin_dashboard(null,365)'),/Invalid dashboard range/);
  });
  await t.test('admin can read/export but cannot change consent/email or reactivate', async () => {
    assert.equal((await db.query('select email,unsubscribe_token from public.pet_newsletter_subscribers')).rows.length,1);
    await assert.rejects(()=>db.query("update public.pet_newsletter_subscribers set email='changed@example.invalid'"),/permission denied/);
    await assert.rejects(()=>db.query("update public.pet_newsletter_subscribers set status='active'"),/fresh verified consent/);
    await db.exec('reset role');
    await subscribe({...payload,email:'second@example.invalid',unsubscribeToken:'c'.repeat(64)});
    await db.exec(`set test.uid='${admin}';set role authenticated`);
    const changed=(await db.query("update public.pet_newsletter_subscribers set status='unsubscribed' where email='second@example.invalid' returning unsubscribed_at")).rows;
    assert.ok(changed[0].unsubscribed_at);
  });
  await t.test('new signup rate limit is enforced in the database', async () => {
    await db.exec('reset role;set role anon');
    for(let i=0;i<30;i++)await subscribe({...payload,email:`quota${i}@example.invalid`,unsubscribeToken:i.toString(16).padStart(64,'0')},'it','it');
    await assert.rejects(()=>subscribe({...payload,email:'overflow@example.invalid',unsubscribeToken:'e'.repeat(64)},'it','it'),/rate_limited/);
  });
});
