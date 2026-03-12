create extension if not exists pgcrypto;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  status text not null default 'setup' check (status in ('setup', 'live', 'finished')),
  created_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.rooms(slug) on delete cascade,
  name text not null,
  seed text not null check (seed in ('A', 'B', 'C', 'D')),
  score integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.rooms(slug) on delete cascade,
  stage_key text not null check (
    stage_key in (
      'semi_final_1',
      'semi_final_1_tiebreaker',
      'semi_final_2',
      'semi_final_2_tiebreaker',
      'final',
      'final_tiebreaker'
    )
  ),
  prompt text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.rooms(slug) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  label text not null,
  points integer not null check (points >= 0),
  sort_order integer not null default 0,
  revealed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.strikes (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.rooms(slug) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  stage_key text not null,
  count integer not null check (count between 1 and 3),
  created_at timestamptz not null default now()
);

create table if not exists public.game_state (
  id uuid primary key default gen_random_uuid(),
  room_id text not null unique references public.rooms(slug) on delete cascade,
  status text not null check (status in ('setup', 'live', 'steal_pending', 'steal_active', 'match_complete', 'finished')),
  current_stage text not null check (current_stage in ('semi_final_1', 'semi_final_2', 'final')),
  current_question_id uuid not null references public.questions(id) on delete cascade,
  current_team_id uuid references public.teams(id) on delete set null,
  round_owner_team_id uuid references public.teams(id) on delete set null,
  steal_team_id uuid references public.teams(id) on delete set null,
  round_points integer not null default 0,
  sf1_winner_team_id uuid references public.teams(id) on delete set null,
  sf2_winner_team_id uuid references public.teams(id) on delete set null,
  winner_team_id uuid references public.teams(id) on delete set null,
  last_sound text not null default 'none' check (last_sound in ('start', 'correct', 'strike', 'steal', 'victory', 'none')),
  sound_nonce bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists game_state_set_updated_at on public.game_state;
create trigger game_state_set_updated_at
before update on public.game_state
for each row
execute function public.set_updated_at();

alter table public.rooms enable row level security;
alter table public.teams enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.strikes enable row level security;
alter table public.game_state enable row level security;

drop policy if exists "public read rooms" on public.rooms;
create policy "public read rooms" on public.rooms for select using (true);

drop policy if exists "public read teams" on public.teams;
create policy "public read teams" on public.teams for select using (true);

drop policy if exists "public read questions" on public.questions;
create policy "public read questions" on public.questions for select using (true);

drop policy if exists "public read answers" on public.answers;
create policy "public read answers" on public.answers for select using (true);

drop policy if exists "public read strikes" on public.strikes;
create policy "public read strikes" on public.strikes for select using (true);

drop policy if exists "public read game_state" on public.game_state;
create policy "public read game_state" on public.game_state for select using (true);

alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.teams;
alter publication supabase_realtime add table public.questions;
alter publication supabase_realtime add table public.answers;
alter publication supabase_realtime add table public.strikes;
alter publication supabase_realtime add table public.game_state;

create index if not exists teams_room_id_idx on public.teams(room_id);
create index if not exists questions_room_id_idx on public.questions(room_id);
create index if not exists answers_room_id_idx on public.answers(room_id);
create index if not exists strikes_room_id_idx on public.strikes(room_id);
