# Easy Meta Ads — Project Context

> Incolla questo file in qualsiasi nuova sessione Claude per ripristinare immediatamente il contesto completo del progetto.

## ⚠ Critical Build Constraints

1. Questo è un progetto **standalone** in `easy-meta-ads/` — non toccare il boilerplate Next.js nella root
2. Mai usare Lorem Ipsum o testo placeholder in schermate consegnabili
3. Ogni schermata con liste deve avere un empty state implementato, non un box vuoto
4. Il primo build deve essere visivamente completo — nessuna sezione non stilizzata
5. Non usare componenti shadcn/ui — questo progetto usa CSS custom con palette Meta

---

## What This App Does

Easy Meta Ads è uno strumento locale per uso personale che velocizza la creazione e il caricamento di ads su Meta (Facebook/Instagram) tramite la Meta Marketing API, eliminando la necessità di usare l'Ads Manager per ogni ad.

## Users & Roles

Singolo utente, uso personale. Nessun sistema di autenticazione multi-utente. Le credenziali Meta API vengono inserite una volta nella schermata di setup.

## Authentication

Nessun login tradizionale. Schermata di setup al primo avvio con: Access Token, Ad Account ID, App ID, App Secret, Page ID. Credenziali salvate in `.env` lato server. Finché non configurate, l'app mostra solo la schermata di setup.

## Key Screens

### Setup (primo avvio)
- Layout: centrato, max-w-md, sfondo grigio chiaro (#F0F2F5)
- Primary element: form credenziali Meta API con 5 campi, pulsante "Testa connessione"
- Feedback connessione: badge verde "Connesso come {account_name}" o messaggio errore rosso inline
- Dopo configurazione riuscita: redirect automatico alla schermata Main

### Main (shell principale)
- Layout: sidebar fissa 240px sinistra + main panel scrollabile destra
- Sidebar: logo "Easy Meta Ads" in alto, lista campagne collassabili (click → adset figli), link "Storico Ads" in fondo
- Main panel: breadcrumb `Campagna > Adset > Nuova Ad` in cima, poi form creazione ad
- Empty state (nessun adset selezionato): illustrazione semplice + testo "Seleziona un adset dalla sidebar per iniziare"
- Loading state: skeleton shimmer in sidebar e nel pannello

### Ad Creation Form (nel main panel)
- Selector formato in cima: tab/pill buttons (Immagine | Video | Carosello | Collection)
- Campi comuni: nome ad, primary text (con pulsante "+ Aggiungi variante"), headline, descrizione
- CTA dropdown: tutti i tipi Meta
- URL destinazione + UTM builder espandibile
- Upload media: zona drag&drop con preview
- Sezione Advantage+ collassabile: tutti i toggle OFF di default
- Pulsanti in fondo: "Pubblica" (blu pieno) + "Salva bozza" (bordo grigio) + "Esporta JSON/CSV" (link)
- Modal di conferma prima di pubblicare

### History
- Layout: full-width nel main panel
- Tabella: data, nome ad, campagna, adset, formato, status (badge colorato)
- Filtro per status in cima
- Pulsanti: "Esporta CSV" + "Esporta JSON" + "Elimina tutti" (con conferma)
- Empty state: testo "Nessuna ad creata ancora"

## Core Features

1. **Configurazione credenziali Meta API** — form di setup, test connessione, salvataggio in `.env`
2. **Navigazione campagne → adset** — sidebar con albero campagne/adset, fetch da Meta API
3. **Creazione ad (tutti i formati)** — form completo image/video/carousel/collection con tutti i campi Meta
4. **Advantage+ enhancements OFF di default** — pannello espandibile, flag espliciti nell'API call, preferenze salvate
5. **Pubblicazione diretta + bozza** — POST su Meta API con modal di conferma
6. **Batch upload CSV/JSON** — carica più ads in sequenza con report risultati
7. **Duplica ad esistente** — clona dati nel form per modifica e ripubblicazione
8. **Export JSON/CSV** — struttura ad pronta per caricamento manuale
9. **Storico locale** — SQLite log di tutte le ads create, con export

## Design System

**Layout**: sidebar fissa 240px + main panel scrollabile · ottimizzato solo desktop
**Density**: bilanciato — simile a Meta Ads Manager
**Accent color**: #0866FF (blu Meta) · **Mode**: solo light mode
**Background**: #FFFFFF (main) · #F0F2F5 (sidebar, secondary areas)
**Text**: #1C1E21 (primario) · #65676B (secondario)
**Borders**: #DADDE1 · **Border radius**: standard (4-8px)
**Card shadow**: `box-shadow: 0 1px 2px rgba(0,0,0,0.1)`
**Typography**: system-ui, -apple-system, "Segoe UI", Roboto — identico a Meta
**Reference app**: Meta Ads Manager — emulare il look&feel preciso

### Component Conventions
- **Forms**: inline nel main panel, nessun modal per la creazione principale
- **Confirmation dialogs**: solo per pubblicazione e azioni distruttive (elimina storico)
- **Loading states**: skeleton shimmer animati (non spinner)
- **Notifications**: react-hot-toast, posizione bottom-right, per ogni operazione API
- **Tables**: paginate (50 righe), azioni inline
- **Status badges**: ACTIVE=verde (#31A24C), PAUSED=grigio (#65676B), DRAFT=arancione, ERROR=rosso (#F02849)
- **Toggles**: stile Meta — pill con sfondo blu quando ON, grigio quando OFF
- **Buttons**: primario=blu pieno, secondario=bordo grigio, distruttivo=rosso

## Integrations

Meta Marketing API v21.0

## Tech Stack

React 18 + Vite 5 (frontend) · Node.js 20 + Express 4 (backend locale, porta 3001) · TypeScript · SQLite via better-sqlite3 · TanStack Query · react-hot-toast · multer (upload file) · axios (chiamate Meta API)

---

## Context for Claude

Questo è un progetto **standalone** — NON è dentro il boilerplate Next.js, è nella cartella `easy-meta-ads/` con il proprio `package.json`.

- Il server Express gira su porta 3001 (`cd easy-meta-ads/server && npm run dev`)
- Il client Vite gira su porta 5173 con proxy `/api` → `localhost:3001` (`cd easy-meta-ads/client && npm run dev`)
- SQLite database: `easy-meta-ads/server/data/easy-meta-ads.db`
- Credenziali: `easy-meta-ads/.env` (gitignored)
- Nessun shadcn/ui — CSS custom con variabili CSS (palette Meta)
- Nessun cloud, nessun deploy, tutto locale

## Spec Location

`specs/easy-meta-ads/`
- `requirements.md` — requisiti completi
- `implementation-plan.md` — piano a fasi con task e wave
- `decisions.md` — decisioni architetturali
- `research-notes.md` — note su Meta Marketing API e codebase
- `action-required.md` — cosa fare prima di avviare (credenziali Meta)
