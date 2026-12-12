import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BellRing,
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { VerificationBadge } from '@/components/schemes/VerificationBadge';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { formatVerifiedDate, isSafeHttpUrl } from '@/lib/utils';
import { adminBroadcastSchemeAlert } from '@/services/notificationService';
import {
  adminCreateScheme,
  adminUpdateSchemeStatus,
  adminUpdateSourceStatus,
  fetchAdminAnalytics,
  fetchSchemes,
} from '@/services/schemeService';
import {
  SCHEME_CATEGORIES,
  type AdminAnalytics,
  type PublicationStatus,
  type Scheme,
  type SchemeCategory,
  type VerificationStatus,
} from '@/types/scheme';

export function AdminPage() {
  const { language, t } = useLanguage();
  const { user, isAdmin, loading: authLoading } = useAuth();

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingLinks, setCheckingLinks] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [newScheme, setNewScheme] = useState({
    slug: '',
    category: 'Social Welfare' as SchemeCategory,
    government_level: 'state' as 'central' | 'state',
    state: 'Karnataka',
    department: '',
    intended_beneficiaries: '',
    official_application_url: '',
    title_en: '',
    title_kn: '',
    short_description_en: '',
    short_description_kn: '',
    overview_en: '',
    overview_kn: '',
    eligibility_summary_en: '',
    eligibility_summary_kn: '',
    benefits_summary_en: '',
    benefits_summary_kn: '',
    publication_status: 'in_review' as PublicationStatus,
    verification_status: 'needs_review' as VerificationStatus,
  });

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [allSchemes, stats] = await Promise.all([fetchSchemes(true), fetchAdminAnalytics()]);
      setSchemes(allSchemes);
      setAnalytics(stats);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    } else {
      setLoading(false);
    }
  }, [isAdmin, loadAdminData]);

  if (authLoading) {
    return <div className="container py-12 text-sm text-muted-foreground">Verifying permissions...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="container max-w-lg py-16">
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <ShieldAlert className="h-5 w-5" />
              <span>{language === 'kn' ? 'ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ' : 'Administrator Access Required'}</span>
            </CardTitle>
            <CardDescription>
              {language === 'kn'
                ? 'ಈ ಪುಟವನ್ನು ಪ್ರವೇಶಿಸಲು ಸರ್ವರ್-ಪರಿಶೀಲಿತ ನಿರ್ವಾಹಕ ಪಾತ್ರದ ಅಗತ್ಯವಿದೆ.'
                : 'This area requires a server-verified administrator role in Supabase (admin_roles table).'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link to="/auth">Go to Sign In</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleQuickStatusUpdate = async (
    schemeId: string,
    publication_status: PublicationStatus,
    verification_status: VerificationStatus
  ) => {
    await adminUpdateSchemeStatus(
      schemeId,
      {
        publication_status,
        verification_status,
        last_verified_at: verification_status === 'verified' ? new Date().toISOString() : undefined,
      },
      user?.id
    );
    setStatusMessage('Scheme status updated.');
    await loadAdminData();
  };

  const handleCheckLinks = async () => {
    setCheckingLinks(true);
    setStatusMessage(null);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.functions.invoke('check-source-links', { body: {} });
        if (error) throw error;
        setStatusMessage(`Checked ${data?.checked ?? 0} official source URLs.`);
        await loadAdminData();
      } else {
        setStatusMessage(
          'Live HTTP source link checking runs via the Supabase Edge Function (check-source-links). In local preview mode, you can mark source status manually below.'
        );
      }
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to run source link check.');
    } finally {
      setCheckingLinks(false);
    }
  };

  const handleCreateScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminCreateScheme(newScheme);
    setShowCreateForm(false);
    setStatusMessage('New scheme record created.');
    await loadAdminData();
  };

  return (
    <div className="container py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-teal">
            <ShieldCheck className="h-4 w-4" />
            <span>Protected Admin Portal</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-primary">{t('adminTitle')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('adminSubtitle')}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleCheckLinks} disabled={checkingLinks}>
            <RefreshCw className={`h-4 w-4 ${checkingLinks ? 'animate-spin' : ''}`} />
            <span>{checkingLinks ? 'Checking...' : 'Check Official Source Links'}</span>
          </Button>
          <Button type="button" variant="teal" size="sm" onClick={() => setShowCreateForm((v) => !v)}>
            <Plus className="h-4 w-4" />
            <span>Add Scheme Record</span>
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div role="status" className="flex items-center gap-2 rounded-lg border border-teal/30 bg-teal-soft/50 p-3 text-sm text-foreground">
          <CheckCircle2 className="h-4 w-4 text-teal shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Aggregate Usage Analytics (No PII) */}
      {analytics && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Total Schemes', val: analytics.total_schemes },
            { label: 'Verified Schemes', val: analytics.verified_schemes },
            { label: 'Needs Review / Sample', val: analytics.needs_review_schemes },
            { label: 'Total Scheme Views', val: analytics.total_views },
            { label: 'Saved & Tracked', val: analytics.total_saved_bookmarks + analytics.total_tracked_applications },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-primary">{stat.val}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {analytics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-teal" />
              <span>Aggregate Category Distribution (Privacy-Safe)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {analytics.category_counts.map((c) => (
              <Badge key={c.category} variant="outline" className="px-3 py-1 text-xs">
                {c.category}: <strong className="ml-1 text-primary">{c.count}</strong>
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Add New Scheme Modal/Form */}
      {showCreateForm && (
        <Card className="border-teal/40">
          <CardHeader>
            <CardTitle className="text-lg">Create Scheme Record (Bilingual)</CardTitle>
            <CardDescription>
              New records default to &quot;In Review&quot; until official source URLs are verified.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateScheme} className="grid gap-4 sm:grid-cols-2">
              <Input
                required
                placeholder="URL Slug (e.g., bhagya-lakshmi-ka)"
                value={newScheme.slug}
                onChange={(e) => setNewScheme({ ...newScheme, slug: e.target.value })}
              />
              <select
                value={newScheme.category}
                onChange={(e) => setNewScheme({ ...newScheme, category: e.target.value as SchemeCategory })}
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
              >
                {SCHEME_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={newScheme.government_level}
                onChange={(e) =>
                  setNewScheme({ ...newScheme, government_level: e.target.value as 'central' | 'state' })
                }
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
              >
                <option value="state">State Government</option>
                <option value="central">Central Government</option>
              </select>
              <Input
                required
                placeholder="State (e.g., Karnataka or All India)"
                value={newScheme.state}
                onChange={(e) => setNewScheme({ ...newScheme, state: e.target.value })}
              />
              <Input
                required
                placeholder="Department Name"
                value={newScheme.department}
                onChange={(e) => setNewScheme({ ...newScheme, department: e.target.value })}
              />
              <Input
                required
                type="url"
                placeholder="Official Portal URL (https://...)"
                value={newScheme.official_application_url}
                onChange={(e) => setNewScheme({ ...newScheme, official_application_url: e.target.value })}
              />
              <Input
                required
                placeholder="English Title"
                value={newScheme.title_en}
                onChange={(e) => setNewScheme({ ...newScheme, title_en: e.target.value })}
              />
              <Input
                placeholder="Kannada Title (ಕನ್ನಡ ಶೀರ್ಷಿಕೆ)"
                value={newScheme.title_kn}
                onChange={(e) => setNewScheme({ ...newScheme, title_kn: e.target.value })}
              />
              <Textarea
                required
                placeholder="Short Description (English)"
                value={newScheme.short_description_en}
                onChange={(e) => setNewScheme({ ...newScheme, short_description_en: e.target.value })}
              />
              <Textarea
                placeholder="Short Description (Kannada)"
                value={newScheme.short_description_kn}
                onChange={(e) => setNewScheme({ ...newScheme, short_description_kn: e.target.value })}
              />
              <Textarea
                required
                placeholder="Eligibility Summary (English)"
                value={newScheme.eligibility_summary_en}
                onChange={(e) => setNewScheme({ ...newScheme, eligibility_summary_en: e.target.value })}
              />
              <Textarea
                required
                placeholder="Benefits Summary (English)"
                value={newScheme.benefits_summary_en}
                onChange={(e) => setNewScheme({ ...newScheme, benefits_summary_en: e.target.value })}
              />
              <Textarea
                required
                className="sm:col-span-2"
                placeholder="Overview (English)"
                value={newScheme.overview_en}
                onChange={(e) => setNewScheme({ ...newScheme, overview_en: e.target.value })}
              />

              <div className="flex gap-2 sm:col-span-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Scheme Record</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Schemes Moderation & Source Verification Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Scheme Records, Review & Source Freshness</CardTitle>
          <CardDescription>
            Approve verified records for RAG answers, flag outdated schemes, and inspect official source URLs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading scheme records...</p>
          ) : (
            schemes.map((s) => (
              <div key={s.id} className="rounded-xl border border-border p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/schemes/${s.slug}`} className="text-base font-bold text-primary hover:underline">
                        {s.translations.en.title}
                      </Link>
                      <Badge variant="outline">{s.publication_status}</Badge>
                      <VerificationBadge status={s.verification_status} language={language} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {s.category} • {s.government_level === 'central' ? 'Central' : s.state} • Last Verified:{' '}
                      {formatVerifiedDate(s.last_verified_at, language)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {s.verification_status === 'verified' && s.publication_status === 'published' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const res = await adminBroadcastSchemeAlert(s.id);
                          setStatusMessage(
                            res.error ||
                              `Notified ${res.notifiedUsers} matching user(s) in-app and sent ${res.emailsSent} email alert(s).`
                          );
                        }}
                      >
                        <BellRing className="h-3.5 w-3.5 text-teal" />
                        <span>Notify Matching Citizens</span>
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="teal"
                      onClick={() => handleQuickStatusUpdate(s.id, 'published', 'verified')}
                    >
                      Approve & Mark Verified
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickStatusUpdate(s.id, s.publication_status, 'needs_review')}
                    >
                      Flag Review
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickStatusUpdate(s.id, 'archived', 'outdated')}
                    >
                      Archive
                    </Button>
                  </div>
                </div>

                {/* Source Health Rows */}
                {s.sources.length > 0 && (
                  <div className="rounded-lg bg-secondary/40 p-3 space-y-2">
                    <p className="text-xs font-semibold text-primary">Official Sources</p>
                    {s.sources.map((src) => (
                      <div key={src.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          {src.verification_status === 'broken' || src.verification_status === 'outdated' ? (
                            <AlertTriangle className="h-3.5 w-3.5 text-saffron" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 text-teal" />
                          )}
                          {isSafeHttpUrl(src.source_url) ? (
                            <a
                              href={src.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                            >
                              {src.source_title}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span>{src.source_title}</span>
                          )}
                        </div>
                        <select
                          aria-label={`Source status for ${src.source_title}`}
                          value={src.verification_status}
                          onChange={async (e) => {
                            await adminUpdateSourceStatus(
                              s.id,
                              src.id,
                              e.target.value as 'verified' | 'broken' | 'outdated' | 'pending'
                            );
                            await loadAdminData();
                          }}
                          className="h-7 rounded border border-input bg-card px-2 text-xs"
                        >
                          <option value="verified">verified</option>
                          <option value="pending">pending</option>
                          <option value="outdated">outdated</option>
                          <option value="broken">broken</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
