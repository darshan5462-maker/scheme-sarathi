import { PROGRESS_STATUS_LABELS } from '@/i18n/translations';
import { evaluateSchemeEligibility } from '@/lib/eligibilityEngine';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  ApplicationProgressStatus,
  ApplicationTrackingItem,
  Language,
  NotificationPreferences,
  Scheme,
  UserNotification,
  UserProfile,
} from '@/types/scheme';

const LS_PREFS_KEY = 'schemesarathi_notif_prefs_v1';
const LS_INBOX_KEY = 'schemesarathi_user_notifications_v1';

const DEFAULT_PREFS = (userId: string): NotificationPreferences => ({
  user_id: userId,
  email_alerts_enabled: true,
  notify_new_matching_schemes: true,
  notify_application_progress: true,
  notify_verification_updates: true,
  digest_frequency: 'weekly',
});

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchNotificationPreferences(userId?: string | null): Promise<NotificationPreferences> {
  const uid = userId || 'local-guest';
  if (!isSupabaseConfigured || !supabase || !userId || userId === 'local-guest') {
    return readLocal<NotificationPreferences>(LS_PREFS_KEY, DEFAULT_PREFS(uid));
  }

  const { data, error } = await supabase
    .from('notification_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_PREFS(userId);
  }
  return data as NotificationPreferences;
}

export async function saveNotificationPreferences(prefs: NotificationPreferences): Promise<NotificationPreferences> {
  if (!isSupabaseConfigured || !supabase || !prefs.user_id || prefs.user_id === 'local-guest') {
    const updated = { ...prefs, updated_at: new Date().toISOString() };
    writeLocal(LS_PREFS_KEY, updated);
    return updated;
  }

  const { data, error } = await supabase
    .from('notification_preferences')
    .upsert({ ...prefs, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    .select()
    .single();

  if (error) {
    // Graceful fallback if migration 202612120001 has not been applied yet
    const updated = { ...prefs, updated_at: new Date().toISOString() };
    writeLocal(LS_PREFS_KEY, updated);
    return updated;
  }
  return data as NotificationPreferences;
}

export async function fetchUserInboxNotifications(userId?: string | null): Promise<UserNotification[]> {
  if (!isSupabaseConfigured || !supabase || !userId || userId === 'local-guest') {
    return readLocal<UserNotification[]>(LS_INBOX_KEY, []);
  }

  const { data, error } = await supabase
    .from('user_notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(25);

  if (error || !data) return [];
  return data as UserNotification[];
}

export async function addLocalOrDbNotification(
  notif: Omit<UserNotification, 'id' | 'created_at'>,
  userId?: string | null
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId || userId === 'local-guest') {
    const list = readLocal<UserNotification[]>(LS_INBOX_KEY, []);
    const item: UserNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString(),
    };
    writeLocal(LS_INBOX_KEY, [item, ...list].slice(0, 25));
    return;
  }

  await supabase.from('user_notifications').insert({
    user_id: userId,
    scheme_id: notif.scheme_id || null,
    notification_type: notif.notification_type,
    title_en: notif.title_en,
    title_kn: notif.title_kn,
    message_en: notif.message_en,
    message_kn: notif.message_kn,
    is_read: notif.is_read,
    email_sent: notif.email_sent,
    email_sent_at: notif.email_sent_at || null,
  });
}

export async function markNotificationAsRead(notificationId: string, userId?: string | null): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId || userId === 'local-guest') {
    const list = readLocal<UserNotification[]>(LS_INBOX_KEY, []);
    writeLocal(
      LS_INBOX_KEY,
      list.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
    );
    return;
  }

  await supabase.from('user_notifications').update({ is_read: true }).eq('id', notificationId).eq('user_id', userId);
}

export async function markAllNotificationsAsRead(userId?: string | null): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId || userId === 'local-guest') {
    const list = readLocal<UserNotification[]>(LS_INBOX_KEY, []);
    writeLocal(
      LS_INBOX_KEY,
      list.map((n) => ({ ...n, is_read: true }))
    );
    return;
  }

  await supabase.from('user_notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
}

/**
 * Generates deterministic live alerts from current profile matches, 100% ready checklists,
 * and pending progress items (without duplicating persisted DB alerts).
 */
export function generateSmartCitizenAlerts(params: {
  schemes: Scheme[];
  profile: Partial<UserProfile> | null;
  tracking: ApplicationTrackingItem[];
  checklistByScheme: Record<string, Record<string, boolean>>;
}): UserNotification[] {
  const { schemes, profile, tracking, checklistByScheme } = params;
  const alerts: UserNotification[] = [];

  // 1. Newly matched verified schemes based on profile
  const matched = schemes
    .filter((s) => s.verification_status === 'verified' && evaluateSchemeEligibility(s, profile).overallStatus === 'Potentially Eligible')
    .slice(0, 3);

  for (const s of matched) {
    alerts.push({
      id: `smart-match-${s.id}`,
      scheme_id: s.id,
      scheme_slug: s.slug,
      notification_type: 'new_scheme_match',
      title_en: `Profile Match: ${s.translations.en.title}`,
      title_kn: `ಪ್ರೊಫೈಲ್ ಹೊಂದಾಣಿಕೆ: ${s.translations.kn.title}`,
      message_en: `Based on your saved context, you appear Potentially Eligible. Review documents and official portal steps.`,
      message_kn: `ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಆಧಾರದ ಮೇಲೆ ನೀವು ಸಂಭಾವ್ಯ ಅರ್ಹರಾಗಿದ್ದೀರಿ. ದಾಖಲೆಗಳು ಮತ್ತು ಅರ್ಜಿ ಹಂತಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.`,
      is_read: false,
      email_sent: false,
      created_at: s.last_verified_at || new Date().toISOString(),
    });
  }

  // 2. Document checklists 100% ready but status still interested / preparing
  for (const [schemeId, docMap] of Object.entries(checklistByScheme)) {
    const scheme = schemes.find((s) => s.id === schemeId);
    if (!scheme || scheme.documents.length === 0) continue;
    const collected = scheme.documents.filter((d) => docMap[d.id]).length;
    const tr = tracking.find((t) => t.scheme_id === schemeId);
    if (collected === scheme.documents.length && (!tr || tr.status === 'interested' || tr.status === 'preparing_documents')) {
      alerts.push({
        id: `smart-docs-${schemeId}`,
        scheme_id: schemeId,
        scheme_slug: scheme.slug,
        notification_type: 'document_reminder',
        title_en: `All Documents Ready: ${scheme.translations.en.title}`,
        title_kn: `ಎಲ್ಲಾ ದಾಖಲೆಗಳು ಸಿದ್ಧ: ${scheme.translations.kn.title}`,
        message_en: `You collected ${collected}/${scheme.documents.length} documents. Print your Grama One slip or update status to Ready to Apply.`,
        message_kn: `ನೀವು ${collected}/${scheme.documents.length} ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿದ್ದೀರಿ. ಗ್ರಾಮ ಒನ್ ಸ್ಲಿಪ್ ಪ್ರಿಂಟ್ ಮಾಡಿ ಅಥವಾ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.`,
        is_read: false,
        email_sent: false,
        created_at: new Date().toISOString(),
      });
    }
  }

  return alerts;
}

export interface EmailAlertDispatchResult {
  loggedInApp: boolean;
  emailDispatched: boolean;
  reason?: string | null;
}

let alertFunctionUnavailable = false;

export async function dispatchCitizenEmailAlert(params: {
  mode: 'citizen_digest' | 'progress_milestone';
  language: Language;
  userId?: string | null;
  scheme?: Scheme | null;
  progressStatus?: ApplicationProgressStatus;
  matchedCount?: number;
  trackedCount?: number;
}): Promise<EmailAlertDispatchResult> {
  const { mode, language, userId, scheme, progressStatus, matchedCount = 0, trackedCount = 0 } = params;

  // Try live Supabase Edge Function first if authenticated
  if (isSupabaseConfigured && supabase && userId && userId !== 'local-guest' && !alertFunctionUnavailable) {
    try {
      const { data, error } = await supabase.functions.invoke('send-scheme-alerts', {
        body: {
          mode,
          language,
          schemeId: scheme?.id,
          progressStatus: progressStatus ? PROGRESS_STATUS_LABELS[progressStatus][language] : undefined,
        },
      });
      if (!error && data) {
        return {
          loggedInApp: Boolean(data.loggedInApp),
          emailDispatched: Boolean(data.emailDispatched),
          reason: data.reason || null,
        };
      }
      if (error) {
        alertFunctionUnavailable = true;
      }
    } catch {
      alertFunctionUnavailable = true;
    }
  }

  // Fallback: record the milestone/digest cleanly in user_notifications (DB or localStorage)
  const titleEn =
    mode === 'progress_milestone' && scheme
      ? `Progress Updated: ${scheme.translations.en.title}`
      : 'SchemeSarathi Progress & Matched Schemes Digest';
  const titleKn =
    mode === 'progress_milestone' && scheme
      ? `ಪ್ರಗತಿ ನವೀಕರಣ: ${scheme.translations.kn.title}`
      : 'ಸ್ಕೀಮ್‌ಸಾರಥಿ ಪ್ರಗತಿ ಮತ್ತು ಹೊಂದಿಕೆಯಾಗುವ ಯೋಜನೆಗಳ ಸಾರಾಂಶ';

  const statusLabelEn = progressStatus ? PROGRESS_STATUS_LABELS[progressStatus].en : '';
  const statusLabelKn = progressStatus ? PROGRESS_STATUS_LABELS[progressStatus].kn : '';

  await addLocalOrDbNotification(
    {
      scheme_id: scheme?.id || null,
      scheme_slug: scheme?.slug || null,
      notification_type: mode === 'progress_milestone' ? 'progress_milestone' : 'new_scheme_match',
      title_en: titleEn,
      title_kn: titleKn,
      message_en:
        mode === 'progress_milestone'
          ? `Status updated to "${statusLabelEn}".`
          : `Summary recorded: ${matchedCount} potentially eligible scheme(s) and ${trackedCount} tracked application(s).`,
      message_kn:
        mode === 'progress_milestone'
          ? `ಸ್ಥಿತಿಯನ್ನು "${statusLabelKn}" ಗೆ ನವೀಕರಿಸಲಾಗಿದೆ.`
          : `ಸಾರಾಂಶ ದಾಖಲಾಗಿದೆ: ${matchedCount} ಸಂಭಾವ್ಯ ಅರ್ಹ ಯೋಜನೆಗಳು ಮತ್ತು ${trackedCount} ಟ್ರ್ಯಾಕ್ ಮಾಡಿದ ಅರ್ಜಿಗಳು.`,
      is_read: false,
      email_sent: false,
    },
    userId
  );

  return {
    loggedInApp: true,
    emailDispatched: false,
    reason: !userId || userId === 'local-guest'
      ? 'Sign in with your email to enable server-side email alerts.'
      : 'Saved to your Notification Inbox. Deploy the `send-scheme-alerts` Edge Function with RESEND_API_KEY for live email delivery.',
  };
}

export async function adminBroadcastSchemeAlert(schemeId: string): Promise<{ notifiedUsers: number; emailsSent: number; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { notifiedUsers: 0, emailsSent: 0, error: 'Live Supabase is not configured.' };
  }
  const { data, error } = await supabase.functions.invoke('send-scheme-alerts', {
    body: { mode: 'admin_broadcast', schemeId },
  });
  if (error) {
    return { notifiedUsers: 0, emailsSent: 0, error: 'Deploy `send-scheme-alerts` Edge Function to broadcast citizen alerts.' };
  }
  return {
    notifiedUsers: Number(data?.notifiedUsers ?? 0),
    emailsSent: Number(data?.emailsSent ?? 0),
  };
}

export function buildEmailDigestPreview(params: {
  language: Language;
  email: string;
  schemes: Scheme[];
  profile: Partial<UserProfile> | null;
  tracking: ApplicationTrackingItem[];
}): { subject: string; matchedSchemes: Scheme[]; trackedItems: Array<{ scheme: Scheme; statusLabel: string }> } {
  const { language, schemes, profile, tracking } = params;
  const matchedSchemes = schemes
    .filter(
      (s) =>
        s.verification_status === 'verified' &&
        evaluateSchemeEligibility(s, profile).overallStatus === 'Potentially Eligible'
    )
    .slice(0, 5);

  const trackedItems = tracking
    .map((t) => {
      const scheme = schemes.find((s) => s.id === t.scheme_id);
      if (!scheme) return null;
      return {
        scheme,
        statusLabel: PROGRESS_STATUS_LABELS[t.status][language],
      };
    })
    .filter((x): x is { scheme: Scheme; statusLabel: string } => Boolean(x));

  const subject =
    language === 'kn'
      ? `ಸ್ಕೀಮ್‌ಸಾರಥಿ: ${matchedSchemes.length} ಅರ್ಹ ಯೋಜನೆಗಳು ಮತ್ತು ${trackedItems.length} ಅರ್ಜಿ ಸ್ಥಿತಿ`
      : `SchemeSarathi Digest: ${matchedSchemes.length} Matched Schemes & ${trackedItems.length} Tracked Applications`;

  return { subject, matchedSchemes, trackedItems };
}
