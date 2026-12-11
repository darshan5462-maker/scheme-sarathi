import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { calculateProfileCompletion } from '@/lib/utils';
import { KARNATAKA_DISTRICTS } from '@/lib/documentAuthorities';
import type { AgeRange, GenderOption, IncomeRange, SocialCategory, UserProfile } from '@/types/scheme';

export function ProfilePage() {
  const { language } = useLanguage();
  const { profile, saveProfile } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<Partial<UserProfile>>({});
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  const completion = calculateProfileCompletion(form as UserProfile);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await saveProfile({
        ...form,
        preferred_language: language,
      });
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container max-w-3xl py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">
            {language === 'kn' ? 'ನಾಗರಿಕ ಅರ್ಹತಾ ಪ್ರೊಫೈಲ್' : 'Citizen Eligibility Profile'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {language === 'kn'
              ? 'ನಿಮ್ಮ ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಲು ಐಚ್ಛಿಕ ಸಾಮಾನ್ಯ ವಿವರಗಳನ್ನು ಮಾತ್ರ ನೀಡಿ.'
              : 'Optionally share non-sensitive details to evaluate scheme eligibility accurately.'}
          </p>
        </div>
        <Button variant="teal" onClick={() => navigate('/schemes?eligibility=1')}>
          {language === 'kn' ? 'ಅರ್ಹ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ' : 'View Matched Schemes'}
        </Button>
      </div>

      <Card className="border-teal/30 bg-teal-soft/40">
        <CardContent className="flex items-start gap-3 p-4 text-xs text-foreground">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
          <p>
            {language === 'kn'
              ? 'ಗೌಪ್ಯತೆ ಭರವಸೆ: ಆಧಾರ್, ಪ್ಯಾನ್, ರೇಷನ್ ಕಾರ್ಡ್ ಸಂಖ್ಯೆ ಅಥವಾ ಬ್ಯಾಂಕ್ ಖಾತೆ ಸಂಖ್ಯೆಗಳನ್ನು ಇಲ್ಲಿ ನಮೂದಿಸಬೇಡಿ. ಸಾಮಾನ್ಯ ಅರ್ಹತಾ ಲಕ್ಷಣಗಳನ್ನು ಮಾತ್ರ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ.'
              : 'Privacy First: Do NOT enter Aadhaar, PAN, Ration Card numbers, or bank details. Only non-sensitive eligibility attributes are stored.'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              {language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಪೂರ್ಣತೆ' : 'Profile Completion'}: {completion}%
            </CardTitle>
          </div>
          <Progress value={completion} />
          <CardDescription>
            {language === 'kn'
              ? 'ಹೆಚ್ಚು ವಿವರಗಳನ್ನು ನೀಡಿದಂತೆ ಯೋಜನೆಯ ಹೊಂದಾಣಿಕೆ ನಿಖರವಾಗುತ್ತದೆ.'
              : 'All fields are optional. Filling more details reduces "More Information Required" results.'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="prof-name" className="text-sm font-medium">
                  {language === 'kn' ? 'ಹೆಸರು (ಐಚ್ಛಿಕ)' : 'Name (Optional)'}
                </label>
                <Input
                  id="prof-name"
                  value={form.full_name ?? ''}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="e.g., Kavitha Shetty"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-age-range" className="text-sm font-medium">
                  {language === 'kn' ? 'ವಯಸ್ಸಿನ ಗುಂಪು' : 'Age Range'}
                </label>
                <select
                  id="prof-age-range"
                  value={form.age_range ?? ''}
                  onChange={(e) => setForm({ ...form, age_range: (e.target.value || null) as AgeRange | null })}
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
                <label htmlFor="prof-state" className="text-sm font-medium">
                  {language === 'kn' ? 'ರಾಜ್ಯ' : 'State'}
                </label>
                <select
                  id="prof-state"
                  value={form.state ?? 'Karnataka'}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                >
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Telangana">Telangana</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Other">Other Indian State</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-district" className="text-sm font-medium">
                  {language === 'kn' ? 'ಜಿಲ್ಲೆ' : 'District'}
                </label>
                <select
                  id="prof-district"
                  value={form.district ?? ''}
                  onChange={(e) => setForm({ ...form, district: e.target.value || null })}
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
                <label htmlFor="prof-occupation" className="text-sm font-medium">
                  {language === 'kn' ? 'ವೃತ್ತಿ' : 'Occupation'}
                </label>
                <select
                  id="prof-occupation"
                  value={form.occupation ?? ''}
                  onChange={(e) => {
                    const occ = e.target.value || null;
                    setForm({
                      ...form,
                      occupation: occ,
                      is_farmer: occ === 'Farmer' ? true : form.is_farmer,
                      is_student: occ === 'Student' ? true : form.is_student,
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
                  <option value="Unemployed Graduate">Unemployed Graduate / Job Seeker</option>
                  <option value="Senior Citizen">Retired / Senior Citizen</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-edu" className="text-sm font-medium">
                  {language === 'kn' ? 'ಶಿಕ್ಷಣ ಮಟ್ಟ' : 'Education Level'}
                </label>
                <select
                  id="prof-edu"
                  value={form.education_level ?? ''}
                  onChange={(e) => setForm({ ...form, education_level: e.target.value || null })}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                >
                  <option value="">Select education level</option>
                  <option value="Below SSLC">Below SSLC (10th)</option>
                  <option value="SSLC / PUC">SSLC / PUC (10th / 12th)</option>
                  <option value="Diploma">Diploma / ITI</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Postgraduate">Postgraduate</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-income" className="text-sm font-medium">
                  {language === 'kn' ? 'ಅಂದಾಜು ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ' : 'Approximate Annual Family Income'}
                </label>
                <select
                  id="prof-income"
                  value={form.income_range ?? ''}
                  onChange={(e) => setForm({ ...form, income_range: (e.target.value || null) as IncomeRange | null })}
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
                <label htmlFor="prof-gender" className="text-sm font-medium">
                  {language === 'kn' ? 'ಲಿಂಗ' : 'Gender'}
                </label>
                <select
                  id="prof-gender"
                  value={form.gender ?? ''}
                  onChange={(e) => setForm({ ...form, gender: (e.target.value || null) as GenderOption | null })}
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
                <label htmlFor="prof-cat" className="text-sm font-medium">
                  {language === 'kn' ? 'ಸಾಮಾಜಿಕ ವರ್ಗ (ಐಚ್ಛಿಕ)' : 'Category (Optional)'}
                </label>
                <select
                  id="prof-cat"
                  value={form.social_category ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, social_category: (e.target.value || null) as SocialCategory | null })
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

            <div className="grid gap-3 rounded-xl border border-border bg-secondary/30 p-4 sm:grid-cols-2">
              {[
                { key: 'bpl_card_holder', label: language === 'kn' ? 'ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಕುಟುಂಬ' : 'BPL Ration Card Household' },
                { key: 'is_farmer', label: language === 'kn' ? 'ಕೃಷಿ / ರೈತ ಕುಟುಂಬ' : 'Farmer / Cultivating Family' },
                { key: 'is_student', label: language === 'kn' ? 'ಪ್ರಸ್ತುತ ವಿದ್ಯಾರ್ಥಿ' : 'Currently Enrolled Student' },
                { key: 'has_disability', label: language === 'kn' ? 'ದಿವ್ಯಾಂಗ ವ್ಯಕ್ತಿ (PwD)' : 'Person with Disability (PwD)' },
              ].map((flag) => (
                <label key={flag.key} className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-input text-teal focus:ring-teal"
                    checked={Boolean((form as Record<string, unknown>)[flag.key])}
                    onChange={(e) => setForm({ ...form, [flag.key]: e.target.checked })}
                  />
                  <span>{flag.label}</span>
                </label>
              ))}
            </div>

            {savedNotice && (
              <div role="status" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {language === 'kn'
                    ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ.'
                    : 'Your eligibility profile has been saved.'}
                </span>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ' : 'Save Profile'}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
