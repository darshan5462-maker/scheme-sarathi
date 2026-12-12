-- ============================================================================
-- SchemeSarathi – Government Scheme Assistant
-- Migration 0004: Email Alert Preferences & Personal Notification Inbox
-- ============================================================================

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_alerts_enabled boolean not null default true,
  notify_new_matching_schemes boolean not null default true,
  notify_application_progress boolean not null default true,
  notify_verification_updates boolean not null default true,
  digest_frequency text not null default 'weekly' check (digest_frequency in ('instant', 'daily', 'weekly')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists notification_preferences_updated_at on public.notification_preferences;
create trigger notification_preferences_updated_at
  before update on public.notification_preferences
  for each row execute function public.handle_updated_at();

create table if not exists public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id uuid references public.schemes(id) on delete cascade,
  notification_type text not null check (
    notification_type in (
      'new_scheme_match',
      'progress_milestone',
      'document_reminder',
      'verification_update'
    )
  ),
  title_en text not null,
  title_kn text not null,
  message_en text not null,
  message_kn text not null,
  is_read boolean not null default false,
  email_sent boolean not null default false,
  email_sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_notifications_user_created
  on public.user_notifications(user_id, created_at desc);

alter table public.notification_preferences enable row level security;
alter table public.user_notifications enable row level security;

create policy "notification_preferences_own_all"
  on public.notification_preferences for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "user_notifications_own_select_update_insert"
  on public.user_notifications for select
  using (auth.uid() = user_id);

create policy "user_notifications_own_insert"
  on public.user_notifications for insert
  with check (auth.uid() = user_id);

create policy "user_notifications_own_update"
  on public.user_notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "user_notifications_own_delete"
  on public.user_notifications for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on
  public.notification_preferences,
  public.user_notifications
to authenticated;

grant all on
  public.notification_preferences,
  public.user_notifications
to service_role;
