-- ============================================================
--  Общие брони для сайта «Новоселье 1.0» (Supabase, бесплатный план)
--  Вставь этот файл целиком в Supabase → SQL Editor → Run.
--  Можно запускать повторно (в том числе поверх старой версии): ничего не сломается.
-- ============================================================

-- 1) Таблица броней. Имён нет: бронь подписана токеном-кодом браузера гостя (по нему считаются лимиты и отменяются брони).
--    item_id = PRIMARY KEY → одну запись нельзя создать дважды.
create table if not exists public.reservations (
  item_id    text primary key,
  category   text not null,
  title      text check (char_length(title) <= 120),
  url        text check (char_length(url) <= 500),
  example    text,                                -- id выбранного примера из items.js (если выбрал пример)
  token      text not null,                       -- код гостя (скрыт от всех, кроме самой функции проверки)
  created_at timestamptz not null default now()
);

drop policy if exists "anyone can read"    on public.reservations;
drop policy if exists "anyone can reserve" on public.reservations;

alter table public.reservations add column if not exists example text;
alter table public.reservations drop column if exists guest;   -- имена больше не собираем

alter table public.reservations drop constraint if exists reservations_token_len;
alter table public.reservations add constraint reservations_token_len check (char_length(token) between 16 and 64) not valid;
alter table public.reservations drop constraint if exists reservations_url_http;
alter table public.reservations add constraint reservations_url_http check (url is null or url ~* '^https?://') not valid;

-- Один и тот же ПРИМЕР нельзя выбрать дважды (но подарить своё в той же категории можно)
create unique index if not exists reservations_example_uniq on public.reservations (example) where example is not null;

alter table public.reservations enable row level security;

create policy "anyone can reserve" on public.reservations for insert with check (true);

grant usage on schema public to anon, authenticated;

-- Гости (anon) могут только добавлять строки. Читают через list_reservations(), удаляют через cancel_reservation().
revoke all on public.reservations from anon, authenticated;
grant insert (item_id, category, title, url, example, token) on public.reservations to anon, authenticated;

-- 2) Позиции (слоты) в категориях. Должны совпадать с полем slots в items.js.
--    Категорий, которых тут нет (в том числе 'own' = «Подарю своё», это только информация), бронировать нельзя.
create table if not exists public.category_slots (
  category text primary key,
  slots    int  not null check (slots > 0)
);
insert into public.category_slots (category, slots) values
  ('plates', 3), ('dishes', 2), ('hangers', 3), ('bowls', 3), ('pillows', 2),
  ('candles', 4), ('vases', 2), ('lamps', 2), ('bakeware', 3), ('straws', 2)
on conflict (category) do update set slots = excluded.slots;
delete from public.category_slots where category not in ('plates','dishes','hangers','bowls','pillows','candles','vases','lamps','bakeware','straws');
alter table public.category_slots enable row level security;
revoke all on public.category_slots from anon, authenticated;

--    Правила при брони:
--      • в категории не больше slots позиций;
--      • не больше одной позиции на гостя в категории;
--      • не больше max_total позиций на гостя во всех категориях вместе.
--    max_total должен совпадать с maxPerGuest в config.js.
create or replace function public.enforce_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  max_total constant int := 3;
  lim int;
  cnt int;
begin
  perform pg_advisory_xact_lock(hashtext('guest:' || new.token));          -- двойной клик одного гостя не обойдёт лимит
  select slots into lim from public.category_slots where category = new.category;

  if lim is not null then
    perform pg_advisory_xact_lock(hashtext('slots:' || new.category));     -- два гостя не займут последнюю позицию одновременно
    select count(*) into cnt from public.reservations where category = new.category;
    if cnt >= lim then
      raise exception 'LIMIT_REACHED';
    end if;
    if exists (select 1 from public.reservations where category = new.category and token = new.token) then
      raise exception 'ALREADY_BOOKED';
    end if;
    select count(*) into cnt from public.reservations r
      join public.category_slots s on s.category = r.category
      where r.token = new.token;
    if cnt >= max_total then
      raise exception 'TOTAL_LIMIT';
    end if;
  else
    raise exception 'BAD_CATEGORY';
  end if;
  return new;
end $$;

drop trigger if exists reservations_limit on public.reservations;
create trigger reservations_limit before insert on public.reservations
  for each row execute function public.enforce_limit();

drop function if exists public.list_reservations(text);

-- 3) Список броней для сайта. mine = true у броней с кодом этого гостя. Сам код никому не отдаётся.
create or replace function public.list_reservations(p_token text default '') returns table (
  item_id text, category text, title text, url text, example text, created_at timestamptz, mine boolean
)
language sql stable security definer set search_path = public as $$
  select r.item_id, r.category, r.title, r.url, r.example, r.created_at, (coalesce(p_token, '') <> '' and r.token = p_token)
  from public.reservations r
  order by r.created_at, r.item_id;
$$;
grant execute on function public.list_reservations(text) to anon, authenticated;

-- 4) Отмена своей брони: только по коду гостя. Позиция (и выбранный пример) сразу освобождаются.
create or replace function public.cancel_reservation(p_item text, p_token text) returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from public.reservations where item_id = p_item and token = p_token;
  get diagnostics n = row_count;
  return n > 0;
end $$;
grant execute on function public.cancel_reservation(text, text) to anon, authenticated;

-- 5) Счётчик посетителей.
create table if not exists public.visits (
  id    int primary key default 1 check (id = 1),
  count bigint not null default 0
);
insert into public.visits (id, count) values (1, 0) on conflict (id) do nothing;
alter table public.visits enable row level security;
revoke all on public.visits from anon, authenticated;

create or replace function public.bump_visits() returns bigint
language sql security definer set search_path = public as
$$ update public.visits set count = count + 1 where id = 1 returning count; $$;

create or replace function public.get_visits() returns bigint
language sql security definer set search_path = public as
$$ select count from public.visits where id = 1; $$;

grant execute on function public.bump_visits() to anon, authenticated;
grant execute on function public.get_visits()  to anon, authenticated;
