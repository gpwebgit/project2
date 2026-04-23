export interface MetaCredentials {
  accessToken: string;
  adAccountId: string;
  appId: string;
  appSecret: string;
  pageId: string;
}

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

export interface AdHistory {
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

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
}
