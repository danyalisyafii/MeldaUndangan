-- Jalankan sekali di Supabase > SQL Editor.
-- GANTI kata sandi di baris paling bawah sebelum menekan Run (minimal 12 karakter).
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.u_config (id text primary key, data jsonb not null, updated_at timestamptz not null default now());
create table if not exists public.u_secret (id text primary key, pass_hash text not null);
create table if not exists public.u_wishes (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 40),
  status text not null check (status in ('Hadir','Ragu','Tidak Hadir')),
  guest_count int not null default 1 check (guest_count between 1 and 10),
  message text not null check (char_length(message) between 1 and 300),
  created_at timestamptz not null default now());
create table if not exists public.u_guests (
  id text primary key check (char_length(id) between 8 and 60),
  name text not null check (char_length(name) between 1 and 40),
  char_id text not null check (char_id ~ '^[a-z]{2,12}$'),
  greeting text not null default '' check (char_length(greeting) <= 60),
  x real not null, y real not null,
  joined_at timestamptz not null default now());
create table if not exists public.u_photos (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 40),
  caption text not null default '' check (char_length(caption) <= 80),
  img text not null check (img like 'data:image/jpeg;base64,%' and char_length(img) < 300000),
  created_at timestamptz not null default now());

alter table public.u_config enable row level security;
alter table public.u_secret enable row level security;
alter table public.u_wishes enable row level security;
alter table public.u_guests enable row level security;
alter table public.u_photos enable row level security;

revoke all on public.u_config, public.u_secret, public.u_wishes, public.u_guests, public.u_photos from anon, authenticated;
grant select on public.u_config, public.u_wishes, public.u_guests, public.u_photos to anon, authenticated;
grant insert (name, status, guest_count, message) on public.u_wishes to anon, authenticated;
grant insert (name, caption, img) on public.u_photos to anon, authenticated;

drop policy if exists baca on public.u_config;  create policy baca on public.u_config for select to anon, authenticated using (true);
drop policy if exists baca on public.u_wishes;  create policy baca on public.u_wishes for select to anon, authenticated using (true);
drop policy if exists tulis on public.u_wishes; create policy tulis on public.u_wishes for insert to anon, authenticated with check (true);
drop policy if exists baca on public.u_photos;  create policy baca on public.u_photos for select to anon, authenticated using (true);
drop policy if exists tulis on public.u_photos; create policy tulis on public.u_photos for insert to anon, authenticated with check (true);
drop policy if exists baca on public.u_guests;  create policy baca on public.u_guests for select to anon, authenticated using (joined_at > now() - interval '24 hours');

-- Karakter tamu (tampil 24 jam)
create or replace function public.simpan_tamu(p_id text, p_name text, p_char text, p_greeting text, p_x real, p_y real)
returns void language sql security definer set search_path = '' as $$
  insert into public.u_guests (id, name, char_id, greeting, x, y) values (p_id, p_name, p_char, coalesce(p_greeting, ''), p_x, p_y)
  on conflict (id) do update set name = excluded.name, char_id = excluded.char_id, greeting = excluded.greeting, x = excluded.x, y = excluded.y;
$$;

-- Hanya yang tahu kata sandi yang bisa mengubah undangan
create or replace function public.simpan_undangan(p_id text, p_pass text, p_data jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_hash text;
begin
  select s.pass_hash into v_hash from public.u_secret s where s.id = 'utama';
  if v_hash is null or p_pass is null or extensions.crypt(p_pass, v_hash) <> v_hash then
    perform pg_sleep(1); return false;
  end if;
  if p_id not in ('utama', 'lagu', 'suara') or p_data is null or octet_length(p_data::text) > 4000000 then
    raise exception 'Data tidak valid atau terlalu besar';
  end if;
  insert into public.u_config (id, data, updated_at) values (p_id, p_data, now())
  on conflict (id) do update set data = excluded.data, updated_at = now();
  return true;
end $$;
revoke all on function public.simpan_tamu(text,text,text,text,real,real) from public;
revoke all on function public.simpan_undangan(text,text,jsonb) from public;
grant execute on function public.simpan_tamu(text,text,text,text,real,real) to anon, authenticated;
grant execute on function public.simpan_undangan(text,text,jsonb) to anon, authenticated;

-- ===== GANTI KATA SANDI DI SINI =====
insert into public.u_secret (id, pass_hash)
values ('utama', extensions.crypt('GANTI-KATA-SANDI-PANJANG', extensions.gen_salt('bf', 10)))
on conflict (id) do update set pass_hash = excluded.pass_hash;
