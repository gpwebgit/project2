# Architecture Decisions: Easy Meta Ads

## Progetto standalone vs dentro il boilerplate Next.js

**Context**: Il repo esistente è un boilerplate Next.js 16 con PostgreSQL e Better Auth — stack molto diverso da quello richiesto (Vite + Express).
**Decision**: Progetto completamente standalone nella cartella `easy-meta-ads/` con proprio `package.json`, `node_modules`, e script di avvio indipendenti.
**Alternatives considered**: Adattare il boilerplate Next.js (API routes invece di Express, SQLite via Drizzle) — scartato perché introduce overhead inutile per uno strumento personale locale, e perché l'utente ha specificato uno stack preciso.

## SQLite invece di file JSON per lo storico

**Context**: Storico ads locale, nessun cloud.
**Decision**: SQLite via `better-sqlite3` — query semplici, nessun server da avviare, file singolo `.db`, export CSV/JSON facile.
**Alternatives considered**: File JSON — scartato perché non scalabile con molte ads e non supporta query/filtri efficienti.

## Meta API v21.0

**Context**: L'utente ha chiesto la "versione più recente stabile".
**Decision**: Meta Marketing API v21.0 (stabile, non deprecata al momento della scrittura).
**Alternatives considered**: v20.0 o v22.0 — v21.0 è il punto di equilibrio tra stabilità e funzionalità aggiornate.

## Advantage+ enhancements: OPT_OUT esplicito

**Context**: Meta attiva automaticamente alcuni enhancements se non vengono passati i flag espliciti.
**Decision**: Ogni chiamata API include `degrees_of_freedom_spec` con tutti i `enroll_status: "OPT_OUT"` espliciti, anche quando l'utente non ha modificato le impostazioni default.
**Alternatives considered**: Affidarsi ai default Meta — scartato perché il comportamento Meta cambia nel tempo e potrebbe attivare enhancements indesiderati.

## Page ID come campo di configurazione obbligatorio

**Context**: La Meta Marketing API richiede un Page ID per creare ad creatives (il `page_id` nell'`object_story_spec`).
**Decision**: Aggiunto come campo obbligatorio nella schermata di setup credenziali, insieme ad Access Token, Ad Account ID, App ID, App Secret.
**Alternatives considered**: Fetch automatico della prima pagina disponibile — scartato perché un account può avere più pagine e la scelta deve essere esplicita dell'utente.

## Batch processing sequenziale con delay

**Context**: Il batch upload deve creare più ads in sequenza.
**Decision**: Esecuzione sequenziale con 500ms di delay tra ogni richiesta per rispettare i rate limit Meta (200 calls/hour per la maggior parte degli endpoint).
**Alternatives considered**: Parallel requests — scartato per rischio di rate limiting. Webhooks — non necessari per uno strumento locale.

## Vite proxy verso Express

**Context**: Client React su porta 5173, server Express su porta 3001. Servono chiamate `/api/*` dal frontend.
**Decision**: Vite dev server proxies `/api` requests verso `http://localhost:3001` — nessun CORS da gestire in sviluppo, URL relativi nel client.
**Alternatives considered**: CORS configurato manualmente — funziona ma più verboso e soggetto a errori di configurazione.
