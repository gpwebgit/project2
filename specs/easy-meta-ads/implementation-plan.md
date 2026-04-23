# Implementation Plan: Easy Meta Ads

## Overview

Progetto standalone nella cartella `easy-meta-ads/` con due sottoservizi: `client/` (Vite + React + TypeScript) e `server/` (Node.js + Express + TypeScript). Il server gira su porta 3001 e serve le API; il client gira su porta 5173 con proxy Vite verso il server. SQLite per storico locale. Nessun cloud, nessun auth multi-utente.

Struttura finale:
```
easy-meta-ads/
├── client/           # Vite + React
├── server/           # Express + SQLite
├── .env              # credenziali (gitignored)
├── .env.example
└── README.md
```

---

## Phase 1: Project Setup + Backend [L] [feature: meta-api-integration]

Setup del progetto, Express server, Meta API client, endpoint campagne/adset/ads esistenti, SQLite.

### Tasks

- [x] [wave:1] Crea struttura cartelle `easy-meta-ads/server/` con `package.json`, `tsconfig.json`, `src/index.ts`
- [x] [wave:1] Crea struttura cartelle `easy-meta-ads/client/` con `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`
- [x] [wave:1] Crea `easy-meta-ads/.env.example` e `easy-meta-ads/.gitignore`
- [x] [wave:2] Implementa Express app (`server/src/index.ts`): CORS, JSON body parser, dotenv, routes mounting (blocked by: wave:1)
- [x] [wave:2] Implementa Meta API client (`server/src/lib/meta.ts`): wrapper axios con base URL `https://graph.facebook.com/v21.0`, auth header, error handling (blocked by: wave:1)
- [x] [wave:2] Implementa SQLite setup (`server/src/lib/db.ts`): tabelle `ad_history` e `enhancement_preferences` (blocked by: wave:1)
- [x] [wave:3] Implementa route `/api/auth/test` (POST): verifica credenziali Meta, risponde con account info (blocked by: wave:2)
- [x] [wave:3] Implementa route `/api/auth/credentials` (GET/POST): legge/salva credenziali in `.env` (blocked by: wave:2)
- [x] [wave:3] Implementa route `/api/campaigns` (GET): fetch campagne attive/in pausa dall'account Meta (blocked by: wave:2)
- [x] [wave:3] Implementa route `/api/campaigns/:campaignId/adsets` (GET): fetch adset figli (blocked by: wave:2)
- [x] [wave:3] Implementa route `/api/ads` (GET): fetch ads esistenti dall'account (per duplicazione) (blocked by: wave:2)
- [x] [wave:3] Implementa route `/api/history` (GET/DELETE): legge/cancella storico da SQLite (blocked by: wave:2)

### Technical Details

**Server dependencies:**
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "axios": "^1.6.0",
    "better-sqlite3": "^9.4.3",
    "multer": "^1.4.5-lts.1",
    "form-data": "^4.0.0"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/better-sqlite3": "^7.6.8",
    "@types/multer": "^1.4.11",
    "@types/node": "^20.11.0",
    "tsx": "^4.7.0",
    "nodemon": "^3.0.3"
  },
  "scripts": {
    "dev": "nodemon --exec tsx src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
```

**SQLite schema:**
```sql
CREATE TABLE IF NOT EXISTS ad_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  ad_name TEXT NOT NULL,
  ad_id TEXT,
  adset_id TEXT NOT NULL,
  adset_name TEXT,
  campaign_name TEXT,
  format TEXT NOT NULL,
  status TEXT NOT NULL,
  payload_json TEXT
);

CREATE TABLE IF NOT EXISTS enhancement_preferences (
  id INTEGER PRIMARY KEY DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  preferences_json TEXT NOT NULL DEFAULT '{}'
);
```

**Meta API client pattern:**
```typescript
// server/src/lib/meta.ts
import axios from 'axios';

const BASE_URL = 'https://graph.facebook.com/v21.0';

export function createMetaClient(accessToken: string) {
  return axios.create({
    baseURL: BASE_URL,
    params: { access_token: accessToken }
  });
}
```

**Campaigns endpoint:**
```
GET https://graph.facebook.com/v21.0/{ad_account_id}/campaigns
?fields=id,name,status,objective
&effective_status=["ACTIVE","PAUSED"]
&access_token={token}
```

**Adsets endpoint:**
```
GET https://graph.facebook.com/v21.0/{campaign_id}/adsets
?fields=id,name,status,campaign_id,targeting
&access_token={token}
```

**Env file structure:**
```
META_ACCESS_TOKEN=
META_AD_ACCOUNT_ID=act_XXXXXXXXXX
META_APP_ID=
META_APP_SECRET=
PORT=3001
```

**SQLite db path:** `server/data/easy-meta-ads.db`

### Files to Read

- `easy-meta-ads/server/package.json`
- `easy-meta-ads/server/src/index.ts`
- `easy-meta-ads/server/src/lib/meta.ts`
- `easy-meta-ads/server/src/lib/db.ts`

---

## Phase 2: Frontend Shell + Navigation [L] [feature: ui-shell] (blocked by: Phase 1)

Shell React con sidebar, palette Meta, breadcrumb, schermata setup, skeleton loading, toast.

### Tasks

- [x] [wave:1] Setup Vite React TypeScript con client dependencies
- [x] [wave:1] Crea `client/src/index.css` con palette Meta (CSS variables) e reset base
- [x] [wave:2] Crea componente `AppShell.tsx`: layout sidebar fissa sinistra (240px) + main panel destra (blocked by: wave:1)
- [x] [wave:2] Crea componente `Sidebar.tsx`: lista campagne collassabili → adset figli, loading skeleton, empty state (blocked by: wave:1)
- [x] [wave:2] Crea componente `Breadcrumb.tsx`: mostra `Campagna > Adset > Nuova Ad` (blocked by: wave:1)
- [x] [wave:2] Crea pagina `SetupPage.tsx`: form credenziali con test connessione (blocked by: wave:1)
- [x] [wave:2] Crea API client `client/src/lib/api.ts`: wrapper fetch verso Express locale (blocked by: wave:1)
- [x] [wave:2] Crea `client/src/lib/types.ts`: TypeScript interfaces per Campaign, Adset, Ad, AdHistory (blocked by: wave:1)
- [x] [wave:3] Integra TanStack Query per fetch campagne/adset con loading skeletons (blocked by: wave:2)
- [x] [wave:3] Integra react-hot-toast con posizione bottom-right e stile Meta (blocked by: wave:2)
- [x] [wave:3] Routing: `App.tsx` mostra SetupPage se credenziali assenti, altrimenti AppShell (blocked by: wave:2)

### Technical Details

**Client dependencies:**
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@tanstack/react-query": "^5.17.0",
    "react-hot-toast": "^2.4.1",
    "react-router-dom": "^6.21.1",
    "lucide-react": "^0.309.0"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/react": "^18.2.47",
    "@types/react-dom": "^18.2.18",
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.11"
  },
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}
```

**Vite config con proxy:**
```typescript
// client/vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
})
```

**CSS Variables Meta palette:**
```css
:root {
  --color-bg: #FFFFFF;
  --color-bg-secondary: #F0F2F5;
  --color-accent: #0866FF;
  --color-accent-hover: #0757DB;
  --color-text-primary: #1C1E21;
  --color-text-secondary: #65676B;
  --color-border: #DADDE1;
  --color-success: #31A24C;
  --color-error: #F02849;
  --color-card-shadow: 0 1px 2px rgba(0,0,0,0.1);
  --font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --sidebar-width: 240px;
}
```

**Sidebar structure:**
- Header con logo "Easy Meta Ads" e icona settings
- Lista campagne: nome + badge status (ACTIVE=verde, PAUSED=grigio)
- Campagna espandibile: mostra adset figli con indentazione
- Adset selezionato: bordo sinistro blu, sfondo leggermente blu
- Footer: link "Storico Ads"

**Loading skeleton:** div animati con `background: linear-gradient(90deg, #F0F2F5 25%, #E4E6E9 50%, #F0F2F5 75%)` + animazione CSS shimmer

### Files to Read

- `easy-meta-ads/client/src/index.css`
- `easy-meta-ads/client/src/App.tsx`
- `easy-meta-ads/client/src/components/AppShell.tsx`
- `easy-meta-ads/client/src/components/Sidebar.tsx`
- `easy-meta-ads/client/src/lib/api.ts`

---

## Phase 3: Ad Creation Form [L] [feature: ad-creation] (blocked by: Phase 2)

Form completo per tutti i formati ad, Advantage+ panel, UTM builder, media upload, pubblicazione.

### Tasks

- [x] [wave:1] Crea componente `AdForm.tsx`: container principale con selector formato (IMAGE/VIDEO/CAROUSEL/COLLECTION)
- [x] [wave:1] Crea componente `CommonFields.tsx`: nome ad, primary text (multi-variante), headline, descrizione, CTA dropdown, destination URL
- [x] [wave:1] Crea componente `UtmBuilder.tsx`: campi utm_source, utm_medium, utm_campaign, utm_content, utm_term + preview URL finale
- [x] [wave:2] Crea componente `MediaUpload.tsx`: drag&drop + click, preview immagine/video, indicatore progresso upload (blocked by: wave:1)
- [x] [wave:2] Crea componente `ImageAdForm.tsx`: extends CommonFields + MediaUpload singola immagine (blocked by: wave:1)
- [x] [wave:2] Crea componente `VideoAdForm.tsx`: extends CommonFields + MediaUpload video + toggle "add music" (blocked by: wave:1)
- [x] [wave:2] Crea componente `CarouselAdForm.tsx`: lista card dinamiche (aggiungi/rimuovi), ogni card ha immagine/video + titolo + URL (blocked by: wave:1)
- [x] [wave:2] Crea componente `CollectionAdForm.tsx`: immagine/video cover + 3-4 immagini prodotto + titolo + URL (blocked by: wave:1)
- [x] [wave:2] Crea componente `AdvantagePlusPanel.tsx`: sezione collassabile con tutti i toggle OFF di default (blocked by: wave:1)
- [x] [wave:3] Implementa route server `/api/media/upload` (POST): riceve file con multer, carica su Meta (/adimages o /advideos), ritorna hash/video_id (blocked by: wave:2)
- [x] [wave:3] Implementa route server `/api/ads/create` (POST): assembla payload creative + ad, pubblica o crea come bozza, salva in storico (blocked by: wave:2)
- [x] [wave:3] Crea componente `PublishModal.tsx`: riepilogo ad prima di pubblicare (nome, formato, adset, enhancements status), bottoni "Pubblica" / "Salva bozza" / "Annulla" (blocked by: wave:2)
- [ ] [wave:4] Carica preferenze enhancements al mount, salva al submit via `PATCH /api/enhancement-preferences` (blocked by: wave:3)

### Technical Details

**CTA options completo:**
```typescript
export const CTA_OPTIONS = [
  'LEARN_MORE', 'SHOP_NOW', 'SIGN_UP', 'BOOK_NOW', 'CONTACT_US',
  'DOWNLOAD', 'GET_OFFER', 'GET_QUOTE', 'INSTALL_MOBILE_APP',
  'LISTEN_MUSIC', 'OPEN_LINK', 'ORDER_NOW', 'PLAY_GAME',
  'REQUEST_TIME', 'SEE_MENU', 'SEND_MESSAGE', 'SUBSCRIBE',
  'WATCH_MORE', 'GET_DIRECTIONS', 'MESSAGE_PAGE', 'CALL_NOW'
];
```

**Advantage+ enhancements — disabilitazione API:**
```typescript
// In POST /adcreatives payload:
degrees_of_freedom_spec: {
  creative_features_spec: {
    standard_enhancements: { enroll_status: "OPT_OUT" },
    image_enhancement: { enroll_status: "OPT_OUT" },
    image_cropping: { enroll_status: "OPT_OUT" },
    music: { enroll_status: "OPT_OUT" },
    image_animation: { enroll_status: "OPT_OUT" },
    text_optimizations: { enroll_status: "OPT_OUT" },
    advantage_plus_creative: { enroll_status: "OPT_OUT" }
  }
}
```

**Image upload a Meta:**
```
POST https://graph.facebook.com/v21.0/{ad_account_id}/adimages
Content-Type: multipart/form-data
{ filename: <file bytes> }
→ risposta: { images: { filename: { hash: "...", url: "..." } } }
```

**Video upload a Meta:**
```
POST https://graph.facebook.com/v21.0/{ad_account_id}/advideos
Content-Type: multipart/form-data
{ source: <file bytes>, title: "..." }
→ risposta: { id: "video_id" }
```

**Ad creative payload (single image):**
```typescript
{
  name: adName,
  object_story_spec: {
    page_id: pageId,  // necessario: prendere dalla config
    link_data: {
      image_hash: imageHash,
      link: destinationUrl,
      message: primaryText,
      name: headline,
      description: description,
      call_to_action: { type: ctaValue }
    }
  },
  degrees_of_freedom_spec: { /* tutti OPT_OUT */ }
}
```

**Ad payload:**
```typescript
{
  name: adName,
  adset_id: adsetId,
  creative: { creative_id: creativeId },
  status: 'ACTIVE' | 'PAUSED'
}
```

**Multi-variante primary text:**
- Array di stringhe (fino a 5 varianti)
- Nella UI: campo testo principale + pulsante "+ Aggiungi variante"
- Nell'API: `asset_feed_spec.bodies` (array di { text: "..." })

**Page ID:** deve essere recuperato dall'account. Aggiungere alla config credenziali.

**Endpoint preferenze enhancements:**
```
GET /api/enhancement-preferences → { preferences: {...} }
PATCH /api/enhancement-preferences → salva in SQLite enhancement_preferences
```

### Files to Read

- `easy-meta-ads/client/src/components/AdForm.tsx`
- `easy-meta-ads/client/src/components/AdvantagePlusPanel.tsx`
- `easy-meta-ads/server/src/routes/ads.ts`
- `easy-meta-ads/server/src/lib/meta.ts`

---

## Phase 4: Batch Upload + Duplicate [M] [feature: batch-operations] (blocked by: Phase 3)

Caricamento batch da CSV/JSON e duplicazione di ads esistenti.

### Tasks

- [ ] [wave:1] Implementa route server `/api/ads/batch` (POST): riceve array di ad definitions, le crea in sequenza, ritorna report per-ad
- [ ] [wave:1] Implementa route server `/api/ads/:adId` (GET): fetch dati ad esistente da Meta per duplicazione
- [ ] [wave:2] Crea pagina/modale `BatchUploadPage.tsx`: drag&drop CSV/JSON, parser, preview tabella ads, pulsante "Pubblica tutte", progress bar, report risultati (blocked by: wave:1)
- [ ] [wave:2] Crea funzione `duplicateAd`: bottone "Duplica" nella sidebar ads esistenti o nella history, prefilla AdForm (blocked by: wave:1)

### Technical Details

**CSV format atteso:**
```csv
name,format,primaryText,headline,description,cta,destinationUrl,mediaPath,adsetId
"Test ad","IMAGE","Testo principale","Headline","Descrizione","LEARN_MORE","https://...","./media/img.jpg","adset_id"
```

**JSON format atteso:**
```json
[
  {
    "name": "Test ad",
    "format": "IMAGE",
    "primaryText": "Testo principale",
    "headline": "Headline",
    "description": "Descrizione",
    "cta": "LEARN_MORE",
    "destinationUrl": "https://...",
    "mediaPath": "./media/img.jpg",
    "adsetId": "adset_id"
  }
]
```

**Batch processing:** esegui in sequenza (non parallelo) per evitare rate limiting Meta API. Delay 500ms tra ogni richiesta.

**Duplicate ad flow:**
1. GET `/{ad_id}?fields=name,creative,adset_id,status`
2. GET `/{creative_id}?fields=object_story_spec,degrees_of_freedom_spec`
3. Prefilla AdForm con i dati recuperati

### Files to Read

- `easy-meta-ads/server/src/routes/ads.ts`
- `easy-meta-ads/client/src/components/AdForm.tsx`

---

## Phase 5: History + Export [M] [feature: ad-history] (blocked by: Phase 3)

Pagina storico ads, export JSON/CSV, pulizia storico.

### Tasks

- [ ] [wave:1] Crea pagina `HistoryPage.tsx`: tabella con colonne data, nome ad, campagna, adset, formato, status. Filtro per status. Paginazione (50 righe).
- [ ] [wave:1] Implementa route server `/api/history/export` (GET): query param `format=json|csv`, ritorna file scaricabile
- [ ] [wave:2] Aggiungi bottone "Esporta JSON" e "Esporta CSV" nella HistoryPage (blocked by: wave:1)
- [ ] [wave:2] Aggiungi pulsante "Elimina tutti" con conferma nella HistoryPage (blocked by: wave:1)
- [ ] [wave:2] Aggiungi route server `/api/ads/export-single` (POST): esporta struttura di una singola ad in JSON/CSV (blocked by: wave:1)
- [ ] [wave:2] Nella AdForm, dopo pubblicazione riuscita, aggiungi pulsante "Esporta questa ad" (blocked by: wave:1)

### Technical Details

**CSV export headers:**
```
created_at,ad_name,ad_id,adset_id,adset_name,campaign_name,format,status
```

**History table query:**
```sql
SELECT * FROM ad_history ORDER BY created_at DESC LIMIT 50 OFFSET ?;
```

**Export endpoint:**
```typescript
// /api/history/export?format=csv
res.setHeader('Content-Disposition', 'attachment; filename="easy-meta-ads-history.csv"');
res.setHeader('Content-Type', 'text/csv');
```

### Files to Read

- `easy-meta-ads/server/src/lib/db.ts`
- `easy-meta-ads/client/src/pages/HistoryPage.tsx`

---

## Phase 6: README + Cleanup [S] [feature: documentation]

README aggiornato, istruzioni di avvio, note sui permessi Meta API.

### Tasks

- [ ] [wave:1] Scrivi `easy-meta-ads/README.md` con istruzioni complete: prerequisiti, installazione, avvio, variabili d'ambiente, permessi Meta API richiesti
- [ ] [wave:1] Aggiorna `CLAUDE.md` header del progetto boilerplate per indicare che contiene easy-meta-ads come subprogetto
