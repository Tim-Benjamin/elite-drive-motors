-- ELITE DRIVE MOTORS: database setup
-- Supabase > SQL Editor > New query > paste everything > Run. Run it once, on a new project.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.cars (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  make text not null check (length(make) between 1 and 80),
  model text not null check (length(model) between 1 and 80),
  year int not null check (year between 1950 and 2100),
  price bigint not null check (price > 0),
  body text not null,
  condition text not null,
  fuel text not null,
  transmission text not null,
  mileage int check (mileage >= 0),
  colour text not null default '',
  engine text not null default '',
  description text not null default '',
  photos text[] not null default '{}',
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  search_text text generated always as (lower(make || ' ' || model || ' ' || year::text)) stored
);
create index cars_newest on public.cars (created_at desc);

create table public.settings (
  id int primary key default 1 check (id = 1),
  phone text not null,
  whatsapp text not null,
  logo_url text
);
insert into public.settings (phone, whatsapp) values ('0554528235', '0554528235');

create table public.missed_searches (
  key text primary key,
  label text not null,
  max_price bigint,
  times int not null default 1,
  last_searched timestamptz not null default now()
);

create table public.car_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 80),
  phone text not null check (length(phone) between 9 and 20),
  wanted text not null check (length(wanted) between 1 and 300),
  contacted boolean not null default false,
  created_at timestamptz not null default now()
);

-- Is the person making this request an admin?
create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

-- Buyers may only add to the missed-search counter. They can't read it.
create function public.record_missed_search(p_label text, p_max_price bigint default null) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_label is null or length(trim(p_label)) not between 1 and 160 then return; end if;
  insert into public.missed_searches as m (key, label, max_price)
  values (lower(trim(p_label)), trim(p_label), p_max_price)
  on conflict (key) do update
    set times = m.times + 1, last_searched = now(), max_price = coalesce(excluded.max_price, m.max_price);
end $$;

-- Who can do what
alter table public.admins enable row level security;
alter table public.cars enable row level security;
alter table public.settings enable row level security;
alter table public.missed_searches enable row level security;
alter table public.car_requests enable row level security;

revoke all on public.admins, public.cars, public.settings, public.missed_searches, public.car_requests from anon, authenticated;
grant select on public.cars, public.settings to anon, authenticated;
grant insert (name, phone, wanted) on public.car_requests to anon, authenticated;
grant select on public.admins to authenticated;
grant insert, update, delete on public.cars to authenticated;
grant update on public.settings to authenticated;
grant select, delete on public.missed_searches to authenticated;
grant select, update, delete on public.car_requests to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.record_missed_search(text, bigint) to anon, authenticated;

create policy "see own admin row" on public.admins for select to authenticated using (user_id = (select auth.uid()));

create policy "anyone can view cars" on public.cars for select to anon, authenticated using (true);
create policy "admin adds cars" on public.cars for insert to authenticated with check ((select public.is_admin()));
create policy "admin edits cars" on public.cars for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin deletes cars" on public.cars for delete to authenticated using ((select public.is_admin()));

create policy "anyone can view settings" on public.settings for select to anon, authenticated using (true);
create policy "admin edits settings" on public.settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admin views missed searches" on public.missed_searches for select to authenticated using ((select public.is_admin()));
create policy "admin deletes missed searches" on public.missed_searches for delete to authenticated using ((select public.is_admin()));

create policy "anyone can request a car" on public.car_requests for insert to anon, authenticated with check (true);
create policy "admin views requests" on public.car_requests for select to authenticated using ((select public.is_admin()));
create policy "admin edits requests" on public.car_requests for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin deletes requests" on public.car_requests for delete to authenticated using ((select public.is_admin()));

-- Photo storage: anyone can view, only the admin can add or remove
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('car-photos', 'car-photos', true, 5242880, array['image/jpeg', 'image/png']);
create policy "admin lists photos" on storage.objects for select to authenticated using (bucket_id = 'car-photos' and (select public.is_admin()));
create policy "admin uploads photos" on storage.objects for insert to authenticated with check (bucket_id = 'car-photos' and (select public.is_admin()));
create policy "admin deletes photos" on storage.objects for delete to authenticated using (bucket_id = 'car-photos' and (select public.is_admin()));
