import { Bookmark, BookmarkCheck, CalendarCheck2, CheckCircle, ExternalLink, ArrowRight, Scale } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { VerificationBadge } from '@/components/schemes/VerificationBadge';
import { CATEGORY_LABELS } from '@/i18n/translations';
import { formatVerifiedDate, isSafeHttpUrl } from '@/lib/utils';
import type { EligibilityStatus, Language, Scheme } from '@/types/scheme';

interface SchemeCardProps {
  scheme: Scheme;
  language: Language;
  t: (key: string) => string;
  isSaved?: boolean;
  isCompared?: boolean;
  eligibilityStatus?: EligibilityStatus;
  onToggleSave?: (schemeId: string) => void;
  onToggleCompare?: (scheme: Scheme) => void;
  onCheckEligibility?: (scheme: Scheme) => void;
}

export function SchemeCard({
  scheme,
  language,
  t,
  isSaved = false,
  isCompared = false,
  eligibilityStatus,
  onToggleSave,
  onToggleCompare,
  onCheckEligibility,
}: SchemeCardProps) {
  const tr = scheme.translations[language] || scheme.translations.en;
  const catLabel = CATEGORY_LABELS[scheme.category]?.[language] ?? scheme.category;
  const govLabel =
    scheme.government_level === 'central'
      ? language === 'kn'
        ? 'ಕೇಂದ್ರ ಸರ್ಕಾರ'
        : 'Central Govt'
      : `${scheme.state} ${language === 'kn' ? 'ಸರ್ಕಾರ' : 'Govt'}`;

  return (
    <Card className="flex h-full flex-col justify-between transition-shadow duration-200 hover:shadow-civic-md">
      <div>
        <CardHeader className="pb-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="default">{catLabel}</Badge>
              <Badge variant="outline">{govLabel}</Badge>
            </div>
            <VerificationBadge status={scheme.verification_status} language={language} />
          </div>
          <CardTitle className="text-lg text-primary">
            <Link to={`/schemes/${scheme.slug}`} className="hover:underline">
              {tr.title}
            </Link>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground leading-relaxed">{tr.short_description}</p>

          <div className="rounded-lg bg-secondary/50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary/80">
              {language === 'kn' ? 'ಅರ್ಹತಾ ಸಾರಾಂಶ' : 'Eligibility Summary'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-foreground/90">{tr.eligibility_summary}</p>
          </div>

          {eligibilityStatus && (
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <CheckCircle
                className={
                  eligibilityStatus === 'Potentially Eligible'
                    ? 'h-4 w-4 text-emerald-600'
                    : eligibilityStatus === 'More Information Required'
                      ? 'h-4 w-4 text-amber-600'
                      : 'h-4 w-4 text-red-600'
                }
                aria-hidden="true"
              />
              <span>{eligibilityStatus}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CalendarCheck2 className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
              {t('lastVerified')}: {formatVerifiedDate(scheme.last_verified_at, language)}
            </span>
            {isSafeHttpUrl(scheme.official_application_url) && (
              <a
                href={scheme.official_application_url!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-teal hover:underline"
              >
                <span>{language === 'kn' ? 'ಅಧಿಕೃತ ಲಿಂಕ್' : 'Official Source'}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </CardContent>
      </div>

      <CardFooter className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
        <Button asChild size="sm" className="flex-1">
          <Link to={`/schemes/${scheme.slug}`}>
            <span>{t('viewDetails')}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>

        {onCheckEligibility && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onCheckEligibility(scheme)}
          >
            {t('checkEligibility')}
          </Button>
        )}

        {onToggleCompare && (
          <Button
            type="button"
            size="icon"
            variant={isCompared ? 'default' : 'outline'}
            aria-label={language === 'kn' ? 'ಹೋಲಿಕೆಗೆ ಸೇರಿಸಿ' : 'Compare scheme'}
            title={language === 'kn' ? 'ಹೋಲಿಕೆಗೆ ಸೇರಿಸಿ' : 'Compare scheme'}
            onClick={() => onToggleCompare(scheme)}
          >
            <Scale className="h-4 w-4" />
          </Button>
        )}

        {onToggleSave && (
          <Button
            type="button"
            size="icon"
            variant={isSaved ? 'teal' : 'outline'}
            aria-label={isSaved ? t('savedScheme') : t('saveScheme')}
            title={isSaved ? t('savedScheme') : t('saveScheme')}
            onClick={() => onToggleSave(scheme.id)}
          >
            {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
