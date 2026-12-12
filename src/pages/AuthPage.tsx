import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';

export function AuthPage() {
  const { language } = useLanguage();
  const { signIn, signUp, sendPasswordReset, isPreviewMode, enterPreviewSession } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'signup' | 'reset' | 'update_password'>(() =>
    typeof window !== 'undefined' && window.location.hash.includes('type=recovery')
      ? 'update_password'
      : 'login'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('update_password');
        setError(null);
        setNotice(
          language === 'kn'
            ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಖಾತೆಗೆ ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.'
            : 'Please enter a new password for your account.'
        );
      }
    });
    return () => data.subscription.unsubscribe();
  }, [language]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await signIn(email.trim(), password);
        if (res.error) setError(res.error);
        else navigate('/dashboard');
      } else if (mode === 'signup') {
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        const res = await signUp(email.trim(), password, fullName.trim());
        if (res.error) setError(res.error);
        else if (res.needsConfirmation) {
          setNotice(
            language === 'kn'
              ? 'ದೃಢೀಕರಣ ಲಿಂಕ್ ಅನ್ನು ನಿಮ್ಮ ಇಮೇಲ್‌ಗೆ ಕಳುಹಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.'
              : 'Account created! Please check your email inbox to confirm your account before signing in.'
          );
        } else {
          navigate('/dashboard');
        }
      } else if (mode === 'update_password') {
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        if (!supabase) {
          setError('Supabase is not configured.');
          return;
        }
        const { error: updateErr } = await supabase.auth.updateUser({ password });
        if (updateErr) setError(updateErr.message);
        else {
          setNotice(
            language === 'kn'
              ? 'ಪಾಸ್‌ವರ್ಡ್ ನವೀಕರಿಸಲಾಗಿದೆ! ಈಗ ನೀವು ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಬಹುದು.'
              : 'Password updated successfully! Redirecting to dashboard...'
          );
          setTimeout(() => navigate('/dashboard'), 1000);
        }
      } else {
        const res = await sendPasswordReset(email.trim());
        if (res.error) setError(res.error);
        else {
          setNotice(
            language === 'kn'
              ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಲಿಂಕ್ ಅನ್ನು ನಿಮ್ಮ ಇಮೇಲ್‌ಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.'
              : 'Password reset link sent to your email address.'
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container max-w-md py-12">
      <Card className="shadow-civic-md">
        <CardHeader>
          <div className="mb-2 flex items-center gap-2 text-teal">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              {language === 'kn' ? 'ಸುರಕ್ಷಿತ ದೃಢೀಕರಣ' : 'Supabase Secure Auth'}
            </span>
          </div>
          <CardTitle>
            {mode === 'login'
              ? language === 'kn'
                ? 'ಸ್ಕೀಮ್‌ಸಾರಥಿಗೆ ಲಾಗಿನ್ ಆಗಿ'
                : 'Sign in to SchemeSarathi'
              : mode === 'signup'
                ? language === 'kn'
                  ? 'ಹೊಸ ಖಾತೆ ರಚಿಸಿ'
                  : 'Create Citizen Account'
                : mode === 'update_password'
                  ? language === 'kn'
                    ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಸಿ'
                    : 'Set New Password'
                  : language === 'kn'
                    ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ'
                    : 'Reset Password'}
          </CardTitle>
          <CardDescription>
            {language === 'kn'
              ? 'ಉಳಿಸಿದ ಯೋಜನೆಗಳು, ದಾಖಲೆ ಪಟ್ಟಿ ಮತ್ತು AI ಸಂಭಾಷಣೆಗಳನ್ನು ಉಳಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.'
              : 'Save schemes, track document checklists, and preserve AI assistant history.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div role="status" className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label htmlFor="full-name" className="text-sm font-medium">
                  {language === 'kn' ? 'ಪೂರ್ಣ ಹೆಸರು' : 'Full Name'}
                </label>
                <Input
                  id="full-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Asha Rao"
                />
              </div>
            )}

            {mode !== 'update_password' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-email" className="text-sm font-medium">
                  {language === 'kn' ? 'ಇಮೇಲ್ ವಿಳಾಸ' : 'Email Address'}
                </label>
                <Input
                  id="auth-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="citizen@example.com"
                />
              </div>
            )}

            {mode !== 'reset' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="text-sm font-medium">
                  {language === 'kn' ? 'ಪಾಸ್‌ವರ್ಡ್' : 'Password'}
                </label>
                <Input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                />
              </div>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting
                ? language === 'kn'
                  ? 'ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ...'
                  : 'Please wait...'
                : mode === 'login'
                  ? language === 'kn'
                    ? 'ಲಾಗಿನ್'
                    : 'Sign In'
                  : mode === 'signup'
                    ? language === 'kn'
                      ? 'ಖಾತೆ ರಚಿಸಿ'
                      : 'Sign Up'
                    : mode === 'update_password'
                      ? language === 'kn'
                        ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಉಳಿಸಿ'
                        : 'Update Password'
                      : language === 'kn'
                        ? 'ರೀಸೆಟ್ ಲಿಂಕ್ ಕಳುಹಿಸಿ'
                        : 'Send Reset Link'}
            </Button>
          </form>

          <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
            {mode !== 'login' && (
              <button type="button" onClick={() => setMode('login')} className="font-medium text-primary hover:underline">
                {language === 'kn' ? 'ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ' : 'Back to Sign In'}
              </button>
            )}
            {mode !== 'signup' && (
              <button type="button" onClick={() => setMode('signup')} className="font-medium text-primary hover:underline">
                {language === 'kn' ? 'ಹೊಸ ಖಾತೆ ರಚಿಸಿ' : 'Create an account'}
              </button>
            )}
            {mode !== 'reset' && (
              <button type="button" onClick={() => setMode('reset')} className="font-medium text-teal hover:underline">
                {language === 'kn' ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೀರಾ?' : 'Forgot password?'}
              </button>
            )}
          </div>

          {isPreviewMode && (
            <div className="mt-4 space-y-2 rounded-xl border border-amber-200 bg-saffron-soft p-4">
              <p className="text-xs font-semibold text-amber-900">
                {language === 'kn'
                  ? 'ಸ್ಥಳೀಯ ಪೂರ್ವವೀಕ್ಷಣೆ (Supabase ಕಾನ್ಫಿಗರ್ ಆಗಿಲ್ಲ)'
                  : 'Local Preview Mode (Supabase env not configured)'}
              </p>
              <p className="text-xs text-amber-800">
                {language === 'kn'
                  ? 'ನಾಗರಿಕ ಅಥವಾ ನಿರ್ವಾಹಕ ಪೂರ್ವವೀಕ್ಷಣೆ ಸೆಷನ್‌ನೊಂದಿಗೆ ಎಲ್ಲಾ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ.'
                  : 'Test citizen or admin workflows locally using browser storage.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="teal"
                  onClick={async () => {
                    await enterPreviewSession(false);
                    navigate('/dashboard');
                  }}
                >
                  Preview Citizen
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await enterPreviewSession(true);
                    navigate('/admin');
                  }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Preview Admin
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
