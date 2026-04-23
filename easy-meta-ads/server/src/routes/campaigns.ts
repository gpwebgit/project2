import { Router, Request, Response } from 'express';
import { getCampaigns, getAdsets } from '../lib/meta';
import { MetaCredentials } from '../lib/types';

const router = Router();

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function getCredentials(): MetaCredentials {
  const { META_ACCESS_TOKEN, META_AD_ACCOUNT_ID, META_APP_ID, META_APP_SECRET, META_PAGE_ID } =
    process.env;
  if (!META_ACCESS_TOKEN || !META_AD_ACCOUNT_ID || !META_APP_ID || !META_PAGE_ID) {
    throw new Error('Credenziali Meta API non configurate. Vai su Setup.');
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
// GET /api/campaigns
// ---------------------------------------------------------------------------

router.get('/', async (_req: Request, res: Response) => {
  let credentials: MetaCredentials;
  try {
    credentials = getCredentials();
  } catch (err) {
    console.error('[campaigns]', err);
    const message = err instanceof Error ? err.message : 'Credenziali non valide.';
    res.status(401).json({ error: message });
    return;
  }

  try {
    const campaigns = await getCampaigns(credentials);
    res.json({ campaigns });
  } catch (err) {
    console.error('[campaigns]', err);
    const message = err instanceof Error ? err.message : 'Errore Meta API.';
    res.status(502).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// GET /api/campaigns/:campaignId/adsets
// ---------------------------------------------------------------------------

router.get('/:campaignId/adsets', async (req: Request, res: Response) => {
  let credentials: MetaCredentials;
  try {
    credentials = getCredentials();
  } catch (err) {
    console.error('[campaigns]', err);
    const message = err instanceof Error ? err.message : 'Credenziali non valide.';
    res.status(401).json({ error: message });
    return;
  }

  const { campaignId } = req.params;

  try {
    const adsets = await getAdsets(credentials, campaignId);
    res.json({ adsets });
  } catch (err) {
    console.error('[campaigns]', err);
    const message = err instanceof Error ? err.message : 'Errore Meta API.';
    res.status(502).json({ error: message });
  }
});

export default router;
