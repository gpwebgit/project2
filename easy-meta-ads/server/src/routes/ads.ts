import { Router, Request, Response } from 'express';
import { getAds, getAdById, createAdCreative, createAd } from '../lib/meta';
import { MetaCredentials } from '../lib/types';
import { insertAdHistory, EnhancementPreferences } from '../lib/db';

const router = Router();

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function getCredentials(): MetaCredentials {
  const { META_ACCESS_TOKEN, META_AD_ACCOUNT_ID, META_APP_ID, META_APP_SECRET, META_PAGE_ID } =
    process.env;
  if (!META_ACCESS_TOKEN || !META_AD_ACCOUNT_ID || !META_APP_ID || !META_PAGE_ID) {
    throw new Error('Credenziali Meta API non configurate.');
  }
  return {
    accessToken: META_ACCESS_TOKEN,
    adAccountId: META_AD_ACCOUNT_ID,
    appId: META_APP_ID,
    appSecret: META_APP_SECRET || '',
    pageId: META_PAGE_ID,
  };
}

// ---------------------------------------------------------------------------
// GET /api/ads
// Optional query param: ?adset_id=XXX to filter by adset
// ---------------------------------------------------------------------------

router.get('/', async (req: Request, res: Response) => {
  let credentials: MetaCredentials;
  try {
    credentials = getCredentials();
  } catch (err) {
    console.error('[ads]', err);
    const message = err instanceof Error ? err.message : 'Credenziali non valide.';
    res.status(401).json({ error: message });
    return;
  }

  const adsetId = typeof req.query.adset_id === 'string' ? req.query.adset_id : undefined;

  try {
    const ads = await getAds(credentials, adsetId);
    res.json({ ads });
  } catch (err) {
    console.error('[ads]', err);
    const message = err instanceof Error ? err.message : 'Errore Meta API.';
    res.status(502).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// GET /api/ads/:adId
// ---------------------------------------------------------------------------

router.get('/:adId', async (req: Request, res: Response) => {
  let credentials: MetaCredentials;
  try {
    credentials = getCredentials();
  } catch (err) {
    console.error('[ads]', err);
    const message = err instanceof Error ? err.message : 'Credenziali non valide.';
    res.status(401).json({ error: message });
    return;
  }

  const { adId } = req.params;

  try {
    const ad = await getAdById(credentials, adId);
    res.json({ ad });
  } catch (err) {
    console.error('[ads]', err);
    const message = err instanceof Error ? err.message : 'Errore Meta API.';
    res.status(502).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// Helpers for POST /api/ads/create
// ---------------------------------------------------------------------------

interface CarouselCardPayload {
  title: string;
  description?: string;
  link?: string;
  imageHash?: string;
  videoId?: string;
}

function buildFinalUrl(base: string, utm: Record<string, string | undefined>): string {
  try {
    const url = new URL(base);
    Object.entries(utm).forEach(([k, v]) => {
      if (v) url.searchParams.set(k, v);
    });
    return url.toString();
  } catch {
    return base;
  }
}

function buildDOFSpec(enhancements: EnhancementPreferences): Record<string, unknown> {
  const toStatus = (enabled: boolean) => (enabled ? 'OPT_IN' : 'OPT_OUT');
  return {
    creative_features_spec: {
      standard_enhancements: { enroll_status: toStatus(false) }, // always OPT_OUT
      image_enhancement: { enroll_status: toStatus(enhancements.imageEnhancement) },
      image_cropping: { enroll_status: toStatus(enhancements.imageExpansion) },
      music: { enroll_status: toStatus(enhancements.addMusic) },
      image_animation: { enroll_status: toStatus(enhancements.imageToVideo) },
      text_optimizations: { enroll_status: toStatus(enhancements.primaryTextOptimization) },
      advantage_plus_creative: { enroll_status: toStatus(enhancements.advantagePlusDestination) },
    },
  };
}

function buildObjectStorySpec(
  format: string,
  body: {
    imageHash?: string;
    videoId?: string;
    cards?: CarouselCardPayload[];
    primaryTexts: string[];
    headline: string;
    description?: string;
    cta: string;
  },
  finalUrl: string,
  pageId: string,
): Record<string, unknown> {
  // TODO: use asset_feed_spec for multi-variant text (primaryTexts.length > 1)
  const message = body.primaryTexts[0];

  if (format === 'IMAGE') {
    return {
      page_id: pageId,
      link_data: {
        image_hash: body.imageHash,
        link: finalUrl,
        message,
        name: body.headline,
        description: body.description || '',
        call_to_action: { type: body.cta },
      },
    };
  }

  if (format === 'VIDEO') {
    return {
      page_id: pageId,
      video_data: {
        video_id: body.videoId,
        message,
        title: body.headline,
        description: body.description || '',
        call_to_action: { type: body.cta, value: { link: finalUrl } },
      },
    };
  }

  if (format === 'CAROUSEL') {
    return {
      page_id: pageId,
      link_data: {
        link: finalUrl,
        message,
        name: body.headline,
        call_to_action: { type: body.cta },
        child_attachments:
          body.cards?.map((card) => ({
            link: card.link || finalUrl,
            name: card.title,
            description: card.description || '',
            ...(card.imageHash ? { image_hash: card.imageHash } : {}),
            ...(card.videoId ? { video_id: card.videoId } : {}),
          })) || [],
      },
    };
  }

  // COLLECTION — treat similarly to IMAGE for now
  return {
    page_id: pageId,
    link_data: {
      image_hash: body.imageHash,
      link: finalUrl,
      message,
      name: body.headline,
      description: body.description || '',
      call_to_action: { type: body.cta },
    },
  };
}

// ---------------------------------------------------------------------------
// POST /api/ads/create
// ---------------------------------------------------------------------------

router.post('/create', async (req: Request, res: Response) => {
  // --- credentials ---
  let credentials: MetaCredentials;
  try {
    credentials = getCredentials();
  } catch (err) {
    console.error('[ads/create]', err);
    const message = err instanceof Error ? err.message : 'Credenziali non valide.';
    res.status(401).json({ error: message });
    return;
  }

  const body = req.body as {
    name?: string;
    format?: 'IMAGE' | 'VIDEO' | 'CAROUSEL' | 'COLLECTION';
    adsetId?: string;
    adsetName?: string;
    campaignName?: string;
    primaryTexts?: string[];
    headline?: string;
    description?: string;
    cta?: string;
    destinationUrl?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmContent?: string;
    utmTerm?: string;
    imageHash?: string;
    videoId?: string;
    cards?: CarouselCardPayload[];
    status?: 'ACTIVE' | 'PAUSED';
    enhancements?: EnhancementPreferences;
  };

  // --- validation ---
  const missing: string[] = [];
  if (!body.name) missing.push('name');
  if (!body.adsetId) missing.push('adsetId');
  if (!body.cta) missing.push('cta');
  if (!body.destinationUrl) missing.push('destinationUrl');
  if (!body.format) missing.push('format');
  if (!body.status) missing.push('status');
  if (!body.primaryTexts || body.primaryTexts.length === 0) missing.push('primaryTexts');
  if (!body.headline) missing.push('headline');

  if (missing.length > 0) {
    res.status(400).json({ error: `Campi obbligatori mancanti: ${missing.join(', ')}` });
    return;
  }

  // Safe to assert after validation
  const {
    name,
    format,
    adsetId,
    adsetName,
    campaignName,
    primaryTexts,
    headline,
    description,
    cta,
    destinationUrl,
    utmSource,
    utmMedium,
    utmCampaign,
    utmContent,
    utmTerm,
    imageHash,
    videoId,
    cards,
    status,
    enhancements,
  } = body as Required<Pick<typeof body, 'name' | 'format' | 'adsetId' | 'primaryTexts' | 'headline' | 'cta' | 'destinationUrl' | 'status'>> & typeof body;

  // --- build final URL ---
  const finalUrl = buildFinalUrl(destinationUrl, {
    utm_source: utmSource,
    utm_medium: utmMedium,
    utm_campaign: utmCampaign,
    utm_content: utmContent,
    utm_term: utmTerm,
  });

  // --- default enhancements ---
  const resolvedEnhancements: EnhancementPreferences = enhancements ?? {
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

  const object_story_spec = buildObjectStorySpec(
    format,
    { imageHash, videoId, cards, primaryTexts, headline, description, cta },
    finalUrl,
    credentials.pageId,
  );

  const degrees_of_freedom_spec = buildDOFSpec(resolvedEnhancements);

  try {
    // --- create creative ---
    const { id: creativeId } = await createAdCreative(credentials, {
      name: `${name} - Creative`,
      object_story_spec,
      degrees_of_freedom_spec,
    });

    // --- create ad ---
    const { id: adId } = await createAd(credentials, {
      name,
      adset_id: adsetId,
      creative: { creative_id: creativeId },
      status,
    });

    // --- save history ---
    insertAdHistory({
      ad_name: name,
      ad_id: adId,
      adset_id: adsetId,
      adset_name: adsetName ?? null,
      campaign_name: campaignName ?? null,
      format,
      status,
      payload_json: JSON.stringify(body),
    });

    res.status(201).json({ success: true, adId, creativeId });
  } catch (err) {
    console.error('[ads/create]', err);
    const message = err instanceof Error ? err.message : 'Errore durante la creazione dell\'annuncio.';
    res.status(502).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// TODO (Phase 3): POST /api/ads/batch
// Duplicate an existing ad (or batch of ads) into one or more adsets.
// Body: { source_ad_id, target_adset_ids: string[], overrides?: { name?, ... } }
// ---------------------------------------------------------------------------

export default router;
