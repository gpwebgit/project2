import type {
  HealthStatus,
  Credentials,
  Campaign,
  Adset,
  AdHistoryEntry,
  EnhancementPreferences,
} from './types';

const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  return data as T;
}

export const api = {
  health: {
    get: () => request<HealthStatus>('/health'),
  },
  auth: {
    getCredentials: () => request<Credentials>('/auth/credentials'),
    saveCredentials: (creds: Omit<Credentials, 'configured'>) =>
      request<{ success: boolean }>('/auth/credentials', {
        method: 'POST',
        body: JSON.stringify(creds),
      }),
    testConnection: (creds?: Partial<Credentials>) =>
      request<{
        success: boolean;
        user?: { id: string; name: string };
        account?: { id: string; name: string; currency: string };
        error?: string;
      }>('/auth/test', { method: 'POST', body: JSON.stringify(creds ?? {}) }),
  },
  campaigns: {
    list: () => request<{ campaigns: Campaign[] }>('/campaigns'),
    adsets: (campaignId: string) =>
      request<{ adsets: Adset[] }>(`/campaigns/${campaignId}/adsets`),
  },
  ads: {
    list: (adsetId?: string) =>
      request<{ ads: unknown[] }>(`/ads${adsetId ? `?adset_id=${adsetId}` : ''}`),
    getById: (adId: string) => request<{ ad: unknown }>(`/ads/${adId}`),
  },
  history: {
    list: (limit = 50, offset = 0) =>
      request<{ history: AdHistoryEntry[]; total: number }>(
        `/history?limit=${limit}&offset=${offset}`
      ),
    deleteAll: () => request<{ success: boolean }>('/history', { method: 'DELETE' }),
    export: (format: 'json' | 'csv') => `${BASE}/history/export?format=${format}`,
  },
  enhancements: {
    get: () => request<{ preferences: EnhancementPreferences }>('/enhancements'),
    save: (prefs: EnhancementPreferences) =>
      request<{ success: boolean; preferences: EnhancementPreferences }>('/enhancements', {
        method: 'PATCH',
        body: JSON.stringify(prefs),
      }),
  },
};

export async function uploadMedia(
  file: File,
  adsetId: string
): Promise<{ hash?: string; videoId?: string; url?: string }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('adsetId', adsetId);
  const res = await fetch(`${BASE}/media/upload`, { method: 'POST', body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Upload fallito');
  return data;
}
