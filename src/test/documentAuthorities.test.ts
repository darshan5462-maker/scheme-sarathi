import { describe, expect, it } from 'vitest';
import { getDocumentIssuingAuthority, KARNATAKA_DISTRICTS, OFFICIAL_GOVT_PORTALS } from '@/lib/documentAuthorities';

describe('Document Issuing Authorities & Official Portals', () => {
  it('maps common & scheme-specific documents to official issuing portals', () => {
    expect(getDocumentIssuingAuthority('land_rtc', 'Land Ownership Record (RTC)').portalUrl).toContain(
      'landrecords.karnataka.gov.in'
    );
    expect(getDocumentIssuingAuthority('caste_income_rd', 'Caste & Income Certificate').portalUrl).toContain(
      'nadakacheri.karnataka.gov.in'
    );
    expect(getDocumentIssuingAuthority('ration_card', 'Karnataka Ration Card').portalUrl).toContain(
      'ahara.kar.nic.in'
    );
    expect(getDocumentIssuingAuthority('aadhaar', 'Aadhaar Card').portalUrl).toContain('myaadhaar.uidai.gov.in');
  });

  it('includes all Karnataka districts and verified official government portals', () => {
    expect(KARNATAKA_DISTRICTS.length).toBeGreaterThanOrEqual(31);
    expect(OFFICIAL_GOVT_PORTALS.every((p) => p.url.startsWith('https://'))).toBe(true);
  });
});
