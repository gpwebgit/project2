import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { testConnection } from '../lib/meta';
import { MetaCredentials } from '../lib/types';

const router = Router();

const ENV_PATH = path.join(__dirname, '../../../.env');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readEnvFile(filepath: string): Record<string, string> {
  if (!fs.existsSync(filepath)) return {};
  const content = fs.readFileSync(filepath, 'utf-8');
  const result: Record<string, string> = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    result[trimmed.slice(0, idx)] = trimmed.slice(idx + 1);
  }
  return result;
}

function writeEnvFile(filepath: string, values: Record<string, string>): void {
  const lines = Object.entries(values).map(([k, v]) => `${k}=${v}`);
  fs.writeFileSync(filepath, lines.join('\n') + '\n', 'utf-8');
}

function maskSecret(value: string): string {
  if (!value) return '';
  if (value.length <= 4) return '****';
  return '*'.repeat(value.length - 4) + value.slice(-4);
}

// ---------------------------------------------------------------------------
// GET /api/auth/credentials
// ---------------------------------------------------------------------------

router.get('/credentials', (_req: Request, res: Response) => {
  const env = readEnvFile(ENV_PATH);

  const accessToken = env['META_ACCESS_TOKEN'] ?? '';
  const adAccountId = env['META_AD_ACCOUNT_ID'] ?? '';
  const appId = env['META_APP_ID'] ?? '';
  const appSecret = env['META_APP_SECRET'] ?? '';
  const pageId = env['META_PAGE_ID'] ?? '';

  const configured = [accessToken, adAccountId, appId, appSecret, pageId].every(
    (v) => v.length > 0,
  );

  res.json({
    accessToken,
    adAccountId,
    appId,
    appSecret: maskSecret(appSecret),
    pageId,
    configured,
  });
});

// ---------------------------------------------------------------------------
// POST /api/auth/credentials
// ---------------------------------------------------------------------------

router.post('/credentials', (req: Request, res: Response) => {
  const { accessToken, adAccountId, appId, appSecret, pageId } = req.body as {
    accessToken?: string;
    adAccountId?: string;
    appId?: string;
    appSecret?: string;
    pageId?: string;
  };

  const fields: Array<{ key: string; field: string; value: string | undefined }> = [
    { key: 'META_ACCESS_TOKEN', field: 'accessToken', value: accessToken },
    { key: 'META_AD_ACCOUNT_ID', field: 'adAccountId', value: adAccountId },
    { key: 'META_APP_ID', field: 'appId', value: appId },
    { key: 'META_APP_SECRET', field: 'appSecret', value: appSecret },
    { key: 'META_PAGE_ID', field: 'pageId', value: pageId },
  ];

  for (const { field, value } of fields) {
    if (!value || value.trim() === '') {
      res.status(400).json({ error: `Il campo "${field}" è obbligatorio`, field });
      return;
    }
  }

  // Read existing env to preserve PORT and any other keys
  const existing = readEnvFile(ENV_PATH);

  const updated: Record<string, string> = {
    ...existing,
    META_ACCESS_TOKEN: accessToken!.trim(),
    META_AD_ACCOUNT_ID: adAccountId!.trim(),
    META_APP_ID: appId!.trim(),
    META_APP_SECRET: appSecret!.trim(),
    META_PAGE_ID: pageId!.trim(),
  };

  // Ensure PORT is always present
  if (!updated['PORT']) {
    updated['PORT'] = '3001';
  }

  writeEnvFile(ENV_PATH, updated);

  // Reload into process.env
  dotenv.config({ path: ENV_PATH, override: true });

  res.json({ success: true, message: 'Credenziali salvate' });
});

// ---------------------------------------------------------------------------
// POST /api/auth/test
// ---------------------------------------------------------------------------

router.post('/test', async (req: Request, res: Response) => {
  const body = req.body as Partial<MetaCredentials>;

  const credentials: MetaCredentials = {
    accessToken: body.accessToken ?? process.env.META_ACCESS_TOKEN ?? '',
    adAccountId: body.adAccountId ?? process.env.META_AD_ACCOUNT_ID ?? '',
    appId: body.appId ?? process.env.META_APP_ID ?? '',
    appSecret: body.appSecret ?? process.env.META_APP_SECRET ?? '',
    pageId: body.pageId ?? process.env.META_PAGE_ID ?? '',
  };

  try {
    const result = await testConnection(credentials);

    res.json({
      success: true,
      user: {
        id: result.user.id,
        name: result.user.name,
      },
      account: {
        id: result.adAccount.id,
        name: result.adAccount.name,
        currency: result.adAccount.currency,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Errore sconosciuto';
    res.status(400).json({ success: false, error: message });
  }
});

export default router;
