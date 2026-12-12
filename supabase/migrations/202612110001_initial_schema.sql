-- ============================================================================
-- SchemeSarathi – Government Scheme Assistant
-- Migration 0001: Core Normalized Schema, Extensions, Indexes, and Triggers
-- ============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- Reusable updated_at trigger function
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. User Profiles (non-sensitive eligibility attributes only; no govt ID numbers)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'kn')),
  age integer check (age is null or (age >= 0 and age <= 120)),
  age_range text check (age_range is null or age_range in ('under_18', '18_25', '26_40', '41_60', '60_plus')),
  state text default 'Karnataka',
  district text,
  occupation text,
  education_level text,
  income_range text check (income_range is null or income_range in ('below_1l', '1l_2.5l', '2.5l_5l', '5l_8l', 'above_8l')),
  annual_income_inr integer check (annual_income_inr is null or annual_income_inr >= 0),
  gender text check (gender is null or gender in ('female', 'male', 'other', 'prefer_not_to_say')),
  social_category text check (social_category is null or social_category in ('general', 'obc', 'sc', 'st', 'ews', 'minority')),
  bpl_card_holder boolean,
  is_farmer boolean,
  is_student boolean,
  has_disability boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Auto-create profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'preferred_language', ''), 'en')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Admin Roles (server-side authorization only)
create table if not exists public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('reviewer', 'editor', 'super_admin')),
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 3. Schemes Master Table
create table if not exists public.schemes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  scheme_code text unique,
  category text not null check (
    category in (
      'Education',
      'Agriculture',
      'Women and Child Welfare',
      'Employment',
      'Healthcare',
      'Housing',
      'Social Welfare'
    )
  ),
  government_level text not null check (government_level in ('central', 'state')),
  state text not null default 'Karnataka',
  department text not null,
  intended_beneficiaries text not null default '',
  official_application_url text,
  application_deadline date,
  deadline_note_en text,
  deadline_note_kn text,
  publication_status text not null default 'draft' check (
    publication_status in ('draft', 'in_review', 'published', 'archived')
  ),
  verification_status text not null default 'sample_testing' check (
    verification_status in ('verified', 'needs_review', 'sample_testing', 'outdated')
  ),
  last_verified_at timestamptz,
  verified_by uuid references auth.users(id) on delete set null,
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_schemes_category on public.schemes(category);
create index if not exists idx_schemes_gov_level_state on public.schemes(government_level, state);
create index if not exists idx_schemes_status on public.schemes(publication_status, verification_status);
create index if not exists idx_schemes_last_verified on public.schemes(last_verified_at desc nulls last);

create trigger schemes_updated_at
  before update on public.schemes
  for each row execute function public.handle_updated_at();

-- 4. Scheme Translations (Kannada and English) + Full-Text Search Vector
create table if not exists public.scheme_translations (
  id uuid primary key default gen_random_uuid(),
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  language text not null check (language in ('en', 'kn')),
  title text not null,
  short_description text not null,
  overview text not null,
  objectives text,
  eligibility_summary text not null,
  benefits_summary text not null,
  limitations text,
  application_steps jsonb not null default '[]'::jsonb,
  search_tsv tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(short_description, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(overview, '') || ' ' || coalesce(eligibility_summary, '') || ' ' || coalesce(benefits_summary, '')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (scheme_id, language)
);

create index if not exists idx_scheme_translations_tsv on public.scheme_translations using gin(search_tsv);
create index if not exists idx_scheme_translations_scheme_lang on public.scheme_translations(scheme_id, language);

create trigger scheme_translations_updated_at
  before update on public.scheme_translations
  for each row execute function public.handle_updated_at();

-- 5. Structured Eligibility Rules
create table if not exists public.eligibility_rules (
  id uuid primary key default gen_random_uuid(),
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  rule_key text not null,
  operator text not null check (
    operator in ('eq', 'neq', 'in', 'gte', 'lte', 'between', 'boolean_true', 'requires_official_check')
  ),
  expected_value jsonb not null default 'null'::jsonb,
  is_mandatory boolean not null default true,
  requires_official_verification boolean not null default false,
  label_en text not null,
  label_kn text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_eligibility_rules_scheme on public.eligibility_rules(scheme_id, sort_order);

-- 6. Scheme Documents
create table if not exists public.scheme_documents (
  id uuid primary key default gen_random_uuid(),
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  document_key text not null,
  name_en text not null,
  name_kn text not null,
  description_en text,
  description_kn text,
  requirement_type text not null default 'common' check (requirement_type in ('common', 'scheme_specific')),
  is_mandatory boolean not null default true,
  notes_en text,
  notes_kn text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (scheme_id, document_key)
);

create index if not exists idx_scheme_documents_scheme on public.scheme_documents(scheme_id, sort_order);

-- 7. Official Scheme Sources & Freshness Checks
create table if not exists public.scheme_sources (
  id uuid primary key default gen_random_uuid(),
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  source_title text not null,
  source_url text not null,
  source_type text not null default 'official_portal' check (
    source_type in ('official_portal', 'government_order', 'gazette', 'guideline_pdf', 'helpline')
  ),
  last_checked_at timestamptz,
  http_status integer,
  verification_status text not null default 'pending' check (
    verification_status in ('verified', 'broken', 'outdated', 'pending')
  ),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_scheme_sources_scheme on public.scheme_sources(scheme_id);
create index if not exists idx_scheme_sources_status on public.scheme_sources(verification_status);

-- 8. Approved RAG Knowledge Chunks (Embeddings only for approved scheme content)
create table if not exists public.scheme_knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  language text not null check (language in ('en', 'kn')),
  section_type text not null check (
    section_type in ('overview', 'eligibility', 'benefits', 'documents', 'steps', 'sources')
  ),
  content text not null,
  source_url text,
  embedding vector(768),
  content_tsv tsvector generated always as (to_tsvector('simple', coalesce(content, ''))) stored,
  is_approved boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists idx_knowledge_chunks_tsv on public.scheme_knowledge_chunks using gin(content_tsv);
create index if not exists idx_knowledge_chunks_approved on public.scheme_knowledge_chunks(scheme_id, language, is_approved);
create index if not exists idx_knowledge_chunks_embedding on public.scheme_knowledge_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 20);

-- 9. Saved Schemes (Bookmarks)
create table if not exists public.saved_schemes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, scheme_id)
);

create index if not exists idx_saved_schemes_user on public.saved_schemes(user_id, created_at desc);

-- 10. Recently Viewed Schemes
create table if not exists public.recently_viewed_schemes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  unique (user_id, scheme_id)
);

create index if not exists idx_recently_viewed_user on public.recently_viewed_schemes(user_id, viewed_at desc);

-- 11. Application Progress Tracking (user-maintained statuses)
create table if not exists public.application_tracking (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  status text not null default 'interested' check (
    status in (
      'interested',
      'preparing_documents',
      'ready_to_apply',
      'application_submitted',
      'awaiting_response',
      'completed'
    )
  ),
  notes text,
  is_user_maintained boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, scheme_id)
);

create index if not exists idx_application_tracking_user on public.application_tracking(user_id, updated_at desc);

create trigger application_tracking_updated_at
  before update on public.application_tracking
  for each row execute function public.handle_updated_at();

-- 12. Document Preparation Checklists
create table if not exists public.document_checklists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  document_id uuid not null references public.scheme_documents(id) on delete cascade,
  is_collected boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, scheme_id, document_id)
);

create index if not exists idx_document_checklists_user_scheme on public.document_checklists(user_id, scheme_id);

create trigger document_checklists_updated_at
  before update on public.document_checklists
  for each row execute function public.handle_updated_at();

-- 13. Authenticated Chat Sessions & Messages
create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New Conversation',
  language text not null default 'en' check (language in ('en', 'kn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_chat_sessions_user on public.chat_sessions(user_id, updated_at desc);

create trigger chat_sessions_updated_at
  before update on public.chat_sessions
  for each row execute function public.handle_updated_at();

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  language text not null default 'en' check (language in ('en', 'kn')),
  citations jsonb not null default '[]'::jsonb,
  follow_up_questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_session on public.chat_messages(session_id, created_at asc);

-- 14. Scheme Update Notifications & Alerts
create table if not exists public.scheme_notifications (
  id uuid primary key default gen_random_uuid(),
  scheme_id uuid references public.schemes(id) on delete cascade,
  title_en text not null,
  title_kn text not null,
  message_en text not null,
  message_kn text not null,
  severity text not null default 'info' check (severity in ('info', 'warning')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 15. AI Rate Limiting (server-side Edge Function enforcement)
create table if not exists public.ai_rate_limits (
  identifier text not null,
  window_start timestamptz not null,
  request_count integer not null default 1,
  primary key (identifier, window_start)
);
