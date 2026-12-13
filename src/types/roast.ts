export type InputMode = 'image' | 'copy' | 'both';

export type AdvertisingGoal =
  | 'Brand Awareness'
  | 'Product Sales'
  | 'Website Traffic'
  | 'Engagement'
  | 'Product Launch';

export type TargetAudience =
  | 'Students'
  | 'Young Professionals'
  | 'Families'
  | 'Business Owners'
  | 'General Audience'
  | 'Other';

export type RubricCategoryId =
  | 'hook'
  | 'clarity'
  | 'relevance'
  | 'visual'
  | 'cta';

export interface CategoryScore {
  id: RubricCategoryId;
  name: string;
  weight: number; // percentage e.g. 25
  assessed: boolean;
  score: number | null; // 0-10 when assessed, null when not assessed
  explanation: string;
}

export interface RoastResult {
  id: string;
  createdAt: string;
  inputMode: InputMode;
  isTextOnly: boolean;
  overallScore: number;
  verdict: string;
  roastLine: string;
  worksWell: [string, string];
  needsWork: [string, string];
  categories: CategoryScore[];
  improvedHeadline: string;
  improvedCopy: string;
  improvedCta: string;
  creativeDirection: string;
  whatChangedSummary: string;
  disclaimer: string;
}

export interface AdSubmissionInput {
  mode: InputMode;
  copy: string;
  brandName: string;
  targetAudience: TargetAudience | '';
  goal: AdvertisingGoal | '';
  imageDataUrl: string | null;
  imageMimeType: string | null;
  imageFileName: string | null;
  imageSizeBytes: number | null;
}

export interface AppPublicConfig {
  jammieWaitlistUrl: string | null;
  jammieWebsiteUrl: string;
  analyticsMode: 'local-demo' | 'backend';
  aiConfigured: boolean;
}

export type AnalyticsEventName =
  | 'page_view'
  | 'upload_started'
  | 'ad_submitted'
  | 'roast_started'
  | 'roast_completed'
  | 'result_viewed'
  | 'fix_ad_clicked'
  | 'share_clicked'
  | 'result_downloaded'
  | 'referral_visit'
  | 'referral_roast_completed'
  | 'jammie_section_viewed'
  | 'jammie_website_clicked'
  | 'waitlist_clicked';

export type ShareCardFormat =
  | 'instagram-feed'
  | 'instagram-story'
  | 'linkedin';
