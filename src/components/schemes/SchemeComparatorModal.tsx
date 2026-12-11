import { useEffect } from 'react';
import { ArrowRight, ExternalLink, Scale, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { VerificationBadge } from '@/components/schemes/VerificationBadge';
import { CATEGORY_LABELS } from '@/i18n/translations';
import { evaluateSchemeEligibility } from '@/lib/eligibilityEngine';
import { formatVerifiedDate, isSafeHttpUrl } from '@/lib/utils';
import type { Language, Scheme, UserProfile } from '@/types/scheme';

interface SchemeComparatorModalProps {
  open: boolean;
  onClose: () => void;
  schemes: Scheme[];
  profile: Partial<UserProfile> | null;
  language: Language;
  onRemoveScheme: (schemeId: string) => void;
}

export function SchemeComparatorModal({
  open,
  onClose,
  schemes,
  profile,
  language,
  onRemoveScheme,
}: SchemeComparatorModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isKn = language === 'kn';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="scheme-comparator-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border bg-primary px-6 py-4 text-primary-foreground">
          <div className="flex items-center gap-3">
            <Scale className="h-5 w-5 text-saffron-soft" />
            <div>
              <h2 id="scheme-comparator-title" className="text-base font-bold sm:text-lg">
                {isKn ? 'ಯೋಜನೆಗಳ ಪಕ್ಕ-ಪಕ್ಕ ಹೋಲಿಕೆ' : 'Side-by-Side Scheme Comparison'} ({schemes.length}/3)
              </h2>
              <p className="text-xs text-primary-foreground/80">
                {isKn
                  ? 'ಪ್ರಯೋಜನಗಳು, ಅರ್ಹತೆ ಮತ್ತು ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು ಒಟ್ಟಿಗೆ ಹೋಲಿಸಿ'
                  : 'Compare benefits, live eligibility match, required documents, and official portals'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="rounded-lg p-2 text-primary-foreground/80 hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          {schemes.length < 2 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-3">
              <p className="text-sm font-semibold">
                {isKn ? 'ಹೋಲಿಸಲು ಕನಿಷ್ಠ 2 ಯೋಜನೆಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.' : 'Select at least 2 schemes to compare side by side.'}
              </p>
              <Button size="sm" onClick={onClose}>
                {isKn ? 'ಯೋಜನೆಗಳಿಗೆ ಹಿಂತಿರುಗಿ' : 'Back to Schemes'}
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/40">
                    <th className="w-40 border-r border-border p-3.5 text-xs font-bold uppercase text-muted-foreground">
                      {isKn ? 'ಮಾನದಂಡ' : 'Criteria'}
                    </th>
                    {schemes.map((s) => (
                      <th key={s.id} className="border-r border-border p-3.5 align-top last:border-r-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link to={`/schemes/${s.slug}`} className="font-bold text-primary hover:underline">
                            {s.translations[language].title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => onRemoveScheme(s.id)}
                            aria-label={`Remove ${s.translations.en.title} from comparison`}
                            className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          <Badge variant="outline">{CATEGORY_LABELS[s.category][language]}</Badge>
                          <VerificationBadge status={s.verification_status} language={language} />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="border-r border-border bg-secondary/20 p-3.5 font-semibold">
                      {isKn ? 'ನಿಮ್ಮ ಅರ್ಹತೆ' : 'Your Eligibility'}
                    </td>
                    {schemes.map((s) => {
                      const ev = evaluateSchemeEligibility(s, profile);
                      return (
                        <td key={s.id} className="border-r border-border p-3.5 last:border-r-0">
                          <Badge
                            variant={
                              ev.overallStatus === 'Potentially Eligible'
                                ? 'success'
                                : ev.overallStatus === 'More Information Required'
                                  ? 'saffron'
                                  : 'destructive'
                            }
                          >
                            {ev.overallStatus}
                          </Badge>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="border-r border-border bg-secondary/20 p-3.5 font-semibold">
                      {isKn ? 'ಪ್ರಮುಖ ಪ್ರಯೋಜನ' : 'Key Benefits'}
                    </td>
                    {schemes.map((s) => (
                      <td key={s.id} className="border-r border-border p-3.5 text-xs leading-relaxed last:border-r-0">
                        {s.translations[language].benefits_summary}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border-r border-border bg-secondary/20 p-3.5 font-semibold">
                      {isKn ? 'ಅರ್ಹತಾ ಸಾರಾಂಶ' : 'Eligibility Rules'}
                    </td>
                    {schemes.map((s) => (
                      <td key={s.id} className="border-r border-border p-3.5 text-xs leading-relaxed last:border-r-0">
                        {s.translations[language].eligibility_summary}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border-r border-border bg-secondary/20 p-3.5 font-semibold">
                      {isKn ? 'ಅಗತ್ಯ ದಾಖಲೆಗಳು' : 'Documents Required'}
                    </td>
                    {schemes.map((s) => (
                      <td key={s.id} className="border-r border-border p-3.5 text-xs last:border-r-0">
                        <ul className="space-y-1">
                          {s.documents.map((d) => (
                            <li key={d.id}>• {isKn ? d.name_kn : d.name_en}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border-r border-border bg-secondary/20 p-3.5 font-semibold">
                      {isKn ? 'ಪರಿಶೀಲನೆ ಮತ್ತು ಲಿಂಕ್' : 'Verified & Portal'}
                    </td>
                    {schemes.map((s) => (
                      <td key={s.id} className="border-r border-border p-3.5 text-xs space-y-2 last:border-r-0">
                        <p className="text-muted-foreground">{formatVerifiedDate(s.last_verified_at, language)}</p>
                        <div className="flex flex-wrap gap-2">
                          <Button asChild size="sm" variant="outline">
                            <Link to={`/schemes/${s.slug}`}>
                              <span>{isKn ? 'ವಿವರ' : 'Details'}</span>
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          </Button>
                          {isSafeHttpUrl(s.official_application_url) && (
                            <Button asChild size="sm" variant="teal">
                              <a href={s.official_application_url!} target="_blank" rel="noopener noreferrer">
                                <span>{isKn ? 'ಪೋರ್ಟಲ್' : 'Apply'}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
