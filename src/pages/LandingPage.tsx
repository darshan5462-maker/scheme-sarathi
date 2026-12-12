import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Baby,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SchemeCard } from '@/components/schemes/SchemeCard';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { CATEGORY_LABELS } from '@/i18n/translations';
import { OFFICIAL_GOVT_PORTALS } from '@/lib/documentAuthorities';
import { fetchSavedSchemeIds, fetchSchemes, toggleSavedScheme } from '@/services/schemeService';
import type { Scheme, SchemeCategory } from '@/types/scheme';

const CATEGORY_ICONS: Record<SchemeCategory, typeof GraduationCap> = {
  Education: GraduationCap,
  Agriculture: Sprout,
  'Women and Child Welfare': Baby,
  Employment: Briefcase,
  Healthcare: HeartPulse,
  Housing: Home,
  'Social Welfare': Users,
};

const FAQ_ITEMS = [
  {
    q_en: 'Does SchemeSarathi guarantee eligibility or approve applications?',
    q_kn: 'ಸ್ಕೀಮ್‌ಸಾರಥಿ ಅರ್ಹತೆಯನ್ನು ಖಚಿತಪಡಿಸುತ್ತದೆಯೇ ಅಥವಾ ಅರ್ಜಿಗಳನ್ನು ಅನುಮೋದಿಸುತ್ತದೆಯೇ?',
    a_en: 'No. SchemeSarathi compares your provided context with structured eligibility rules to show Potentially Eligible, More Information Required, or Criteria Not Matched. Final eligibility is always decided by the official government department.',
    a_kn: 'ಇಲ್ಲ. ನೀವು ನೀಡಿದ ಮಾಹಿತಿಯನ್ನು ನಿಯಮಗಳೊಂದಿಗೆ ಹೋಲಿಸಿ ಮಾರ್ಗದರ್ಶನ ನೀಡಲಾಗುತ್ತದೆ. ಅಂತಿಮ ಅರ್ಹತೆ ಮತ್ತು ಅನುಮೋದನೆಯನ್ನು ಸಂಬಂಧಿತ ಸರ್ಕಾರಿ ಇಲಾಖೆಯೇ ನಿರ್ಧರಿಸುತ್ತದೆ.',
  },
  {
    q_en: 'Do I need to enter Aadhaar, PAN, or bank details to search schemes?',
    q_kn: 'ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲು ಆಧಾರ್, ಪ್ಯಾನ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ನೀಡಬೇಕೇ?',
    a_en: 'Never. SchemeSarathi does not collect sensitive government ID numbers or financial account numbers for scheme discovery or eligibility checks.',
    a_kn: 'ಇಲ್ಲ. ಯೋಜನೆ ಹುಡುಕಾಟ ಅಥವಾ ಅರ್ಹತೆ ಪರಿಶೀಲನೆಗೆ ಯಾವುದೇ ಸೂಕ್ಷ್ಮ ಗುರುತಿನ ಸಂಖ್ಯೆಗಳು ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳ ಅಗತ್ಯವಿಲ್ಲ.',
  },
  {
    q_en: 'How does the AI Assistant ensure accurate answers?',
    q_kn: 'AI ಸಹಾಯಕ ನಿಖರವಾದ ಉತ್ತರಗಳನ್ನು ಹೇಗೆ ಖಚಿತಪಡಿಸುತ್ತದೆ?',
    a_en: 'The AI Assistant uses Retrieval-Augmented Generation (RAG) strictly over verified, administrator-approved scheme records and cites official .gov.in source URLs. Sample or unverified records are excluded from authoritative answers.',
    a_kn: 'AI ಸಹಾಯಕವು ಕೇವಲ ನಿರ್ವಾಹಕರಿಂದ ಪರಿಶೀಲಿಸಿ ಅನುಮೋದಿಸಲಾದ ಯೋಜನಾ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ಬಳಸುತ್ತದೆ ಮತ್ತು ಅಧಿಕೃತ ಮೂಲ ಲಿಂಕ್‌ಗಳನ್ನು ತೋರಿಸುತ್ತದೆ.',
  },
  {
    q_en: 'Can I track my application status on SchemeSarathi?',
    q_kn: 'ಸ್ಕೀಮ್‌ಸಾರಥಿಯಲ್ಲಿ ನನ್ನ ಅರ್ಜಿ ಸ್ಥಿತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಬಹುದೇ?',
    a_en: 'Yes, you can maintain your personal preparation and submission status (Interested, Preparing Documents, Submitted, etc.). These are user-maintained reminders unless an official portal integration is explicitly enabled.',
    a_kn: 'ಹೌದು, ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಅರ್ಜಿ ಹಂತಗಳನ್ನು ನೀವು ದಾಖಲಿಸಬಹುದು. ಇವು ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಟ್ರ್ಯಾಕಿಂಗ್‌ಗಾಗಿ ಮಾತ್ರ, ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಲೈವ್ ಸ್ಥಿತಿಯಲ್ಲ.',
  },
];

export function LandingPage() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredSchemes, setFeaturedSchemes] = useState<Scheme[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetchSchemes(false)
      .then((list) => {
        const verifiedFirst = [...list.filter((s) => s.verification_status === 'verified'), ...list.filter((s) => s.verification_status !== 'verified')];
        setFeaturedSchemes(verifiedFirst.slice(0, 6));
      })
      .catch(() => setFeaturedSchemes([]));
    fetchSavedSchemeIds(user?.id).then(setSavedIds).catch(() => setSavedIds([]));
  }, [user?.id]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/schemes?q=${encodeURIComponent(q)}` : '/schemes');
  };

  const handleToggleSave = async (schemeId: string) => {
    const next = await toggleSavedScheme(schemeId, user?.id);
    setSavedIds(next);
  };

  return (
    <div className="space-y-16 pb-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-card via-card to-background">
        <div className="container py-14 md:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/25 bg-teal-soft px-3.5 py-1 text-xs font-semibold text-teal">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t('heroBadge')}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-primary sm:text-5xl sm:leading-tight">
              {t('heroTitle')}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t('heroSubtitle')}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" variant="teal">
                <Link to="/profile">
                  <span>{t('ctaPrimary')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/schemes">{t('ctaSecondary')}</Link>
              </Button>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="landing-scheme-search"
                  name="q"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  aria-label={t('searchPlaceholder')}
                  className="h-12 pl-10 text-sm shadow-civic"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 px-6">
                {t('searchButton')}
              </Button>
            </form>

            {/* Quick Citizen Guidance Pathways */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="font-semibold text-muted-foreground">
                {language === 'kn' ? 'ತ್ವರಿತ ಸಹಾಯ:' : 'Quick Start:'}
              </span>
              {[
                { label: language === 'kn' ? 'ರೈತರಿಗಾಗಿ' : 'For Farmers', to: '/schemes?group=farmer' },
                { label: language === 'kn' ? 'ಮಹಿಳೆಯರಿಗಾಗಿ' : 'For Women', to: '/schemes?group=women' },
                { label: language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿಗಳಿಗಾಗಿ' : 'For Students', to: '/schemes?group=student' },
                { label: language === 'kn' ? 'ಬಿಪಿಎಲ್ / ಆರೋಗ್ಯ' : 'BPL & Healthcare', to: '/schemes?group=bpl' },
                { label: language === 'kn' ? 'AI ಸಹಾಯಕರನ್ನು ಕೇಳಿ' : 'Ask AI Assistant', to: '/assistant' },
              ].map((pill) => (
                <Link
                  key={pill.to}
                  to={pill.to}
                  className="rounded-full border border-border bg-card px-3 py-1 font-medium text-primary shadow-civic transition-colors hover:border-teal/50 hover:bg-teal-soft/40"
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="container">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-primary">{t('popularCategoriesTitle')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('popularCategoriesSubtitle')}</p>
          </div>
          <Link to="/schemes" className="text-sm font-semibold text-teal hover:underline">
            {t('ctaSecondary')} →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {(Object.keys(CATEGORY_ICONS) as SchemeCategory[]).map((category) => {
            const Icon = CATEGORY_ICONS[category];
            return (
              <Link
                key={category}
                to={`/schemes?category=${encodeURIComponent(category)}`}
                className="group flex flex-col items-center rounded-xl border border-border bg-card p-4 text-center shadow-civic transition-all hover:-translate-y-0.5 hover:border-teal/50 hover:shadow-civic-md"
              >
                <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-soft text-teal transition-colors group-hover:bg-teal group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-semibold leading-snug text-foreground">
                  {CATEGORY_LABELS[category][language]}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="container">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-primary">{t('howItWorksTitle')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('howItWorksSubtitle')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: t('step1Title'), desc: t('step1Desc') },
            { title: t('step2Title'), desc: t('step2Desc') },
            { title: t('step3Title'), desc: t('step3Desc') },
            { title: t('step4Title'), desc: t('step4Desc') },
          ].map((step) => (
            <Card key={step.title} className="border-t-4 border-t-teal/80">
              <CardContent className="p-5">
                <h3 className="text-base font-bold text-primary">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured Schemes */}
      <section className="container">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-primary">{t('featuredSchemesTitle')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('featuredSchemesSubtitle')}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/schemes">{t('ctaSecondary')}</Link>
          </Button>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredSchemes.map((scheme) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              language={language}
              t={t}
              isSaved={savedIds.includes(scheme.id)}
              onToggleSave={handleToggleSave}
              onCheckEligibility={(s) => navigate(`/schemes/${s.slug}#eligibility`)}
            />
          ))}
        </div>
      </section>

      {/* Trust & Verification Section */}
      <section className="container">
        <div className="rounded-2xl border border-border bg-primary p-6 text-primary-foreground shadow-civic-md sm:p-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold">{t('trustTitle')}</h2>
            <p className="mt-2 text-sm text-primary-foreground/85">{t('trustSubtitle')}</p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="rounded-xl bg-white/10 p-5">
              <ShieldCheck className="h-6 w-6 text-teal-soft" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold">{t('trustPoint1Title')}</h3>
              <p className="mt-1.5 text-sm text-primary-foreground/80">{t('trustPoint1Desc')}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-5">
              <FileCheck2 className="h-6 w-6 text-saffron-soft" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold">{t('trustPoint2Title')}</h3>
              <p className="mt-1.5 text-sm text-primary-foreground/80">{t('trustPoint2Desc')}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-5">
              <Lock className="h-6 w-6 text-emerald-200" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold">{t('trustPoint3Title')}</h3>
              <p className="mt-1.5 text-sm text-primary-foreground/80">{t('trustPoint3Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Official Government Portals & Document Links */}
      <section className="container">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold text-primary">
              <Landmark className="h-6 w-6 text-teal" aria-hidden="true" />
              <span>
                {language === 'kn' ? 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳು ಮತ್ತು ದಾಖಲೆ ಸೇವೆಗಳು' : 'Official Government Portals & Document Services'}
              </span>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {language === 'kn'
                ? 'ಪ್ರಮಾಣಪತ್ರಗಳು, ಪಹಣಿ, ಪಡಿತರ ಚೀಟಿ ಮತ್ತು ನೇರ ಅರ್ಜಿ ಸಲ್ಲಿಕೆಗಾಗಿ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್‌ಗಳು.'
                : 'Trusted direct links to apply or obtain required certificates without middlemen.'}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OFFICIAL_GOVT_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-border bg-card p-4 shadow-civic transition-all hover:-translate-y-0.5 hover:border-teal/50 hover:shadow-civic-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-primary group-hover:text-teal group-hover:underline">
                  {language === 'kn' ? portal.nameKn : portal.nameEn}
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal" />
              </div>
              <p className="mt-1 text-[11px] font-medium text-muted-foreground">{portal.dept}</p>
              <p className="mt-1.5 text-xs text-foreground/85">
                {language === 'kn' ? portal.purposeKn : portal.purposeEn}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="container max-w-3xl">
        <h2 className="mb-6 text-center text-2xl font-bold text-primary">{t('faqTitle')}</h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={item.q_en} className="rounded-xl border border-border bg-card shadow-civic">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left font-semibold text-foreground"
                >
                  <span className="flex items-center gap-2 text-sm sm:text-base">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                    {language === 'kn' ? item.q_kn : item.q_en}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-border/60 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                    {language === 'kn' ? item.a_kn : item.a_en}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
