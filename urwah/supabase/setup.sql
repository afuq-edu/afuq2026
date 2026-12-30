-- مزامنة منصة مدرسة العروة. كل شيء في مخطط مستقل «urwah» لا يُقرأ من الخارج، والوصول عبر الدوال فقط.
-- للحذف الكامل: drop schema urwah cascade; ثم حذف دوال public.urwah_* ومخزن urwah-media.
create schema if not exists urwah;
revoke all on schema urwah from public, anon, authenticated;

create table if not exists urwah.cfg(
  id int primary key default 1 check (id = 1),
  pin_hash text, setup_hash text,
  fails int not null default 0, locked_until timestamptz
);
create table if not exists urwah.devices(
  token_hash text primary key, created_at timestamptz not null default now(), seen_at timestamptz not null default now()
);
create table if not exists urwah.recs(
  id text primary key check (length(id) <= 120),
  j text, del boolean not null default false, rev bigint not null, at timestamptz not null default now()
);
create index if not exists recs_rev on urwah.recs(rev);
create sequence if not exists urwah.rev_seq;
create table if not exists urwah.files(
  k text primary key check (k ~ '^[A-Za-z0-9_.~-]{3,160}$'), size bigint not null, at timestamptz not null default now()
);
alter table urwah.cfg enable row level security;
alter table urwah.devices enable row level security;
alter table urwah.recs enable row level security;
alter table urwah.files enable row level security;
insert into urwah.cfg(id) values (1) on conflict do nothing;

create or replace function urwah.h(t text) returns text language sql immutable set search_path = '' as
$$ select encode(sha256(convert_to(coalesce(t,''),'UTF8')),'hex') $$;

create or replace function urwah.new_token() returns text language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32),'hex');
begin insert into urwah.devices(token_hash) values (urwah.h(t)); return t; end $$;

create or replace function urwah.ok(p_token text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update urwah.devices set seen_at = now() where token_hash = urwah.h(p_token) and seen_at < now() - interval '1 hour';
  return exists(select 1 from urwah.devices where token_hash = urwah.h(p_token));
end $$;

-- اختيار الرمز أول مرة برابط تجهيز يعمل مرة واحدة، ويُخرج الأجهزة السابقة
create or replace function public.urwah_setup(p_setup text, p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c urwah.cfg;
begin
  select * into c from urwah.cfg where id = 1 for update;
  if c.setup_hash is null or c.setup_hash <> urwah.h(p_setup) then return jsonb_build_object('error','setup'); end if;
  if length(coalesce(p_pin,'')) < 6 or length(p_pin) > 72 then return jsonb_build_object('error','short'); end if;
  delete from urwah.devices;
  update urwah.cfg set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf',10)), setup_hash = null, fails = 0, locked_until = null where id = 1;
  return jsonb_build_object('token', urwah.new_token());
end $$;

create or replace function public.urwah_login(p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c urwah.cfg;
begin
  select * into c from urwah.cfg where id = 1 for update;
  if c.pin_hash is null then return jsonb_build_object('error','unset'); end if;
  if c.locked_until > now() then return jsonb_build_object('error','locked'); end if;
  if c.pin_hash = extensions.crypt(left(coalesce(p_pin,''),72), c.pin_hash) then
    update urwah.cfg set fails = 0, locked_until = null where id = 1;
    return jsonb_build_object('token', urwah.new_token());
  end if;
  update urwah.cfg set fails = case when c.fails >= 7 then 0 else c.fails + 1 end,
    locked_until = case when c.fails >= 7 then now() + interval '10 minutes' end where id = 1;
  return jsonb_build_object('error','pin');
end $$;

create or replace function public.urwah_pull(p_token text, p_since bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not urwah.ok(p_token) then return jsonb_build_object('error','auth'); end if;
  return jsonb_build_object(
    'rev', coalesce((select max(rev) from urwah.recs),0),
    'recs', coalesce((select jsonb_agg(jsonb_build_object('id',id,'j',j,'del',del,'rev',rev) order by rev)
                      from urwah.recs where rev > coalesce(p_since,0)),'[]'::jsonb));
end $$;

-- p_base: رقم النسخة التي بُني عليها التعديل. إن تغيّرت على الخادم تُعاد النسخة الحالية ليدمجها الجهاز
create or replace function public.urwah_push(p_token text, p_id text, p_base bigint, p_j text, p_del boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r urwah.recs; n bigint;
begin
  if not urwah.ok(p_token) then return jsonb_build_object('error','auth'); end if;
  if p_id !~ '^(f:.{1,110}|k:(schema|history|archived|lock))$' then return jsonb_build_object('error','id'); end if;
  if octet_length(coalesce(p_j,'')) > 1000000 then return jsonb_build_object('error','big'); end if;
  perform pg_advisory_xact_lock(778120261);
  select * into r from urwah.recs where id = p_id;
  if coalesce(r.rev,0) <> coalesce(p_base,0) then
    return jsonb_build_object('conflict', jsonb_build_object('id',r.id,'j',r.j,'del',r.del,'rev',coalesce(r.rev,0)));
  end if;
  if r.id is null and (select coalesce(sum(octet_length(j)),0) from urwah.recs) > 40000000 then return jsonb_build_object('error','full'); end if;
  n := nextval('urwah.rev_seq');
  insert into urwah.recs(id,j,del,rev) values (p_id, case when p_del then null else p_j end, coalesce(p_del,false), n)
    on conflict (id) do update set j = excluded.j, del = excluded.del, rev = excluded.rev, at = now();
  return jsonb_build_object('rev', n);
end $$;

-- للدالة الطرفية فقط (service_role): إذن ملف
create or replace function public.urwah_file(p_token text, p_op text, p_k text, p_size bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not urwah.ok(p_token) then return jsonb_build_object('error','auth'); end if;
  if coalesce(p_k,'') !~ '^[A-Za-z0-9_.~-]{3,160}$' then return jsonb_build_object('error','key'); end if;
  if p_op = 'get' then
    return case when exists(select 1 from urwah.files where k = p_k) then '{"ok":true}'::jsonb else '{"error":"none"}'::jsonb end;
  end if;
  if coalesce(p_size,0) <= 0 or p_size > 47185920 then return jsonb_build_object('error','size'); end if;
  if p_op = 'put' then
    if exists(select 1 from urwah.files where k = p_k) then return '{"have":true}'::jsonb; end if;
    if (select coalesce(sum(size),0) from urwah.files) + p_size > 629145600 then return jsonb_build_object('error','full'); end if;
    return '{"ok":true}'::jsonb;
  elsif p_op = 'done' then
    insert into urwah.files(k,size) values (p_k,p_size) on conflict (k) do nothing;
    return '{"ok":true}'::jsonb;
  end if;
  return jsonb_build_object('error','op');
end $$;

revoke all on function urwah.h(text), urwah.new_token(), urwah.ok(text) from public, anon, authenticated;
revoke all on function public.urwah_setup(text,text), public.urwah_login(text), public.urwah_pull(text,bigint),
  public.urwah_push(text,text,bigint,text,boolean), public.urwah_file(text,text,text,bigint) from public, anon, authenticated;
grant execute on function public.urwah_setup(text,text), public.urwah_login(text), public.urwah_pull(text,bigint),
  public.urwah_push(text,text,bigint,text,boolean) to anon, authenticated;
grant execute on function public.urwah_file(text,text,text,bigint) to service_role;

insert into storage.buckets (id, name, public, file_size_limit) values ('urwah-media','urwah-media',false,47185920) on conflict (id) do nothing;
