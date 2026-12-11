import { describe, expect, it } from 'vitest';
import { SAMPLE_SCHEMES } from '@/data/sampleSchemes';
import { evaluateSchemeEligibility } from '@/lib/eligibilityEngine';

describe('Rule-based Eligibility Engine', () => {
  const gruhaLakshmi = SAMPLE_SCHEMES.find((s) => s.slug === 'gruha-lakshmi-karnataka')!;
  const vidyasiri = SAMPLE_SCHEMES.find((s) => s.slug === 'vidyasiri-scholarship-karnataka')!;

  it('returns Potentially Eligible when all known mandatory rules match and separates official checks', () => {
    const res = evaluateSchemeEligibility(gruhaLakshmi, {
      state: 'Karnataka',
      gender: 'female',
    });

    expect(res.overallStatus).toBe('Potentially Eligible');
    expect(res.satisfied.length).toBe(2);
    expect(res.notSatisfied.length).toBe(0);
    expect(res.officialVerificationRequired.length).toBe(1);
  });

  it('returns More Information Required when citizen profile lacks required attributes (never rejects solely due to missing info)', () => {
    const res = evaluateSchemeEligibility(gruhaLakshmi, {
      state: 'Karnataka',
      gender: null,
    });

    expect(res.overallStatus).toBe('More Information Required');
    expect(res.missingInformation.length).toBe(1);
    expect(res.notSatisfied.length).toBe(0);
  });

  it('returns Criteria Not Matched when a mandatory rule explicitly fails', () => {
    const res = evaluateSchemeEligibility(vidyasiri, {
      state: 'Karnataka',
      is_student: true,
      income_range: 'above_8l',
    });

    expect(res.overallStatus).toBe('Criteria Not Matched');
    expect(res.notSatisfied.length).toBe(1);
    expect(res.notSatisfied[0].rule.rule_key).toBe('annual_income_inr');
  });
});
