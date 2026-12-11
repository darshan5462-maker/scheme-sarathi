import { estimateAgeFromRange, estimateIncomeFromRange } from '@/lib/utils';
import type {
  EligibilityEvaluationResult,
  EligibilityRule,
  RuleEvaluationItem,
  Scheme,
  UserProfile,
} from '@/types/scheme';

function resolveProfileField(profile: Partial<UserProfile>, key: string): unknown {
  switch (key) {
    case 'age':
      return profile.age ?? estimateAgeFromRange(profile.age_range);
    case 'annual_income_inr':
      return profile.annual_income_inr ?? estimateIncomeFromRange(profile.income_range);
    case 'is_farmer': {
      if (profile.is_farmer !== null && profile.is_farmer !== undefined) return profile.is_farmer;
      if (profile.occupation) {
        return profile.occupation.toLowerCase().includes('farmer') || profile.occupation.toLowerCase().includes('agri');
      }
      return null;
    }
    case 'is_student': {
      if (profile.is_student !== null && profile.is_student !== undefined) return profile.is_student;
      if (profile.occupation) {
        return profile.occupation.toLowerCase().includes('student');
      }
      return null;
    }
    default:
      return (profile as Record<string, unknown>)[key] ?? null;
  }
}

function evaluateSingleRule(rule: EligibilityRule, profile: Partial<UserProfile>): RuleEvaluationItem {
  if (rule.operator === 'requires_official_check' || rule.requires_official_verification) {
    return {
      rule,
      status: 'official_verification',
      reason_en: `${rule.label_en} — requires official portal/document verification.`,
      reason_kn: `${rule.label_kn} — ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಅಥವಾ ದಾಖಲೆ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.`,
    };
  }

  const userVal = resolveProfileField(profile, rule.rule_key);

  if (userVal === null || userVal === undefined || String(userVal).trim() === '') {
    return {
      rule,
      status: 'missing',
      reason_en: `Provide "${rule.rule_key.replace(/_/g, ' ')}" to check: ${rule.label_en}.`,
      reason_kn: `ಪರಿಶೀಲಿಸಲು ಮಾಹಿತಿ ನೀಡಿ: ${rule.label_kn}.`,
    };
  }

  let matched = false;

  switch (rule.operator) {
    case 'eq':
      matched = String(userVal).toLowerCase() === String(rule.expected_value).toLowerCase();
      break;
    case 'neq':
      matched = String(userVal).toLowerCase() !== String(rule.expected_value).toLowerCase();
      break;
    case 'in': {
      const list = Array.isArray(rule.expected_value) ? rule.expected_value : [];
      matched = list.some((item) => String(item).toLowerCase() === String(userVal).toLowerCase());
      break;
    }
    case 'gte':
      matched = Number(userVal) >= Number(rule.expected_value);
      break;
    case 'lte':
      matched = Number(userVal) <= Number(rule.expected_value);
      break;
    case 'between': {
      const bounds = Array.isArray(rule.expected_value) ? rule.expected_value : [0, 0];
      const num = Number(userVal);
      matched = num >= Number(bounds[0]) && num <= Number(bounds[1]);
      break;
    }
    case 'boolean_true':
      matched = Boolean(userVal) === true;
      break;
  }

  if (matched) {
    return {
      rule,
      status: 'satisfied',
      reason_en: `${rule.label_en} (matched).`,
      reason_kn: `${rule.label_kn} (ಹೊಂದಿಕೆಯಾಗಿದೆ).`,
    };
  }

  return {
    rule,
    status: 'not_satisfied',
    reason_en: `${rule.label_en} — provided information does not match.`,
    reason_kn: `${rule.label_kn} — ನೀಡಿರುವ ಮಾಹಿತಿ ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.`,
  };
}

/**
 * Deterministic rule-based eligibility engine.
 * Never rejects solely due to missing info; clearly separates official checks.
 */
export function evaluateSchemeEligibility(
  scheme: Scheme,
  profile: Partial<UserProfile> | null | undefined
): EligibilityEvaluationResult {
  const safeProfile = profile || {};
  const satisfied: RuleEvaluationItem[] = [];
  const notSatisfied: RuleEvaluationItem[] = [];
  const missingInformation: RuleEvaluationItem[] = [];
  const officialVerificationRequired: RuleEvaluationItem[] = [];

  for (const rule of scheme.eligibility_rules) {
    const item = evaluateSingleRule(rule, safeProfile);
    if (item.status === 'satisfied') satisfied.push(item);
    else if (item.status === 'not_satisfied') notSatisfied.push(item);
    else if (item.status === 'missing') missingInformation.push(item);
    else officialVerificationRequired.push(item);
  }

  const mandatoryMismatch = notSatisfied.some((item) => item.rule.is_mandatory);
  const mandatoryMissing = missingInformation.some((item) => item.rule.is_mandatory);

  let overallStatus: EligibilityEvaluationResult['overallStatus'];
  if (mandatoryMismatch) {
    overallStatus = 'Criteria Not Matched';
  } else if (mandatoryMissing || (satisfied.length === 0 && missingInformation.length > 0)) {
    overallStatus = 'More Information Required';
  } else {
    overallStatus = 'Potentially Eligible';
  }

  const checkableTotal = satisfied.length + notSatisfied.length + missingInformation.length;
  const matchScore =
    checkableTotal === 0
      ? 50
      : Math.round(((satisfied.length * 1 + missingInformation.length * 0.35) / checkableTotal) * 100);

  return {
    schemeId: scheme.id,
    overallStatus,
    satisfied,
    notSatisfied,
    missingInformation,
    officialVerificationRequired,
    matchScore,
  };
}
