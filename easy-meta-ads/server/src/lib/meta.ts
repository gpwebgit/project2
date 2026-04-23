import axios, { AxiosError } from 'axios';
import FormData from 'form-data';
import { MetaCredentials, Campaign, Adset } from './types';

const BASE_URL = 'https://graph.facebook.com/v21.0';

// ---------------------------------------------------------------------------
// Error handling
// ---------------------------------------------------------------------------

function parseMetaError(error: unknown): string {
  if (error instanceof AxiosError && error.response?.data?.error) {
    const metaErr = error.response.data.error as {
      code?: number;
      error_subcode?: number;
      message?: string;
    };
    const sub = metaErr.error_subcode ? ` (subcode: ${metaErr.error_subcode})` : '';
    return `Meta API Error (${metaErr.code}${sub}): ${metaErr.message ?? 'Unknown'}`;
  }
  if (error instanceof Error) return error.message;
  return 'Unknown error';
}

class MetaApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MetaApiError';
  }
}

function throwMeta(error: unknown): never {
  throw new MetaApiError(parseMetaError(error));
}

// ---------------------------------------------------------------------------
// 1. testConnection
// ---------------------------------------------------------------------------

export interface ConnectionTestResult {
  user: { id: string; name: string };
  adAccount: { id: string; name: string; currency: string; account_status: number };
}

export async function testConnection(credentials: MetaCredentials): Promise<ConnectionTestResult> {
  try {
    const [userRes, accountRes] = await Promise.all([
      axios.get(`${BASE_URL}/me`, {
        params: {
          fields: 'id,name',
          access_token: credentials.accessToken,
        },
      }),
      axios.get(`${BASE_URL}/${credentials.adAccountId}`, {
        params: {
          fields: 'id,name,currency,account_status',
          access_token: credentials.accessToken,
        },
      }),
    ]);

    return {
      user: userRes.data as { id: string; name: string },
      adAccount: accountRes.data as {
        id: string;
        name: string;
        currency: string;
        account_status: number;
      },
    };
  } catch (error) {
    throwMeta(error);
  }
}

// ---------------------------------------------------------------------------
// 2. getCampaigns
// ---------------------------------------------------------------------------

export async function getCampaigns(credentials: MetaCredentials): Promise<Campaign[]> {
  try {
    const response = await axios.get(`${BASE_URL}/${credentials.adAccountId}/campaigns`, {
      params: {
        fields: 'id,name,status,objective',
        effective_status: JSON.stringify(['ACTIVE', 'PAUSED']),
        limit: 100,
        access_token: credentials.accessToken,
      },
    });

    return (response.data as { data: Campaign[] }).data;
  } catch (error) {
    throwMeta(error);
  }
}

// ---------------------------------------------------------------------------
// 3. getAdsets
// ---------------------------------------------------------------------------

export async function getAdsets(
  credentials: MetaCredentials,
  campaignId: string,
): Promise<Adset[]> {
  try {
    const response = await axios.get(`${BASE_URL}/${campaignId}/adsets`, {
      params: {
        fields: 'id,name,status,campaign_id',
        limit: 100,
        access_token: credentials.accessToken,
      },
    });

    return (response.data as { data: Adset[] }).data;
  } catch (error) {
    throwMeta(error);
  }
}

// ---------------------------------------------------------------------------
// 4. getAds
// ---------------------------------------------------------------------------

export interface Ad {
  id: string;
  name: string;
  status: string;
  adset_id: string;
  creative?: {
    id: string;
    object_story_spec?: unknown;
  };
}

export async function getAds(
  credentials: MetaCredentials,
  adsetId?: string,
): Promise<Ad[]> {
  try {
    const params: Record<string, unknown> = {
      fields: 'id,name,status,creative{id,object_story_spec},adset_id',
      limit: 50,
      access_token: credentials.accessToken,
    };

    if (adsetId) {
      params['adset_id'] = adsetId;
    }

    const response = await axios.get(`${BASE_URL}/${credentials.adAccountId}/ads`, { params });

    return (response.data as { data: Ad[] }).data;
  } catch (error) {
    throwMeta(error);
  }
}

// ---------------------------------------------------------------------------
// 5. getAdById
// ---------------------------------------------------------------------------

export interface AdDetail extends Ad {
  creative?: {
    id: string;
    name?: string;
    object_story_spec?: unknown;
    degrees_of_freedom_spec?: unknown;
  };
}

export async function getAdById(
  credentials: MetaCredentials,
  adId: string,
): Promise<AdDetail> {
  try {
    const response = await axios.get(`${BASE_URL}/${adId}`, {
      params: {
        fields:
          'id,name,status,creative{id,name,object_story_spec,degrees_of_freedom_spec},adset_id',
        access_token: credentials.accessToken,
      },
    });

    return response.data as AdDetail;
  } catch (error) {
    throwMeta(error);
  }
}

// ---------------------------------------------------------------------------
// 6. uploadImage
// ---------------------------------------------------------------------------

export interface UploadImageResult {
  hash: string;
  url: string;
}

export async function uploadImage(
  credentials: MetaCredentials,
  fileBuffer: Buffer,
  filename: string,
): Promise<UploadImageResult> {
  try {
    const form = new FormData();
    form.append('filename', fileBuffer, { filename, contentType: 'image/jpeg' });

    const response = await axios.post(
      `${BASE_URL}/${credentials.adAccountId}/adimages`,
      form,
      {
        headers: { ...form.getHeaders() },
        params: { access_token: credentials.accessToken },
      },
    );

    const images = (response.data as { images: Record<string, { hash: string; url: string }> })
      .images;
    const imageData = Object.values(images)[0];

    return { hash: imageData.hash, url: imageData.url };
  } catch (error) {
    throwMeta(error);
  }
}

// ---------------------------------------------------------------------------
// 7. uploadVideo
// ---------------------------------------------------------------------------

export interface UploadVideoResult {
  id: string;
}

export async function uploadVideo(
  credentials: MetaCredentials,
  fileBuffer: Buffer,
  filename: string,
  title: string,
): Promise<UploadVideoResult> {
  try {
    const form = new FormData();
    form.append('source', fileBuffer, { filename, contentType: 'video/mp4' });
    form.append('title', title);

    const response = await axios.post(
      `${BASE_URL}/${credentials.adAccountId}/advideos`,
      form,
      {
        headers: { ...form.getHeaders() },
        params: { access_token: credentials.accessToken },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      },
    );

    return { id: (response.data as { id: string }).id };
  } catch (error) {
    throwMeta(error);
  }
}

// ---------------------------------------------------------------------------
// 8. createAdCreative
// ---------------------------------------------------------------------------

export interface CreateAdCreativeResult {
  id: string;
}

export async function createAdCreative(
  credentials: MetaCredentials,
  creativePayload: Record<string, unknown>,
): Promise<CreateAdCreativeResult> {
  try {
    const response = await axios.post(
      `${BASE_URL}/${credentials.adAccountId}/adcreatives`,
      null,
      {
        params: {
          ...creativePayload,
          access_token: credentials.accessToken,
        },
      },
    );

    return { id: (response.data as { id: string }).id };
  } catch (error) {
    throwMeta(error);
  }
}

// ---------------------------------------------------------------------------
// 9. createAd
// ---------------------------------------------------------------------------

export interface CreateAdResult {
  id: string;
}

export async function createAd(
  credentials: MetaCredentials,
  adPayload: Record<string, unknown>,
): Promise<CreateAdResult> {
  try {
    const response = await axios.post(
      `${BASE_URL}/${credentials.adAccountId}/ads`,
      null,
      {
        params: {
          ...adPayload,
          access_token: credentials.accessToken,
        },
      },
    );

    return { id: (response.data as { id: string }).id };
  } catch (error) {
    throwMeta(error);
  }
}

export { MetaCredentials };
