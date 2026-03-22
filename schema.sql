-- Run this in your Supabase SQL editor
-- Go to: your project → SQL Editor → New query → paste this → Run

create table if not exists sessions (
  id          bigserial primary key,
  session_id  text unique not null,
  messages    jsonb not null default '[]',
  team        text not null default 'neutral',
  updated_at  timestamptz not null default now()
);

-- Index so lookups by session_id are fast
create index if not exists sessions_session_id_idx on sessions(session_id);

-- Auto-update updated_at on every row change
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger sessions_updated_at
  before update on sessions
  for each row execute function update_updated_at();
