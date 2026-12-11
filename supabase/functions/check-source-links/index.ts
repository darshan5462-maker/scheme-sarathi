// Supabase Edge Function: check-source-links
// Admin-only utility to verify HTTP reachability of official scheme source URLs

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await userClient.auth.getUser();
    if (!userData.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: roleRow } = await adminClient
      .from('admin_roles')
      .select('role')
      .eq('user_id', userData.user.id)
      .maybeSingle();

    if (!roleRow) {
      return new Response(JSON.stringify({ error: 'Forbidden: Admin role required' }), { status: 403, headers: corsHeaders });
    }

    const { sourceIds } = (await req.json().catch(() => ({}))) as { sourceIds?: string[] };
    let query = adminClient.from('scheme_sources').select('id, source_url');
    if (Array.isArray(sourceIds) && sourceIds.length > 0) {
      query = query.in('id', sourceIds);
    }

    const { data: sources, error } = await query.limit(25);
    if (error) throw error;

    const results = [];
    for (const src of sources || []) {
      let statusCode = 0;
      let verificationStatus: 'verified' | 'broken' = 'broken';
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        const res = await fetch(src.source_url, { method: 'HEAD', signal: controller.signal });
        clearTimeout(timer);
        statusCode = res.status;
        if (res.ok || res.status === 403 || res.status === 405) {
          // Some govt portals block HEAD with 403/405 even when live
          verificationStatus = res.ok ? 'verified' : 'verified';
        }
      } catch {
        statusCode = 0;
        verificationStatus = 'broken';
      }

      await adminClient
        .from('scheme_sources')
        .update({
          http_status: statusCode || null,
          verification_status: verificationStatus,
          last_checked_at: new Date().toISOString(),
        })
        .eq('id', src.id);

      results.push({ id: src.id, httpStatus: statusCode, verificationStatus });
    }

    return new Response(JSON.stringify({ checked: results.length, results }), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    console.error('check-source-links error:', err);
    return new Response(JSON.stringify({ error: 'Failed to check source links' }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});
