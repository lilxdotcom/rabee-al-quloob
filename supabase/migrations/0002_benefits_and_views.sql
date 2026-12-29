-- Rabee Al-Quloob — benefits cards, real view counting, Instagram setting

-- 1. Real view count for educational content
alter table public.content add column if not exists view_count integer not null default 0 check (view_count >= 0);
create index if not exists idx_content_most_watched on public.content (is_published, view_count desc, published_at desc);

create table if not exists public.content_views (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  viewed_at timestamptz not null default now()
);
create index if not exists idx_content_views_content on public.content_views (content_id, viewed_at desc);
alter table public.content_views enable row level security;

drop policy if exists "views_insert" on public.content_views;
create policy "views_insert" on public.content_views for insert to anon, authenticated with check (true);
drop policy if exists "views_admin_select" on public.content_views;
create policy "views_admin_select" on public.content_views for select to authenticated using (public.is_admin());

grant select, insert, update, delete on all tables in schema public to anon, authenticated;

create or replace function public.increment_content_view(p_content_id uuid)
returns integer language plpgsql security definer set search_path = public
as $$
declare new_count integer;
begin
  if not exists (select 1 from public.content where id = p_content_id and is_published = true) then
    return 0;
  end if;
  insert into public.content_views (content_id, user_id) values (p_content_id, auth.uid());
  update public.content set view_count = view_count + 1 where id = p_content_id returning view_count into new_count;
  return new_count;
end;
$$;
revoke all on function public.increment_content_view(uuid) from public, anon, authenticated;
grant execute on function public.increment_content_view(uuid) to anon, authenticated;

-- 2. Benefits cards (فوائد القرآن وحفظه، مستوحاة من آية أو حديث)
create table if not exists public.benefits (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source_type text not null check (source_type in ('verse', 'hadith')),
  source_text text not null,
  source_reference text not null,
  benefit text not null,
  explanation text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_benefits_listing on public.benefits (is_published, sort_order, created_at desc);
alter table public.benefits enable row level security;

drop trigger if exists trg_benefits_updated on public.benefits;
create trigger trg_benefits_updated before update on public.benefits for each row execute function public.set_updated_at();

drop policy if exists "benefits_select" on public.benefits;
create policy "benefits_select" on public.benefits for select using (is_published or public.is_admin());
drop policy if exists "benefits_write_admin" on public.benefits;
create policy "benefits_write_admin" on public.benefits for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 3. Instagram social link setting
insert into public.platform_settings (key, value) values ('social_instagram', '""'::jsonb)
on conflict (key) do nothing;

select 'migration 0002 applied' as status;
