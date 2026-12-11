import { SAMPLE_SCHEMES } from '@/data/sampleSchemes';
import { evaluateSchemeEligibility } from '@/lib/eligibilityEngine';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { ChatCitation, ChatMessage, ChatSession, Language, Scheme, UserProfile } from '@/types/scheme';

export interface AssistantQueryResponse {
  answer: string;
  language: Language;
  citations: ChatCitation[];
  followUpQuestions: string[];
  unverifiedNotice?: string | null;
}

export function detectQueryLanguage(query: string, fallback: Language): Language {
  if (/[\u0C80-\u0CFF]/.test(query)) return 'kn';
  return fallback;
}

function sanitizeContextForAI(profile: Partial<UserProfile> | null | undefined) {
  if (!profile) return {};
  // Privacy-by-design: never send name, email, user ID, or sensitive identifiers
  return {
    age: profile.age ?? null,
    ageRange: profile.age_range ?? null,
    state: profile.state ?? null,
    occupation: profile.occupation ?? null,
    educationLevel: profile.education_level ?? null,
    incomeRange: profile.income_range ?? null,
    annualIncomeInr: profile.annual_income_inr ?? null,
    gender: profile.gender ?? null,
    bplCardHolder: profile.bpl_card_holder ?? null,
    isFarmer: profile.is_farmer ?? null,
    isStudent: profile.is_student ?? null,
    hasDisability: profile.has_disability ?? null,
  };
}

const STOP_WORDS = new Set([
  'tell', 'me', 'about', 'what', 'are', 'the', 'for', 'is', 'in', 'of', 'to', 'and',
  'how', 'can', 'do', 'my', 'am', 'with', 'on', 'or', 'be', 'scheme', 'schemes',
  'yojana', 'rules', 'eligible', 'eligibility', 'explain', 'please', 'give', 'details',
  'ಬಗ್ಗೆ', 'ತಿಳಿಸಿ', 'ಯೋಜನೆ', 'ಯಾವ', 'ಏನು',
]);

/**
 * Deterministic evidence-grounded RAG simulator used ONLY when Supabase Edge Functions
 * are not configured locally. Strictly excludes unverified/sample schemes from authoritative claims.
 */
export function buildGroundedLocalRagResponse(
  query: string,
  preferredLang: Language,
  schemes: Scheme[],
  profile: Partial<UserProfile> | null | undefined
): AssistantQueryResponse {
  const language = detectQueryLanguage(query, preferredLang);
  const rawTokens = query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  const tokens = rawTokens.length > 0 ? rawTokens : query.toLowerCase().split(/\s+/).filter((t) => t.length >= 3);

  const published = schemes.filter((s) => s.publication_status === 'published');
  const verifiedSchemes = published.filter((s) => s.verification_status === 'verified');
  const unverifiedSchemes = published.filter((s) => s.verification_status !== 'verified');

  const scoreScheme = (s: Scheme) => {
    const tr = s.translations[language];
    const enTr = s.translations.en;
    const titleLower = `${tr.title} ${enTr.title} ${s.slug}`.toLowerCase();
    const haystack = [
      s.slug,
      s.category,
      s.state,
      s.department,
      tr.title,
      tr.short_description,
      tr.eligibility_summary,
      tr.benefits_summary,
      enTr.title,
      enTr.short_description,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    for (const tok of tokens) {
      if (titleLower.includes(tok)) score += 6;
      else if (haystack.includes(tok)) score += 2;
    }
    return score;
  };

  const matchedVerified = verifiedSchemes
    .map((s) => ({ scheme: s, score: scoreScheme(s) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const matchedUnverified = unverifiedSchemes
    .map((s) => ({ scheme: s, score: scoreScheme(s) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const unverifiedIsStrongerMatch =
    matchedUnverified.length > 0 &&
    (matchedVerified.length === 0 || matchedUnverified[0].score > matchedVerified[0].score);

  if (matchedVerified.length === 0 || unverifiedIsStrongerMatch) {
    const unverifiedNames = matchedUnverified.map((m) => m.scheme.translations[language].title).join(', ');
    const answer =
      language === 'kn'
        ? matchedUnverified.length > 0
          ? `ನೀವು ಕೇಳಿದ "${unverifiedNames}" ಯೋಜನೆಯು ಪ್ರಸ್ತುತ ಮಾದರಿ / ಪರಿಶೀಲನೆ ಬಾಕಿ ಇರುವ ಸ್ಥಿತಿಯಲ್ಲಿದೆ. ಅಧಿಕೃತ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳ್ಳುವವರೆಗೆ ಅದರ ಅರ್ಹತಾ ನಿಯಮಗಳನ್ನು AI ಉತ್ತರಗಳಲ್ಲಿ ದೃಢೀಕರಿಸಲಾಗುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ.`
          : 'ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಸಂಬಂಧಿಸಿದ ಪರಿಶೀಲಿಸಿದ ಸರ್ಕಾರಿ ಯೋಜನೆಯ ದಾಖಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ. ಪಿಎಂ-ಕಿಸಾನ್, ಗೃಹ ಲಕ್ಷ್ಮಿ, ಶಕ್ತಿ, ವಿದ್ಯಾಸಿರಿ ಅಥವಾ ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಕುರಿತು ಕೇಳಿ ನೋಡಿ.'
        : matchedUnverified.length > 0
          ? `The scheme(s) matching your query (${unverifiedNames}) are currently marked as Sample / Needs Official Review and are excluded from authoritative AI answers until verified by an administrator. Please check the official portal directly.`
          : 'I could not find a verified scheme record matching your question in the approved knowledge base. Try asking about verified schemes such as PM-KISAN, Gruha Lakshmi, Shakti, Vidyasiri, or Ayushman Bharat PM-JAY.';

    return {
      answer,
      language,
      citations: [],
      followUpQuestions:
        language === 'kn'
          ? ['ನಿಮ್ಮ ರಾಜ್ಯ ಯಾವುದು?', 'ನೀವು ಕೃಷಿ, ಶಿಕ್ಷಣ, ಆರೋಗ್ಯ ಅಥವಾ ಮಹಿಳಾ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕುತ್ತಿದ್ದೀರಾ?']
          : ['Which state do you live in?', 'Are you looking for Agriculture, Education, Healthcare, or Women Welfare schemes?'],
      unverifiedNotice:
        matchedUnverified.length > 0
          ? language === 'kn'
            ? 'ಮಾದರಿ / ಪರಿಶೀಲನೆ ಬಾಕಿ ಇರುವ ದಾಖಲೆಗಳನ್ನು ಅಧಿಕೃತ AI ಉತ್ತರಗಳಿಂದ ಹೊರಗಿಡಲಾಗಿದೆ.'
            : 'Sample or review-pending records are excluded from authoritative AI claims.'
          : null,
    };
  }

  const lines: string[] = [];
  const citations: ChatCitation[] = [];

  for (const { scheme } of matchedVerified) {
    const tr = scheme.translations[language];
    const evalResult = evaluateSchemeEligibility(scheme, profile);
    const statusLabel =
      language === 'kn'
        ? evalResult.overallStatus === 'Potentially Eligible'
          ? 'ಸಂಭಾವ್ಯ ಅರ್ಹರು'
          : evalResult.overallStatus === 'Criteria Not Matched'
            ? 'ನಿಯಮಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ'
            : 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯ'
        : evalResult.overallStatus;

    lines.push(
      `### ${tr.title}\n` +
        `• **${language === 'kn' ? 'ಪ್ರಯೋಜನ' : 'Benefit'}:** ${tr.benefits_summary}\n` +
        `• **${language === 'kn' ? 'ಅರ್ಹತೆ' : 'Eligibility'}:** ${tr.eligibility_summary}\n` +
        `• **${language === 'kn' ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲನೆ' : 'Rule Check (Your Context)'}:** ${statusLabel}` +
        (tr.limitations ? `\n• **${language === 'kn' ? 'ಮಿತಿಗಳು/ಷರತ್ತುಗಳು' : 'Conditions / Exclusions'}:** ${tr.limitations}` : '')
    );

    const primaryUrl = scheme.official_application_url || scheme.sources[0]?.source_url;
    if (primaryUrl) {
      citations.push({
        schemeTitle: tr.title,
        schemeSlug: scheme.slug,
        url: primaryUrl,
        lastVerifiedAt: scheme.last_verified_at,
      });
    }
  }

  const followUpQuestions: string[] = [];
  if (!profile?.state) {
    followUpQuestions.push(language === 'kn' ? 'ನೀವು ಕರ್ನಾಟಕದ ನಿವಾಸಿಯೇ ಅಥವಾ ಬೇರೆ ರಾಜ್ಯದವರೇ?' : 'Are you a resident of Karnataka or another Indian state?');
  }
  if (!profile?.occupation && !profile?.is_farmer && !profile?.is_student) {
    followUpQuestions.push(language === 'kn' ? 'ನಿಮ್ಮ ವೃತ್ತಿ ಏನು (ರೈತ, ವಿದ್ಯಾರ್ಥಿ, ಇತ್ಯಾದಿ)?' : 'What is your current occupation (e.g., farmer, student, employed)?');
  }
  if (!profile?.annual_income_inr && !profile?.income_range) {
    followUpQuestions.push(language === 'kn' ? 'ನಿಮ್ಮ ಅಂದಾಜು ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ ಎಷ್ಟು?' : 'What is your approximate annual household income range?');
  }

  return {
    answer: lines.join('\n\n'),
    language,
    citations,
    followUpQuestions,
    unverifiedNotice:
      matchedUnverified.length > 0
        ? language === 'kn'
          ? 'ಗಮನಿಸಿ: ಸಂಬಂಧಿತ ಮಾದರಿ/ಪರಿಶೀಲನೆ ಬಾಕಿ ಇರುವ ಯೋಜನೆಗಳನ್ನು ಅಧಿಕೃತ ಉತ್ತರದಿಂದ ಹೊರಗಿಡಲಾಗಿದೆ.'
          : 'Note: Related sample/needs-review schemes were excluded from authoritative claims.'
        : null,
  };
}

let edgeFunctionUnavailable = false;

export async function askSchemeAssistant(params: {
  query: string;
  language: Language;
  sessionId?: string;
  profile?: Partial<UserProfile> | null;
  availableSchemes?: Scheme[];
}): Promise<AssistantQueryResponse> {
  const { query, language, sessionId, profile, availableSchemes } = params;

  if (isSupabaseConfigured && supabase && !edgeFunctionUnavailable) {
    try {
      const { data, error } = await supabase.functions.invoke('scheme-assistant', {
        body: {
          query,
          language,
          sessionId,
          eligibilityContext: sanitizeContextForAI(profile),
        },
      });

      if (!error && data && typeof data.answer === 'string') {
        return data as AssistantQueryResponse;
      }
      if (error) {
        edgeFunctionUnavailable = true;
      }
    } catch {
      edgeFunctionUnavailable = true;
    }
  }

  // Grounded local fallback when Edge Function is not deployed/configured
  return buildGroundedLocalRagResponse(
    query,
    language,
    availableSchemes && availableSchemes.length > 0 ? availableSchemes : SAMPLE_SCHEMES,
    profile
  );
}

export async function fetchChatSessions(userId?: string | null): Promise<ChatSession[]> {
  if (!isSupabaseConfigured || !supabase || !userId) return [];
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('id, title, language, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(15);

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    language: row.language as Language,
    updatedAt: row.updated_at,
  }));
}

export async function createChatSession(title: string, language: Language, userId?: string | null): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase || !userId) return null;
  const { data, error } = await supabase
    .from('chat_sessions')
    .insert({ user_id: userId, title: title.slice(0, 80), language })
    .select('id')
    .single();
  if (error || !data) return null;
  return data.id;
}

export async function fetchSessionMessages(sessionId: string): Promise<ChatMessage[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true });

  if (error || !data) return [];
  return data.map((m) => ({
    id: m.id,
    role: m.role,
    content: m.content,
    language: m.language as Language,
    citations: Array.isArray(m.citations) ? m.citations : [],
    followUpQuestions: Array.isArray(m.follow_up_questions) ? m.follow_up_questions : [],
    createdAt: m.created_at,
  }));
}
