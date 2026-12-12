import { describe, expect, it } from 'vitest';
import { SAMPLE_SCHEMES } from '@/data/sampleSchemes';
import { buildEmailDigestPreview, generateSmartCitizenAlerts } from '@/services/notificationService';

describe('Citizen Notification & Email Digest Service', () => {
  const gruhaLakshmi = SAMPLE_SCHEMES.find((s) => s.slug === 'gruha-lakshmi-karnataka')!;

  it('generates profile-match and 100%-document-ready alerts', () => {
    const fullDocs: Record<string, boolean> = {};
    for (const d of gruhaLakshmi.documents) {
      fullDocs[d.id] = true;
    }

    const alerts = generateSmartCitizenAlerts({
      schemes: SAMPLE_SCHEMES,
      profile: { state: 'Karnataka', gender: 'female' },
      tracking: [],
      checklistByScheme: { [gruhaLakshmi.id]: fullDocs },
    });

    expect(alerts.some((a) => a.notification_type === 'new_scheme_match')).toBe(true);
    expect(alerts.some((a) => a.notification_type === 'document_reminder' && a.scheme_id === gruhaLakshmi.id)).toBe(true);
  });

  it('builds bilingual email digest preview with matched schemes and tracked progress', () => {
    const preview = buildEmailDigestPreview({
      language: 'en',
      email: 'citizen@example.com',
      schemes: SAMPLE_SCHEMES,
      profile: { state: 'Karnataka', is_farmer: true },
      tracking: [
        {
          id: 't1',
          scheme_id: gruhaLakshmi.id,
          status: 'ready_to_apply',
          is_user_maintained: true,
          updated_at: '2026-12-12T10:00:00Z',
        },
      ],
    });

    expect(preview.subject).toContain('Matched Schemes');
    expect(preview.matchedSchemes.length).toBeGreaterThan(0);
    expect(preview.trackedItems.length).toBe(1);
    expect(preview.trackedItems[0].statusLabel).toBe('Ready to Apply');
  });
});
