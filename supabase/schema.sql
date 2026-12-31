-- TaskFlow Supabase Schema with Row Level Security (RLS)
-- Run this in your Supabase SQL Editor if not already applied.

create table if not exists public.board_columns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  color text not null default 'indigo',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  column_id uuid not null references public.board_columns(id) on delete cascade,
  title text not null,
  description text default '',
  due_date date,
  priority text not null default 'medium',
  labels text[] not null default '{}',
  cover_color text default '',
  submission_url text,
  checklist jsonb not null default '[]'::jsonb,
  comments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.board_columns enable row level security;
alter table public.tasks enable row level security;

create policy "Users manage own columns"
  on public.board_columns
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own tasks"
  on public.tasks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
