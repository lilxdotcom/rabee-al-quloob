# منصة ربيع القلوب — Rabee Al-Quloob

منصة تعليمية إسلامية عربية (RTL) لحفظ القرآن الكريم وفهمه وتدبره والعمل به.

**Production:** https://rabeealquloob.vercel.app

## Stack
- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- Supabase (PostgreSQL, Auth, RLS, Storage)
- Vercel + GitHub

## Local setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in Supabase URL, anon/publishable key and `NEXT_PUBLIC_SITE_URL`.
3. Apply SQL migrations in `supabase/migrations/` in order via Supabase SQL Editor or `supabase db push`.
4. Configure Supabase Auth → URL Configuration: Site URL and redirect URL `${SITE_URL}/auth/callback`.
5. `npm run dev`

## Scripts
- `npm run dev` — development server
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint
- `npm run build` — production build

## Administration
The private administration dashboard is only accessible by visiting `/dashboard` directly and signing in with an authorized administrator account (`admin` or `super_admin` in `public.user_roles`). No admin links are shown anywhere in the public site.

To designate the first administrator, create a user account and run in the Supabase SQL Editor:
```sql
update public.user_roles set role = 'super_admin'
where user_id = (select id from auth.users where email = 'your-email@example.com');
```
Only a `super_admin` can change other users' roles via `public.admin_set_user_role`.

## Database migrations
- `0001_initial_schema.sql` — profiles, roles, series, content, series_lessons, progress, follows, settings, storage bucket, RLS
- `0002_benefits_and_views.sql` — benefits cards, persisted view counts, Instagram setting
- `0003_notifications.sql` — platform-wide notifications and per-user read/banner state
