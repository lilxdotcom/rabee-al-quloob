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

## Arabic welcome / activation email (Sender.net + Supabase SMTP)
Supabase's built-in mailer cannot change the email language or sender name. To send an Arabic welcome email from **ربيع القلوب**:
1. In Sender.net → SMTP/API settings, create/get your SMTP credentials and verify your sending email/domain.
2. In Supabase Dashboard (your Chrome) → Authentication → Emails → SMTP Settings: enable custom SMTP and set:
   - Host: `smtp.sender.net`, Port: `587` (STARTTLS) or `465` (SSL)
   - Username / Password: from Sender.net
   - **Sender Name:** `ربيع القلوب`
   - **Sender Email:** your verified Sender.net address
3. In Authentication → Emails → Templates → **Confirm sign up**: set the subject to
   `مرحباً بك في منصة ربيع القلوب — تفعيل حسابك` and paste `supabase/email-templates/confirm-signup-ar.html`.
4. Ensure Authentication → Sign In / Providers → Email → **Confirm email** is enabled.

The `{{ .ConfirmationURL }}` link points to `/auth/callback?next=/login?activated=1`, which confirms the email and lands the user on the login page with «تم تفعيل حسابك بنجاح». Sessions are persisted in browser cookies for 30 days by `@supabase/ssr`.

## Database migrations
- `0001_initial_schema.sql` — profiles, roles, series, content, series_lessons, progress, follows, settings, storage bucket, RLS
- `0002_benefits_and_views.sql` — benefits cards, persisted view counts, Instagram setting
- `0003_notifications.sql` — platform-wide notifications and per-user read/banner state
