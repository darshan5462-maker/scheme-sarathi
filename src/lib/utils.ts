import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { AgeRange, IncomeRange, Language, UserProfile } from '@/types/scheme';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatVerifiedDate(isoDate: string | null | undefined, language: Language): string {
  if (!isoDate) {
    return language === 'kn' ? 'ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ' : 'Pending verification';
  }
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return language === 'kn' ? 'ದಿನಾಂಕ ಲಭ್ಯವಿಲ್ಲ' : 'Date unavailable';
  }
  return new Intl.DateTimeFormat(language === 'kn' ? 'kn-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function estimateIncomeFromRange(range: IncomeRange | null | undefined): number | null {
  switch (range) {
    case 'below_1l':
      return 80000;
    case '1l_2.5l':
      return 200000;
    case '2.5l_5l':
      return 400000;
    case '5l_8l':
      return 650000;
    case 'above_8l':
      return 1000000;
    default:
      return null;
  }
}

export function estimateAgeFromRange(range: AgeRange | null | undefined): number | null {
  switch (range) {
    case 'under_18':
      return 16;
    case '18_25':
      return 22;
    case '26_40':
      return 33;
    case '41_60':
      return 50;
    case '60_plus':
      return 65;
    default:
      return null;
  }
}

export function calculateProfileCompletion(profile: UserProfile | null): number {
  if (!profile) return 0;
  const fields: Array<unknown> = [
    profile.full_name,
    profile.age ?? profile.age_range,
    profile.state,
    profile.district,
    profile.occupation,
    profile.education_level,
    profile.annual_income_inr ?? profile.income_range,
    profile.gender,
  ];
  const filled = fields.filter((v) => v !== null && v !== undefined && String(v).trim() !== '').length;
  return Math.round((filled / fields.length) * 100);
}
