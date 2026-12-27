-- Shared Proware stock counts for STIPS.
--
-- Run this once in Supabase > SQL Editor, after the existing profiles setup.
-- It is safe to run again: existing counts are never overwritten.
--
-- Who can do what:
--   active signed-in accounts   read counts
--   active staff and admins     change counts

create table if not exists public.stock_levels (
  product_id text not null,
  size       text not null,
  quantity   integer not null default 0 check (quantity between 0 and 9999),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null,
  primary key (product_id, size)
);

alter table public.stock_levels enable row level security;

-- SECURITY DEFINER lets the check read the caller's own profile without
-- depending on the policies of the profiles table.
create or replace function public.stips_has_access(require_staff boolean)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active
      and (not require_staff or p.role::text in ('staff', 'admin'))
  );
$$;

revoke all on function public.stips_has_access(boolean) from public, anon;
grant execute on function public.stips_has_access(boolean) to authenticated;

-- The server, not the browser, records who changed a count and when.
create or replace function public.stips_stamp_stock()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

drop trigger if exists stips_stamp_stock on public.stock_levels;
create trigger stips_stamp_stock
  before insert or update on public.stock_levels
  for each row execute function public.stips_stamp_stock();

revoke all on public.stock_levels from anon;
revoke all on public.stock_levels from authenticated;
grant select, insert, update on public.stock_levels to authenticated;

drop policy if exists "Active accounts read stock" on public.stock_levels;
create policy "Active accounts read stock" on public.stock_levels
  for select to authenticated
  using ((select public.stips_has_access(false)));

drop policy if exists "Staff add stock" on public.stock_levels;
create policy "Staff add stock" on public.stock_levels
  for insert to authenticated
  with check ((select public.stips_has_access(true)));

drop policy if exists "Staff change stock" on public.stock_levels;
create policy "Staff change stock" on public.stock_levels
  for update to authenticated
  using ((select public.stips_has_access(true)))
  with check ((select public.stips_has_access(true)));

-- Starting counts, copied from the sample numbers the site already showed.
-- Correct them in the Manage tab before telling students the list is live.
insert into public.stock_levels (product_id, size, quantity) values
  ('prod-polo-male', 'XS', 8), ('prod-polo-male', 'S', 22), ('prod-polo-male', 'M', 16),
  ('prod-polo-male', 'L', 12), ('prod-polo-male', 'XL', 4), ('prod-polo-male', '2XL', 2),
  ('prod-blouse-female', 'XS', 10), ('prod-blouse-female', 'S', 19), ('prod-blouse-female', 'M', 14),
  ('prod-blouse-female', 'L', 3), ('prod-blouse-female', 'XL', 0), ('prod-blouse-female', '2XL', 2),
  ('prod-necktie', 'One Size', 28),
  ('prod-pants-male', 'XS', 4), ('prod-pants-male', 'S', 14), ('prod-pants-male', 'M', 9),
  ('prod-pants-male', 'L', 3), ('prod-pants-male', 'XL', 0), ('prod-pants-male', '2XL', 5),
  ('prod-pants-female', 'XS', 6), ('prod-pants-female', 'S', 15), ('prod-pants-female', 'M', 11),
  ('prod-pants-female', 'L', 2), ('prod-pants-female', 'XL', 4), ('prod-pants-female', '2XL', 2),
  ('prod-sti-shirt', 'XS', 12), ('prod-sti-shirt', 'S', 25), ('prod-sti-shirt', 'M', 20),
  ('prod-sti-shirt', 'L', 14), ('prod-sti-shirt', 'XL', 7), ('prod-sti-shirt', '2XL', 3),
  ('prod-pe-shirt', 'XS', 5), ('prod-pe-shirt', 'S', 18), ('prod-pe-shirt', 'M', 3),
  ('prod-pe-shirt', 'L', 0), ('prod-pe-shirt', 'XL', 7), ('prod-pe-shirt', '2XL', 2),
  ('prod-pe-pants', 'XS', 4), ('prod-pe-pants', 'S', 12), ('prod-pe-pants', 'M', 15),
  ('prod-pe-pants', 'L', 5), ('prod-pe-pants', 'XL', 0), ('prod-pe-pants', '2XL', 0)
on conflict (product_id, size) do nothing;

-- Send changes to open pages as they happen.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'stock_levels'
  ) then
    alter publication supabase_realtime add table public.stock_levels;
  end if;
end;
$$;
