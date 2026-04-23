import { Router, Request, Response } from 'express';
import {
  getEnhancementPreferences,
  saveEnhancementPreferences,
  DEFAULT_ENHANCEMENT_PREFERENCES,
  EnhancementPreferences,
} from '../lib/db';

const router = Router();

// The complete set of expected boolean keys, derived from the canonical defaults.
const EXPECTED_KEYS = Object.keys(DEFAULT_ENHANCEMENT_PREFERENCES) as Array<
  keyof EnhancementPreferences
>;

// ---------------------------------------------------------------------------
// Validation helper
// ---------------------------------------------------------------------------

function isValidPreferences(body: unknown): body is EnhancementPreferences {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return false;
  }
  const obj = body as Record<string, unknown>;
  return EXPECTED_KEYS.every((key) => typeof obj[key] === 'boolean');
}

// ---------------------------------------------------------------------------
// GET /api/enhancements
// ---------------------------------------------------------------------------

router.get('/', (_req: Request, res: Response) => {
  const preferences = getEnhancementPreferences();
  res.json({ preferences });
});

// ---------------------------------------------------------------------------
// PATCH /api/enhancements
// ---------------------------------------------------------------------------

router.patch('/', (req: Request, res: Response) => {
  const body: unknown = req.body;

  if (!isValidPreferences(body)) {
    res.status(400).json({
      error: 'Invalid body. Expected an object with all boolean enhancement keys.',
      expectedKeys: EXPECTED_KEYS,
    });
    return;
  }

  // Extract only the known keys to avoid persisting unexpected fields.
  const prefs: EnhancementPreferences = {} as EnhancementPreferences;
  for (const key of EXPECTED_KEYS) {
    prefs[key] = body[key];
  }

  saveEnhancementPreferences(prefs);

  res.json({ success: true, preferences: prefs });
});

export default router;
