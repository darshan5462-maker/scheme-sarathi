-- ============================================================================
-- SchemeSarathi – Government Scheme Assistant
-- Migration 0002: Row Level Security (RLS), Admin Helpers, RAG & Analytics RPCs
-- ============================================================================

-- Server-side helper to check administrative membership
create or replace function public.is_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles ar
    where ar.user_id = check_user_id
  );
$$;

create or replace function public.is_super_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles ar
    where ar.user_id = check_user_id
      and ar.role = 'super_admin'
  );
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.schemes enable row level security;
alter table public.scheme_translations enable row level security;
alter table public.eligibility_rules enable row level security;
alter table public.scheme_documents enable row level security;
alter table public.scheme_sources enable row level security;
alter table public.scheme_knowledge_chunks enable row level security;
alter table public.saved_schemes enable row level security;
alter table public.recently_viewed_schemes enable row level security;
alter table public.application_tracking enable row level security;
alter table public.document_checklists enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.scheme_notifications enable row level security;
alter table public.ai_rate_limits enable row level security;

-- ----------------------------------------------------------------------------
-- PROFILES: users can only read and update their own profile
-- ----------------------------------------------------------------------------
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- ADMIN ROLES: users can inspect only their own role; super_admin manages all
-- ----------------------------------------------------------------------------
create policy "admin_roles_select_own_or_super"
  on public.admin_roles for select
  using (auth.uid() = user_id or public.is_super_admin());

create policy "admin_roles_manage_super_admin"
  on public.admin_roles for all
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- PUBLIC SCHEME TABLES: public reads published schemes; admins manage all
-- ----------------------------------------------------------------------------
create policy "schemes_public_read_published"
  on public.schemes for select
  using (publication_status = 'published' or public.is_admin());

create policy "schemes_admin_write"
  on public.schemes for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "translations_public_read_published"
  on public.scheme_translations for select
  using (
    exists (
      select 1 from public.schemes s
      where s.id = scheme_id
        and (s.publication_status = 'published' or public.is_admin())
    )
  );

create policy "translations_admin_write"
  on public.scheme_translations for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "rules_public_read_published"
  on public.eligibility_rules for select
  using (
    exists (
      select 1 from public.schemes s
      where s.id = scheme_id
        and (s.publication_status = 'published' or public.is_admin())
    )
  );

create policy "rules_admin_write"
  on public.eligibility_rules for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "documents_public_read_published"
  on public.scheme_documents for select
  using (
    exists (
      select 1 from public.schemes s
      where s.id = scheme_id
        and (s.publication_status = 'published' or public.is_admin())
    )
  );

create policy "documents_admin_write"
  on public.scheme_documents for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "sources_public_read_published"
  on public.scheme_sources for select
  using (
    exists (
      select 1 from public.schemes s
      where s.id = scheme_id
        and (s.publication_status = 'published' or public.is_admin())
    )
  );

create policy "sources_admin_write"
  on public.scheme_sources for all
  using (public.is_admin())
  with check (public.is_admin());

-- Knowledge chunks: only approved chunks of published & verified schemes are readable
create policy "chunks_read_approved"
  on public.scheme_knowledge_chunks for select
  using (
    (
      is_approved = true
      and exists (
        select 1 from public.schemes s
        where s.id = scheme_id
          and s.publication_status = 'published'
          and s.verification_status = 'verified'
      )
    )
    or public.is_admin()
  );

create policy "chunks_admin_write"
  on public.scheme_knowledge_chunks for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "notifications_public_read_active"
  on public.scheme_notifications for select
  using (is_active = true or public.is_admin());

create policy "notifications_admin_write"
  on public.scheme_notifications for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- USER-SPECIFIC TABLES: strict ownership via auth.uid() = user_id
-- ----------------------------------------------------------------------------
create policy "saved_schemes_own_all"
  on public.saved_schemes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "recently_viewed_own_all"
  on public.recently_viewed_schemes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "application_tracking_own_all"
  on public.application_tracking for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "document_checklists_own_all"
  on public.document_checklists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "chat_sessions_own_all"
  on public.chat_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "chat_messages_own_all"
  on public.chat_messages for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- AI rate limits: service role only (no client access policies)

-- ----------------------------------------------------------------------------
-- SAFE RPC FUNCTIONS
-- ----------------------------------------------------------------------------

-- Increment scheme view count safely without granting UPDATE on schemes
create or replace function public.increment_scheme_view(target_scheme_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.schemes
  set view_count = view_count + 1
  where id = target_scheme_id
    and publication_status = 'published';
end;
$$;

-- Hybrid RAG retrieval function (only approved + published + verified scheme content)
create or replace function public.match_approved_scheme_chunks(
  query_text text,
  query_embedding vector(768) default null,
  target_language text default 'en',
  match_count integer default 8
)
returns table (
  chunk_id uuid,
  scheme_id uuid,
  scheme_slug text,
  scheme_title text,
  section_type text,
  content text,
  source_url text,
  last_verified_at timestamptz,
  score double precision
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    c.id as chunk_id,
    c.scheme_id,
    s.slug as scheme_slug,
    coalesce(t.title, s.slug) as scheme_title,
    c.section_type,
    c.content,
    coalesce(c.source_url, s.official_application_url) as source_url,
    s.last_verified_at,
    (
      case
        when query_embedding is not null and c.embedding is not null
          then (1 - (c.embedding <=> query_embedding)) * 0.7
        else 0.0
      end
      +
      ts_rank_cd(c.content_tsv, plainto_tsquery('simple', coalesce(query_text, ''))) * 0.3
      +
      case when c.language = target_language then 0.1 else 0.0 end
    ) as score
  from public.scheme_knowledge_chunks c
  join public.schemes s on s.id = c.scheme_id
  left join public.scheme_translations t
    on t.scheme_id = s.id and t.language = target_language
  where c.is_approved = true
    and s.publication_status = 'published'
    and s.verification_status = 'verified'
    and (
      (query_embedding is not null and c.embedding is not null)
      or c.content_tsv @@ plainto_tsquery('simple', coalesce(query_text, ''))
      or c.content ilike '%' || left(coalesce(query_text, ''), 60) || '%'
    )
  order by score desc
  limit greatest(1, least(match_count, 20));
$$;

-- Aggregate Admin Analytics RPC (no PII returned, enforces server-side admin check)
create or replace function public.get_admin_analytics()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'total_schemes', (select count(*) from public.schemes),
    'published_schemes', (select count(*) from public.schemes where publication_status = 'published'),
    'verified_schemes', (select count(*) from public.schemes where verification_status = 'verified'),
    'needs_review_schemes', (select count(*) from public.schemes where verification_status in ('needs_review', 'sample_testing')),
    'outdated_schemes', (select count(*) from public.schemes where verification_status = 'outdated'),
    'broken_sources', (select count(*) from public.scheme_sources where verification_status in ('broken', 'outdated')),
    'total_views', (select coalesce(sum(view_count), 0) from public.schemes),
    'total_saved_bookmarks', (select count(*) from public.saved_schemes),
    'total_tracked_applications', (select count(*) from public.application_tracking),
    'total_chat_sessions', (select count(*) from public.chat_sessions),
    'category_counts', (
      select coalesce(jsonb_agg(jsonb_build_object('category', category, 'count', cnt)), '[]'::jsonb)
      from (
        select category, count(*) as cnt
        from public.schemes
        group by category
        order by cnt desc
      ) c
    ),
    'tracking_status_counts', (
      select coalesce(jsonb_agg(jsonb_build_object('status', status, 'count', cnt)), '[]'::jsonb)
      from (
        select status, count(*) as cnt
        from public.application_tracking
        group by status
      ) ts
    )
  ) into result;

  return result;
end;
$$;
