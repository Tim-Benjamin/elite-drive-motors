-- ELITE DRIVE MOTORS: update 2 (views, boost, location, buyer promise)
-- Run once, after setup.sql.

alter table public.cars
  add column views int not null default 0,
  add column boosted_until timestamptz;

alter table public.settings
  add column address text not null default '' check (length(address) <= 300),
  add column hours text not null default '' check (length(hours) <= 300),
  add column map_url text not null default '' check (length(map_url) <= 500),
  add column promise_title text not null default '' check (length(promise_title) <= 80),
  add column promise_text text not null default '' check (length(promise_text) <= 300);

-- Views per day, so the dashboard can show the last 7 days
create table public.car_view_days (
  car_id uuid not null references public.cars (id) on delete cascade,
  day date not null default current_date,
  views int not null default 0,
  primary key (car_id, day)
);
alter table public.car_view_days enable row level security;
revoke all on public.car_view_days from anon, authenticated;
grant select on public.car_view_days to authenticated;
create policy "admin sees daily views" on public.car_view_days for select to authenticated using ((select public.is_admin()));

-- View counts can only go up through this function. Nobody can type a number in, not even the admin.
create function public.record_car_view(p_slug text) returns void
language plpgsql security definer set search_path = ''
as $$
declare v_id uuid;
begin
  update public.cars set views = views + 1 where slug = p_slug and status <> 'Sold' returning id into v_id;
  if v_id is null then return; end if;
  insert into public.car_view_days as d (car_id, views) values (v_id, 1)
  on conflict (car_id, day) do update set views = d.views + 1;
end $$;
grant execute on function public.record_car_view(text) to anon, authenticated;

revoke insert, update on public.cars from authenticated;
grant insert (slug, make, model, year, price, body, condition, fuel, transmission, mileage, colour, engine, description, photos, status, featured) on public.cars to authenticated;
grant update (make, model, year, price, body, condition, fuel, transmission, mileage, colour, engine, description, photos, status, featured, boosted_until) on public.cars to authenticated;
