import { CheckCircle2, ExternalLink, Landmark, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { OFFICIAL_GOVT_PORTALS } from '@/lib/documentAuthorities';

export function Footer() {
  const { language, t } = useLanguage();

  return (
    <footer className="mt-16 border-t border-border bg-card print:hidden">
      {/* Civic Trust Strip */}
      <div className="border-b border-border bg-secondary/40">
        <div className="container flex flex-wrap items-center justify-between gap-3 py-4 text-xs font-semibold text-primary">
          <span>
            {language === 'kn'
              ? 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಮೂಲಗಳ ಆಧಾರಿತ ನಾಗರಿಕ ಸಹಾಯಕ'
              : 'Citizen Assistance Grounded in Official Government Sources'}
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal" />
              {language === 'kn' ? 'ಯಾವುದೇ ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲ' : 'Zero Middlemen'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal" />
              {language === 'kn' ? 'ಆಧಾರ್ ಸಂಖ್ಯೆ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ' : 'No Aadhaar Stored'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal" />
              {language === 'kn' ? 'ಉಚಿತ ನಾಗರಿಕ ಮಾರ್ಗದರ್ಶಿ' : 'Free Citizen Guide'}
            </span>
          </div>
        </div>
      </div>

      <div className="container py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Landmark className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-base font-bold text-primary">{t('brandName')}</span>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {language === 'kn'
                ? 'ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿದ ಕೇಂದ್ರ ಹಾಗೂ ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳನ್ನು ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ನಾಗರಿಕ ಸಹಾಯಕ ವೇದಿಕೆ.'
                : 'A bilingual civic assistant helping citizens discover verified Central and Karnataka government welfare schemes, check eligibility transparently, and prepare required documents.'}
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <h4 className="font-semibold text-foreground">
              {language === 'kn' ? 'ಪ್ರಮುಖ ಪುಟಗಳು' : 'Citizen Tools'}
            </h4>
            <ul className="space-y-1.5 text-muted-foreground">
              <li>
                <Link to="/schemes?eligibility=1" className="hover:text-primary hover:underline">
                  {t('ctaPrimary')}
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-primary hover:underline">
                  {t('navSchemes')}
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-primary hover:underline">
                  {t('navAssistant')}
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-primary hover:underline">
                  {t('navDashboard')}
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-primary hover:underline">
                  {language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು' : 'Profile Settings'}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <h4 className="font-semibold text-foreground">
              {language === 'kn' ? 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳು' : 'Official Govt Portals'}
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              {OFFICIAL_GOVT_PORTALS.slice(0, 6).map((portal) => (
                <li key={portal.url}>
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:text-teal hover:underline"
                  >
                    <span>{language === 'kn' ? portal.nameKn : portal.nameEn}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <span className="block text-[11px] text-muted-foreground">{portal.dept}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-secondary/40 p-4 text-xs leading-relaxed text-muted-foreground">
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-foreground">
              <ShieldAlert className="h-4 w-4 text-saffron" aria-hidden="true" />
              <span>{language === 'kn' ? 'ಅಧಿಕೃತ ಸೂಚನೆ' : 'Civic Information Notice'}</span>
            </div>
            <p>
              {language === 'kn'
                ? 'ಸ್ಕೀಮ್‌ಸಾರಥಿ ಒಂದು ಸ್ವತಂತ್ರ ಮಾಹಿತಿ ಸಹಾಯಕ ವೇದಿಕೆಯಾಗಿದೆ. ಅಂತಿಮ ಅರ್ಹತೆ ಮತ್ತು ಅರ್ಜಿ ಪರಿಶೀಲನೆಗೆ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳೇ ಅಂತಿಮವಾಗಿವೆ.'
                : 'SchemeSarathi is an independent informational assistant. It does not claim direct government portal integration; always verify final terms and submit applications only on official .gov.in portals.'}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} SchemeSarathi – Government Scheme Assistant</span>
          <span>English • ಕನ್ನಡ</span>
        </div>
      </div>
    </footer>
  );
}
