import { useEffect } from 'react';
import { CheckSquare, ExternalLink, FileCheck2, Landmark, Printer, Square, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PROGRESS_STATUS_LABELS } from '@/i18n/translations';
import { getDocumentIssuingAuthority } from '@/lib/documentAuthorities';
import { evaluateSchemeEligibility } from '@/lib/eligibilityEngine';
import { formatVerifiedDate, isSafeHttpUrl } from '@/lib/utils';
import type { ApplicationTrackingItem, Language, Scheme, UserProfile } from '@/types/scheme';

interface GramaOnePrintSlipProps {
  scheme: Scheme;
  profile: Partial<UserProfile> | null;
  checklist: Record<string, boolean>;
  trackedItem?: ApplicationTrackingItem;
  language: Language;
  onClose: () => void;
}

export function GramaOnePrintSlip({
  scheme,
  profile,
  checklist,
  trackedItem,
  language,
  onClose,
}: GramaOnePrintSlipProps) {
  useEffect(() => {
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
  }, [onClose]);

  const isKn = language === 'kn';
  const enTr = scheme.translations.en;
  const knTr = scheme.translations.kn;
  const evaluation = evaluateSchemeEligibility(scheme, profile);
  const readyDocs = scheme.documents.filter((d) => Boolean(checklist[d.id]));
  const pendingDocs = scheme.documents.filter((d) => !checklist[d.id]);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 p-3 backdrop-blur-sm sm:p-6 print:static print:bg-white print:p-0"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="grama-one-slip-title"
    >
      <div
        className="mx-auto max-w-3xl space-y-3 print:max-w-none print:space-y-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Screen-only toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary px-4 py-3 text-primary-foreground shadow-xl print:hidden">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="h-4 w-4 text-saffron-soft" />
            <div>
              <p className="text-xs font-bold">
                {isKn ? 'ಗ್ರಾಮ ಒನ್ / CSC ಭೇಟಿ ಸಿದ್ಧತಾ ಚೀಟಿ' : 'Grama One / Seva Sindhu / CSC Visit Slip'}
              </p>
              <p className="text-[11px] text-primary-foreground/80">
                {isKn
                  ? 'ಪ್ರಿಂಟ್ ಮಾಡಿ ಅಥವಾ PDF ಆಗಿ ಉಳಿಸಿ ಕೇಂದ್ರಕ್ಕೆ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ.'
                  : 'Print or save as PDF before visiting your local citizen service center.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" variant="teal" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              <span>{isKn ? 'ಪ್ರಿಂಟ್ / PDF' : 'Print / Save PDF'}</span>
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="text-primary-foreground hover:bg-white/15"
              onClick={onClose}
              aria-label="Close visit slip"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Printable Document */}
        <div className="rounded-xl border border-border bg-white p-6 text-slate-900 shadow-2xl sm:p-8 print:border-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <h2 id="grama-one-slip-title" className="text-lg font-extrabold text-primary">
                  SchemeSarathi – Citizen Visit Preparation Slip
                </h2>
                <p className="text-xs text-slate-500">
                  Non-official personal checklist for Grama One / Karnataka One / CSC assistance
                </p>
              </div>
            </div>
            <div className="text-right text-xs text-slate-500">
              <p>Generated: {new Date().toLocaleDateString('en-IN')}</p>
              <p>Verified: {formatVerifiedDate(scheme.last_verified_at, language)}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Selected Scheme</p>
              <p className="mt-1 text-sm font-bold text-primary">{enTr.title}</p>
              {knTr.title !== enTr.title && <p className="mt-0.5 text-xs text-slate-700">{knTr.title}</p>}
              <p className="mt-1 text-xs text-slate-600">{scheme.department}</p>
              {isSafeHttpUrl(scheme.official_application_url) && (
                <a
                  href={scheme.official_application_url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal hover:underline"
                >
                  <span>{scheme.official_application_url}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Citizen Context & Rule Check
              </p>
              <p>
                <strong>Location:</strong> {profile?.district || 'District not set'}, {profile?.state || 'State not set'}
              </p>
              <p>
                <strong>Occupation:</strong> {profile?.occupation || 'Not specified'}
              </p>
              <p>
                <strong>Rule Check:</strong> {evaluation.overallStatus}
              </p>
              {trackedItem && (
                <p>
                  <strong>Personal Status:</strong> {PROGRESS_STATUS_LABELS[trackedItem.status][language]}
                </p>
              )}
            </div>
          </div>

          {/* Documents Checklist Breakdown */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
              <p className="text-xs font-bold uppercase text-emerald-800">
                Ready Documents ({readyDocs.length})
              </p>
              <ul className="mt-2 space-y-1.5 text-xs">
                {readyDocs.length === 0 ? (
                  <li className="text-slate-500">None marked collected yet.</li>
                ) : (
                  readyDocs.map((doc) => (
                    <li key={doc.id} className="flex items-start gap-2">
                      <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>{isKn ? doc.name_kn : doc.name_en}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4">
              <p className="text-xs font-bold uppercase text-amber-900">
                Pending Documents ({pendingDocs.length})
              </p>
              <ul className="mt-2 space-y-2 text-xs">
                {pendingDocs.length === 0 ? (
                  <li className="text-emerald-700 font-medium">All required documents marked ready!</li>
                ) : (
                  pendingDocs.map((doc) => {
                    const auth = getDocumentIssuingAuthority(doc.document_key, doc.name_en);
                    return (
                      <li key={doc.id} className="flex items-start gap-2">
                        <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                        <div>
                          <span className="font-medium">{isKn ? doc.name_kn : doc.name_en}</span>
                          <span className="block text-[11px] text-slate-600">
                            Get from: {isKn ? auth.authorityKn : auth.authorityEn}
                          </span>
                        </div>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
            <strong>Disclaimer:</strong> Bring original documents for verification at your Grama One, Karnataka One,
            Bangalore One, or CSC center. SchemeSarathi does not submit applications on your behalf.
          </div>
        </div>
      </div>
    </div>
  );
}
