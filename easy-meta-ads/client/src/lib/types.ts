export interface Campaign {
  id: string;
  name: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | 'DELETED';
  objective: string;
}

export interface Adset {
  id: string;
  name: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | 'DELETED';
  campaign_id: string;
}

export interface AdHistoryEntry {
  id: number;
  created_at: string;
  ad_name: string;
  ad_id: string | null;
  adset_id: string;
  adset_name: string | null;
  campaign_name: string | null;
  format: 'IMAGE' | 'VIDEO' | 'CAROUSEL' | 'COLLECTION';
  status: string;
  payload_json: string | null;
}

export interface EnhancementPreferences {
  imageEnhancement: boolean;
  imageExpansion: boolean;
  addMusic: boolean;
  imageToVideo: boolean;
  textOverlay: boolean;
  primaryTextOptimization: boolean;
  headlineGeneration: boolean;
  descriptionGeneration: boolean;
  advantagePlusDestination: boolean;
}

export const DEFAULT_ENHANCEMENT_PREFERENCES: EnhancementPreferences = {
  imageEnhancement: false,
  imageExpansion: false,
  addMusic: false,
  imageToVideo: false,
  textOverlay: false,
  primaryTextOptimization: false,
  headlineGeneration: false,
  descriptionGeneration: false,
  advantagePlusDestination: false,
};

export type AdFormat = 'IMAGE' | 'VIDEO' | 'CAROUSEL' | 'COLLECTION';

export interface CarouselCard {
  id: string; // local UUID for React key
  imageHash?: string;
  videoId?: string;
  mediaPreview?: string;
  mediaType?: 'image' | 'video';
  title: string;
  link: string;
  description?: string;
}

export interface AdFormData {
  name: string;
  format: AdFormat;
  adsetId: string;
  primaryTexts: string[]; // supports multiple variants
  headline: string;
  description: string;
  cta: string;
  destinationUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  // Media (populated after upload)
  imageHash?: string;
  videoId?: string;
  mediaPreview?: string;
  // Carousel
  cards?: CarouselCard[];
  // Enhancements
  enhancements: EnhancementPreferences;
}

export interface Credentials {
  accessToken: string;
  adAccountId: string;
  appId: string;
  appSecret: string;
  pageId: string;
  configured: boolean;
}

export interface HealthStatus {
  status: string;
  configured: boolean;
  account_id: string | null;
}
