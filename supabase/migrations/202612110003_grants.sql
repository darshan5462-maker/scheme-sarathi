-- ============================================================================
-- SchemeSarathi – Government Scheme Assistant
-- Migration 0003: Least-Privilege PostgreSQL Table & Function Grants
-- Note: RLS policies in 0002 restrict row visibility/mutations; these grants
-- enable anon & authenticated roles to reach the RLS-protected tables.
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Service role (Edge Functions & backend admin tasks)
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all routines in schema public to service_role;

-- Publicly readable scheme catalog tables (row access filtered by RLS)
grant select on
  public.schemes,
  public.scheme_translations,
  public.eligibility_rules,
  public.scheme_documents,
  public.scheme_sources,
  public.scheme_knowledge_chunks,
  public.scheme_notifications
to anon, authenticated;

-- Authenticated admin writes on catalog tables (row mutations enforced by is_admin() RLS)
grant insert, update, delete on
  public.schemes,
  public.scheme_translations,
  public.eligibility_rules,
  public.scheme_documents,
  public.scheme_sources,
  public.scheme_knowledge_chunks,
  public.scheme_notifications
to authenticated;

-- User profile & user-owned tables (strictly isolated by auth.uid() RLS)
grant select, insert, update on public.profiles to authenticated;

grant select, insert, update, delete on
  public.saved_schemes,
  public.recently_viewed_schemes,
  public.application_tracking,
  public.document_checklists,
  public.chat_sessions,
  public.chat_messages
to authenticated;

-- Admin role assignments (reads restricted to own row or super_admin; writes super_admin only)
grant select, insert, update, delete on public.admin_roles to authenticated;

-- RPC execution grants
grant execute on function public.increment_scheme_view(uuid) to anon, authenticated;
grant execute on function public.match_approved_scheme_chunks(text, vector, text, integer) to anon, authenticated;
grant execute on function public.get_admin_analytics() to authenticated;
grant execute on function public.is_admin(uuid) to authenticated;
grant execute on function public.is_super_admin(uuid) to authenticated;
