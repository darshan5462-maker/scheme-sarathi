import { useEffect, useMemo, useState } from 'react';
import { Filter, RotateCcw, Scale, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SchemeCard } from '@/components/schemes/SchemeCard';
import { SchemeComparatorModal } from '@/components/schemes/SchemeComparatorModal';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { CATEGORY_LABELS } from '@/i18n/translations';
import { evaluateSchemeEligibility } from '@/lib/eligibilityEngine';
import { fetchSavedSchemeIds, fetchSchemes, toggleSavedScheme } from '@/services/schemeService';
import { SCHEME_CATEGORIES, type Scheme, type UserProfile } from '@/types/scheme';

export function SchemesPage() {
  const { language, t } = useLanguage();
  const { user, profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [govLevel, setGovLevel] = useState<string>(searchParams.get('level') || 'all');
  const [stateFilter, setStateFilter] = useState<string>(searchParams.get('state') || 'all');
  const [categoryFilter, setCategoryFilter] = useState<string>(searchParams.get('category') || 'all');
  const [beneficiaryFilter, setBeneficiaryFilter] = useState<string>(searchParams.get('group') || 'all');
  const [eligibleOnly, setEligibleOnly] = useState<boolean>(searchParams.get('eligibility') === '1');
  const [sortBy, setSortBy] = useState<'relevance' | 'verified'>('relevance');

  const [showGuidedBar, setShowGuidedBar] = useState<boolean>(searchParams.get('eligibility') === '1');
  const [quickProfile, setQuickProfile] = useState<Partial<UserProfile>>({});

  const [compareSchemes, setCompareSchemes] = useState<Scheme[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  useEffect(() => {
    if (profile) setQuickProfile(profile);
  }, [profile]);

  useEffect(() => {
    setLoading(true);
    setLoadError(null);
    fetchSchemes(false)
      .then(setSchemes)
      .catch((err) => {
        setSchemes([]);
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Failed to load schemes from Supabase. Ensure database migrations and seed.sql have been applied.'
        );
      })
      .finally(() => setLoading(false));
    fetchSavedSchemeIds(user?.id).then(setSavedIds).catch(() => setSavedIds([]));
  }, [user?.id]);

  const filteredSchemes = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = schemes
      .filter((s) => {
        if (govLevel !== 'all' && s.government_level !== govLevel) return false;
        if (stateFilter !== 'all') {
          if (stateFilter === 'Karnataka' && s.state !== 'Karnataka' && s.state !== 'All India') return false;
          if (stateFilter === 'All India' && s.state !== 'All India') return false;
        }
        if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
        if (beneficiaryFilter !== 'all') {
          const text = `${s.intended_beneficiaries} ${s.translations.en.eligibility_summary} ${s.category}`.toLowerCase();
          const synonyms: Record<string, string[]> = {
            farmer: ['farmer', 'farming', 'agriculture'],
            women: ['women', 'woman', 'girl', 'mother', 'pregnant'],
            student: ['student', 'scholarship', 'education'],
            graduate: ['graduate', 'youth', 'employment', 'skill'],
            artisan: ['artisan', 'vendor', 'craftspeople', 'enterprise'],
            senior: ['senior', '65+', 'pension'],
            bpl: ['bpl', 'ews', 'antyodaya', 'secc'],
          };
          const terms = synonyms[beneficiaryFilter] || [beneficiaryFilter.toLowerCase()];
          if (!terms.some((term) => text.includes(term))) return false;
        }
        if (q) {
          const tr = s.translations[language];
          const enTr = s.translations.en;
          const haystack = [
            tr.title,
            tr.short_description,
            tr.eligibility_summary,
            enTr.title,
            enTr.short_description,
            s.category,
            s.department,
            s.state,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .map((s) => {
        const evaluation = evaluateSchemeEligibility(s, quickProfile);
        const verifiedTs = s.last_verified_at ? new Date(s.last_verified_at).getTime() : 0;
        const relevanceScore =
          evaluation.matchScore +
          (s.verification_status === 'verified' ? 20 : 0) +
          (q && s.translations[language].title.toLowerCase().includes(q) ? 15 : 0);
        return { scheme: s, evaluation, verifiedTs, relevanceScore };
      })
      .filter((item) => (!eligibleOnly ? true : item.evaluation.overallStatus === 'Potentially Eligible'));

    list.sort((a, b) => {
      if (sortBy === 'verified') return b.verifiedTs - a.verifiedTs;
      return b.relevanceScore - a.relevanceScore;
    });

    return list;
  }, [
    schemes,
    query,
    govLevel,
    stateFilter,
    categoryFilter,
    beneficiaryFilter,
    eligibleOnly,
    sortBy,
    language,
    quickProfile,
  ]);

  const clearFilters = () => {
    setQuery('');
    setGovLevel('all');
    setStateFilter('all');
    setCategoryFilter('all');
    setBeneficiaryFilter('all');
    setEligibleOnly(false);
    setSearchParams({});
  };

  const handleToggleSave = async (schemeId: string) => {
    const next = await toggleSavedScheme(schemeId, user?.id);
    setSavedIds(next);
  };

  const handleToggleCompare = (targetScheme: Scheme) => {
    setCompareSchemes((prev) => {
      if (prev.some((s) => s.id === targetScheme.id)) {
        return prev.filter((s) => s.id !== targetScheme.id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, targetScheme];
    });
  };

  return (
    <div className="container py-8 space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">{t('allSchemesTitle')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('allSchemesSubtitle')}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={showGuidedBar ? 'teal' : 'outline'}
            size="sm"
            onClick={() => setShowGuidedBar((v) => !v)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{language === 'kn' ? 'ತ್ವರಿತ ಅರ್ಹತಾ ಸಹಾಯಕ' : 'Quick Eligibility Helper'}</span>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/assistant">
              <Sparkles className="h-4 w-4 text-teal" />
              <span>{t('navAssistant')}</span>
            </Link>
          </Button>
        </div>
      </div>

      {showGuidedBar && (
        <div className="rounded-2xl border border-teal/30 bg-teal-soft/35 p-5 shadow-civic space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-primary">
                {language === 'kn'
                  ? 'ನಿಮ್ಮ ವಿವರಗಳಿಗೆ ತಕ್ಕಂತೆ ಯೋಜನೆಗಳನ್ನು ತಕ್ಷಣ ಫಿಲ್ಟರ್ ಮಾಡಿ'
                  : 'Personalize Eligibility Live (No Sign-In Needed)'}
              </h2>
              <p className="text-xs text-muted-foreground">
                {language === 'kn'
                  ? 'ನಿಮ್ಮ ರಾಜ್ಯ, ವೃತ್ತಿ ಅಥವಾ ಆದಾಯ ಬದಲಿಸಿದಂತೆ ಪ್ರತಿ ಕಾರ್ಡ್‌ನಲ್ಲಿ ಅರ್ಹತಾ ಸ್ಥಿತಿ ತಕ್ಷಣ ನವೀಕರಣಗೊಳ್ಳುತ್ತದೆ.'
                  : 'Adjust your context below to update eligibility status on every scheme card in real time.'}
              </p>
            </div>
            <label htmlFor="eligible-only-toggle" className="inline-flex items-center gap-2 rounded-lg border border-teal/30 bg-card px-3 py-1.5 text-xs font-semibold cursor-pointer">
              <input
                id="eligible-only-toggle"
                name="eligibleOnly"
                type="checkbox"
                checked={eligibleOnly}
                onChange={(e) => setEligibleOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded text-teal"
              />
              <span>{language === 'kn' ? 'ಸಂಭಾವ್ಯ ಅರ್ಹ ಯೋಜನೆಗಳು ಮಾತ್ರ' : 'Potentially Eligible Only'}</span>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <select
              id="quick-state"
              name="quickState"
              aria-label="Quick state"
              value={quickProfile.state ?? ''}
              onChange={(e) => setQuickProfile({ ...quickProfile, state: e.target.value || null })}
              className="h-9 rounded-lg border border-input bg-card px-2.5 text-xs"
            >
              <option value="">State: Any</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Other">Other State</option>
            </select>

            <select
              id="quick-gender"
              name="quickGender"
              aria-label="Quick gender"
              value={quickProfile.gender ?? ''}
              onChange={(e) =>
                setQuickProfile({
                  ...quickProfile,
                  gender: (e.target.value || null) as UserProfile['gender'],
                })
              }
              className="h-9 rounded-lg border border-input bg-card px-2.5 text-xs"
            >
              <option value="">Gender: Any</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>

            <select
              id="quick-income"
              name="quickIncome"
              aria-label="Quick income range"
              value={quickProfile.income_range ?? ''}
              onChange={(e) =>
                setQuickProfile({
                  ...quickProfile,
                  income_range: (e.target.value || null) as UserProfile['income_range'],
                })
              }
              className="h-9 rounded-lg border border-input bg-card px-2.5 text-xs"
            >
              <option value="">Annual Income: Any</option>
              <option value="below_1l">Below ₹1,00,000</option>
              <option value="1l_2.5l">₹1,00,000 – ₹2,50,000</option>
              <option value="2.5l_5l">₹2,50,000 – ₹5,00,000</option>
              <option value="5l_8l">₹5,00,000 – ₹8,00,000</option>
              <option value="above_8l">Above ₹8,00,000</option>
            </select>

            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-input bg-card px-3 py-1.5 text-xs">
              <label htmlFor="quick-farmer" className="flex items-center gap-1.5 cursor-pointer">
                <input
                  id="quick-farmer"
                  name="quickFarmer"
                  type="checkbox"
                  checked={Boolean(quickProfile.is_farmer)}
                  onChange={(e) => setQuickProfile({ ...quickProfile, is_farmer: e.target.checked })}
                />
                <span>Farmer</span>
              </label>
              <label htmlFor="quick-student" className="flex items-center gap-1.5 cursor-pointer">
                <input
                  id="quick-student"
                  name="quickStudent"
                  type="checkbox"
                  checked={Boolean(quickProfile.is_student)}
                  onChange={(e) => setQuickProfile({ ...quickProfile, is_student: e.target.checked })}
                />
                <span>Student</span>
              </label>
              <label htmlFor="quick-bpl" className="flex items-center gap-1.5 cursor-pointer">
                <input
                  id="quick-bpl"
                  name="quickBpl"
                  type="checkbox"
                  checked={Boolean(quickProfile.bpl_card_holder)}
                  onChange={(e) => setQuickProfile({ ...quickProfile, bpl_card_holder: e.target.checked })}
                />
                <span>BPL</span>
              </label>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card p-5 shadow-civic space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="schemes-search-input"
            name="q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            className="pl-10"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="filter-gov" className="mb-1 block text-xs font-semibold text-muted-foreground">
              {t('filterGovLevel')}
            </label>
            <select
              id="filter-gov"
              value={govLevel}
              onChange={(e) => setGovLevel(e.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm"
            >
              <option value="all">All Levels</option>
              <option value="central">Central Government</option>
              <option value="state">State Government</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-state" className="mb-1 block text-xs font-semibold text-muted-foreground">
              {t('filterState')}
            </label>
            <select
              id="filter-state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm"
            >
              <option value="all">All States</option>
              <option value="Karnataka">Karnataka (incl. All India)</option>
              <option value="All India">All India Only</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-cat" className="mb-1 block text-xs font-semibold text-muted-foreground">
              {t('filterCategory')}
            </label>
            <select
              id="filter-cat"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm"
            >
              <option value="all">All Categories</option>
              {SCHEME_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat][language]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-group" className="mb-1 block text-xs font-semibold text-muted-foreground">
              {t('filterOccupation')}
            </label>
            <select
              id="filter-group"
              value={beneficiaryFilter}
              onChange={(e) => setBeneficiaryFilter(e.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm"
            >
              <option value="all">All Citizens</option>
              <option value="farmer">Farmers</option>
              <option value="women">Women & Mothers</option>
              <option value="student">Students</option>
              <option value="graduate">Youth & Job Seekers</option>
              <option value="artisan">Artisans & Street Vendors</option>
              <option value="senior">Senior Citizens (65+)</option>
              <option value="bpl">BPL / EWS Households</option>
            </select>
          </div>

          <div>
            <label htmlFor="sort-by" className="mb-1 block text-xs font-semibold text-muted-foreground">
              {t('sortBy')}
            </label>
            <select
              id="sort-by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'relevance' | 'verified')}
              className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm"
            >
              <option value="relevance">{t('sortRelevance')}</option>
              <option value="verified">{t('sortRecent')}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            {filteredSchemes.length} {language === 'kn' ? 'ಯೋಜನೆಗಳು ಕಂಡುಬಂದಿವೆ' : 'schemes found'}
          </span>
          <Button type="button" size="sm" variant="ghost" onClick={clearFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('clearFilters')}</span>
          </Button>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">Unable to fetch schemes from Supabase</p>
          <p className="mt-1 text-xs">{loadError}</p>
          <p className="mt-1 text-xs">
            Run <code>supabase/migrations/202612110001_initial_schema.sql</code>,{' '}
            <code>202612110002_rls_and_functions.sql</code>, <code>202612110003_grants.sql</code>, and{' '}
            <code>supabase/seed.sql</code> in your Supabase SQL Editor.
          </p>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl border border-border bg-card/60" />
          ))}
        </div>
      ) : filteredSchemes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">{t('noSchemesFound')}</p>
          <Button type="button" variant="outline" size="sm" className="mt-4" onClick={clearFilters}>
            {t('clearFilters')}
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredSchemes.map(({ scheme, evaluation }) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              language={language}
              t={t}
              isSaved={savedIds.includes(scheme.id)}
              isCompared={compareSchemes.some((c) => c.id === scheme.id)}
              eligibilityStatus={evaluation.overallStatus}
              onToggleSave={handleToggleSave}
              onToggleCompare={handleToggleCompare}
              onCheckEligibility={(s) => navigate(`/schemes/${s.slug}#eligibility`)}
            />
          ))}
        </div>
      )}

      {compareSchemes.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 flex w-[94%] max-w-2xl -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-primary px-4 py-3 text-primary-foreground shadow-2xl">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <Scale className="h-4 w-4 text-saffron-soft shrink-0" />
            <span>
              <strong>{compareSchemes.length}/3</strong>{' '}
              {language === 'kn' ? 'ಯೋಜನೆಗಳು ಹೋಲಿಕೆಗೆ ಆಯ್ಕೆಯಾಗಿವೆ' : 'schemes selected to compare'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="teal"
              disabled={compareSchemes.length < 2}
              onClick={() => setIsCompareOpen(true)}
            >
              {language === 'kn' ? 'ಹೋಲಿಕೆ ನೋಡಿ' : 'Compare Now'}
            </Button>
            <button
              type="button"
              onClick={() => setCompareSchemes([])}
              aria-label="Clear comparison selection"
              className="rounded-lg p-1.5 text-primary-foreground/80 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <SchemeComparatorModal
        open={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        schemes={compareSchemes}
        profile={quickProfile}
        language={language}
        onRemoveScheme={(sid) => setCompareSchemes((prev) => prev.filter((s) => s.id !== sid))}
      />
    </div>
  );
}
