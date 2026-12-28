-- Rabee Al-Quloob — initial database schema, RLS policies and helper functions
-- Apply via Supabase SQL Editor or `supabase db push`.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helper functions (SECURITY DEFINER so RLS policies never recurse)
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('admin', 'super_admin')
  );
end;
$$;

create or replace function public.is_super_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'super_admin'
  );
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles & roles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin', 'super_admin')),
  granted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_roles_updated on public.user_roles;
create trigger trg_roles_updated before update on public.user_roles
  for each row execute function public.set_updated_at();

-- Only a super_admin can change roles, and never their own role.
create or replace function public.admin_set_user_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Forbidden: super_admin role required';
  end if;
  if target_user_id = auth.uid() then
    raise exception 'Forbidden: cannot change your own role';
  end if;
  if new_role not in ('user', 'admin', 'super_admin') then
    raise exception 'Invalid role';
  end if;
  insert into public.user_roles (user_id, role, granted_by)
  values (target_user_id, new_role, auth.uid())
  on conflict (user_id) do update set role = excluded.role, granted_by = excluded.granted_by;
end;
$$;

revoke all on function public.admin_set_user_role(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;

-- API access grants (RLS still restricts which rows are reachable)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
revoke execute on function public.admin_set_user_role(uuid, text) from anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Educational content
-- ---------------------------------------------------------------------------
create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  bio text,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.series (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  description text not null default '',
  cover_url text,
  teacher_id uuid references public.teachers(id) on delete set null,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  is_selected boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.content (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  description text not null default '',
  summary text not null default '',
  benefits text[] not null default '{}',
  thumbnail_url text,
  youtube_url text check (
    youtube_url is null or youtube_url ~* '^https?://((www|m)\.)?(youtube\.com/(watch\?[^#]*v=|embed/|shorts/)|youtu\.be/|youtube-nocookie\.com/embed/)[A-Za-z0-9_-]{11}'
  ),
  content_type text not null check (content_type in ('lesson', 'lecture', 'meeting')),
  teacher_id uuid references public.teachers(id) on delete set null,
  meeting_date timestamptz,
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  is_published boolean not null default false,
  is_featured boolean not null default false,
  is_selected boolean not null default false,
  sort_order integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.series_lessons (
  series_id uuid not null references public.series(id) on delete cascade,
  content_id uuid not null unique references public.content(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (series_id, content_id)
);

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null default '""'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

-- ---------------------------------------------------------------------------
-- User learning progress
-- ---------------------------------------------------------------------------
create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content_id uuid not null references public.content(id) on delete cascade,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  completed boolean not null default false,
  last_watched_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, content_id)
);

create table if not exists public.series_follows (
  user_id uuid not null references auth.users(id) on delete cascade,
  series_id uuid not null references public.series(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, series_id)
);

-- ---------------------------------------------------------------------------
-- Triggers & indexes
-- ---------------------------------------------------------------------------
drop trigger if exists trg_teachers_updated on public.teachers;
create trigger trg_teachers_updated before update on public.teachers
  for each row execute function public.set_updated_at();
drop trigger if exists trg_series_updated on public.series;
create trigger trg_series_updated before update on public.series
  for each row execute function public.set_updated_at();
drop trigger if exists trg_content_updated on public.content;
create trigger trg_content_updated before update on public.content
  for each row execute function public.set_updated_at();
drop trigger if exists trg_settings_updated on public.platform_settings;
create trigger trg_settings_updated before update on public.platform_settings
  for each row execute function public.set_updated_at();
drop trigger if exists trg_progress_updated on public.user_progress;
create trigger trg_progress_updated before update on public.user_progress
  for each row execute function public.set_updated_at();

create index if not exists idx_content_public_listing on public.content (is_published, content_type, sort_order, published_at desc);
create index if not exists idx_content_selected on public.content (is_selected) where is_published = true;
create index if not exists idx_content_featured on public.content (is_featured) where is_published = true;
create index if not exists idx_content_teacher on public.content (teacher_id);
create index if not exists idx_series_public_listing on public.series (is_published, sort_order, created_at desc);
create index if not exists idx_series_selected on public.series (is_selected) where is_published = true;
create index if not exists idx_series_lessons_order on public.series_lessons (series_id, sort_order);
create index if not exists idx_progress_user_recent on public.user_progress (user_id, last_watched_at desc);
create index if not exists idx_follows_user on public.series_follows (user_id, created_at desc);
create index if not exists idx_roles_role on public.user_roles (role);

-- Default settings: social links intentionally empty until the owner supplies real URLs.
insert into public.platform_settings (key, value) values
  ('social_youtube', '""'::jsonb),
  ('social_facebook', '""'::jsonb),
  ('social_telegram', '""'::jsonb),
  ('social_whatsapp', '""'::jsonb),
  ('contact_email', '""'::jsonb),
  ('platform_description', '"منصة تعليمية إسلامية تصل بقلوب الشباب إلى كتاب ربهم حفظاً وفهماً وتدبراً وعملاً."'::jsonb)
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.teachers enable row level security;
alter table public.series enable row level security;
alter table public.content enable row level security;
alter table public.series_lessons enable row level security;
alter table public.platform_settings enable row level security;
alter table public.user_progress enable row level security;
alter table public.series_follows enable row level security;

-- profiles
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- user_roles: no public or self-service writes
drop policy if exists "roles_select" on public.user_roles;
create policy "roles_select" on public.user_roles for select
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "roles_insert_super" on public.user_roles;
create policy "roles_insert_super" on public.user_roles for insert
  to authenticated with check (public.is_super_admin());
drop policy if exists "roles_update_super" on public.user_roles;
create policy "roles_update_super" on public.user_roles for update
  to authenticated using (public.is_super_admin()) with check (public.is_super_admin());
drop policy if exists "roles_delete_super" on public.user_roles;
create policy "roles_delete_super" on public.user_roles for delete
  to authenticated using (public.is_super_admin());

-- teachers
drop policy if exists "teachers_select" on public.teachers;
create policy "teachers_select" on public.teachers for select using (true);
drop policy if exists "teachers_write_admin" on public.teachers;
create policy "teachers_write_admin" on public.teachers for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- series
drop policy if exists "series_select" on public.series;
create policy "series_select" on public.series for select
  using (is_published or public.is_admin());
drop policy if exists "series_write_admin" on public.series;
create policy "series_write_admin" on public.series for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- content
drop policy if exists "content_select" on public.content;
create policy "content_select" on public.content for select
  using (is_published or public.is_admin());
drop policy if exists "content_write_admin" on public.content;
create policy "content_write_admin" on public.content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- series_lessons
drop policy if exists "series_lessons_select" on public.series_lessons;
create policy "series_lessons_select" on public.series_lessons for select
  using (
    public.is_admin() or exists (
      select 1 from public.series s
      join public.content c on c.id = series_lessons.content_id
      where s.id = series_lessons.series_id and s.is_published and c.is_published
    )
  );
drop policy if exists "series_lessons_write_admin" on public.series_lessons;
create policy "series_lessons_write_admin" on public.series_lessons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- platform_settings
drop policy if exists "settings_select" on public.platform_settings;
create policy "settings_select" on public.platform_settings for select using (true);
drop policy if exists "settings_write_admin" on public.platform_settings;
create policy "settings_write_admin" on public.platform_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- user_progress: strictly own rows
drop policy if exists "progress_own" on public.user_progress;
create policy "progress_own" on public.user_progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- series_follows: strictly own rows
drop policy if exists "follows_own" on public.series_follows;
create policy "follows_own" on public.series_follows for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Storage bucket for administrator-uploaded thumbnails
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('content-thumbnails', 'content-thumbnails', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "thumbnails_public_read" on storage.objects;
create policy "thumbnails_public_read" on storage.objects for select using (bucket_id = 'content-thumbnails');
drop policy if exists "thumbnails_admin_insert" on storage.objects;
create policy "thumbnails_admin_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'content-thumbnails' and public.is_admin());
drop policy if exists "thumbnails_admin_update" on storage.objects;
create policy "thumbnails_admin_update" on storage.objects for update to authenticated
  using (bucket_id = 'content-thumbnails' and public.is_admin());
drop policy if exists "thumbnails_admin_delete" on storage.objects;
create policy "thumbnails_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'content-thumbnails' and public.is_admin());
