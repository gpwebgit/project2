import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Database initialization
// ---------------------------------------------------------------------------

const DATA_DIR = path.join(__dirname, '../../data');

// Ensure the data directory exists before opening the database file
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'easy-meta-ads.db');

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');

function initDb(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ad_history (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
      ad_name       TEXT    NOT NULL,
      ad_id         TEXT,
      adset_id      TEXT    NOT NULL,
      adset_name    TEXT,
      campaign_name TEXT,
      format        TEXT    NOT NULL CHECK(format IN ('IMAGE','VIDEO','CAROUSEL','COLLECTION')),
      status        TEXT    NOT NULL,
      payload_json  TEXT
    );

    CREATE TABLE IF NOT EXISTS enhancement_preferences (
      id               INTEGER PRIMARY KEY DEFAULT 1,
      updated_at       TEXT    NOT NULL DEFAULT (datetime('now')),
      preferences_json TEXT    NOT NULL DEFAULT '{}'
    );
  `);

  // Seed default preferences row (id = 1) if it does not exist yet
  const existing = db
    .prepare('SELECT id FROM enhancement_preferences WHERE id = 1')
    .get();

  if (!existing) {
    db.prepare(
      `INSERT INTO enhancement_preferences (id, updated_at, preferences_json)
       VALUES (1, datetime('now'), ?)`
    ).run(JSON.stringify(DEFAULT_ENHANCEMENT_PREFERENCES));
  }
}

// Initialize immediately on module load
initDb();

// ---------------------------------------------------------------------------
// Ad history helpers
// ---------------------------------------------------------------------------

type AdHistoryInsert = Omit<AdHistoryEntry, 'id' | 'created_at'>;

/**
 * Insert a new ad history entry and return the generated row id.
 */
export function insertAdHistory(entry: AdHistoryInsert): number {
  const stmt = db.prepare<[
    string,
    string | null,
    string,
    string | null,
    string | null,
    string,
    string,
    string | null
  ]>(`
    INSERT INTO ad_history
      (ad_name, ad_id, adset_id, adset_name, campaign_name, format, status, payload_json)
    VALUES
      (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    entry.ad_name,
    entry.ad_id ?? null,
    entry.adset_id,
    entry.adset_name ?? null,
    entry.campaign_name ?? null,
    entry.format,
    entry.status,
    entry.payload_json ?? null
  );

  return Number(result.lastInsertRowid);
}

/**
 * Return a paginated list of ad history entries, newest first.
 */
export function getAdHistory(limit = 50, offset = 0): AdHistoryEntry[] {
  return db
    .prepare<[number, number]>(
      `SELECT * FROM ad_history ORDER BY created_at DESC LIMIT ? OFFSET ?`
    )
    .all(limit, offset) as AdHistoryEntry[];
}

/**
 * Delete every row in ad_history.
 */
export function deleteAllHistory(): void {
  db.prepare('DELETE FROM ad_history').run();
}

/**
 * Return the total number of rows in ad_history.
 */
export function getAdHistoryCount(): number {
  const row = db
    .prepare<[]>('SELECT COUNT(*) AS count FROM ad_history')
    .get() as { count: number };
  return row.count;
}

// ---------------------------------------------------------------------------
// Enhancement preferences helpers
// ---------------------------------------------------------------------------

/**
 * Return the stored enhancement preferences (falls back to defaults if the
 * stored JSON cannot be parsed).
 */
export function getEnhancementPreferences(): EnhancementPreferences {
  const row = db
    .prepare<[]>('SELECT preferences_json FROM enhancement_preferences WHERE id = 1')
    .get() as { preferences_json: string } | undefined;

  if (!row) {
    return { ...DEFAULT_ENHANCEMENT_PREFERENCES };
  }

  try {
    return JSON.parse(row.preferences_json) as EnhancementPreferences;
  } catch {
    return { ...DEFAULT_ENHANCEMENT_PREFERENCES };
  }
}

/**
 * Persist the given enhancement preferences.
 */
export function saveEnhancementPreferences(prefs: EnhancementPreferences): void {
  db.prepare(`
    UPDATE enhancement_preferences
    SET preferences_json = ?, updated_at = datetime('now')
    WHERE id = 1
  `).run(JSON.stringify(prefs));
}

export default db;
