# Easy Meta Ads

## Summary

Easy Meta Ads è uno strumento locale per uso personale che permette di creare e pubblicare ads su Meta (Facebook/Instagram) tramite la Meta Marketing API, senza dover usare l'Ads Manager. L'app si occupa esclusivamente del livello ad (creatività), assumendo che campagne e adset siano già stati creati su Meta Ads Manager.

## Users

Singolo utente (uso personale). Nessun sistema di autenticazione multi-utente. Le credenziali Meta API vengono inserite una sola volta e salvate in `.env`.

## Auth

Nessun login tradizionale. Al primo avvio l'utente inserisce:
- Meta Access Token
- Ad Account ID (formato: `act_XXXXXXXXXX`)
- App ID
- App Secret

Queste credenziali vengono salvate nel file `.env` lato server e testate con una chiamata API di verifica. Finché le credenziali non sono configurate, l'app mostra una schermata di setup.

## Core Features

1. **Configurazione credenziali Meta API** — Form di setup per inserire Access Token, Ad Account ID, App ID, App Secret. Test di connessione con feedback visivo (successo/errore). Credenziali salvate in `.env` lato server.

2. **Navigazione campagne → adset** — Sidebar sinistra mostra le campagne dell'account (attive e in pausa). Clic su una campagna espande gli adset figli. Clic su un adset apre il form di creazione ad nel pannello principale.

3. **Creazione ad (tutti i formati)** — Form completo per creare ads nei formati:
   - Immagine statica (single image)
   - Video
   - Carosello (più card, ognuna con immagine/video + titolo + URL)
   - Collection
   Campi: nome ad, primary text (con supporto multi-variante), headline, descrizione, CTA (dropdown con tutte le opzioni Meta), URL destinazione, parametri UTM, upload media con preview.

4. **Advantage+ Enhancements (tutti OFF di default)** — Pannello espandibile "Personalizza enhancements" con toggle per ogni enhancement:
   - Creatività: image enhancement, image expansion, add music (solo video), image to video, AI text overlay
   - Testo: primary text optimization, headline automatica, descrizione automatica
   - Destination: Advantage+ destination
   Passaggio esplicito dei flag di disattivazione nell'API call. Preferenze salvate localmente.

5. **Pubblicazione + Bozza** — Pubblicazione diretta via Meta Marketing API (POST /adcreatives + POST /ads). Salvataggio come bozza (PAUSED status). Modale di conferma prima di pubblicare.

6. **Batch upload** — Caricamento di un file CSV o JSON con più ads definite. Preview delle ads prima di pubblicare. Pubblicazione di tutte le ads in sequenza con report risultati.

7. **Duplica & modifica** — Selezione di un'ad esistente dall'account, clonazione dei dati nel form, modifica e ripubblicazione.

8. **Export JSON/CSV** — Esporta la struttura dell'ad pronta per caricamento manuale (alternativa alla pubblicazione diretta).

9. **Storico ads** — Log locale SQLite delle ads create con questo tool: data, nome, adset, formato, status. Pagina dedicata con tabella. Export dello storico in CSV.

## Data Model

**Locale (SQLite):**
- `ad_history`: id, created_at, ad_name, ad_id (Meta), adset_id, adset_name, campaign_name, format, status, payload_json
- `enhancement_preferences`: id, updated_at, preferences_json (preferenze toggle enhancements)

**File system:**
- `.env`: credenziali Meta API
- `data/uploads/`: file media temporanei (pre-upload su Meta)

**Remoto (Meta):**
- Campagne, adset, ad creative, ads — letti e scritti via Meta Marketing API v21.0

## Key Screens

- **Setup** — schermata di configurazione credenziali (mostrata finché `.env` non è configurato)
- **Main** — shell principale: sidebar campagne/adset + pannello form creazione ad
- **History** — tabella storico ads create, con export CSV

## Design Direction

Interfaccia ispirata direttamente a Meta Ads Manager. Palette: bianco (#FFFFFF) e grigio (#F0F2F5) come sfondo, blu Meta (#0866FF) per elementi interattivi, testo #1C1E21 e #65676B, bordi #DADDE1. Font: system-ui stack (identico a Meta). Layout a pannelli affiancati: sidebar fissa sinistra + pannello principale scrollabile destra. Card con box-shadow leggera. Badge di stato colorati. Toast in basso a destra. Ottimizzato solo per desktop.

## AI Integration

Nessuna.

## Error Handling

- Credenziali non valide: errore inline con messaggio specifico dall'API Meta
- Campagne/adset non caricati: messaggio di errore con retry button
- Upload media fallito: toast errore con dettaglio
- Pubblicazione ad fallita: modale con errore dettagliato dall'API Meta, ad non pubblicata
- Batch upload: report per-ad (successo/fallimento) al termine del batch
- Empty state campagne: messaggio "Nessuna campagna trovata" con istruzioni

## Acceptance Criteria

- [ ] Le credenziali Meta API vengono salvate e testate con feedback visivo
- [ ] La sidebar mostra correttamente campagne → adset dell'account
- [ ] Si può creare e pubblicare un'ad immagine, video, carosello e collection
- [ ] Tutti gli Advantage+ enhancements sono OFF di default nella chiamata API
- [ ] Le preferenze enhancements vengono ricordate per le ads successive
- [ ] Il batch upload processa correttamente un file CSV/JSON con più ads
- [ ] La funzione "Duplica" prefilla il form con i dati dell'ad selezionata
- [ ] L'export produce un file JSON/CSV valido
- [ ] Lo storico mostra tutte le ads create con questo tool
- [ ] L'app funziona completamente in locale senza dipendenze cloud
