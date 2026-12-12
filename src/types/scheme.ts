export type Language = 'en' | 'kn';

export type SchemeCategory =
  | 'Education'
  | 'Agriculture'
  | 'Women and Child Welfare'
  | 'Employment'
  | 'Healthcare'
  | 'Housing'
  | 'Social Welfare';

export const SCHEME_CATEGORIES: SchemeCategory[] = [
  'Education',
  'Agriculture',
  'Women and Child Welfare',
  'Employment',
  'Healthcare',
  'Housing',
  'Social Welfare',
];

export type GovernmentLevel = 'central' | 'state';
export type PublicationStatus = 'draft' | 'in_review' | 'published' | 'archived';
export type VerificationStatus = 'verified' | 'needs_review' | 'sample_testing' | 'outdated';

export type RuleOperator =
  | 'eq'
  | 'neq'
  | 'in'
  | 'gte'
  | 'lte'
  | 'between'
  | 'boolean_true'
  | 'requires_official_check';

export interface EligibilityRule {
  id: string;
  scheme_id: string;
  rule_key: string;
  operator: RuleOperator;
  expected_value: unknown;
  is_mandatory: boolean;
  requires_official_verification: boolean;
  label_en: string;
  label_kn: string;
  sort_order: number;
}

export interface SchemeTranslation {
  id?: string;
  scheme_id?: string;
  language: Language;
  title: string;
  short_description: string;
  overview: string;
  objectives?: string | null;
  eligibility_summary: string;
  benefits_summary: string;
  limitations?: string | null;
  application_steps: string[];
}

export interface SchemeDocument {
  id: string;
  scheme_id: string;
  document_key: string;
  name_en: string;
  name_kn: string;
  description_en?: string | null;
  description_kn?: string | null;
  requirement_type: 'common' | 'scheme_specific';
  is_mandatory: boolean;
  notes_en?: string | null;
  notes_kn?: string | null;
  sort_order: number;
}

export interface SchemeSource {
  id: string;
  scheme_id: string;
  source_title: string;
  source_url: string;
  source_type: 'official_portal' | 'government_order' | 'gazette' | 'guideline_pdf' | 'helpline';
  last_checked_at: string | null;
  http_status?: number | null;
  verification_status: 'verified' | 'broken' | 'outdated' | 'pending';
  notes?: string | null;
}

export interface Scheme {
  id: string;
  slug: string;
  scheme_code?: string | null;
  category: SchemeCategory;
  government_level: GovernmentLevel;
  state: string;
  department: string;
  intended_beneficiaries: string;
  official_application_url: string | null;
  application_deadline: string | null;
  deadline_note_en?: string | null;
  deadline_note_kn?: string | null;
  publication_status: PublicationStatus;
  verification_status: VerificationStatus;
  last_verified_at: string | null;
  view_count: number;
  translations: Record<Language, SchemeTranslation>;
  eligibility_rules: EligibilityRule[];
  documents: SchemeDocument[];
  sources: SchemeSource[];
}

export type AgeRange = 'under_18' | '18_25' | '26_40' | '41_60' | '60_plus';
export type IncomeRange = 'below_1l' | '1l_2.5l' | '2.5l_5l' | '5l_8l' | 'above_8l';
export type GenderOption = 'female' | 'male' | 'other' | 'prefer_not_to_say';
export type SocialCategory = 'general' | 'obc' | 'sc' | 'st' | 'ews' | 'minority';

export interface UserProfile {
  id: string;
  full_name: string | null;
  preferred_language: Language;
  age: number | null;
  age_range: AgeRange | null;
  state: string | null;
  district: string | null;
  occupation: string | null;
  education_level: string | null;
  income_range: IncomeRange | null;
  annual_income_inr: number | null;
  gender: GenderOption | null;
  social_category: SocialCategory | null;
  bpl_card_holder: boolean | null;
  is_farmer: boolean | null;
  is_student: boolean | null;
  has_disability: boolean | null;
}

export type EligibilityStatus =
  | 'Potentially Eligible'
  | 'More Information Required'
  | 'Criteria Not Matched';

export interface RuleEvaluationItem {
  rule: EligibilityRule;
  status: 'satisfied' | 'not_satisfied' | 'missing' | 'official_verification';
  reason_en: string;
  reason_kn: string;
}

export interface EligibilityEvaluationResult {
  schemeId: string;
  overallStatus: EligibilityStatus;
  satisfied: RuleEvaluationItem[];
  notSatisfied: RuleEvaluationItem[];
  missingInformation: RuleEvaluationItem[];
  officialVerificationRequired: RuleEvaluationItem[];
  matchScore: number;
}

export type ApplicationProgressStatus =
  | 'interested'
  | 'preparing_documents'
  | 'ready_to_apply'
  | 'application_submitted'
  | 'awaiting_response'
  | 'completed';

export interface ApplicationTrackingItem {
  id: string;
  scheme_id: string;
  status: ApplicationProgressStatus;
  notes?: string | null;
  is_user_maintained: boolean;
  updated_at: string;
}

export interface SchemeNotification {
  id: string;
  scheme_id?: string | null;
  title_en: string;
  title_kn: string;
  message_en: string;
  message_kn: string;
  severity: 'info' | 'warning';
  created_at: string;
}

export interface ChatCitation {
  schemeTitle: string;
  schemeSlug: string;
  url: string;
  lastVerifiedAt: string | null;
}

export type AssistantIntent = 'eligibility' | 'documents' | 'how_to_apply' | 'benefits' | 'discovery' | 'general';

export interface QuickContextAction {
  id: string;
  label: string;
  patch: Partial<UserProfile>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: Language;
  intent?: AssistantIntent;
  citations?: ChatCitation[];
  followUpQuestions?: string[];
  contextActions?: QuickContextAction[];
  extractedProfilePatch?: Partial<UserProfile> | null;
  unverifiedNotice?: string | null;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  title: string;
  language: Language;
  updatedAt: string;
}

export interface AdminAnalytics {
  total_schemes: number;
  published_schemes: number;
  verified_schemes: number;
  needs_review_schemes: number;
  outdated_schemes: number;
  broken_sources: number;
  total_views: number;
  total_saved_bookmarks: number;
  total_tracked_applications: number;
  total_chat_sessions: number;
  category_counts: Array<{ category: string; count: number }>;
  tracking_status_counts: Array<{ status: string; count: number }>;
}

export type DigestFrequency = 'instant' | 'daily' | 'weekly';

export interface NotificationPreferences {
  user_id: string;
  email_alerts_enabled: boolean;
  notify_new_matching_schemes: boolean;
  notify_application_progress: boolean;
  notify_verification_updates: boolean;
  digest_frequency: DigestFrequency;
  updated_at?: string;
}

export type UserNotificationType =
  | 'new_scheme_match'
  | 'progress_milestone'
  | 'document_reminder'
  | 'verification_update';

export interface UserNotification {
  id: string;
  user_id?: string;
  scheme_id?: string | null;
  scheme_slug?: string | null;
  notification_type: UserNotificationType;
  title_en: string;
  title_kn: string;
  message_en: string;
  message_kn: string;
  is_read: boolean;
  email_sent: boolean;
  email_sent_at?: string | null;
  created_at: string;
}
