-- Rabee Al-Quloob — platform-wide notifications and per-user read/seen tracking

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  link_url text,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_active_recent on public.notifications (is_active, created_at desc);
alter table public.notifications enable row level security;

drop policy if exists "notifications_select" on public.notifications;
create policy "notifications_select" on public.notifications for select using (is_active or public.is_admin());
drop policy if exists "notifications_write_admin" on public.notifications;
create policy "notifications_write_admin" on public.notifications for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create table if not exists public.notification_reads (
  user_id uuid not null references auth.users(id) on delete cascade,
  notification_id uuid not null references public.notifications(id) on delete cascade,
  read_at timestamptz not null default now(),
  seen_banner_at timestamptz,
  primary key (user_id, notification_id)
);
create index if not exists idx_notification_reads_user on public.notification_reads (user_id, read_at desc);
alter table public.notification_reads enable row level security;

drop policy if exists "notification_reads_own" on public.notification_reads;
create policy "notification_reads_own" on public.notification_reads for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on all tables in schema public to anon, authenticated;

select 'migration 0003 applied' as status;
