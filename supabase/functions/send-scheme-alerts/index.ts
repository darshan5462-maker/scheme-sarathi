// Supabase Edge Function: send-scheme-alerts
// Sends citizen progress milestone / matched-scheme email digests and admin new-scheme alerts via Resend
// Deploy with: supabase functions deploy send-scheme-alerts
// Optional secret for real email delivery: supabase secrets set RESEND_API_KEY=re_... ALERT_FROM_EMAIL="SchemeSarathi <alerts@yourdomain.com>"

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';

interface AlertRequest {
  mode: 'citizen_digest' | 'progress_milestone' | 'admin_broadcast';
  schemeId?: string;
  progressStatus?: string;
  language?: 'en' | 'kn';
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

function matchesProfileBasic(
  rules: Array<{ rule_key: string; operator: string; expected_value: unknown; is_mandatory: boolean }>,
  profile: Record<string, unknown> | null
): boolean {
  if (!profile) return true;
  for (const rule of rules) {
    if (!rule.is_mandatory || rule.operator === 'requires_official_check') continue;
    const val = profile[rule.rule_key];
    if (val === null || val === undefined || val === '') continue;

    if (rule.operator === 'eq' && String(val).toLowerCase() !== String(rule.expected_value).toLowerCase()) {
      return false;
    }
    if (rule.operator === 'boolean_true' && Boolean(val) !== true) {
      return false;
    }
    if (rule.operator === 'lte' && Number(val) > Number(rule.expected_value)) {
      return false;
    }
    if (rule.operator === 'gte' && Number(val) < Number(rule.expected_value)) {
      return false;
    }
  }
  return true;
}

async function sendViaResend(to: string, subject: string, html: string): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('ALERT_FROM_EMAIL') || 'SchemeSarathi <onboarding@resend.dev>';

  if (!apiKey) {
    return { sent: false, reason: 'RESEND_API_KEY is not configured in Supabase Edge Function secrets.' };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ from: fromEmail, to: [to], subject, html }),
    });
    if (!res.ok) {
      const errText = await res.text();
      return { sent: false, reason: `Email provider rejected request (${res.status}): ${errText.slice(0, 120)}` };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: err instanceof Error ? err.message : 'Email send error' };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authentication required' }), { status: 401, headers: corsHeaders });
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await userClient.auth.getUser();
    const caller = userData.user;
    if (!caller || !caller.email) {
      return new Response(JSON.stringify({ error: 'Invalid user session' }), { status: 401, headers: corsHeaders });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const body = (await req.json()) as AlertRequest;
    const lang = body.language === 'kn' ? 'kn' : 'en';

    if (body.mode === 'admin_broadcast') {
      const { data: roleRow } = await adminClient
        .from('admin_roles')
        .select('role')
        .eq('user_id', caller.id)
        .maybeSingle();

      if (!roleRow) {
        return new Response(JSON.stringify({ error: 'Forbidden: Admin role required' }), {
          status: 403,
          headers: corsHeaders,
        });
      }

      if (!body.schemeId) {
        return new Response(JSON.stringify({ error: 'schemeId is required' }), { status: 400, headers: corsHeaders });
      }

      const { data: schemeRow } = await adminClient
        .from('schemes')
        .select('id, slug, official_application_url, scheme_translations(language, title, short_description), eligibility_rules(*)')
        .eq('id', body.schemeId)
        .eq('publication_status', 'published')
        .maybeSingle();

      if (!schemeRow) {
        return new Response(JSON.stringify({ error: 'Published scheme not found' }), { status: 404, headers: corsHeaders });
      }

      const translations = Array.isArray(schemeRow.scheme_translations) ? schemeRow.scheme_translations : [];
      const enTitle = translations.find((t: { language: string }) => t.language === 'en')?.title || schemeRow.slug;
      const knTitle = translations.find((t: { language: string }) => t.language === 'kn')?.title || enTitle;
      const enDesc = translations.find((t: { language: string }) => t.language === 'en')?.short_description || '';
      const knDesc = translations.find((t: { language: string }) => t.language === 'kn')?.short_description || enDesc;

      const { data: prefsList } = await adminClient
        .from('notification_preferences')
        .select('user_id, email_alerts_enabled, notify_new_matching_schemes')
        .eq('notify_new_matching_schemes', true);

      const { data: profilesList } = await adminClient.from('profiles').select('*');
      const { data: authUsersData } = await adminClient.auth.admin.listUsers();
      const emailById = new Map<string, string>();
      for (const u of authUsersData?.users || []) {
        if (u.email) emailById.set(u.id, u.email);
      }

      const rules = Array.isArray(schemeRow.eligibility_rules) ? schemeRow.eligibility_rules : [];
      let notifiedUsers = 0;
      let emailsSent = 0;

      for (const pref of prefsList || []) {
        const userProf = (profilesList || []).find((p: { id: string }) => p.id === pref.user_id) || null;
        if (!matchesProfileBasic(rules, userProf)) continue;

        await adminClient.from('user_notifications').insert({
          user_id: pref.user_id,
          scheme_id: schemeRow.id,
          notification_type: 'new_scheme_match',
          title_en: `Scheme Matching Your Profile: ${enTitle}`,
          title_kn: `ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಯೋಜನೆ: ${knTitle}`,
          message_en: `${enDesc} Review eligibility and official portal steps on SchemeSarathi.`,
          message_kn: `${knDesc} ಅರ್ಹತೆ ಮತ್ತು ಅರ್ಜಿ ಹಂತಗಳನ್ನು ಸ್ಕೀಮ್‌ಸಾರಥಿಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.`,
        });
        notifiedUsers++;

        const recipientEmail = emailById.get(pref.user_id);
        if (pref.email_alerts_enabled && recipientEmail) {
          const html = `
            <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
              <h2 style="color:#0F294A;">SchemeSarathi – New Matching Government Scheme</h2>
              <p><strong>${enTitle}</strong> (${knTitle}) matches your saved citizen profile attributes.</p>
              <p>${enDesc}</p>
              ${schemeRow.official_application_url ? `<p><a href="${schemeRow.official_application_url}">Visit Official Portal</a></p>` : ''}
              <p style="font-size:12px;color:#64748b;">Always verify final terms on official .gov.in portals. Manage alerts in your SchemeSarathi Dashboard.</p>
            </div>`;
          const sendRes = await sendViaResend(recipientEmail, `SchemeSarathi Match: ${enTitle}`, html);
          if (sendRes.sent) emailsSent++;
        }
      }

      return new Response(JSON.stringify({ notifiedUsers, emailsSent }), { status: 200, headers: corsHeaders });
    }

    // Citizen progress milestone or summary digest
    const { data: pref } = await adminClient
      .from('notification_preferences')
      .select('*')
      .eq('user_id', caller.id)
      .maybeSingle();

    const { data: profile } = await adminClient.from('profiles').select('*').eq('id', caller.id).maybeSingle();
    const { data: tracked } = await adminClient
      .from('application_tracking')
      .select('scheme_id, status, updated_at')
      .eq('user_id', caller.id);
    const { data: allSchemes } = await adminClient
      .from('schemes')
      .select('id, slug, official_application_url, verification_status, scheme_translations(language, title), eligibility_rules(*)')
      .eq('publication_status', 'published')
      .eq('verification_status', 'verified');

    const matchedSchemes = (allSchemes || []).filter((s) =>
      matchesProfileBasic(Array.isArray(s.eligibility_rules) ? s.eligibility_rules : [], profile)
    );

    const subject =
      body.mode === 'progress_milestone'
        ? lang === 'kn'
          ? 'ಸ್ಕೀಮ್‌ಸಾರಥಿ: ನಿಮ್ಮ ಅರ್ಜಿ ಪ್ರಗತಿ ನವೀಕರಣ'
          : 'SchemeSarathi: Your Application Progress Update'
        : lang === 'kn'
          ? 'ಸ್ಕೀಮ್‌ಸಾರಥಿ: ನಿಮ್ಮ ಪ್ರಗತಿ ಮತ್ತು ಹೊಂದಿಕೆಯಾಗುವ ಯೋಜನೆಗಳು'
          : 'SchemeSarathi: Your Progress & Matched Schemes Summary';

    const matchedListHtml = matchedSchemes
      .slice(0, 5)
      .map((s) => {
        const t = Array.isArray(s.scheme_translations)
          ? s.scheme_translations.find((tr: { language: string }) => tr.language === lang)?.title || s.slug
          : s.slug;
        return `<li><strong>${t}</strong>${s.official_application_url ? ` — <a href="${s.official_application_url}">Official Portal</a>` : ''}</li>`;
      })
      .join('');

    const trackedCount = (tracked || []).length;
    const html = `
      <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="color:#0F294A;">SchemeSarathi Citizen Update</h2>
        <p>You currently have <strong>${trackedCount}</strong> tracked application(s) and <strong>${matchedSchemes.length}</strong> verified schemes matching your profile.</p>
        ${body.progressStatus ? `<p><strong>Latest Status Milestone:</strong> ${body.progressStatus}</p>` : ''}
        <h3>Top Verified Schemes Matching Your Profile</h3>
        <ul>${matchedListHtml || '<li>Complete your profile in SchemeSarathi Dashboard to get tailored matches.</li>'}</ul>
        <p style="font-size:12px;color:#64748b;">Note: Application statuses in SchemeSarathi are user-maintained reminders. Always verify directly on official .gov.in portals.</p>
      </div>`;

    const shouldEmail = pref ? Boolean(pref.email_alerts_enabled) : true;
    const sendRes = shouldEmail
      ? await sendViaResend(caller.email, subject, html)
      : { sent: false, reason: 'Email alerts disabled in user preferences.' };

    await adminClient.from('user_notifications').insert({
      user_id: caller.id,
      scheme_id: body.schemeId || null,
      notification_type: body.mode === 'progress_milestone' ? 'progress_milestone' : 'new_scheme_match',
      title_en: subject,
      title_kn: subject,
      message_en: `Tracked applications: ${trackedCount} | Matching verified schemes: ${matchedSchemes.length}.${sendRes.sent ? ' Email sent.' : ''}`,
      message_kn: `ಟ್ರ್ಯಾಕ್ ಮಾಡಿದ ಅರ್ಜಿಗಳು: ${trackedCount} | ಹೊಂದಿಕೆಯಾಗುವ ಯೋಜನೆಗಳು: ${matchedSchemes.length}.`,
      email_sent: sendRes.sent,
      email_sent_at: sendRes.sent ? new Date().toISOString() : null,
    });

    return new Response(
      JSON.stringify({
        loggedInApp: true,
        emailDispatched: sendRes.sent,
        reason: sendRes.reason || null,
        matchedCount: matchedSchemes.length,
        trackedCount,
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    console.error('send-scheme-alerts error:', err);
    return new Response(JSON.stringify({ error: 'Unable to process alert request' }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});
