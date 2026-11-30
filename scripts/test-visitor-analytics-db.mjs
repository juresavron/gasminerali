import { PGlite } from '@electric-sql/pglite';
import { readFile,readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';

test('visitor analytics separates browsers, sessions, page loads, contact clicks and legacy counts',async t=>{
  const db=new PGlite(); t.after(()=>db.close());
  const admin='10000000-0000-0000-0000-000000000001';
  await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;grant usage on schema public,auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;insert into auth.users values('${admin}');`);
  const directory=new URL('../supabase/migrations/',import.meta.url);
  for(const name of (await readdir(directory)).filter(n=>n.endsWith('.sql')).sort())await db.exec(await readFile(new URL(name,directory),'utf8'));
  await db.query("insert into public.user_roles values($1,'admin')",[admin]);
  await db.exec("update public.sites set domain=id||'.example' where id in ('si','it')");
  const visitor=randomUUID(),session=randomUUID();
  const event={id:randomUUID(),visitor_id:visitor,session_id:session,page_key:'/',action:'page',source:'google',channel:'search',campaign:null,country:'SI',device:'desktop'};
  const send=(patch={},site='si')=>db.query('select public.record_pet_traffic($1,$2::jsonb) accepted',[site,JSON.stringify({...event,id:randomUUID(),...patch})]);
  const report=async(site=null,days=28)=>(await db.query('select public.pet_admin_dashboard_v2($1,$2) result',[site,days])).rows[0].result;
  await db.exec('set role anon');
  await t.test('anonymous writes are validated and idempotent while all reporting is private',async()=>{
    await send({id:event.id}); await send({id:event.id});
    for(const patch of [{visitor_id:null},{session_id:'bad'},{page_key:'/admin'},{source:'private@example.com'},{country:'XX'},{campaign:'=FORMULA()'},{email:'private@example.com'}])await assert.rejects(()=>send(patch),/Invalid/);
    await assert.rejects(()=>db.query('select * from public.pet_traffic_events'),/permission denied/);
    await assert.rejects(()=>report(),/permission denied/);
  });
  await t.test('navigation, returning visits and CTA clicks keep separate denominators',async()=>{
    await send({page_key:'/sell-pet'});
    await send({action:'whatsapp'});
    await send({session_id:randomUUID()});
    await send({visitor_id:randomUUID(),session_id:randomUUID()},'it');
    await assert.rejects(()=>send({visitor_id:randomUUID()}),/session identity/);
    await db.exec(`reset role;set test.uid='${admin}';set role authenticated`);
    const r=await report();
    assert.equal(r.totals.pageViews,4);assert.equal(r.totals.visitors,2);assert.equal(r.totals.sessions,3);assert.equal(r.totals.contactClicks,1);assert.equal(r.totals.engagedSessions,1);assert.equal(r.totals.activeVisitors,2);
    assert.equal((await report('si')).totals.visitors,1);assert.equal((await report('si')).totals.sessions,2);assert.equal((await report('it')).totals.pageViews,1);
    assert.equal(r.series.length,28);assert.equal((await report(null,1)).series.length,1);assert.equal(r.actions[0].action,'whatsapp');assert.equal(r.countries[0].country,'SI');
    assert.ok(!JSON.stringify(r).includes(visitor));assert.ok(!JSON.stringify(r).includes(session));
  });
  await t.test('historical page counts never manufacture historical visitors',async()=>{
    await db.exec('reset role');
    await db.query("select public.record_pet_page_view('si',$1,'/','direct','desktop')",[randomUUID()]);
    await db.exec(`set test.uid='${admin}';set role authenticated`);
    const r=await report();assert.equal(r.totals.legacyPageViews,1);assert.equal(r.totals.pageViews,4);assert.equal(r.totals.visitors,2);
    await assert.rejects(()=>report(null,365),/Invalid dashboard range/);
  });
  await t.test('event history expires and ordinary accounts cannot read visitor identities',async()=>{
    await db.exec('reset role');await db.exec("update public.pet_traffic_events set created_at=now()-interval '91 days' where site_id='it'");
    await send({action:'email'});
    assert.equal((await db.query("select count(*) n from public.pet_traffic_events where site_id='it'")).rows[0].n,0);
    await db.exec("set test.uid='10000000-0000-0000-0000-000000000002';set role authenticated");
    assert.equal((await db.query('select * from public.pet_traffic_events')).rows.length,0);await assert.rejects(()=>report(),/Admin access required/);
  });
});
