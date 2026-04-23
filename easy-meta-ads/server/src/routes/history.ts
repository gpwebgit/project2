import { Router, Request, Response } from 'express';
import {
  getAdHistory,
  getAdHistoryCount,
  deleteAllHistory,
  AdHistoryEntry,
} from '../lib/db';

const router = Router();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toCSV(rows: AdHistoryEntry[]): string {
  const headers = [
    'created_at',
    'ad_name',
    'ad_id',
    'adset_id',
    'adset_name',
    'campaign_name',
    'format',
    'status',
  ];
  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push(
      headers
        .map((h) => {
          const val = String((row as Record<string, unknown>)[h] ?? '');
          return val.includes(',') ? `"${val.replace(/"/g, '""')}"` : val;
        })
        .join(',')
    );
  }
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// GET /api/history
// ---------------------------------------------------------------------------

router.get('/', (req: Request, res: Response) => {
  const limit = Math.min(Math.max(parseInt(String(req.query.limit ?? '50'), 10) || 50, 1), 200);
  const offset = Math.max(parseInt(String(req.query.offset ?? '0'), 10) || 0, 0);

  const history = getAdHistory(limit, offset);
  const total = getAdHistoryCount();

  res.json({ history, total, limit, offset });
});

// ---------------------------------------------------------------------------
// GET /api/history/export
// ---------------------------------------------------------------------------

router.get('/export', (req: Request, res: Response) => {
  const format = String(req.query.format ?? 'json').toLowerCase();

  // Fetch all rows (no pagination for export)
  const allHistory = getAdHistory(Number.MAX_SAFE_INTEGER, 0);

  if (format === 'csv') {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="easy-meta-ads-history.csv"'
    );
    res.send(toCSV(allHistory));
  } else {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="easy-meta-ads-history.json"'
    );
    res.json(allHistory);
  }
});

// ---------------------------------------------------------------------------
// DELETE /api/history
// ---------------------------------------------------------------------------

router.delete('/', (_req: Request, res: Response) => {
  deleteAllHistory();
  res.json({ success: true, message: 'Storico eliminato' });
});

export default router;
