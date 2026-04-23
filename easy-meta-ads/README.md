# Easy Meta Ads

Strumento locale per creare e pubblicare ads su Meta (Facebook/Instagram) tramite la Meta Marketing API, senza passare dall'Ads Manager.

## Prerequisiti

- Node.js 18 o superiore ([scarica qui](https://nodejs.org))
- Un account Meta Developer con una App configurata

## Installazione

1. Apri il terminale e vai nella cartella del progetto:
   ```bash
   cd easy-meta-ads
   ```

2. Installa le dipendenze del server:
   ```bash
   cd server && npm install && cd ..
   ```

3. Installa le dipendenze del client:
   ```bash
   cd client && npm install && cd ..
   ```

4. Copia il file di configurazione:
   ```bash
   cp .env.example .env
   ```
   Poi apri `.env` e inserisci le tue credenziali Meta API.

## Avvio

Apri **due** finestre del terminale:

**Finestra 1 — Server:**
```bash
cd easy-meta-ads/server && npm run dev
```

**Finestra 2 — Client:**
```bash
cd easy-meta-ads/client && npm run dev
```

Poi apri il browser su [http://localhost:5173](http://localhost:5173)

## Credenziali Meta API richieste

| Campo | Dove trovarlo |
|-------|---------------|
| Access Token | [Graph API Explorer](https://developers.facebook.com/tools/explorer/) → Generate Token |
| Ad Account ID | Meta Ads Manager → URL o selettore account (formato: `act_XXXXXXXXXX`) |
| App ID | [developers.facebook.com](https://developers.facebook.com) → La tua App → Settings > Basic |
| App Secret | Stessa pagina dell'App ID |
| Page ID | Pagina Facebook → Informazioni → ID pagina |

**Permessi necessari sul token:** `ads_management`, `ads_read`, `pages_read_engagement`

## Tech Stack

- Frontend: React 18 + Vite 5 + TypeScript
- Backend: Node.js + Express 4 + TypeScript
- Database locale: SQLite (better-sqlite3)
- API: Meta Marketing API v21.0
