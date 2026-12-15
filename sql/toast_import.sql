-- Toast import — run once in the Supabase SQL Editor.

-- 1. Saved Toast keys + sync progress (one row per business).
--    Server-only: RLS on with no policies, so only the service role
--    (the /api/pos endpoint) can read or write it. Secret is stored encrypted.
create table if not exists toast_connections (
  business_id        uuid primary key references businesses(id) on delete cascade,
  api_host           text not null,
  client_id          text not null,
  client_secret_enc  text not null,
  restaurant_guid    text not null,
  restaurant_name    text,
  time_zone          text default 'America/Chicago',
  last_synced_at     timestamptz,
  newest_synced      date,
  backfill_before    date,
  empty_streak       integer not null default 0,
  backfill_done      boolean not null default false,
  created_at         timestamptz not null default now()
);
alter table toast_connections enable row level security;

-- 2. Allow source = 'toast' in sales_data, if a check constraint limits it.
--    (Does nothing if there's no such constraint.)
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'sales_data'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%source%'
  loop
    execute format('alter table sales_data drop constraint %I', c.conname);
  end loop;
end $$;
alter table sales_data add constraint sales_data_source_check
  check (source in ('square', 'cash', 'toast')) not valid;
