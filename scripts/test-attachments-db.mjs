import { PGlite } from '@electric-sql/pglite';
import { readFile, readdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';

test('seller attachments use bounded, private, retryable upload reservations', async t => {
  const db = new PGlite(); t.after(() => db.close());
  const admin = randomUUID(), normal = randomUUID(), request = randomUUID();
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
    grant usage on schema public,auth to anon,authenticated;
    insert into auth.users values('${admin}'),('${normal}');
    create schema storage;
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text,metadata jsonb,unique(bucket_id,name));
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon,authenticated;
    grant select,insert,update,delete on storage.objects to anon,authenticated;`);
  const directory = new URL('../supabase/migrations/', import.meta.url);
  for (const name of (await readdir(directory)).filter(n => n.endsWith('.sql')).sort()) await db.exec(await readFile(new URL(name,directory),'utf8'));
  await db.query("insert into public.user_roles values($1,'admin')",[admin]);
  const payload = {role:'sell', company:'Attachment workflow test',contactName:'Test',email:'attachment@example.invalid',country:'SI',material:'flakes',quantityTonnes:22,frequency:'one-off',color:'clear',application:'processor',language:'sl'};
  await db.exec('set role anon');
  const inquiry = (await db.query("select public.submit_pet_inquiry('si',$1::jsonb,$2) id",[JSON.stringify(payload),request])).rows[0].id;
  const files = [{kind:'material',name:'material.jpg',size:10,type:'image/jpeg',sha256:'a'.repeat(64)},{kind:'tds',name:'TDS.pdf',size:20,type:'application/pdf',sha256:'b'.repeat(64)}];
  const reserve = (manifest=files, key=request) => db.query('select public.reserve_pet_attachments($1,$2,$3::jsonb) files',[inquiry,key,JSON.stringify(manifest)]);
  const confirm = () => db.query('select public.confirm_pet_attachments($1,$2) ok',[inquiry,request]);
  await t.test('rejects wrong capabilities, oversized files, active content and excessive counts',async () => {
    await assert.rejects(() => reserve(files,randomUUID()),/Invalid upload capability/);
    for (const manifest of [[{...files[0],size:5242881}],[{...files[0],size:1.5}],[{...files[0],type:'image/svg+xml'}],[files[1],files[1]],Array(5).fill(files[0])]) {
      await assert.rejects(() => reserve(manifest),/Invalid attachments/);
    }
  });
  const reserved = (await reserve()).rows[0].files;
  await t.test('supports Storage authorization probes without weakening final metadata validation', async () => {
    assert.equal((await db.query('select private.pet_attachment_upload_allowed($1,null) allowed',[reserved[0].object_path])).rows[0].allowed,true);
    assert.equal((await db.query('select private.pet_attachment_upload_allowed($1,$2) allowed',[reserved[0].object_path,{mimetype:'image/jpeg',contentLength:10}])).rows[0].allowed,true);
    assert.equal((await db.query('select private.pet_attachment_upload_allowed($1,$2) allowed',[reserved[0].object_path,{mimetype:'image/jpeg',contentLength:11}])).rows[0].allowed,false);
  });
  await t.test('reuses reservations on retries and rejects changes to a reserved manifest',async () => {
    assert.deepEqual((await reserve()).rows[0].files,reserved);
    await assert.rejects(() => reserve([{...files[0],name:'changed.jpg'}]),/manifest conflict/);
    assert.equal((await confirm()).rows[0].ok,false);
    await assert.rejects(() => db.query('select * from public.pet_inquiry_attachments'),/permission denied/);
  });
  const upload = (path, type, size) => db.query("insert into storage.objects(bucket_id,name,metadata) values('pet-inquiry-attachments',$1,$2::jsonb)",[path,JSON.stringify({mimetype:type,size})]);
  await t.test('requires the exact reserved object, MIME and size; anonymous users cannot read or overwrite files',async () => {
    await assert.rejects(() => upload('unreserved.jpg','image/jpeg',10),/row-level security/);
    await assert.rejects(() => upload(reserved[0].object_path,'image/jpeg',11),/row-level security/);
    await assert.rejects(() => upload(reserved[0].object_path,'application/pdf',10),/row-level security/);
    await upload(reserved[0].object_path,'image/jpeg',10);
    assert.equal((await confirm()).rows[0].ok,false);
    await upload(reserved[1].object_path,'application/pdf',20);
    assert.equal((await confirm()).rows[0].ok,true);
    assert.equal((await db.query('select * from storage.objects')).rows.length,0);
    assert.equal((await db.query("update storage.objects set metadata='{}' returning id")).rows.length,0);
    assert.equal((await db.query('delete from storage.objects returning id')).rows.length,0);
    assert.equal((await confirm()).rows[0].ok,true);
    assert.ok((await reserve()).rows[0].files.every(file => file.uploaded_at));
  });
  await t.test('only team administrators can read attachments and stored files',async () => {
    await db.exec(`reset role;set test.uid='${normal}';set role authenticated`);
    assert.equal((await db.query('select * from public.pet_inquiry_attachments')).rows.length,0);
    assert.equal((await db.query('select * from storage.objects')).rows.length,0);
    await db.exec(`reset role;set test.uid='${admin}';set role authenticated`);
    assert.equal((await db.query('select * from public.pet_inquiry_attachments')).rows.length,2);
    assert.equal((await db.query('select * from storage.objects')).rows.length,2);
    await assert.rejects(() => db.query("update public.pet_inquiry_attachments set file_name='modified'"),/permission denied/);
  });
});
