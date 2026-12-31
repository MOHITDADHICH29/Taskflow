-- TaskFlow Supabase Schema (Multi-Board + Comments) with Row Level Security (RLS)
-- Run this in your Supabase SQL Editor.

create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.board_columns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  board_id uuid references public.boards(id) on delete cascade,
  title text not null,
  color text not null default 'indigo',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- If upgrading an existing database, ensure board_id exists on board_columns
alter table public.board_columns
  add column if not exists board_id uuid references public.boards(id) on delete cascade;

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  board_id uuid references public.boards(id) on delete cascade,
  column_id uuid not null references public.board_columns(id) on delete cascade,
  title text not null,
  description text default '',
  due_date date,
  priority text not null default 'medium',
  labels text[] not null default '{}',
  cover_color text default '',
  submission_url text,
  checklist jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.tasks
  add column if not exists board_id uuid references public.boards(id) on delete cascade;

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.boards enable row level security;
alter table public.board_columns enable row level security;
alter table public.tasks enable row level security;
alter table public.task_comments enable row level security;

drop policy if exists "Users manage own boards" on public.boards;
create policy "Users manage own boards"
  on public.boards for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own columns" on public.board_columns;
create policy "Users manage own columns"
  on public.board_columns for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own tasks" on public.tasks;
create policy "Users manage own tasks"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own comments" on public.task_comments;
create policy "Users manage own comments"
  on public.task_comments for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
