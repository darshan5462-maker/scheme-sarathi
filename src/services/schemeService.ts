import { SAMPLE_NOTIFICATIONS, SAMPLE_SCHEMES } from '@/data/sampleSchemes';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  AdminAnalytics,
  ApplicationProgressStatus,
  ApplicationTrackingItem,
  Language,
  PublicationStatus,
  Scheme,
  SchemeNotification,
  SchemeSource,
  UserProfile,
  VerificationStatus,
} from '@/types/scheme';

const LS_KEYS = {
  schemes: 'schemesarathi_local_schemes_v1',
  profile: 'schemesarathi_local_profile_v1',
  saved: 'schemesarathi_local_saved_v1',
  viewed: 'schemesarathi_local_viewed_v1',
  tracking: 'schemesarathi_local_tracking_v1',
  checklists: 'schemesarathi_local_checklists_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues
  }
}

function getLocalSchemes(): Scheme[] {
  const stored = readLocal<Scheme[] | null>(LS_KEYS.schemes, null);
  if (stored && stored.length > 0) return stored;
  writeLocal(LS_KEYS.schemes, SAMPLE_SCHEMES);
  return SAMPLE_SCHEMES;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbRowToScheme(row: any): Scheme {
  const translationsList = Array.isArray(row.scheme_translations) ? row.scheme_translations : [];
  const enRow = translationsList.find((t: { language: string }) => t.language === 'en') || translationsList[0];
  const knRow = translationsList.find((t: { language: string }) => t.language === 'kn') || enRow;

  const normalizeTrans = (t: typeof enRow, lang: Language) => ({
    id: t?.id,
    scheme_id: t?.scheme_id,
    language: lang,
    title: t?.title || row.slug,
    short_description: t?.short_description || '',
    overview: t?.overview || '',
    objectives: t?.objectives || '',
    eligibility_summary: t?.eligibility_summary || '',
    benefits_summary: t?.benefits_summary || '',
    limitations: t?.limitations || '',
    application_steps: Array.isArray(t?.application_steps) ? t.application_steps : [],
  });

  return {
    id: row.id,
    slug: row.slug,
    scheme_code: row.scheme_code,
    category: row.category,
    government_level: row.government_level,
    state: row.state,
    department: row.department,
    intended_beneficiaries: row.intended_beneficiaries || '',
    official_application_url: row.official_application_url,
    application_deadline: row.application_deadline,
    deadline_note_en: row.deadline_note_en,
    deadline_note_kn: row.deadline_note_kn,
    publication_status: row.publication_status,
    verification_status: row.verification_status,
    last_verified_at: row.last_verified_at,
    view_count: row.view_count ?? 0,
    translations: {
      en: normalizeTrans(enRow, 'en'),
      kn: normalizeTrans(knRow, 'kn'),
    },
    eligibility_rules: (row.eligibility_rules || []).sort(
      (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order
    ),
    documents: (row.scheme_documents || []).sort(
      (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order
    ),
    sources: row.scheme_sources || [],
  };
}

export async function fetchSchemes(includeUnpublished = false): Promise<Scheme[]> {
  if (!isSupabaseConfigured || !supabase) {
    const all = getLocalSchemes();
    return includeUnpublished ? all : all.filter((s) => s.publication_status === 'published');
  }

  let query = supabase
    .from('schemes')
    .select(
      `*,
       scheme_translations(*),
       eligibility_rules(*),
       scheme_documents(*),
       scheme_sources(*)`
    )
    .order('last_verified_at', { ascending: false, nullsFirst: false });

  if (!includeUnpublished) {
    query = query.eq('publication_status', 'published');
  }

  const { data, error } = await query;
  if (error) throw error;
  if ((!data || data.length === 0) && !includeUnpublished) {
    return SAMPLE_SCHEMES.filter((s) => s.publication_status === 'published');
  }
  return (data || []).map(mapDbRowToScheme);
}

export async function fetchSchemeBySlug(slug: string): Promise<Scheme | null> {
  if (!isSupabaseConfigured || !supabase) {
    return getLocalSchemes().find((s) => s.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from('schemes')
    .select(
      `*,
       scheme_translations(*),
       eligibility_rules(*),
       scheme_documents(*),
       scheme_sources(*)`
    )
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  if (data) return mapDbRowToScheme(data);
  return SAMPLE_SCHEMES.find((s) => s.slug === slug) ?? null;
}

export async function recordSchemeView(schemeId: string, userId?: string | null): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const viewed = readLocal<string[]>(LS_KEYS.viewed, []);
    const next = [schemeId, ...viewed.filter((id) => id !== schemeId)].slice(0, 8);
    writeLocal(LS_KEYS.viewed, next);
    return;
  }

  await supabase.rpc('increment_scheme_view', { target_scheme_id: schemeId });
  if (userId) {
    await supabase.from('recently_viewed_schemes').upsert(
      { user_id: userId, scheme_id: schemeId, viewed_at: new Date().toISOString() },
      { onConflict: 'user_id,scheme_id' }
    );
  }
}

export async function fetchRecentlyViewedIds(userId?: string | null): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return readLocal<string[]>(LS_KEYS.viewed, []);
  }
  const { data, error } = await supabase
    .from('recently_viewed_schemes')
    .select('scheme_id')
    .eq('user_id', userId)
    .order('viewed_at', { ascending: false })
    .limit(6);

  if (error) return [];
  return (data || []).map((r) => r.scheme_id);
}

export async function fetchSavedSchemeIds(userId?: string | null): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return readLocal<string[]>(LS_KEYS.saved, []);
  }
  const { data, error } = await supabase
    .from('saved_schemes')
    .select('scheme_id')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return [];
  return (data || []).map((r) => r.scheme_id);
}

export async function toggleSavedScheme(schemeId: string, userId?: string | null): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    const current = readLocal<string[]>(LS_KEYS.saved, []);
    const next = current.includes(schemeId) ? current.filter((id) => id !== schemeId) : [schemeId, ...current];
    writeLocal(LS_KEYS.saved, next);
    return next;
  }

  const current = await fetchSavedSchemeIds(userId);
  if (current.includes(schemeId)) {
    await supabase.from('saved_schemes').delete().eq('user_id', userId).eq('scheme_id', schemeId);
    return current.filter((id) => id !== schemeId);
  } else {
    await supabase.from('saved_schemes').insert({ user_id: userId, scheme_id: schemeId });
    return [schemeId, ...current];
  }
}

export async function fetchUserProfile(userId?: string | null): Promise<UserProfile | null> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return readLocal<UserProfile | null>(LS_KEYS.profile, null);
  }
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data as UserProfile | null;
}

export async function upsertUserProfile(profile: UserProfile): Promise<UserProfile> {
  if (!isSupabaseConfigured || !supabase || profile.id === 'local-guest') {
    writeLocal(LS_KEYS.profile, profile);
    return profile;
  }
  const { data, error } = await supabase
    .from('profiles')
    .upsert({ ...profile, updated_at: new Date().toISOString() }, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return data as UserProfile;
}

export async function fetchApplicationTracking(userId?: string | null): Promise<ApplicationTrackingItem[]> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return readLocal<ApplicationTrackingItem[]>(LS_KEYS.tracking, []);
  }
  const { data, error } = await supabase
    .from('application_tracking')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) return [];
  return (data || []) as ApplicationTrackingItem[];
}

export async function upsertApplicationTracking(
  schemeId: string,
  status: ApplicationProgressStatus,
  notes: string,
  userId?: string | null
): Promise<ApplicationTrackingItem[]> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    const items = readLocal<ApplicationTrackingItem[]>(LS_KEYS.tracking, []);
    const existingIdx = items.findIndex((i) => i.scheme_id === schemeId);
    const updated: ApplicationTrackingItem = {
      id: existingIdx >= 0 ? items[existingIdx].id : `track-${schemeId}`,
      scheme_id: schemeId,
      status,
      notes,
      is_user_maintained: true,
      updated_at: new Date().toISOString(),
    };
    const next = existingIdx >= 0 ? items.map((it, idx) => (idx === existingIdx ? updated : it)) : [updated, ...items];
    writeLocal(LS_KEYS.tracking, next);
    return next;
  }

  const { error } = await supabase.from('application_tracking').upsert(
    {
      user_id: userId,
      scheme_id: schemeId,
      status,
      notes,
      is_user_maintained: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,scheme_id' }
  );
  if (error) throw error;
  return fetchApplicationTracking(userId);
}

export async function fetchDocumentChecklist(schemeId: string, userId?: string | null): Promise<Record<string, boolean>> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    const all = readLocal<Record<string, Record<string, boolean>>>(LS_KEYS.checklists, {});
    return all[schemeId] || {};
  }
  const { data, error } = await supabase
    .from('document_checklists')
    .select('document_id, is_collected')
    .eq('user_id', userId)
    .eq('scheme_id', schemeId);

  if (error) return {};
  const map: Record<string, boolean> = {};
  for (const row of data || []) {
    map[row.document_id] = row.is_collected;
  }
  return map;
}

export async function toggleChecklistDocument(
  schemeId: string,
  documentId: string,
  isCollected: boolean,
  userId?: string | null
): Promise<Record<string, boolean>> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    const all = readLocal<Record<string, Record<string, boolean>>>(LS_KEYS.checklists, {});
    const current = all[schemeId] || {};
    const nextScheme = { ...current, [documentId]: isCollected };
    writeLocal(LS_KEYS.checklists, { ...all, [schemeId]: nextScheme });
    return nextScheme;
  }

  const { error } = await supabase.from('document_checklists').upsert(
    {
      user_id: userId,
      scheme_id: schemeId,
      document_id: documentId,
      is_collected: isCollected,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,scheme_id,document_id' }
  );
  if (error) throw error;
  return fetchDocumentChecklist(schemeId, userId);
}

export async function resetChecklist(schemeId: string, userId?: string | null): Promise<Record<string, boolean>> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    const all = readLocal<Record<string, Record<string, boolean>>>(LS_KEYS.checklists, {});
    writeLocal(LS_KEYS.checklists, { ...all, [schemeId]: {} });
    return {};
  }
  await supabase.from('document_checklists').delete().eq('user_id', userId).eq('scheme_id', schemeId);
  return {};
}

export async function fetchNotifications(): Promise<SchemeNotification[]> {
  if (!isSupabaseConfigured || !supabase) {
    return SAMPLE_NOTIFICATIONS;
  }
  const { data, error } = await supabase
    .from('scheme_notifications')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(5);
  if (error || !data || data.length === 0) return SAMPLE_NOTIFICATIONS;
  return data as SchemeNotification[];
}

export async function checkIsAdmin(userId?: string | null): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase || !userId) return false;
  const { data, error } = await supabase.from('admin_roles').select('role').eq('user_id', userId).maybeSingle();
  if (error) return false;
  return Boolean(data?.role);
}

export async function adminUpdateSchemeStatus(
  schemeId: string,
  updates: {
    publication_status?: PublicationStatus;
    verification_status?: VerificationStatus;
    last_verified_at?: string | null;
  },
  adminUserId?: string | null
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const all = getLocalSchemes();
    const next = all.map((s) => (s.id === schemeId ? { ...s, ...updates } : s));
    writeLocal(LS_KEYS.schemes, next);
    return;
  }

  const { error } = await supabase
    .from('schemes')
    .update({
      ...updates,
      verified_by: updates.verification_status === 'verified' ? adminUserId ?? null : undefined,
    })
    .eq('id', schemeId);
  if (error) throw error;
}

export async function adminCreateScheme(payload: {
  slug: string;
  category: Scheme['category'];
  government_level: Scheme['government_level'];
  state: string;
  department: string;
  intended_beneficiaries: string;
  official_application_url: string;
  title_en: string;
  title_kn: string;
  short_description_en: string;
  short_description_kn: string;
  overview_en: string;
  overview_kn: string;
  eligibility_summary_en: string;
  eligibility_summary_kn: string;
  benefits_summary_en: string;
  benefits_summary_kn: string;
  publication_status: PublicationStatus;
  verification_status: VerificationStatus;
}): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const all = getLocalSchemes();
    const id = `local-scheme-${Date.now()}`;
    const newScheme: Scheme = {
      id,
      slug: payload.slug,
      category: payload.category,
      government_level: payload.government_level,
      state: payload.state,
      department: payload.department,
      intended_beneficiaries: payload.intended_beneficiaries,
      official_application_url: payload.official_application_url || null,
      application_deadline: null,
      publication_status: payload.publication_status,
      verification_status: payload.verification_status,
      last_verified_at: payload.verification_status === 'verified' ? new Date().toISOString() : null,
      view_count: 0,
      translations: {
        en: {
          language: 'en',
          title: payload.title_en,
          short_description: payload.short_description_en,
          overview: payload.overview_en,
          eligibility_summary: payload.eligibility_summary_en,
          benefits_summary: payload.benefits_summary_en,
          application_steps: ['Visit the official government portal linked below.'],
        },
        kn: {
          language: 'kn',
          title: payload.title_kn || payload.title_en,
          short_description: payload.short_description_kn || payload.short_description_en,
          overview: payload.overview_kn || payload.overview_en,
          eligibility_summary: payload.eligibility_summary_kn || payload.eligibility_summary_en,
          benefits_summary: payload.benefits_summary_kn || payload.benefits_summary_en,
          application_steps: ['ಕೆಳಗೆ ನೀಡಿರುವ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗೆ ಭೇಟಿ ನೀಡಿ.'],
        },
      },
      eligibility_rules: [],
      documents: [],
      sources: payload.official_application_url
        ? [
            {
              id: `src-${Date.now()}`,
              scheme_id: id,
              source_title: 'Official Portal',
              source_url: payload.official_application_url,
              source_type: 'official_portal',
              last_checked_at: new Date().toISOString(),
              verification_status: payload.verification_status === 'verified' ? 'verified' : 'pending',
            },
          ]
        : [],
    };
    writeLocal(LS_KEYS.schemes, [newScheme, ...all]);
    return;
  }

  const { data: created, error } = await supabase
    .from('schemes')
    .insert({
      slug: payload.slug,
      category: payload.category,
      government_level: payload.government_level,
      state: payload.state,
      department: payload.department,
      intended_beneficiaries: payload.intended_beneficiaries,
      official_application_url: payload.official_application_url || null,
      publication_status: payload.publication_status,
      verification_status: payload.verification_status,
      last_verified_at: payload.verification_status === 'verified' ? new Date().toISOString() : null,
    })
    .select('id')
    .single();
  if (error) throw error;

  const { error: transErr } = await supabase.from('scheme_translations').insert([
    {
      scheme_id: created.id,
      language: 'en',
      title: payload.title_en,
      short_description: payload.short_description_en,
      overview: payload.overview_en,
      eligibility_summary: payload.eligibility_summary_en,
      benefits_summary: payload.benefits_summary_en,
      application_steps: ['Visit the official government portal for detailed application steps.'],
    },
    {
      scheme_id: created.id,
      language: 'kn',
      title: payload.title_kn || payload.title_en,
      short_description: payload.short_description_kn || payload.short_description_en,
      overview: payload.overview_kn || payload.overview_en,
      eligibility_summary: payload.eligibility_summary_kn || payload.eligibility_summary_en,
      benefits_summary: payload.benefits_summary_kn || payload.benefits_summary_en,
      application_steps: ['ವಿವರವಾದ ಅರ್ಜಿ ಹಂತಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗೆ ಭೇಟಿ ನೀಡಿ.'],
    },
  ]);
  if (transErr) throw transErr;

  if (payload.official_application_url) {
    await supabase.from('scheme_sources').insert({
      scheme_id: created.id,
      source_title: 'Official Government Portal',
      source_url: payload.official_application_url,
      source_type: 'official_portal',
      last_checked_at: new Date().toISOString(),
      verification_status: payload.verification_status === 'verified' ? 'verified' : 'pending',
    });
  }
}

export async function adminUpdateSourceStatus(
  schemeId: string,
  sourceId: string,
  status: SchemeSource['verification_status']
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const all = getLocalSchemes();
    const next = all.map((s) =>
      s.id === schemeId
        ? {
            ...s,
            sources: s.sources.map((src) =>
              src.id === sourceId ? { ...src, verification_status: status, last_checked_at: new Date().toISOString() } : src
            ),
          }
        : s
    );
    writeLocal(LS_KEYS.schemes, next);
    return;
  }

  const { error } = await supabase
    .from('scheme_sources')
    .update({ verification_status: status, last_checked_at: new Date().toISOString() })
    .eq('id', sourceId);
  if (error) throw error;
}

export async function fetchAdminAnalytics(): Promise<AdminAnalytics> {
  if (!isSupabaseConfigured || !supabase) {
    const all = getLocalSchemes();
    const tracking = readLocal<ApplicationTrackingItem[]>(LS_KEYS.tracking, []);
    const saved = readLocal<string[]>(LS_KEYS.saved, []);
    const catMap = new Map<string, number>();
    for (const s of all) {
      catMap.set(s.category, (catMap.get(s.category) || 0) + 1);
    }
    const statusMap = new Map<string, number>();
    for (const t of tracking) {
      statusMap.set(t.status, (statusMap.get(t.status) || 0) + 1);
    }
    return {
      total_schemes: all.length,
      published_schemes: all.filter((s) => s.publication_status === 'published').length,
      verified_schemes: all.filter((s) => s.verification_status === 'verified').length,
      needs_review_schemes: all.filter(
        (s) => s.verification_status === 'needs_review' || s.verification_status === 'sample_testing'
      ).length,
      outdated_schemes: all.filter((s) => s.verification_status === 'outdated').length,
      broken_sources: all.reduce(
        (acc, s) => acc + s.sources.filter((src) => src.verification_status === 'broken' || src.verification_status === 'outdated').length,
        0
      ),
      total_views: all.reduce((acc, s) => acc + s.view_count, 0),
      total_saved_bookmarks: saved.length,
      total_tracked_applications: tracking.length,
      total_chat_sessions: 1,
      category_counts: Array.from(catMap.entries()).map(([category, count]) => ({ category, count })),
      tracking_status_counts: Array.from(statusMap.entries()).map(([status, count]) => ({ status, count })),
    };
  }

  const { data, error } = await supabase.rpc('get_admin_analytics');
  if (error) throw error;
  return data as AdminAnalytics;
}
