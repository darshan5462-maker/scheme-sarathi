import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Bookmark,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Clock,
  ExternalLink,
  Info,
  Landmark,
  LayoutDashboard,
  Mail,
  Printer,
  Save,
  Send,
  Sparkles,
  UserCog,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { GramaOnePrintSlip } from '@/components/schemes/GramaOnePrintSlip';
import { SchemeCard } from '@/components/schemes/SchemeCard';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { PROGRESS_STATUS_LABELS } from '@/i18n/translations';
import { KARNATAKA_DISTRICTS, OFFICIAL_GOVT_PORTALS } from '@/lib/documentAuthorities';
import { evaluateSchemeEligibility } from '@/lib/eligibilityEngine';
import { calculateProfileCompletion, formatVerifiedDate } from '@/lib/utils';
import {
  buildEmailDigestPreview,
  dispatchCitizenEmailAlert,
  fetchNotificationPreferences,
  fetchUserInboxNotifications,
  generateSmartCitizenAlerts,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  saveNotificationPreferences,
} from '@/services/notificationService';
import {
  fetchApplicationTracking,
  fetchDocumentChecklist,
  fetchNotifications,
  fetchRecentlyViewedIds,
  fetchSavedSchemeIds,
  fetchSchemes,
  toggleSavedScheme,
  upsertApplicationTracking,
} from '@/services/schemeService';
import type {
  AgeRange,
  ApplicationProgressStatus,
  ApplicationTrackingItem,
  DigestFrequency,
  GenderOption,
  IncomeRange,
  NotificationPreferences,
  Scheme,
  SchemeNotification,
  SocialCategory,
  UserNotification,
  UserProfile,
} from '@/types/scheme';

const PROGRESS_OPTIONS: ApplicationProgressStatus[] = [
  'interested',
  'preparing_documents',
  'ready_to_apply',
  'application_submitted',
  'awaiting_response',
  'completed',
];

export function DashboardPage() {
  const { language, t } = useLanguage();
  const { user, profile, saveProfile } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'checklists' | 'tracker' | 'alerts'>('overview');
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [tracking, setTracking] = useState<ApplicationTrackingItem[]>([]);
  const [notifications, setNotifications] = useState<SchemeNotification[]>([]);
  const [userInbox, setUserInbox] = useState<UserNotification[]>([]);
  const [alertPrefs, setAlertPrefs] = useState<NotificationPreferences>({
    user_id: user?.id || 'local-guest',
    email_alerts_enabled: true,
    notify_new_matching_schemes: true,
    notify_application_progress: true,
    notify_verification_updates: true,
    digest_frequency: 'weekly',
  });
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [sendingDigest, setSendingDigest] = useState(false);
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);
  const [checklistByScheme, setChecklistByScheme] = useState<Record<string, Record<string, boolean>>>({});
  const [loading, setLoading] = useState(true);
  const [printScheme, setPrintScheme] = useState<Scheme | null>(null);

  // Embedded Profile Settings form state
  const [profileForm, setProfileForm] = useState<Partial<UserProfile>>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  useEffect(() => {
    if (profile) setProfileForm(profile);
  }, [profile]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [allSchemes, saved, recent, trackList, notifList, prefs, inbox] = await Promise.all([
          fetchSchemes(false),
          fetchSavedSchemeIds(user?.id),
          fetchRecentlyViewedIds(user?.id),
          fetchApplicationTracking(user?.id),
          fetchNotifications(),
          fetchNotificationPreferences(user?.id),
          fetchUserInboxNotifications(user?.id),
        ]);
        if (!active) return;
        setSchemes(allSchemes);
        setSavedIds(saved);
        setRecentIds(recent);
        setTracking(trackList);
        setNotifications(notifList);
        setAlertPrefs(prefs);
        setUserInbox(inbox);

        const targetSchemeIds = Array.from(new Set([...saved, ...trackList.map((tr) => tr.scheme_id)])).slice(0, 6);
        const map: Record<string, Record<string, boolean>> = {};
        await Promise.all(
          targetSchemeIds.map(async (sid) => {
            map[sid] = await fetchDocumentChecklist(sid, user?.id);
          })
        );
        if (active) setChecklistByScheme(map);
      } catch {
        if (active) setSchemes([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const profileCompletion = calculateProfileCompletion(profile);

  const liveMatchSummary = useMemo(() => {
    let eligible = 0;
    let moreInfo = 0;
    const evalTarget = activeTab === 'profile' ? profileForm : profile;
    for (const s of schemes) {
      const res = evaluateSchemeEligibility(s, evalTarget);
      if (res.overallStatus === 'Potentially Eligible') eligible++;
      else if (res.overallStatus === 'More Information Required') moreInfo++;
    }
    return { eligible, moreInfo, total: schemes.length };
  }, [schemes, profile, profileForm, activeTab]);

  const recommended = useMemo(() => {
    return schemes
      .map((s) => ({ scheme: s, evalResult: evaluateSchemeEligibility(s, profile) }))
      .filter((item) => item.evalResult.overallStatus !== 'Criteria Not Matched')
      .sort((a, b) => b.evalResult.matchScore - a.evalResult.matchScore)
      .slice(0, 3);
  }, [schemes, profile]);

  const savedSchemes = useMemo(() => schemes.filter((s) => savedIds.includes(s.id)), [schemes, savedIds]);
  const recentSchemes = useMemo(
    () => recentIds.map((id) => schemes.find((s) => s.id === id)).filter((s): s is Scheme => Boolean(s)),
    [recentIds, schemes]
  );

  const handleToggleSave = async (schemeId: string) => {
    const next = await toggleSavedScheme(schemeId, user?.id);
    setSavedIds(next);
  };

  const handleStatusChange = async (schemeId: string, newStatus: ApplicationProgressStatus) => {
    const existing = tracking.find((item) => item.scheme_id === schemeId);
    const updated = await upsertApplicationTracking(schemeId, newStatus, existing?.notes || '', user?.id);
    setTracking(updated);
    if (alertPrefs.notify_application_progress) {
      const targetScheme = schemes.find((s) => s.id === schemeId) || null;
      await dispatchCitizenEmailAlert({
        mode: 'progress_milestone',
        language,
        userId: user?.id,
        scheme: targetScheme,
        progressStatus: newStatus,
      });
      const refreshedInbox = await fetchUserInboxNotifications(user?.id);
      setUserInbox(refreshedInbox);
    }
  };

  const smartAlerts = useMemo(
    () =>
      generateSmartCitizenAlerts({
        schemes,
        profile,
        tracking,
        checklistByScheme,
      }),
    [schemes, profile, tracking, checklistByScheme]
  );

  const combinedInbox = useMemo(() => [...userInbox, ...smartAlerts], [userInbox, smartAlerts]);
  const unreadInboxCount = useMemo(() => combinedInbox.filter((n) => !n.is_read).length, [combinedInbox]);

  const emailDigestPreview = useMemo(
    () =>
      buildEmailDigestPreview({
        language,
        email: user?.email || 'citizen@example.com',
        schemes,
        profile,
        tracking,
      }),
    [language, user?.email, schemes, profile, tracking]
  );

  const handleSaveAlertPreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    setAlertFeedback(null);
    try {
      const saved = await saveNotificationPreferences({
        ...alertPrefs,
        user_id: user?.id || 'local-guest',
      });
      setAlertPrefs(saved);
      setAlertFeedback(
        language === 'kn' ? 'ಇಮೇಲ್ ಮತ್ತು ಎಚ್ಚರಿಕೆ ಆದ್ಯತೆಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.' : 'Email & notification preferences saved.'
      );
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleSendEmailDigestNow = async () => {
    setSendingDigest(true);
    setAlertFeedback(null);
    try {
      const res = await dispatchCitizenEmailAlert({
        mode: 'citizen_digest',
        language,
        userId: user?.id,
        matchedCount: emailDigestPreview.matchedSchemes.length,
        trackedCount: emailDigestPreview.trackedItems.length,
      });
      const refreshed = await fetchUserInboxNotifications(user?.id);
      setUserInbox(refreshed);
      setAlertFeedback(
        res.emailDispatched
          ? language === 'kn'
            ? `ನಿಮ್ಮ ಇಮೇಲ್ (${user?.email}) ಗೆ ಪ್ರಗತಿ ಮತ್ತು ಯೋಜನೆಗಳ ಸಾರಾಂಶ ಕಳುಹಿಸಲಾಗಿದೆ.`
            : `Email summary sent to ${user?.email} and logged in your inbox.`
          : res.reason || 'Saved to your Notification Inbox.'
      );
    } finally {
      setSendingDigest(false);
    }
  };

  const handleSaveProfileSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSavedToast(false);
    try {
      await saveProfile({ ...profileForm, preferred_language: language });
      setProfileSavedToast(true);
      setTimeout(() => setProfileSavedToast(false), 3500);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="container py-8 space-y-6">
      {/* Citizen Welcome Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-civic">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-teal">{t('dashboardTitle')}</span>
          <h1 className="mt-1 text-2xl font-bold text-primary">
            {language === 'kn'
              ? `ಸ್ವಾಗತ${profile?.full_name ? `, ${profile.full_name}` : ''}!`
              : `Welcome${profile?.full_name ? `, ${profile.full_name}` : ''}!`}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {language === 'kn'
              ? 'ಯೋಜನೆಗಳ ಅರ್ಹತೆ, ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು, ದಾಖಲೆ ಪಟ್ಟಿ ಮತ್ತು ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳನ್ನು ಒಂದೇ ಕಡೆ ನಿರ್ವಹಿಸಿ.'
              : 'Your personal welfare desk: manage profile settings, document readiness, Grama One visit slips, and official portals.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/schemes">
              <span>{t('ctaSecondary')}</span>
            </Link>
          </Button>
          <Button asChild variant="teal" size="sm">
            <Link to="/assistant">
              <Sparkles className="h-4 w-4" />
              <span>{t('navAssistant')}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="cursor-pointer hover:border-teal/50" onClick={() => setActiveTab('profile')}>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">{t('profileCompletion')}</p>
            <p className="mt-1 text-2xl font-extrabold text-primary">{profileCompletion}%</p>
            <Progress value={profileCompletion} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {language === 'kn' ? 'ಸಂಭಾವ್ಯ ಅರ್ಹ ಯೋಜನೆಗಳು' : 'Potentially Eligible'}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-teal">
              {liveMatchSummary.eligible} / {liveMatchSummary.total}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {liveMatchSummary.moreInfo} {language === 'kn' ? 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯ' : 'need more profile info'}
            </p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-teal/50" onClick={() => setActiveTab('checklists')}>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">{t('savedSchemesTitle')}</p>
            <p className="mt-1 text-2xl font-extrabold text-primary">{savedSchemes.length}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {language === 'kn' ? 'ದಾಖಲೆ ಪಟ್ಟಿ ತೆರೆಯಲು ಕ್ಲಿಕ್ ಮಾಡಿ' : 'Click to review document readiness'}
            </p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-teal/50" onClick={() => setActiveTab('tracker')}>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">{t('trackerTitle')}</p>
            <p className="mt-1 text-2xl font-extrabold text-primary">{tracking.length}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {language === 'kn' ? 'ವೈಯಕ್ತಿಕ ಪ್ರಗತಿ ಹಂತಗಳು' : 'User-maintained applications'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3" role="tablist">
        {[
          { id: 'overview' as const, label: language === 'kn' ? 'ಅವಲೋಕನ' : 'Overview & Next Steps', icon: LayoutDashboard },
          { id: 'profile' as const, label: language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು' : 'Profile Settings', icon: UserCog },
          { id: 'checklists' as const, label: language === 'kn' ? 'ದಾಖಲೆ ಸಿದ್ಧತೆ & ಸ್ಲಿಪ್' : 'Documents & Print Slip', icon: CheckSquare },
          { id: 'tracker' as const, label: language === 'kn' ? 'ಅರ್ಜಿ ಟ್ರ್ಯಾಕರ್' : 'Application Tracker', icon: ClipboardList },
          {
            id: 'alerts' as const,
            label:
              language === 'kn'
                ? `ಇಮೇಲ್ & ಎಚ್ಚರಿಕೆಗಳು (${unreadInboxCount})`
                : `Alerts & Email (${unreadInboxCount})`,
            icon: Mail,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-card text-muted-foreground border border-border hover:bg-secondary'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Guided Next-Step Assistant + Notifications */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="border-t-4 border-t-teal">
              <CardHeader>
                <CardTitle className="text-base">
                  {language === 'kn' ? 'ನಿಮ್ಮ ಮುಂದಿನ ಹಂತ' : 'Recommended Next Step'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {profileCompletion < 65 ? (
                  <>
                    <p className="text-muted-foreground">
                      {language === 'kn'
                        ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ — ರಾಜ್ಯ, ವೃತ್ತಿ ಮತ್ತು ಆದಾಯ ಸೇರಿಸಿದರೆ ನಿಖರ ಯೋಜನೆಗಳು ಕಾಣಿಸುತ್ತವೆ.'
                        : 'Complete your Profile Settings (state, occupation, income) so SchemeSarathi can automatically highlight schemes you qualify for.'}
                    </p>
                    <Button size="sm" variant="teal" onClick={() => setActiveTab('profile')}>
                      <UserCog className="h-4 w-4" />
                      <span>{language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Complete Profile Settings'}</span>
                    </Button>
                  </>
                ) : savedSchemes.length > 0 ? (
                  <>
                    <p className="text-muted-foreground">
                      {language === 'kn'
                        ? `ನಿಮ್ಮ "${savedSchemes[0].translations.kn.title}" ಯೋಜನೆಗೆ ಗ್ರಾಮ ಒನ್ ಭೇಟಿ ಸ್ಲಿಪ್ ಪ್ರಿಂಟ್ ಮಾಡಿ ಅಥವಾ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ.`
                        : `Prepare for "${savedSchemes[0].translations.en.title}" by printing your Grama One / CSC preparation slip.`}
                    </p>
                    <Button size="sm" variant="teal" onClick={() => setPrintScheme(savedSchemes[0])}>
                      <Printer className="h-4 w-4" />
                      <span>{language === 'kn' ? 'ಭೇಟಿ ಸ್ಲಿಪ್ ಪ್ರಿಂಟ್ ಮಾಡಿ' : 'Print Visit Slip'}</span>
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="text-muted-foreground">
                      {language === 'kn'
                        ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ! ಈಗ ಯೋಜನೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ ಮತ್ತು ಉಳಿಸಿ.'
                        : 'Your profile is ready! Explore matched schemes and save one to start your document checklist.'}
                    </p>
                    <Button asChild size="sm" variant="teal">
                      <Link to="/schemes?eligibility=1">
                        {language === 'kn' ? 'ಅರ್ಹ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ' : 'See Matched Schemes'}
                      </Link>
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bell className="h-4 w-4 text-saffron" aria-hidden="true" />
                  <span>{t('notificationsTitle')}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex items-start gap-3 rounded-lg border p-3 text-sm ${
                      n.severity === 'warning' ? 'border-amber-200 bg-saffron-soft/60' : 'border-border bg-secondary/30'
                    }`}
                  >
                    {n.severity === 'warning' ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                    )}
                    <div>
                      <p className="font-semibold text-foreground">{language === 'kn' ? n.title_kn : n.title_en}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {language === 'kn' ? n.message_kn : n.message_en}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Recommended Schemes */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-primary">{t('recommendedSchemes')}</h2>
              <Link to="/schemes" className="text-sm font-semibold text-teal hover:underline">
                {t('ctaSecondary')} →
              </Link>
            </div>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading schemes...</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-3">
                {recommended.map(({ scheme, evalResult }) => (
                  <SchemeCard
                    key={scheme.id}
                    scheme={scheme}
                    language={language}
                    t={t}
                    isSaved={savedIds.includes(scheme.id)}
                    eligibilityStatus={evalResult.overallStatus}
                    onToggleSave={handleToggleSave}
                    onCheckEligibility={(s) => navigate(`/schemes/${s.slug}#eligibility`)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Official Citizen Portals Quick Access */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Landmark className="h-4 w-4 text-primary" />
                <span>
                  {language === 'kn' ? 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳು ಮತ್ತು ದಾಖಲೆ ಸೇವೆಗಳು' : 'Official Government Portals & Citizen Services'}
                </span>
              </CardTitle>
              <CardDescription>
                {language === 'kn'
                  ? 'ಪ್ರಮಾಣಪತ್ರಗಳು, ರೇಷನ್ ಕಾರ್ಡ್, ಪಹಣಿ ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಕೆಗಾಗಿ ನೇರ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಲಿಂಕ್‌ಗಳು.'
                  : 'Direct links to official Karnataka and Central portals for certificates, ration cards, land records, and applications.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {OFFICIAL_GOVT_PORTALS.map((portal) => (
                <a
                  key={portal.url}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl border border-border bg-secondary/25 p-3.5 transition-colors hover:border-teal/50 hover:bg-teal-soft/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-primary group-hover:underline">
                      {language === 'kn' ? portal.nameKn : portal.nameEn}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal" />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {language === 'kn' ? portal.purposeKn : portal.purposeEn}
                  </p>
                </a>
              ))}
            </CardContent>
          </Card>

          {/* Recently Viewed */}
          {recentSchemes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>{t('recentlyViewed')}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {recentSchemes.map((s) => (
                  <Link
                    key={s.id}
                    to={`/schemes/${s.slug}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border p-3 hover:bg-secondary/40"
                  >
                    <span className="text-sm font-semibold text-primary truncate">
                      {s.translations[language].title}
                    </span>
                    <Badge variant="outline">{s.category}</Badge>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* TAB 2: PROFILE SETTINGS */}
      {activeTab === 'profile' && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg">
                  {language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಮತ್ತು ಅರ್ಹತಾ ವಿವರ' : 'Citizen Profile Settings'}
                </CardTitle>
                <CardDescription>
                  {language === 'kn'
                    ? 'ನೀವು ಬದಲಿಸಿದಂತೆ ಲೈವ್ ಅರ್ಹತೆ ತಕ್ಷಣ ಲೆಕ್ಕಹಾಕಲ್ಪಡುತ್ತದೆ. ಆಧಾರ್/ಪ್ಯಾನ್ ಸಂಖ್ಯೆಗಳ ಅಗತ್ಯವಿಲ್ಲ.'
                    : 'Live eligibility impact updates as you edit. No Aadhaar, PAN, or sensitive ID numbers required.'}
                </CardDescription>
              </div>
              <Badge variant="teal" className="px-3 py-1 text-xs">
                Live Match: {liveMatchSummary.eligible} / {liveMatchSummary.total} Potentially Eligible
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfileSettings} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="dash-name" className="text-sm font-medium">
                    {language === 'kn' ? 'ಹೆಸರು' : 'Full Name'}
                  </label>
                  <Input
                    id="dash-name"
                    value={profileForm.full_name ?? ''}
                    onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                    placeholder="e.g., Asha Rao"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dash-state" className="text-sm font-medium">
                    {language === 'kn' ? 'ರಾಜ್ಯ' : 'State'}
                  </label>
                  <select
                    id="dash-state"
                    value={profileForm.state ?? 'Karnataka'}
                    onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="Karnataka">Karnataka</option>
                    <option value="Other">Other Indian State</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dash-district" className="text-sm font-medium">
                    {language === 'kn' ? 'ಜಿಲ್ಲೆ' : 'District'}
                  </label>
                  <select
                    id="dash-district"
                    value={profileForm.district ?? ''}
                    onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value || null })}
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="">Select district</option>
                    {KARNATAKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dash-age" className="text-sm font-medium">
                    {language === 'kn' ? 'ವಯೋಮಿತಿ' : 'Age Range'}
                  </label>
                  <select
                    id="dash-age"
                    value={profileForm.age_range ?? ''}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, age_range: (e.target.value || null) as AgeRange | null })
                    }
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="">Select age range</option>
                    <option value="under_18">Under 18</option>
                    <option value="18_25">18 – 25 years</option>
                    <option value="26_40">26 – 40 years</option>
                    <option value="41_60">41 – 60 years</option>
                    <option value="60_plus">60+ years</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dash-occ" className="text-sm font-medium">
                    {language === 'kn' ? 'ವೃತ್ತಿ' : 'Occupation'}
                  </label>
                  <select
                    id="dash-occ"
                    value={profileForm.occupation ?? ''}
                    onChange={(e) => {
                      const occ = e.target.value || null;
                      setProfileForm({
                        ...profileForm,
                        occupation: occ,
                        is_farmer: occ === 'Farmer' ? true : profileForm.is_farmer,
                        is_student: occ === 'Student' ? true : profileForm.is_student,
                      });
                    }}
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="">Select occupation</option>
                    <option value="Farmer">Farmer / Agricultural Worker</option>
                    <option value="Student">Student</option>
                    <option value="Homemaker">Homemaker</option>
                    <option value="Salaried">Salaried Employee</option>
                    <option value="Self-Employed">Self-Employed / Micro-Business</option>
                    <option value="Unemployed Graduate">Unemployed Graduate</option>
                    <option value="Senior Citizen">Senior Citizen</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dash-edu" className="text-sm font-medium">
                    {language === 'kn' ? 'ಶಿಕ್ಷಣ ಮಟ್ಟ' : 'Education Level'}
                  </label>
                  <select
                    id="dash-edu"
                    value={profileForm.education_level ?? ''}
                    onChange={(e) => setProfileForm({ ...profileForm, education_level: e.target.value || null })}
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="">Select education level</option>
                    <option value="Below SSLC">Below SSLC (10th)</option>
                    <option value="SSLC / PUC">SSLC / PUC</option>
                    <option value="Diploma">Diploma / ITI</option>
                    <option value="Graduate">Graduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dash-income" className="text-sm font-medium">
                    {language === 'kn' ? 'ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ' : 'Annual Household Income'}
                  </label>
                  <select
                    id="dash-income"
                    value={profileForm.income_range ?? ''}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, income_range: (e.target.value || null) as IncomeRange | null })
                    }
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="">Select income range</option>
                    <option value="below_1l">Below ₹1,00,000</option>
                    <option value="1l_2.5l">₹1,00,000 – ₹2,50,000</option>
                    <option value="2.5l_5l">₹2,50,000 – ₹5,00,000</option>
                    <option value="5l_8l">₹5,00,000 – ₹8,00,000</option>
                    <option value="above_8l">Above ₹8,00,000</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dash-gender" className="text-sm font-medium">
                    {language === 'kn' ? 'ಲಿಂಗ' : 'Gender'}
                  </label>
                  <select
                    id="dash-gender"
                    value={profileForm.gender ?? ''}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, gender: (e.target.value || null) as GenderOption | null })
                    }
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="">Select gender</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dash-cat" className="text-sm font-medium">
                    {language === 'kn' ? 'ಸಾಮಾಜಿಕ ವರ್ಗ' : 'Social Category'}
                  </label>
                  <select
                    id="dash-cat"
                    value={profileForm.social_category ?? ''}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        social_category: (e.target.value || null) as SocialCategory | null,
                      })
                    }
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="">Select category</option>
                    <option value="general">General</option>
                    <option value="obc">OBC</option>
                    <option value="sc">SC</option>
                    <option value="st">ST</option>
                    <option value="ews">EWS</option>
                    <option value="minority">Minority</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 rounded-xl border border-border bg-secondary/30 p-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { key: 'bpl_card_holder', label: language === 'kn' ? 'ಬಿಪಿಎಲ್ ಕಾರ್ಡ್ ಕುಟುಂಬ' : 'BPL Ration Card' },
                  { key: 'is_farmer', label: language === 'kn' ? 'ರೈತ ಕುಟುಂಬ' : 'Farmer Household' },
                  { key: 'is_student', label: language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿ' : 'Enrolled Student' },
                  { key: 'has_disability', label: language === 'kn' ? 'ದಿವ್ಯಾಂಗ (PwD)' : 'Person with Disability' },
                ].map((flag) => (
                  <label key={flag.key} className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-input text-teal"
                      checked={Boolean((profileForm as Record<string, unknown>)[flag.key])}
                      onChange={(e) => setProfileForm({ ...profileForm, [flag.key]: e.target.checked })}
                    />
                    <span>{flag.label}</span>
                  </label>
                ))}
              </div>

              {profileSavedToast && (
                <div role="status" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    {language === 'kn'
                      ? 'ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ ಮತ್ತು ಅರ್ಹತೆ ನವೀಕರಿಸಲಾಗಿದೆ!'
                      : 'Profile settings saved and scheme recommendations updated!'}
                  </span>
                </div>
              )}

              <div className="flex justify-end">
                <Button type="submit" disabled={savingProfile}>
                  <Save className="h-4 w-4" />
                  <span>{savingProfile ? 'Saving...' : language === 'kn' ? 'ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಿ' : 'Save Profile Settings'}</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: DOCUMENT CHECKLISTS & PRINT SLIP */}
      {activeTab === 'checklists' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckSquare className="h-4 w-4 text-teal" />
                <span>{t('checklistTitle')}</span>
              </CardTitle>
              <CardDescription>{t('checklistSubtitle')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {savedSchemes.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
                  {language === 'kn'
                    ? 'ದಾಖಲೆ ಸಿದ್ಧತೆ ಮತ್ತು ಗ್ರಾಮ ಒನ್ ಸ್ಲಿಪ್ ಪಡೆಯಲು ಮೊದಲು ಯೋಜನೆಯನ್ನು ಉಳಿಸಿ.'
                    : 'Save a scheme to track its documents and print a Grama One / CSC preparation slip.'}
                </div>
              ) : (
                savedSchemes.map((s) => {
                  const docMap = checklistByScheme[s.id] || {};
                  const collected = s.documents.filter((d) => docMap[d.id]).length;
                  const pct = s.documents.length > 0 ? Math.round((collected / s.documents.length) * 100) : 0;
                  return (
                    <div key={s.id} className="rounded-xl border border-border p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Link to={`/schemes/${s.slug}#checklist`} className="text-sm font-bold text-primary hover:underline">
                          {s.translations[language].title}
                        </Link>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {collected}/{s.documents.length}
                        </span>
                      </div>
                      <Progress value={pct} />
                      <div className="flex flex-wrap gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/schemes/${s.slug}#checklist`}>
                            {language === 'kn' ? 'ದಾಖಲೆಗಳನ್ನು ಗುರುತಿಸಿ' : 'Update Checklist'}
                          </Link>
                        </Button>
                        <Button size="sm" variant="teal" onClick={() => setPrintScheme(s)}>
                          <Printer className="h-3.5 w-3.5" />
                          <span>{language === 'kn' ? 'ಗ್ರಾಮ ಒನ್ ಸ್ಲಿಪ್' : 'Print Visit Slip'}</span>
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bookmark className="h-4 w-4 text-teal" />
                <span>{t('savedSchemesTitle')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {savedSchemes.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {language === 'kn' ? 'ಯಾವುದೇ ಉಳಿಸಿದ ಯೋಜನೆಗಳಿಲ್ಲ.' : 'No saved schemes yet.'}
                </p>
              ) : (
                savedSchemes.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-3">
                    <Link to={`/schemes/${s.slug}`} className="text-sm font-semibold text-primary hover:underline">
                      {s.translations[language].title}
                    </Link>
                    <Button size="sm" variant="ghost" onClick={() => handleToggleSave(s.id)}>
                      {language === 'kn' ? 'ತೆಗೆಯಿರಿ' : 'Remove'}
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 4: APPLICATION TRACKER */}
      {activeTab === 'tracker' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="h-4 w-4 text-primary" />
              <span>{t('trackerTitle')}</span>
            </CardTitle>
            <CardDescription>{t('trackerNotice')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {tracking.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
                {language === 'kn'
                  ? 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಯೋಜನೆಯ ಪ್ರಗತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿಲ್ಲ. ಯೋಜನೆಯ ವಿವರ ಪುಟದಿಂದ ಪ್ರಗತಿ ಪ್ರಾರಂಭಿಸಿ.'
                  : 'No tracked applications yet. Open any scheme details page to start tracking your personal progress.'}
              </div>
            ) : (
              tracking.map((item) => {
                const schemeObj = schemes.find((s) => s.id === item.scheme_id);
                if (!schemeObj) return null;
                return (
                  <div key={item.id} className="rounded-lg border border-border p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link to={`/schemes/${schemeObj.slug}`} className="text-sm font-bold text-primary hover:underline">
                        {schemeObj.translations[language].title}
                      </Link>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{formatVerifiedDate(item.updated_at, language)}</Badge>
                        <Button size="sm" variant="outline" onClick={() => setPrintScheme(schemeObj)}>
                          <Printer className="h-3.5 w-3.5" />
                          <span>Slip</span>
                        </Button>
                      </div>
                    </div>
                    <select
                      aria-label={`Status for ${schemeObj.translations.en.title}`}
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.scheme_id, e.target.value as ApplicationProgressStatus)}
                      className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-medium"
                    >
                      {PROGRESS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {PROGRESS_STATUS_LABELS[opt][language]}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      )}

      {/* TAB 5: ALERTS & EMAIL SETTINGS */}
      {activeTab === 'alerts' && (
        <div className="space-y-6">
          {alertFeedback && (
            <div role="status" className="flex items-center gap-2 rounded-lg border border-teal/30 bg-teal-soft/45 p-3 text-sm text-foreground">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal" />
              <span>{alertFeedback}</span>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Email Alert Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Mail className="h-4 w-4 text-teal" />
                  <span>
                    {language === 'kn' ? 'ಇಮೇಲ್ ಎಚ್ಚರಿಕೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು' : 'Email Notification Preferences'}
                  </span>
                </CardTitle>
                <CardDescription>
                  {user?.email
                    ? language === 'kn'
                      ? `ಸಕ್ರಿಯ ಇಮೇಲ್: ${user.email}`
                      : `Alerts configured for: ${user.email}`
                    : language === 'kn'
                      ? 'ಇಮೇಲ್ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಪಡೆಯಲು ಲಾಗಿನ್ ಆಗಿ.'
                      : 'Sign in with your email address to receive server-side email alerts.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveAlertPreferences} className="space-y-4">
                  <div className="space-y-3 rounded-xl border border-border bg-secondary/25 p-4 text-sm">
                    {[
                      {
                        key: 'email_alerts_enabled' as const,
                        label: language === 'kn' ? 'ಇಮೇಲ್ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'Enable Email Alerts',
                      },
                      {
                        key: 'notify_new_matching_schemes' as const,
                        label:
                          language === 'kn'
                            ? 'ನನ್ನ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಹೊಸ ಯೋಜನೆಗಳು ಬಂದಾಗ ತಿಳಿಸಿ'
                            : 'Notify when new schemes open matching my profile',
                      },
                      {
                        key: 'notify_application_progress' as const,
                        label:
                          language === 'kn'
                            ? 'ಅರ್ಜಿ ಪ್ರಗತಿ ಮತ್ತು ದಾಖಲೆ ಸಿದ್ಧತೆ ಮೈಲಿಗಲ್ಲುಗಳನ್ನು ತಿಳಿಸಿ'
                            : 'Send application progress & document readiness reminders',
                      },
                      {
                        key: 'notify_verification_updates' as const,
                        label:
                          language === 'kn'
                            ? 'ಉಳಿಸಿದ ಯೋಜನೆಗಳ ನಿಯಮ ಪರಿಶೀಲನೆ ನವೀಕರಣಗಳನ್ನು ತಿಳಿಸಿ'
                            : 'Notify on verification updates for saved schemes',
                      },
                    ].map((opt) => (
                      <label key={opt.key} className="flex cursor-pointer items-center gap-3 font-medium">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-input text-teal"
                          checked={Boolean(alertPrefs[opt.key])}
                          onChange={(e) => setAlertPrefs({ ...alertPrefs, [opt.key]: e.target.checked })}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="digest-freq" className="text-sm font-medium">
                      {language === 'kn' ? 'ಇಮೇಲ್ ಆವರ್ತನ' : 'Alert Frequency'}
                    </label>
                    <select
                      id="digest-freq"
                      value={alertPrefs.digest_frequency}
                      onChange={(e) =>
                        setAlertPrefs({ ...alertPrefs, digest_frequency: e.target.value as DigestFrequency })
                      }
                      className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                    >
                      <option value="instant">Instant (As updates occur)</option>
                      <option value="daily">Daily Summary Digest</option>
                      <option value="weekly">Weekly Summary Digest</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" disabled={savingPrefs}>
                      <Save className="h-4 w-4" />
                      <span>{savingPrefs ? 'Saving...' : language === 'kn' ? 'ಆದ್ಯತೆಗಳನ್ನು ಉಳಿಸಿ' : 'Save Preferences'}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="teal"
                      disabled={sendingDigest}
                      onClick={() => void handleSendEmailDigestNow()}
                    >
                      <Send className="h-4 w-4" />
                      <span>
                        {sendingDigest
                          ? 'Sending...'
                          : language === 'kn'
                            ? 'ಈಗಲೇ ಸಾರಾಂಶ ಇಮೇಲ್ ಕಳುಹಿಸಿ'
                            : 'Send Progress & Match Email Now'}
                      </span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Live Email Digest Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {language === 'kn' ? 'ಇಮೇಲ್ ಸಾರಾಂಶ ಪೂರ್ವವೀಕ್ಷಣೆ' : 'Email Summary Preview'}
                </CardTitle>
                <CardDescription className="text-xs">
                  <strong>Subject:</strong> {emailDigestPreview.subject}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div className="rounded-lg border border-border bg-secondary/25 p-3.5 space-y-2">
                  <p className="font-bold text-primary">
                    {language === 'kn' ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಯೋಜನೆಗಳು' : 'Matched Verified Schemes'} (
                    {emailDigestPreview.matchedSchemes.length})
                  </p>
                  {emailDigestPreview.matchedSchemes.length === 0 ? (
                    <p className="text-muted-foreground">
                      Complete Profile Settings to receive tailored scheme matches.
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {emailDigestPreview.matchedSchemes.map((s) => (
                        <li key={s.id} className="flex items-center justify-between gap-2">
                          <Link to={`/schemes/${s.slug}`} className="font-medium text-primary hover:underline">
                            • {s.translations[language].title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-lg border border-border bg-secondary/25 p-3.5 space-y-2">
                  <p className="font-bold text-primary">
                    {language === 'kn' ? 'ಅರ್ಜಿ ಪ್ರಗತಿ ಸಾರಾಂಶ' : 'Tracked Application Progress'} (
                    {emailDigestPreview.trackedItems.length})
                  </p>
                  {emailDigestPreview.trackedItems.length === 0 ? (
                    <p className="text-muted-foreground">No tracked applications yet.</p>
                  ) : (
                    <ul className="space-y-1">
                      {emailDigestPreview.trackedItems.map(({ scheme, statusLabel }) => (
                        <li key={scheme.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">{scheme.translations[language].title}</span>
                          <Badge variant="outline">{statusLabel}</Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Personal Notification Inbox */}
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bell className="h-4 w-4 text-teal" />
                  <span>
                    {language === 'kn' ? 'ವೈಯಕ್ತಿಕ ಅಧಿಸೂಚನೆ ಇನ್‌ಬಾಕ್ಸ್' : 'Personal Notification Inbox'}
                  </span>
                </CardTitle>
                <CardDescription>
                  {language === 'kn'
                    ? 'ಹೊಸ ಯೋಜನೆ ಹೊಂದಾಣಿಕೆಗಳು, ದಾಖಲೆ ಸಿದ್ಧತೆ ಮತ್ತು ಅರ್ಜಿ ಪ್ರಗತಿ ಮೈಲಿಗಲ್ಲುಗಳು.'
                    : 'Profile-matched scheme alerts, 100% document readiness prompts, and progress milestones.'}
                </CardDescription>
              </div>
              {userInbox.some((n) => !n.is_read) && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await markAllNotificationsAsRead(user?.id);
                    setUserInbox((prev) => prev.map((n) => ({ ...n, is_read: true })));
                  }}
                >
                  {language === 'kn' ? 'ಎಲ್ಲಾ ಓದಿದಂತೆ ಗುರುತಿಸಿ' : 'Mark all read'}
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              {combinedInbox.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {language === 'kn' ? 'ಯಾವುದೇ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ.' : 'No notifications yet.'}
                </p>
              ) : (
                combinedInbox.map((item) => (
                  <div
                    key={item.id}
                    className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4 text-sm ${
                      item.is_read ? 'border-border bg-card' : 'border-teal/35 bg-teal-soft/25'
                    }`}
                  >
                    <div className="space-y-1 flex-1 min-w-[220px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-primary">
                          {language === 'kn' ? item.title_kn : item.title_en}
                        </span>
                        <Badge variant={item.email_sent ? 'success' : 'outline'} className="text-[10px]">
                          {item.email_sent ? 'Email Sent' : 'In-App Alert'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {language === 'kn' ? item.message_kn : item.message_en}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.scheme_slug && (
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/schemes/${item.scheme_slug}`}>
                            {language === 'kn' ? 'ನೋಡಿ' : 'Open'}
                          </Link>
                        </Button>
                      )}
                      {!item.id.startsWith('smart-') && !item.is_read && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={async () => {
                            await markNotificationAsRead(item.id, user?.id);
                            setUserInbox((prev) =>
                              prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
                            );
                          }}
                        >
                          {language === 'kn' ? 'ಓದಿದೆ' : 'Mark read'}
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {printScheme && (
        <GramaOnePrintSlip
          scheme={printScheme}
          profile={profile}
          checklist={checklistByScheme[printScheme.id] || {}}
          trackedItem={tracking.find((tr) => tr.scheme_id === printScheme.id)}
          language={language}
          onClose={() => setPrintScheme(null)}
        />
      )}
    </div>
  );
}
