import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  ExternalLink,
  HelpCircle,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { GramaOnePrintSlip } from '@/components/schemes/GramaOnePrintSlip';
import { VerificationBadge } from '@/components/schemes/VerificationBadge';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { CATEGORY_LABELS, PROGRESS_STATUS_LABELS } from '@/i18n/translations';
import { getDocumentIssuingAuthority } from '@/lib/documentAuthorities';
import { evaluateSchemeEligibility } from '@/lib/eligibilityEngine';
import { formatVerifiedDate, isSafeHttpUrl } from '@/lib/utils';
import { dispatchCitizenEmailAlert } from '@/services/notificationService';
import {
  fetchApplicationTracking,
  fetchDocumentChecklist,
  fetchSavedSchemeIds,
  fetchSchemeBySlug,
  recordSchemeView,
  resetChecklist,
  toggleChecklistDocument,
  toggleSavedScheme,
  upsertApplicationTracking,
} from '@/services/schemeService';
import type { ApplicationProgressStatus, Scheme, UserProfile } from '@/types/scheme';

const PROGRESS_OPTIONS: ApplicationProgressStatus[] = [
  'interested',
  'preparing_documents',
  'ready_to_apply',
  'application_submitted',
  'awaiting_response',
  'completed',
];

export function SchemeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language, setLanguage, t } = useLanguage();
  const { user, profile } = useAuth();

  const [scheme, setScheme] = useState<Scheme | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [trackingStatus, setTrackingStatus] = useState<ApplicationProgressStatus>('interested');
  const [trackingNotes, setTrackingNotes] = useState('');
  const [trackingSaved, setTrackingSaved] = useState(false);
  const [showPrintSlip, setShowPrintSlip] = useState(false);

  // Quick interactive overrides so citizens can test eligibility without editing saved profile
  const [quickProfile, setQuickProfile] = useState<Partial<UserProfile>>({});

  useEffect(() => {
    if (profile) setQuickProfile(profile);
  }, [profile]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) return;
      setLoading(true);
      try {
        const found = await fetchSchemeBySlug(slug);
        if (!active) return;
        setScheme(found);
        if (found) {
          void recordSchemeView(found.id, user?.id);
          const [savedList, docState, trackList] = await Promise.all([
            fetchSavedSchemeIds(user?.id),
            fetchDocumentChecklist(found.id, user?.id),
            fetchApplicationTracking(user?.id),
          ]);
          if (!active) return;
          setIsSaved(savedList.includes(found.id));
          setChecklist(docState);
          const existingTrack = trackList.find((tr) => tr.scheme_id === found.id);
          if (existingTrack) {
            setTrackingStatus(existingTrack.status);
            setTrackingNotes(existingTrack.notes || '');
          }
        }
      } catch {
        if (active) setScheme(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug, user?.id]);

  const evaluation = useMemo(() => {
    if (!scheme) return null;
    return evaluateSchemeEligibility(scheme, quickProfile);
  }, [scheme, quickProfile]);

  const handleToggleSave = async () => {
    if (!scheme) return;
    const next = await toggleSavedScheme(scheme.id, user?.id);
    setIsSaved(next.includes(scheme.id));
  };

  const handleToggleDoc = async (docId: string, nextVal: boolean) => {
    if (!scheme) return;
    const updated = await toggleChecklistDocument(scheme.id, docId, nextVal, user?.id);
    setChecklist(updated);
  };

  const handleResetChecklist = async () => {
    if (!scheme) return;
    const cleared = await resetChecklist(scheme.id, user?.id);
    setChecklist(cleared);
  };

  const handleSaveTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheme) return;
    await upsertApplicationTracking(scheme.id, trackingStatus, trackingNotes, user?.id);
    await dispatchCitizenEmailAlert({
      mode: 'progress_milestone',
      language,
      userId: user?.id,
      scheme,
      progressStatus: trackingStatus,
    });
    setTrackingSaved(true);
    setTimeout(() => setTrackingSaved(false), 3000);
  };

  if (loading) {
    return <div className="container py-12 text-sm text-muted-foreground">Loading scheme details...</div>;
  }

  if (!scheme) {
    return (
      <div className="container py-12 text-center space-y-4">
        <h1 className="text-xl font-bold text-primary">Scheme not found</h1>
        <Button asChild variant="outline">
          <Link to="/schemes">Back to Schemes</Link>
        </Button>
      </div>
    );
  }

  const tr = scheme.translations[language] || scheme.translations.en;
  const commonDocs = scheme.documents.filter((d) => d.requirement_type === 'common');
  const specificDocs = scheme.documents.filter((d) => d.requirement_type === 'scheme_specific');
  const collectedCount = scheme.documents.filter((d) => checklist[d.id]).length;
  const checklistPct = scheme.documents.length > 0 ? Math.round((collectedCount / scheme.documents.length) * 100) : 0;

  return (
    <div className="container max-w-5xl py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/schemes">
            <ArrowLeft className="h-4 w-4" />
            <span>{language === 'kn' ? 'ಎಲ್ಲಾ ಯೋಜನೆಗಳಿಗೆ ಹಿಂತಿರುಗಿ' : 'Back to All Schemes'}</span>
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild type="button" variant="outline" size="sm">
            <Link
              to={`/assistant?q=${encodeURIComponent(
                language === 'kn'
                  ? `${tr.title} ಅರ್ಹತೆ ಮತ್ತು ದಾಖಲೆಗಳ ಬಗ್ಗೆ ತಿಳಿಸಿ`
                  : `Check my eligibility and documents for ${tr.title}`
              )}`}
            >
              <Sparkles className="h-4 w-4 text-teal" />
              <span>{language === 'kn' ? 'AI ಸಹಾಯಕರನ್ನು ಕೇಳಿ' : 'Ask AI'}</span>
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
          >
            {language === 'en' ? 'ಕನ್ನಡದಲ್ಲಿ ಓದಿ' : 'Read in English'}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setShowPrintSlip(true)}>
            <Printer className="h-4 w-4" />
            <span>{language === 'kn' ? 'ಗ್ರಾಮ ಒನ್ ಸ್ಲಿಪ್' : 'Print Visit Slip'}</span>
          </Button>
          <Button type="button" variant={isSaved ? 'teal' : 'outline'} size="sm" onClick={handleToggleSave}>
            {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            <span>{isSaved ? t('savedScheme') : t('saveScheme')}</span>
          </Button>
        </div>
      </div>

      {/* Header Card */}
      <Card className="shadow-civic-md">
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">{CATEGORY_LABELS[scheme.category][language]}</Badge>
            <Badge variant="outline">
              {scheme.government_level === 'central' ? 'Central Govt' : `${scheme.state} Govt`}
            </Badge>
            <VerificationBadge status={scheme.verification_status} language={language} />
          </div>
          <CardTitle className="text-2xl sm:text-3xl text-primary">{tr.title}</CardTitle>
          <CardDescription className="text-base text-foreground/85">{tr.short_description}</CardDescription>
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-muted-foreground">
            <span>
              <strong>{language === 'kn' ? 'ಇಲಾಖೆ:' : 'Department:'}</strong> {scheme.department}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-teal" />
              <strong>{t('lastVerified')}:</strong> {formatVerifiedDate(scheme.last_verified_at, language)}
            </span>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-4">
          <div className="text-xs text-muted-foreground">
            <strong>{language === 'kn' ? 'ಅರ್ಜಿ ಅವಧಿ:' : 'Application Window:'}</strong>{' '}
            {scheme.application_deadline
              ? formatVerifiedDate(scheme.application_deadline, language)
              : (language === 'kn' ? scheme.deadline_note_kn : scheme.deadline_note_en) ||
                'Check official government portal for current cycle'}
          </div>
          {isSafeHttpUrl(scheme.official_application_url) && (
            <Button asChild variant="teal">
              <a href={scheme.official_application_url!} target="_blank" rel="noopener noreferrer">
                <span>{t('officialPortal')}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Overview, Objectives, Benefits & Limitations */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {language === 'kn' ? 'ಯೋಜನೆಯ ವಿವರ ಮತ್ತು ಉದ್ದೇಶಗಳು' : 'Overview & Objectives'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed">
            <p>{tr.overview}</p>
            {tr.objectives && (
              <div className="rounded-lg bg-secondary/40 p-3">
                <p className="text-xs font-semibold text-primary">
                  {language === 'kn' ? 'ಉದ್ದೇಶ' : 'Objectives'}
                </p>
                <p className="mt-1 text-muted-foreground">{tr.objectives}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {language === 'kn' ? 'ಪ್ರಯೋಜನಗಳು ಮತ್ತು ಮಿತಿಗಳು' : 'Benefits & Limitations'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="text-xs font-semibold text-emerald-800">
                {language === 'kn' ? 'ಪ್ರಯೋಜನಗಳು' : 'Benefits'}
              </p>
              <p className="mt-1 text-emerald-950">{tr.benefits_summary}</p>
            </div>
            {tr.limitations && (
              <div className="rounded-lg border border-amber-200 bg-saffron-soft/70 p-3">
                <p className="text-xs font-semibold text-amber-900">
                  {language === 'kn' ? 'ಷರತ್ತುಗಳು ಮತ್ತು ಮಿತಿಗಳು' : 'Conditions & Limitations'}
                </p>
                <p className="mt-1 text-amber-950">{tr.limitations}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Interactive Rule-Based Eligibility Checker */}
      <Card id="eligibility" className="border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <ShieldCheck className="h-5 w-5 text-teal" />
            <span>{t('eligibilityResultTitle')}</span>
          </CardTitle>
          <CardDescription>{t('eligibilityDisclaimer')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Quick Context Controls */}
          <div className="grid gap-3 rounded-xl border border-border bg-secondary/30 p-4 sm:grid-cols-4">
            <div>
              <label htmlFor="qc-state" className="mb-1 block text-xs font-semibold">
                State
              </label>
              <select
                id="qc-state"
                value={quickProfile.state ?? ''}
                onChange={(e) => setQuickProfile({ ...quickProfile, state: e.target.value || null })}
                className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs"
              >
                <option value="">Not specified</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Other">Other State</option>
              </select>
            </div>
            <div>
              <label htmlFor="qc-gender" className="mb-1 block text-xs font-semibold">
                Gender
              </label>
              <select
                id="qc-gender"
                value={quickProfile.gender ?? ''}
                onChange={(e) =>
                  setQuickProfile({
                    ...quickProfile,
                    gender: (e.target.value || null) as UserProfile['gender'],
                  })
                }
                className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs"
              >
                <option value="">Not specified</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="qc-income" className="mb-1 block text-xs font-semibold">
                Income Range
              </label>
              <select
                id="qc-income"
                value={quickProfile.income_range ?? ''}
                onChange={(e) =>
                  setQuickProfile({
                    ...quickProfile,
                    income_range: (e.target.value || null) as UserProfile['income_range'],
                  })
                }
                className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs"
              >
                <option value="">Not specified</option>
                <option value="below_1l">Below ₹1L</option>
                <option value="1l_2.5l">₹1L – ₹2.5L</option>
                <option value="2.5l_5l">₹2.5L – ₹5L</option>
                <option value="5l_8l">₹5L – ₹8L</option>
                <option value="above_8l">Above ₹8L</option>
              </select>
            </div>
            <div className="flex flex-col justify-end gap-1.5 text-xs">
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(quickProfile.is_farmer)}
                  onChange={(e) => setQuickProfile({ ...quickProfile, is_farmer: e.target.checked })}
                />
                <span>Farmer</span>
              </label>
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(quickProfile.is_student)}
                  onChange={(e) => setQuickProfile({ ...quickProfile, is_student: e.target.checked })}
                />
                <span>Student</span>
              </label>
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(quickProfile.bpl_card_holder)}
                  onChange={(e) => setQuickProfile({ ...quickProfile, bpl_card_holder: e.target.checked })}
                />
                <span>BPL Household</span>
              </label>
            </div>
          </div>

          {evaluation && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-4">
                <span className="text-sm font-semibold">
                  {language === 'kn' ? 'ಪ್ರಸ್ತುತ ಅರ್ಹತಾ ಸ್ಥಿತಿ:' : 'Assessment Status:'}
                </span>
                <Badge
                  variant={
                    evaluation.overallStatus === 'Potentially Eligible'
                      ? 'success'
                      : evaluation.overallStatus === 'More Information Required'
                        ? 'saffron'
                        : 'destructive'
                  }
                  className="px-3 py-1 text-sm"
                >
                  {evaluation.overallStatus}
                </Badge>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    {t('satisfiedLabel')} ({evaluation.satisfied.length})
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-foreground">
                    {evaluation.satisfied.length === 0 ? (
                      <li className="text-muted-foreground">None confirmed yet.</li>
                    ) : (
                      evaluation.satisfied.map((item) => (
                        <li key={item.rule.id}>• {language === 'kn' ? item.reason_kn : item.reason_en}</li>
                      ))
                    )}
                  </ul>
                </div>

                <div className="rounded-lg border border-red-200 bg-red-50/40 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-red-800">
                    <XCircle className="h-4 w-4" />
                    {t('notSatisfiedLabel')} ({evaluation.notSatisfied.length})
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-foreground">
                    {evaluation.notSatisfied.length === 0 ? (
                      <li className="text-muted-foreground">No mismatches detected.</li>
                    ) : (
                      evaluation.notSatisfied.map((item) => (
                        <li key={item.rule.id}>• {language === 'kn' ? item.reason_kn : item.reason_en}</li>
                      ))
                    )}
                  </ul>
                </div>

                <div className="rounded-lg border border-amber-200 bg-saffron-soft/50 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-amber-900">
                    <HelpCircle className="h-4 w-4" />
                    {t('missingInfoLabel')} ({evaluation.missingInformation.length})
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-foreground">
                    {evaluation.missingInformation.length === 0 ? (
                      <li className="text-muted-foreground">All profile attributes provided.</li>
                    ) : (
                      evaluation.missingInformation.map((item) => (
                        <li key={item.rule.id}>• {language === 'kn' ? item.reason_kn : item.reason_en}</li>
                      ))
                    )}
                  </ul>
                </div>

                <div className="rounded-lg border border-border bg-secondary/40 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-primary">
                    <AlertCircle className="h-4 w-4 text-teal" />
                    {t('officialVerifyLabel')} ({evaluation.officialVerificationRequired.length})
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-foreground">
                    {evaluation.officialVerificationRequired.map((item) => (
                      <li key={item.rule.id}>• {language === 'kn' ? item.reason_kn : item.reason_en}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Document Preparation Checklist */}
      <Card id="checklist">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl">
              <CheckSquare className="h-5 w-5 text-teal" />
              <span>{t('checklistTitle')}</span>
            </CardTitle>
            <CardDescription>{t('checklistSubtitle')}</CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleResetChecklist}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('resetChecklist')}</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>
                {collectedCount} / {scheme.documents.length}{' '}
                {language === 'kn' ? 'ದಾಖಲೆಗಳು ಸಿದ್ಧವಾಗಿವೆ' : 'documents collected'}
              </span>
              <span>{checklistPct}%</span>
            </div>
            <Progress value={checklistPct} />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <h4 className="mb-2.5 text-sm font-bold text-primary">{t('commonDocs')}</h4>
              <div className="space-y-2">
                {commonDocs.map((doc) => {
                  const auth = getDocumentIssuingAuthority(doc.document_key, doc.name_en);
                  return (
                    <div
                      key={doc.id}
                      className="rounded-lg border border-border p-3 hover:bg-secondary/30"
                    >
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded border-input text-teal"
                          checked={Boolean(checklist[doc.id])}
                          onChange={(e) => handleToggleDoc(doc.id, e.target.checked)}
                        />
                        <div className="text-sm flex-1">
                          <span className={checklist[doc.id] ? 'line-through text-muted-foreground font-medium' : 'font-medium'}>
                            {language === 'kn' ? doc.name_kn : doc.name_en}
                          </span>
                          {(doc.notes_en || doc.notes_kn) && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {language === 'kn' ? doc.notes_kn : doc.notes_en}
                            </p>
                          )}
                        </div>
                      </label>
                      <div className="mt-2 pl-7 text-[11px]">
                        <a
                          href={auth.portalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-teal hover:underline"
                        >
                          <span>
                            {language === 'kn' ? `ಎಲ್ಲಿ ಪಡೆಯುವುದು: ${auth.authorityKn}` : `Get from: ${auth.authorityEn}`}
                          </span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 className="mb-2.5 text-sm font-bold text-teal">{t('specificDocs')}</h4>
              <div className="space-y-2">
                {specificDocs.map((doc) => {
                  const auth = getDocumentIssuingAuthority(doc.document_key, doc.name_en);
                  return (
                    <div
                      key={doc.id}
                      className="rounded-lg border border-teal/25 bg-teal-soft/20 p-3 hover:bg-teal-soft/40"
                    >
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded border-input text-teal"
                          checked={Boolean(checklist[doc.id])}
                          onChange={(e) => handleToggleDoc(doc.id, e.target.checked)}
                        />
                        <div className="text-sm flex-1">
                          <span className={checklist[doc.id] ? 'line-through text-muted-foreground font-medium' : 'font-medium'}>
                            {language === 'kn' ? doc.name_kn : doc.name_en}
                          </span>
                          {(doc.notes_en || doc.notes_kn) && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {language === 'kn' ? doc.notes_kn : doc.notes_en}
                            </p>
                          )}
                        </div>
                      </label>
                      <div className="mt-2 pl-7 text-[11px]">
                        <a
                          href={auth.portalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-teal hover:underline"
                        >
                          <span>
                            {language === 'kn' ? `ಎಲ್ಲಿ ಪಡೆಯುವುದು: ${auth.authorityKn}` : `Get from: ${auth.authorityEn}`}
                          </span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Application Steps & Personal Tracker */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">
              {language === 'kn' ? 'ಹಂತ-ಹಂತದ ಅರ್ಜಿ ವಿಧಾನ' : 'Application Procedure (Numbered Steps)'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {tr.application_steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 border-t border-border pt-4">
              <h4 className="text-sm font-bold text-primary">
                {language === 'kn' ? 'ಅಧಿಕೃತ ಮೂಲ ಉಲ್ಲೇಖಗಳು' : 'Official Source References'}
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs">
                {scheme.sources.map((src) => (
                  <li key={src.id} className="flex flex-wrap items-center justify-between gap-2">
                    {isSafeHttpUrl(src.source_url) ? (
                      <a
                        href={src.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-teal hover:underline"
                      >
                        <span>{src.source_title}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span>{src.source_title}</span>
                    )}
                    <Badge variant="outline">
                      {src.verification_status} • {formatVerifiedDate(src.last_checked_at, language)}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="h-4 w-4 text-primary" />
              <span>{t('trackerTitle')}</span>
            </CardTitle>
            <CardDescription className="text-xs">{t('trackerNotice')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveTracking} className="space-y-3">
              <div>
                <label htmlFor="detail-track-status" className="mb-1 block text-xs font-semibold">
                  {language === 'kn' ? 'ಪ್ರಸ್ತುತ ಹಂತ' : 'Personal Status'}
                </label>
                <select
                  id="detail-track-status"
                  value={trackingStatus}
                  onChange={(e) => setTrackingStatus(e.target.value as ApplicationProgressStatus)}
                  className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm"
                >
                  {PROGRESS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {PROGRESS_STATUS_LABELS[opt][language]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="detail-track-notes" className="mb-1 block text-xs font-semibold">
                  {language === 'kn' ? 'ಟಿಪ್ಪಣಿಗಳು' : 'Personal Notes'}
                </label>
                <textarea
                  id="detail-track-notes"
                  rows={3}
                  value={trackingNotes}
                  onChange={(e) => setTrackingNotes(e.target.value)}
                  placeholder="e.g., Applied at Grama One, ref #..."
                  className="w-full rounded-lg border border-input bg-card p-2.5 text-xs"
                />
              </div>
              <Button type="submit" size="sm" className="w-full">
                {language === 'kn' ? 'ಪ್ರಗತಿ ಉಳಿಸಿ' : 'Save Progress'}
              </Button>
              {trackingSaved && (
                <p className="text-xs font-medium text-emerald-700">
                  {language === 'kn' ? 'ಉಳಿಸಲಾಗಿದೆ!' : 'Progress updated!'}
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>

      {showPrintSlip && (
        <GramaOnePrintSlip
          scheme={scheme}
          profile={quickProfile}
          checklist={checklist}
          trackedItem={{
            id: `local-${scheme.id}`,
            scheme_id: scheme.id,
            status: trackingStatus,
            notes: trackingNotes,
            is_user_maintained: true,
            updated_at: new Date().toISOString(),
          }}
          language={language}
          onClose={() => setShowPrintSlip(false)}
        />
      )}
    </div>
  );
}
