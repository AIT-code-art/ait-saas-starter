-- AIT SaaS Starter — Postgres schema for Supabase
-- Run this in the Supabase SQL editor (or `supabase db reset`) to bootstrap a fresh project.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type task_status as enum ('todo', 'in_progress', 'done');
exception when duplicate_object then null; end $$;

do $$ begin
  create type task_priority as enum ('low', 'medium', 'high');
exception when duplicate_object then null; end $$;

do $$ begin
  create type member_role as enum ('owner', 'admin', 'member');
exception when duplicate_object then null; end $$;

do $$ begin
  create type plan_tier as enum ('free', 'pro');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- profiles: one row per auth.users row, maintained by a trigger
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles are viewable by the owner" on public.profiles;
create policy "Profiles are viewable by the owner"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Profiles are updatable by the owner" on public.profiles;
create policy "Profiles are updatable by the owner"
  on public.profiles for update
  using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_workspace_id uuid;
  base_slug text;
  unique_slug text;
  suffix int := 0;
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  base_slug := regexp_replace(lower(split_part(new.email, '@', 1)), '[^a-z0-9]+', '-', 'g');
  if base_slug = '' or base_slug is null then
    base_slug := 'workspace';
  end if;
  unique_slug := base_slug;
  while exists (select 1 from public.workspaces where slug = unique_slug) loop
    suffix := suffix + 1;
    unique_slug := base_slug || '-' || suffix::text;
  end loop;

  insert into public.workspaces (name, slug, owner_id)
  values (
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)) || '''s Workspace',
    unique_slug,
    new.id
  )
  returning id into new_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_workspace_id, new.id, 'owner');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- workspaces: multi-tenant container
-- ---------------------------------------------------------------------------
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  owner_id uuid not null references auth.users(id) on delete cascade,
  plan plan_tier not null default 'free',
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  stripe_price_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

alter table public.workspaces enable row level security;

-- ---------------------------------------------------------------------------
-- workspace_members: links users to workspaces
-- ---------------------------------------------------------------------------
create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role member_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

alter table public.workspace_members enable row level security;

create index if not exists workspace_members_user_id_idx on public.workspace_members (user_id);

-- Helper: is the current user a member of a workspace?
create or replace function public.is_workspace_member(wid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members
    where workspace_id = wid
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_workspace_admin(wid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members
    where workspace_id = wid
      and user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

-- Workspace policies
drop policy if exists "Members can read their workspaces" on public.workspaces;
create policy "Members can read their workspaces"
  on public.workspaces for select
  using (public.is_workspace_member(id));

drop policy if exists "Admins can update their workspaces" on public.workspaces;
create policy "Admins can update their workspaces"
  on public.workspaces for update
  using (public.is_workspace_admin(id));

-- workspace_members policies
drop policy if exists "Members can view their memberships" on public.workspace_members;
create policy "Members can view their memberships"
  on public.workspace_members for select
  using (user_id = auth.uid() or public.is_workspace_member(workspace_id));

drop policy if exists "Admins can add members" on public.workspace_members;
create policy "Admins can add members"
  on public.workspace_members for insert
  with check (public.is_workspace_admin(workspace_id));

drop policy if exists "Admins can remove members" on public.workspace_members;
create policy "Admins can remove members"
  on public.workspace_members for delete
  using (public.is_workspace_admin(workspace_id));

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  color text not null default '#6366f1',
  created_at timestamptz not null default now()
);

create index if not exists projects_workspace_id_idx on public.projects (workspace_id);

alter table public.projects enable row level security;

drop policy if exists "Members can read projects" on public.projects;
create policy "Members can read projects"
  on public.projects for select
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can insert projects" on public.projects;
create policy "Members can insert projects"
  on public.projects for insert
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can update projects" on public.projects;
create policy "Members can update projects"
  on public.projects for update
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete projects" on public.projects;
create policy "Members can delete projects"
  on public.projects for delete
  using (public.is_workspace_member(workspace_id));

-- ---------------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  description text,
  status task_status not null default 'todo',
  priority task_priority not null default 'medium',
  due_date timestamptz,
  assignee_id uuid references auth.users(id) on delete set null,
  created_by uuid not null references auth.users(id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_workspace_id_idx on public.tasks (workspace_id);
create index if not exists tasks_project_id_idx on public.tasks (project_id);
create index if not exists tasks_status_idx on public.tasks (status);

alter table public.tasks enable row level security;

drop policy if exists "Members can read tasks" on public.tasks;
create policy "Members can read tasks"
  on public.tasks for select
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can insert tasks" on public.tasks;
create policy "Members can insert tasks"
  on public.tasks for insert
  with check (public.is_workspace_member(workspace_id) and created_by = auth.uid());

drop policy if exists "Members can update tasks" on public.tasks;
create policy "Members can update tasks"
  on public.tasks for update
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete tasks" on public.tasks;
create policy "Members can delete tasks"
  on public.tasks for delete
  using (public.is_workspace_member(workspace_id));

-- Touch updated_at on task writes
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  if new.status = 'done' and (old.status is null or old.status <> 'done') then
    new.completed_at := now();
  elsif new.status <> 'done' then
    new.completed_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists tasks_touch_updated_at on public.tasks;
create trigger tasks_touch_updated_at
  before update on public.tasks
  for each row execute function public.touch_updated_at();
