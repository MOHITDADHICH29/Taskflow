-- =============================================================================
-- TaskFlow Supabase Schema Audit & Repair
-- Tables: boards, board_members, board_columns, tasks, task_links, task_comments
-- =============================================================================

-- 1. Core tables (idempotent)
create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.board_members (
  board_id uuid not null references public.boards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  added_at timestamptz not null default now(),
  primary key (board_id, user_id)
);

create table if not exists public.board_columns (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  title text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  column_id uuid not null references public.board_columns(id) on delete cascade,
  title text not null,
  description text default '',
  due_date date,
  priority text not null default 'medium',
  submission_url text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.task_links (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  board_id uuid not null references public.boards(id) on delete cascade,
  label text not null default '',
  url text not null,
  submitted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  board_id uuid not null references public.boards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- 2. Enable RLS on all 6 tables
alter table public.boards enable row level security;
alter table public.board_members enable row level security;
alter table public.board_columns enable row level security;
alter table public.tasks enable row level security;
alter table public.task_links enable row level security;
alter table public.task_comments enable row level security;

-- 3. Membership helper function
create or replace function public.is_board_member(b_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.board_members
    where board_id = b_id
      and user_id = auth.uid()
  );
$$;

-- 4. Auto-add owner to board_members on board creation
create or replace function public.handle_new_board()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.board_members (board_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (board_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_board_created on public.boards;
create trigger on_board_created
  after insert on public.boards
  for each row
  execute function public.handle_new_board();

-- 5. Recreate clean RLS policies
-- boards
drop policy if exists "boards_insert_owner" on public.boards;
drop policy if exists "boards_select_member_or_owner" on public.boards;
drop policy if exists "boards_update_owner_or_member" on public.boards;
drop policy if exists "boards_delete_owner" on public.boards;
drop policy if exists "Users manage own boards" on public.boards;

create policy "boards_insert_owner"
  on public.boards for insert
  with check (auth.uid() = owner_id);

create policy "boards_select_member_or_owner"
  on public.boards for select
  using (owner_id = auth.uid() or public.is_board_member(id));

create policy "boards_update_owner_or_member"
  on public.boards for update
  using (owner_id = auth.uid() or public.is_board_member(id))
  with check (owner_id = auth.uid() or public.is_board_member(id));

create policy "boards_delete_owner"
  on public.boards for delete
  using (owner_id = auth.uid());

-- board_members
drop policy if exists "board_members_select" on public.board_members;
drop policy if exists "board_members_insert_owner" on public.board_members;
drop policy if exists "board_members_update_owner" on public.board_members;
drop policy if exists "board_members_delete_owner" on public.board_members;

create policy "board_members_select"
  on public.board_members for select
  using (public.is_board_member(board_id) or user_id = auth.uid());

create policy "board_members_insert_owner"
  on public.board_members for insert
  with check (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = auth.uid()
    )
  );

create policy "board_members_update_owner"
  on public.board_members for update
  using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = auth.uid()
    )
  );

create policy "board_members_delete_owner"
  on public.board_members for delete
  using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = auth.uid()
    )
  );

-- board_columns
drop policy if exists "board_columns_all_member" on public.board_columns;
drop policy if exists "Users manage own columns" on public.board_columns;

create policy "board_columns_all_member"
  on public.board_columns for all
  using (public.is_board_member(board_id))
  with check (public.is_board_member(board_id));

-- tasks
drop policy if exists "tasks_all_member" on public.tasks;
drop policy if exists "Users manage own tasks" on public.tasks;

create policy "tasks_all_member"
  on public.tasks for all
  using (public.is_board_member(board_id))
  with check (public.is_board_member(board_id));

-- task_links
drop policy if exists "task_links_all_member" on public.task_links;

create policy "task_links_all_member"
  on public.task_links for all
  using (public.is_board_member(board_id))
  with check (public.is_board_member(board_id));

-- task_comments
drop policy if exists "task_comments_select_member" on public.task_comments;
drop policy if exists "task_comments_insert_member" on public.task_comments;
drop policy if exists "task_comments_delete_own" on public.task_comments;
drop policy if exists "Users manage own comments" on public.task_comments;

create policy "task_comments_select_member"
  on public.task_comments for select
  using (public.is_board_member(board_id));

create policy "task_comments_insert_member"
  on public.task_comments for insert
  with check (public.is_board_member(board_id) and auth.uid() = user_id);

create policy "task_comments_delete_own"
  on public.task_comments for delete
  using (auth.uid() = user_id);

-- 6. Verification queries
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('boards', 'board_members', 'board_columns', 'tasks', 'task_links', 'task_comments')
order by tablename;

select tablename, policyname, cmd
from pg_policies
where schemaname = 'public'
  and tablename in ('boards', 'board_members', 'board_columns', 'tasks', 'task_links', 'task_comments')
order by tablename, policyname;

select trigger_name, event_object_table, action_timing, event_manipulation
from information_schema.triggers
where event_object_schema = 'public'
  and trigger_name = 'on_board_created';

-- 7. Reload PostgREST schema cache
notify pgrst, 'reload schema';

