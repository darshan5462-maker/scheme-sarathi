# Setup, Database Configuration & Deployment Guide

## 1. Prerequisites
- Node.js 20+ and npm 10+
- A Supabase project (`https://supabase.com`)
- Supabase CLI (`npm i -g supabase`) for Edge Function deployment
- A Vercel account (`https://vercel.com`) for frontend hosting

## 2. Database & RLS Setup (Supabase)
1. Create a new Supabase project.
2. Open the **SQL Editor** (or run `supabase db push`) and execute the migrations in order:
   - `supabase/migrations/202612110001_initial_schema.sql`
   - `supabase/migrations/202612110002_rls_and_functions.sql`
   - `supabase/migrations/202612110003_grants.sql`
   - `supabase/migrations/202612120001_email_alerts_and_preferences.sql`
3. Load initial sample Central & Karnataka scheme records:
   - Execute `supabase/seed.sql` in the SQL Editor.
4. **Assign your Administrator user (Server-Side Role):**
   - Sign up a user via Supabase Auth (or the app `/auth` page).
   - Copy the user's UUID from **Authentication → Users**.
   - Insert into `public.admin_roles` via SQL Editor:
     ```sql
     insert into public.admin_roles (user_id, role)
     values ('YOUR-USER-UUID', 'super_admin');
     ```
   - Never rely on client-side role flags; RLS policies and `get_admin_analytics()` enforce `public.is_admin()` on the server.

## 3. Supabase Edge Functions & Secrets
Set server-side secrets (never prefix private keys with `VITE_`):
```bash
supabase secrets set SUPABASE_URL=https://your-project-ref.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
supabase secrets set LLM_PROVIDER=gemini
supabase secrets set GEMINI_API_KEY=your-gemini-api-key
supabase secrets set CHAT_MODEL=gemini-2.0-flash
supabase secrets set EMBEDDING_MODEL=text-embedding-004
```

Deploy the Edge Functions:
```bash
supabase functions deploy scheme-assistant
supabase functions deploy check-source-links
supabase functions deploy send-scheme-alerts
```

*(Optional for live email alerts: set `RESEND_API_KEY` and `ALERT_FROM_EMAIL` via `supabase secrets set` before deploying `send-scheme-alerts`.)*

## 4. Local Frontend Configuration
1. Copy `.env.example` to `.env.local`.
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Start development server:
   ```bash
   npm install
   npm run dev
   ```

## 5. Vercel Deployment
1. Push the repository to GitHub/GitLab.
2. Import the project into Vercel (Framework Preset: **Vite**).
3. Add Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. `vercel.json` is pre-configured with SPA rewrites so direct routes (`/schemes`, `/dashboard`, `/admin`) resolve cleanly.

## 6. Render Deployment (Alternative Static Site Option)
1. Push the repository to GitHub.
2. In **Render Dashboard**, choose **New → Blueprint** (which reads `render.yaml` automatically) or **New → Static Site**:
   - **Build Command:** `npm ci && npm run build`
   - **Publish Directory:** `dist`
   - **Rewrite Rule:** Source `/*` → Destination `/index.html` (pre-configured in `render.yaml`)
3. Add Environment Variables in Render:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_NAME=SchemeSarathi`
4. Add your deployed Vercel or Render URL to **Supabase Dashboard → Authentication → URL Configuration** (`Site URL` and `Redirect URLs`).
