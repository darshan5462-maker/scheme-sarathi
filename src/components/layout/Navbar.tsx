import { useState } from 'react';
import { Globe, Landmark, LogIn, LogOut, Menu, ShieldCheck, UserCircle, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

export function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { user, isAdmin, signOut, isPreviewMode } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: t('navHome') },
    { to: '/schemes', label: t('navSchemes') },
    { to: '/assistant', label: t('navAssistant') },
    { to: '/dashboard', label: t('navDashboard') },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin', label: t('navAdmin') });
  }

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85 print:hidden">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {isPreviewMode && (
        <div className="border-b border-amber-200 bg-saffron-soft px-4 py-1.5 text-center text-xs font-medium text-amber-900">
          {language === 'kn'
            ? 'ಸ್ಥಳೀಯ ಪೂರ್ವವೀಕ್ಷಣೆ ಮೋಡ್: ಮಾದರಿ ಯೋಜನಾ ದಾಖಲೆಗಳನ್ನು ಬಳಸಲಾಗುತ್ತಿದೆ. ಲೈವ್ ಬ್ಯಾಕೆಂಡ್‌ಗಾಗಿ .env.local ನಲ್ಲಿ Supabase ಕಾನ್ಫಿಗರ್ ಮಾಡಿ.'
            : 'Local Preview Mode using sample records — configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env.local for live Supabase backend.'}
        </div>
      )}

      <div className="container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 focus-visible:outline-none">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-primary">
              {t('brandName')}
            </span>
            <span className="hidden text-[11px] font-medium text-muted-foreground sm:block">
              {t('brandTagline')}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center rounded-lg border border-border bg-secondary/50 p-0.5"
          >
            <Globe className="mx-1.5 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={cn(
                'rounded-md px-2 py-1 text-xs font-semibold transition-colors',
                language === 'en' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'
              )}
              aria-pressed={language === 'en'}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('kn')}
              className={cn(
                'rounded-md px-2 py-1 text-xs font-semibold transition-colors',
                language === 'kn' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'
              )}
              aria-pressed={language === 'kn'}
            >
              ಕನ್ನಡ
            </button>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/profile">
                    {isAdmin ? <ShieldCheck className="h-4 w-4 text-teal" /> : <UserCircle className="h-4 w-4" />}
                    <span className="max-w-[120px] truncate">{user.email?.split('@')[0]}</span>
                  </Link>
                </Button>
                <Button variant="outline" size="sm" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" />
                  <span>{t('navLogout')}</span>
                </Button>
              </>
            ) : (
              <Button asChild size="sm">
                <Link to="/auth">
                  <LogIn className="h-4 w-4" />
                  <span>{t('navLogin')}</span>
                </Link>
              </Button>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border md:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium',
                    isActive ? 'bg-primary/10 text-primary font-semibold' : 'text-foreground hover:bg-secondary'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              {user ? (
                <>
                  <Button asChild variant="outline" size="sm" onClick={() => setMobileOpen(false)}>
                    <Link to="/profile">
                      <UserCircle className="h-4 w-4" />
                      <span>{language === 'kn' ? 'ನನ್ನ ಪ್ರೊಫೈಲ್' : 'My Profile'}</span>
                    </Link>
                  </Button>
                  <Button variant="destructive" size="sm" onClick={handleSignOut}>
                    <LogOut className="h-4 w-4" />
                    <span>{t('navLogout')}</span>
                  </Button>
                </>
              ) : (
                <Button asChild size="sm" onClick={() => setMobileOpen(false)}>
                  <Link to="/auth">
                    <LogIn className="h-4 w-4" />
                    <span>{t('navLogin')}</span>
                  </Link>
                </Button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
