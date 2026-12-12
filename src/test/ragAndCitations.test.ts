import { describe, expect, it } from 'vitest';
import { SAMPLE_SCHEMES } from '@/data/sampleSchemes';
import {
  buildGroundedLocalRagResponse,
  detectQueryIntent,
  detectQueryLanguage,
  extractContextFromQuery,
} from '@/services/assistantService';

describe('Bilingual AI RAG Grounding, NLU & Source Verification', () => {
  it('auto-detects Kannada script queries and intents', () => {
    expect(detectQueryLanguage('ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆಗೆ ಅರ್ಹತೆ ಏನು?', 'en')).toBe('kn');
    expect(detectQueryLanguage('Tell me about PM-KISAN', 'en')).toBe('en');
    expect(detectQueryIntent('What documents are required for Vidyasiri?')).toBe('documents');
    expect(detectQueryIntent('How do I apply step by step for PM-KISAN?')).toBe('how_to_apply');
    expect(detectQueryIntent('Am I eligible for Gruha Lakshmi?')).toBe('eligibility');
  });

  it('extracts structured non-sensitive context from natural language', () => {
    const patch = extractContextFromQuery('I am a farmer in Karnataka earning 1.5 lakh');
    expect(patch.state).toBe('Karnataka');
    expect(patch.is_farmer).toBe(true);
    expect(patch.annual_income_inr).toBe(150000);
    expect(patch.income_range).toBe('1l_2.5l');
  });

  it('returns verified scheme details with official source citations and issuing authorities for documents intent', () => {
    const reply = buildGroundedLocalRagResponse(
      'What documents are required for Vidyasiri scholarship?',
      'en',
      SAMPLE_SCHEMES,
      { state: 'Karnataka', is_student: true }
    );

    expect(reply.language).toBe('en');
    expect(reply.intent).toBe('documents');
    expect(reply.citations.length).toBeGreaterThan(0);
    expect(reply.citations[0].url).toBe('https://ssp.postmatric.karnataka.gov.in/');
    expect(reply.answer).toContain('nadakacheri.karnataka.gov.in');
  });

  it('supports multi-turn follow-up resolution via contextSlugs', () => {
    const reply = buildGroundedLocalRagResponse(
      'How do I apply step by step?',
      'en',
      SAMPLE_SCHEMES,
      { state: 'Karnataka', gender: 'female' },
      ['gruha-lakshmi-karnataka']
    );

    expect(reply.intent).toBe('how_to_apply');
    expect(reply.citations.some((c) => c.schemeSlug === 'gruha-lakshmi-karnataka')).toBe(true);
    expect(reply.answer).toContain('Step 1');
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
