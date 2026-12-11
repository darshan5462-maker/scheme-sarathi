import { describe, expect, it } from 'vitest';
import { SAMPLE_SCHEMES } from '@/data/sampleSchemes';
import { buildGroundedLocalRagResponse, detectQueryLanguage } from '@/services/assistantService';

describe('Bilingual AI RAG Grounding & Source Verification', () => {
  it('auto-detects Kannada script queries', () => {
    expect(detectQueryLanguage('ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆಗೆ ಅರ್ಹತೆ ಏನು?', 'en')).toBe('kn');
    expect(detectQueryLanguage('Tell me about PM-KISAN', 'en')).toBe('en');
  });

  it('returns verified scheme details with official source citations', () => {
    const reply = buildGroundedLocalRagResponse(
      'What are the benefits of PM-KISAN?',
      'en',
      SAMPLE_SCHEMES,
      { is_farmer: true }
    );

    expect(reply.language).toBe('en');
    expect(reply.citations.length).toBeGreaterThan(0);
    expect(reply.citations[0].url).toBe('https://pmkisan.gov.in/');
    expect(reply.answer).toContain('PM-KISAN');
  });

  it('excludes sample_testing schemes from authoritative RAG claims and notifies user', () => {
    const reply = buildGroundedLocalRagResponse(
      'Tell me about Yuva Nidhi',
      'en',
      SAMPLE_SCHEMES,
      null
    );

    expect(reply.citations.length).toBe(0);
    expect(reply.unverifiedNotice).toBeTruthy();
    expect(reply.answer.toLowerCase()).toContain('excluded');
  });
});
