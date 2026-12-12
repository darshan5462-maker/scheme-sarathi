import { SAMPLE_SCHEMES } from '@/data/sampleSchemes';
import { getDocumentIssuingAuthority } from '@/lib/documentAuthorities';
import { evaluateSchemeEligibility } from '@/lib/eligibilityEngine';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  AssistantIntent,
  ChatCitation,
  ChatMessage,
  ChatSession,
  Language,
  QuickContextAction,
  Scheme,
  UserProfile,
} from '@/types/scheme';

export interface AssistantQueryResponse {
  answer: string;
  language: Language;
  intent?: AssistantIntent;
  citations: ChatCitation[];
  followUpQuestions: string[];
  contextActions?: QuickContextAction[];
  extractedProfilePatch?: Partial<UserProfile> | null;
  unverifiedNotice?: string | null;
}

export function detectQueryLanguage(query: string, fallback: Language): Language {
  if (/[\u0C80-\u0CFF]/.test(query)) return 'kn';
  return fallback;
}

export function detectQueryIntent(query: string): AssistantIntent {
  const q = query.toLowerCase();
  if (/(document|documents|paper|papers|certificate|certificates|proof|kyc|ekyc|ದಾಖಲೆ|ಪ್ರಮಾಣಪತ್ರ|ಪತ್ರ)/.test(q)) {
    return 'documents';
  }
  if (/(how to apply|apply|steps|step|procedure|process|portal|register|registration|ಅರ್ಜಿ|ನೋಂದಣಿ|ಹಂತ|ಹೇಗೆ)/.test(q)) {
    return 'how_to_apply';
  }
  if (/(eligib|qualify|criteria|can i get|am i|match|ಅರ್ಹ|ಅರ್ಹತೆ|ಸಿಗುತ್ತದೆಯೇ|ಬರುತ್ತದೆಯೇ)/.test(q)) {
    return 'eligibility';
  }
  if (/(benefit|benefits|amount|money|how much|coverage|stipend|installment|limit|exclusion|ಪ್ರಯೋಜನ|ಹಣ|ಮೊತ್ತ|ಸಹಾಯ)/.test(q)) {
    return 'benefits';
  }
  if (/(which scheme|what scheme|recommend|suggest|for me|what can i get|i am a|ನನಗೆ ಯಾವ|ಯಾವ ಯೋಜನೆ|ನಾನು )/.test(q)) {
    return 'discovery';
  }
  return 'general';
}

export function extractContextFromQuery(query: string): Partial<UserProfile> {
  const q = query.toLowerCase();
  const patch: Partial<UserProfile> = {};

  if (/\bkarnataka\b|ಕರ್ನಾಟಕ|bengaluru|mysuru|mangaluru|hubballi|belagavi/.test(q)) {
    patch.state = 'Karnataka';
  }
  if (/\b(woman|women|female|mother|girl|widow|lady|ಮಹಿಳೆ|ಯಜಮಾನಿ|ವಿದ್ಯಾರ್ಥಿನಿ)\b/.test(q)) {
    patch.gender = 'female';
  } else if (/\b(man|male|boy|ಪುರುಷ)\b/.test(q)) {
    patch.gender = 'male';
  }
  if (/\b(farmer|farming|agriculture|kisan|rythu|landholding|ರೈತ|ಕೃಷಿ)\b/.test(q)) {
    patch.is_farmer = true;
    patch.occupation = 'Farmer';
  }
  if (/\b(student|college|studying|post-matric|scholarship|diploma|degree|ವಿದ್ಯಾರ್ಥಿ|ಕಾಲೇಜು)\b/.test(q)) {
    patch.is_student = true;
    if (!patch.occupation) patch.occupation = 'Student';
  }
  if (/\b(bpl|antyodaya|ration card|poor|ews|ಬಿಪಿಎಲ್|ಅಂತ್ಯೋದಯ)\b/.test(q)) {
    patch.bpl_card_holder = true;
  }
  if (/\b(graduate|postgraduate|diploma)\b/.test(q)) {
    if (q.includes('postgraduate')) patch.education_level = 'Postgraduate';
    else if (q.includes('diploma')) patch.education_level = 'Diploma';
    else patch.education_level = 'Graduate';
  }

  // Extract approximate annual income in INR if mentioned (e.g., "1.5 lakh", "80000")
  const lakhMatch = /(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|ಲಕ್ಷ)/i.exec(query);
  if (lakhMatch) {
    const val = Math.round(parseFloat(lakhMatch[1]) * 100000);
    if (!Number.isNaN(val) && val > 0) {
      patch.annual_income_inr = val;
      if (val < 100000) patch.income_range = 'below_1l';
      else if (val <= 250000) patch.income_range = '1l_2.5l';
      else if (val <= 500000) patch.income_range = '2.5l_5l';
      else if (val <= 800000) patch.income_range = '5l_8l';
      else patch.income_range = 'above_8l';
    }
  }

  const ageMatch = /(\d{1,2})\s*(?:years?\s*old|yr|yrs|ವರ್ಷ)/i.exec(query);
  if (ageMatch) {
    const age = parseInt(ageMatch[1], 10);
    if (age >= 1 && age <= 110) patch.age = age;
  }

  return patch;
}

function sanitizeContextForAI(profile: Partial<UserProfile> | null | undefined) {
  if (!profile) return {};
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
  'documents', 'document', 'required', 'apply', 'steps', 'benefit', 'benefits', 'i', 'a',
  'which', 'should', 'need', 'this', 'that', 'it', 'they', 'from', 'have', 'get',
  'ಬಗ್ಗೆ', 'ತಿಳಿಸಿ', 'ಯೋಜನೆ', 'ಯಾವ', 'ಏನು', 'ಹೇಗೆ', 'ನನಗೆ', 'ನಾನು',
]);

function buildContextActions(
  language: Language,
  mergedProfile: Partial<UserProfile>,
  matchedSchemes: Scheme[]
): QuickContextAction[] {
  const actions: QuickContextAction[] = [];
  const rulesText = matchedSchemes
    .flatMap((s) => s.eligibility_rules.map((r) => r.rule_key))
    .join(' ');

  if (!mergedProfile.state) {
    actions.push({
      id: 'ctx-ka',
      label: language === 'kn' ? '+ ಕರ್ನಾಟಕ ನಿವಾಸಿ' : '+ Karnataka Resident',
      patch: { state: 'Karnataka' },
    });
  }
  if (!mergedProfile.gender && (rulesText.includes('gender') || matchedSchemes.length === 0)) {
    actions.push({
      id: 'ctx-female',
      label: language === 'kn' ? '+ ಮಹಿಳಾ ಅರ್ಜಿದಾರರು' : '+ Female Applicant',
      patch: { gender: 'female' },
    });
  }
  if (mergedProfile.is_farmer == null && (rulesText.includes('is_farmer') || matchedSchemes.length === 0)) {
    actions.push({
      id: 'ctx-farmer',
      label: language === 'kn' ? '+ ರೈತ ಕುಟುಂಬ' : '+ Farmer Family',
      patch: { is_farmer: true, occupation: 'Farmer' },
    });
  }
  if (mergedProfile.is_student == null && (rulesText.includes('is_student') || matchedSchemes.length === 0)) {
    actions.push({
      id: 'ctx-student',
      label: language === 'kn' ? '+ ವಿದ್ಯಾರ್ಥಿ' : '+ Student',
      patch: { is_student: true, occupation: 'Student' },
    });
  }
  if (mergedProfile.bpl_card_holder == null && (rulesText.includes('bpl_card_holder') || matchedSchemes.length === 0)) {
    actions.push({
      id: 'ctx-bpl',
      label: language === 'kn' ? '+ ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ' : '+ BPL Ration Card',
      patch: { bpl_card_holder: true },
    });
  }
  if (!mergedProfile.income_range && !mergedProfile.annual_income_inr) {
    actions.push({
      id: 'ctx-income-low',
      label: language === 'kn' ? '+ ಆದಾಯ ₹2.5 ಲಕ್ಷದೊಳಗೆ' : '+ Income Below ₹2.5L',
      patch: { income_range: '1l_2.5l', annual_income_inr: 200000 },
    });
  }

  return actions.slice(0, 4);
}

/**
 * Intent-aware, multi-turn, evidence-grounded RAG assistant.
 * Strictly excludes sample_testing / needs_review / outdated schemes from authoritative claims.
 */
export function buildGroundedLocalRagResponse(
  query: string,
  preferredLang: Language,
  schemes: Scheme[],
  profile: Partial<UserProfile> | null | undefined,
  contextSlugs: string[] = []
): AssistantQueryResponse {
  const language = detectQueryLanguage(query, preferredLang);
  const intent = detectQueryIntent(query);
  const extractedPatch = extractContextFromQuery(query);
  const mergedProfile: Partial<UserProfile> = { ...(profile || {}), ...extractedPatch };
  const hasExtractedInfo = Object.keys(extractedPatch).length > 0;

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
      s.intended_beneficiaries,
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

  let matchedVerified = verifiedSchemes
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

  // Multi-turn follow-up resolution ("What documents do I need?" after discussing Gruha Lakshmi)
  if (matchedVerified.length === 0 && !unverifiedIsStrongerMatch && contextSlugs.length > 0 && intent !== 'discovery') {
    const prevSchemes = verifiedSchemes.filter((s) => contextSlugs.includes(s.slug));
    if (prevSchemes.length > 0) {
      matchedVerified = prevSchemes.map((s) => ({ scheme: s, score: 5 }));
    }
  }

  // Discovery intent ("Which schemes can I get?"): evaluate all verified schemes against profile + extracted context
  if ((intent === 'discovery' || matchedVerified.length === 0) && !unverifiedIsStrongerMatch && (hasExtractedInfo || intent === 'discovery')) {
    const rankedByProfile = verifiedSchemes
      .map((s) => {
        const ev = evaluateSchemeEligibility(s, mergedProfile);
        const bonus = ev.overallStatus === 'Potentially Eligible' ? 40 : ev.overallStatus === 'More Information Required' ? 15 : -20;
        return { scheme: s, score: ev.matchScore + bonus, ev };
      })
      .filter((item) => item.ev.overallStatus !== 'Criteria Not Matched')
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (rankedByProfile.length > 0) {
      matchedVerified = rankedByProfile.map(({ scheme, score }) => ({ scheme, score }));
    }
  }

  if (matchedVerified.length === 0 || unverifiedIsStrongerMatch) {
    const unverifiedNames = matchedUnverified.map((m) => m.scheme.translations[language].title).join(', ');
    const answer =
      language === 'kn'
        ? matchedUnverified.length > 0
          ? `ನೀವು ಕೇಳಿದ **${unverifiedNames}** ಯೋಜನೆಯು ಪ್ರಸ್ತುತ ಮಾದರಿ / ಪರಿಶೀಲನೆ ಬಾಕಿ ಇರುವ ಸ್ಥಿತಿಯಲ್ಲಿದೆ. ಅಧಿಕೃತ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳ್ಳುವವರೆಗೆ ಅದರ ಅರ್ಹತಾ ನಿಯಮಗಳನ್ನು AI ಉತ್ತರಗಳಲ್ಲಿ ದೃಢೀಕರಿಸಲಾಗುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ.`
          : 'ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಸಂಬಂಧಿಸಿದ ಪರಿಶೀಲಿಸಿದ ಸರ್ಕಾರಿ ಯೋಜನೆಯ ದಾಖಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ. ಪಿಎಂ-ಕಿಸಾನ್, ಗೃಹ ಲಕ್ಷ್ಮಿ, ಶಕ್ತಿ, ವಿದ್ಯಾಸಿರಿ ಅಥವಾ ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಕುರಿತು ಕೇಳಿ ನೋಡಿ, ಅಥವಾ ಕೆಳಗಿನ ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.'
        : matchedUnverified.length > 0
          ? `The scheme(s) matching your query (**${unverifiedNames}**) are currently marked as **Sample / Needs Official Review** and are excluded from authoritative AI answers until verified by an administrator. Please check the official government portal directly.`
          : 'I could not find a verified scheme record matching that specific query. Try asking about verified schemes like **PM-KISAN**, **Gruha Lakshmi**, **Shakti**, **Vidyasiri**, or **Ayushman Bharat PM-JAY**, or select your situation below so I can recommend schemes for you.';

    return {
      answer,
      language,
      intent,
      citations: [],
      followUpQuestions:
        language === 'kn'
          ? ['ನಾನು ಕರ್ನಾಟಕದ ರೈತ, ನನಗೆ ಯಾವ ಯೋಜನೆ ಸಿಗುತ್ತದೆ?', 'ನಾನು ವಿದ್ಯಾರ್ಥಿ, ವಿದ್ಯಾರ್ಥಿವೇತನ ಯೋಜನೆಗಳು ಯಾವುವು?']
          : ['I am a farmer in Karnataka, which schemes fit me?', 'What documents are needed for Gruha Lakshmi?'],
      contextActions: buildContextActions(language, mergedProfile, []),
      extractedProfilePatch: hasExtractedInfo ? extractedPatch : null,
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
  const matchedList = matchedVerified.map((m) => m.scheme);

  if (hasExtractedInfo) {
    const detectedSummary = [
      extractedPatch.state ? `State: ${extractedPatch.state}` : null,
      extractedPatch.gender ? `Gender: ${extractedPatch.gender}` : null,
      extractedPatch.occupation ? `Occupation: ${extractedPatch.occupation}` : null,
      extractedPatch.bpl_card_holder ? 'BPL Card' : null,
      extractedPatch.annual_income_inr ? `Income: ₹${extractedPatch.annual_income_inr.toLocaleString('en-IN')}` : null,
    ]
      .filter(Boolean)
      .join(' • ');

    if (detectedSummary) {
      lines.push(
        language === 'kn'
          ? `**ನಿಮ್ಮ ಪ್ರಶ್ನೆಯಿಂದ ಗುರುತಿಸಿದ ವಿವರ:** ${detectedSummary}`
          : `**Understood from your question:** ${detectedSummary}`
      );
    }
  }

  for (const scheme of matchedList) {
    const tr = scheme.translations[language];
    const evalResult = evaluateSchemeEligibility(scheme, mergedProfile);
    const statusLabel =
      language === 'kn'
        ? evalResult.overallStatus === 'Potentially Eligible'
          ? 'ಸಂಭಾವ್ಯ ಅರ್ಹರು'
          : evalResult.overallStatus === 'Criteria Not Matched'
            ? 'ನಿಯಮಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ'
            : 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯ'
        : evalResult.overallStatus;

    const sectionLines: string[] = [`### ${tr.title}`];

    if (intent === 'documents') {
      sectionLines.push(
        language === 'kn'
          ? `• **ಅಗತ್ಯ ದಾಖಲೆಗಳು ಮತ್ತು ಪಡೆಯುವ ಕೇಂದ್ರ:**`
          : `• **Required Documents & Issuing Authorities:**`
      );
      for (const doc of scheme.documents) {
        const auth = getDocumentIssuingAuthority(doc.document_key, doc.name_en);
        const docName = language === 'kn' ? doc.name_kn : doc.name_en;
        const authName = language === 'kn' ? auth.authorityKn : auth.authorityEn;
        const typeTag = doc.requirement_type === 'common' ? (language === 'kn' ? 'ಸಾಮಾನ್ಯ' : 'Common') : (language === 'kn' ? 'ಯೋಜನೆ-ನಿರ್ದಿಷ್ಟ' : 'Scheme-Specific');
        sectionLines.push(`• **${docName}** (${typeTag}) — [${authName}](${auth.portalUrl})`);
      }
    } else if (intent === 'how_to_apply') {
      sectionLines.push(
        language === 'kn' ? `• **ಹಂತ-ಹಂತದ ಅರ್ಜಿ ವಿಧಾನ:**` : `• **Step-by-Step Application Procedure:**`
      );
      tr.application_steps.forEach((step, idx) => {
        sectionLines.push(`• **${language === 'kn' ? `ಹಂತ ${idx + 1}` : `Step ${idx + 1}`}:** ${step}`);
      });
      if (scheme.official_application_url) {
        sectionLines.push(
          `• **${language === 'kn' ? 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್' : 'Official Portal'}:** [${scheme.official_application_url}](${scheme.official_application_url})`
        );
      }
    } else if (intent === 'eligibility') {
      sectionLines.push(`• **${language === 'kn' ? 'ಅರ್ಹತಾ ಸ್ಥಿತಿ' : 'Your Eligibility Check'}:** **${statusLabel}**`);
      if (evalResult.satisfied.length > 0) {
        sectionLines.push(
          `• **${language === 'kn' ? 'ಹೊಂದಿಕೆಯಾದ ನಿಯಮಗಳು' : 'Matched'}:** ${evalResult.satisfied.map((r) => (language === 'kn' ? r.rule.label_kn : r.rule.label_en)).join('; ')}`
        );
      }
      if (evalResult.notSatisfied.length > 0) {
        sectionLines.push(
          `• **${language === 'kn' ? 'ಹೊಂದಿಕೆಯಾಗದ ನಿಯಮಗಳು' : 'Not Matched'}:** ${evalResult.notSatisfied.map((r) => (language === 'kn' ? r.rule.label_kn : r.rule.label_en)).join('; ')}`
        );
      }
      if (evalResult.missingInformation.length > 0) {
        sectionLines.push(
          `• **${language === 'kn' ? 'ತಿಳಿಸಬೇಕಾದ ಮಾಹಿತಿ' : 'Missing Info'}:** ${evalResult.missingInformation.map((r) => (language === 'kn' ? r.rule.label_kn : r.rule.label_en)).join('; ')}`
        );
      }
      if (evalResult.officialVerificationRequired.length > 0) {
        sectionLines.push(
          `• **${language === 'kn' ? 'ಅಧಿಕೃತ ಪರಿಶೀಲನೆ ಅಗತ್ಯ' : 'Requires Official Verification'}:** ${evalResult.officialVerificationRequired.map((r) => (language === 'kn' ? r.rule.label_kn : r.rule.label_en)).join('; ')}`
        );
      }
      if (tr.limitations) {
        sectionLines.push(`• **${language === 'kn' ? 'ಪ್ರಮುಖ ಷರತ್ತುಗಳು' : 'Conditions / Exclusions'}:** ${tr.limitations}`);
      }
    } else if (intent === 'benefits') {
      sectionLines.push(`• **${language === 'kn' ? 'ಪ್ರಯೋಜನಗಳು' : 'Benefits'}:** ${tr.benefits_summary}`);
      if (tr.limitations) {
        sectionLines.push(`• **${language === 'kn' ? 'ಷರತ್ತುಗಳು ಮತ್ತು ಮಿತಿಗಳು' : 'Limitations & Exclusions'}:** ${tr.limitations}`);
      }
      sectionLines.push(`• **${language === 'kn' ? 'ಅರ್ಹತಾ ಸ್ಥಿತಿ' : 'Your Status'}:** ${statusLabel}`);
    } else {
      sectionLines.push(`• **${language === 'kn' ? 'ಪ್ರಯೋಜನ' : 'Benefit'}:** ${tr.benefits_summary}`);
      sectionLines.push(`• **${language === 'kn' ? 'ಅರ್ಹತೆ' : 'Eligibility'}:** ${tr.eligibility_summary}`);
      sectionLines.push(`• **${language === 'kn' ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲನೆ' : 'Rule Check (Your Context)'}:** **${statusLabel}**`);
      if (tr.limitations) {
        sectionLines.push(`• **${language === 'kn' ? 'ಷರತ್ತುಗಳು' : 'Conditions'}:** ${tr.limitations}`);
      }
    }

    lines.push(sectionLines.join('\n'));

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
  if (intent !== 'documents' && matchedList.length > 0) {
    followUpQuestions.push(
      language === 'kn' ? 'ಈ ಯೋಜನೆಗೆ ಯಾವ ದಾಖಲೆಗಳು ಬೇಕು?' : 'What documents are required for this?'
    );
  }
  if (intent !== 'how_to_apply' && matchedList.length > 0) {
    followUpQuestions.push(
      language === 'kn' ? 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುವುದು ಹೇಗೆ?' : 'How do I apply step by step?'
    );
  }
  if (!mergedProfile.state || !mergedProfile.income_range) {
    followUpQuestions.push(
      language === 'kn' ? 'ನನ್ನ ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ನನಗೆ ಯಾವ ಯೋಜನೆ ಸಿಗುತ್ತದೆ?' : 'Which other schemes match my profile?'
    );
  }

  return {
    answer: lines.join('\n\n'),
    language,
    intent,
    citations,
    followUpQuestions: followUpQuestions.slice(0, 3),
    contextActions: buildContextActions(language, mergedProfile, matchedList),
    extractedProfilePatch: hasExtractedInfo ? extractedPatch : null,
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
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  contextSlugs?: string[];
}): Promise<AssistantQueryResponse> {
  const { query, language, sessionId, profile, availableSchemes, history, contextSlugs } = params;
  const extractedPatch = extractContextFromQuery(query);
  const mergedContext = { ...(profile || {}), ...extractedPatch };

  if (isSupabaseConfigured && supabase && !edgeFunctionUnavailable) {
    try {
      const { data, error } = await supabase.functions.invoke('scheme-assistant', {
        body: {
          query,
          language,
          sessionId,
          history: history?.slice(-6),
          eligibilityContext: sanitizeContextForAI(mergedContext),
        },
      });

      if (!error && data && typeof data.answer === 'string') {
        return {
          ...(data as AssistantQueryResponse),
          extractedProfilePatch: Object.keys(extractedPatch).length > 0 ? extractedPatch : null,
        };
      }
      if (error) {
        edgeFunctionUnavailable = true;
      }
    } catch {
      edgeFunctionUnavailable = true;
    }
  }

  return buildGroundedLocalRagResponse(
    query,
    language,
    availableSchemes && availableSchemes.length > 0 ? availableSchemes : SAMPLE_SCHEMES,
    profile,
    contextSlugs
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
