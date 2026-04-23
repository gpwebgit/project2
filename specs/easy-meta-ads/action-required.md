# Action Required: Easy Meta Ads

## Before you start building

Hai bisogno di credenziali Meta API prima che il codice possa funzionare. Ecco cosa fare:

- [ ] **Crea una Meta App (se non ne hai già una)** — Vai su [developers.facebook.com](https://developers.facebook.com) → "My Apps" → "Create App". Scegli il tipo "Business". Annotati l'**App ID** e l'**App Secret** dalla pagina "Settings > Basic".

- [ ] **Ottieni un Access Token con i permessi giusti** — Nella tua Meta App, vai su "Tools > Graph API Explorer". Clicca "Generate Access Token" e seleziona questi permessi:
  - `ads_management` — per creare e pubblicare ads
  - `ads_read` — per leggere campagne e adset
  - `pages_read_engagement` — per accedere alla tua Pagina Facebook
  Copia il token generato. **Nota**: i token del Graph API Explorer scadono in poche ore. Per uso prolungato, genera un token di lunga durata (Long-Lived Token) o usa un System User Token dalla Business Manager.

- [ ] **Trova il tuo Ad Account ID** — Vai su [business.facebook.com/adsmanager](https://business.facebook.com/adsmanager). L'Ad Account ID è il numero che appare nell'URL o nel selettore account in alto a sinistra, nel formato `act_XXXXXXXXXX`.

- [ ] **Trova il tuo Page ID** — Vai sulla tua Pagina Facebook, poi "Informazioni" → scorri fino a trovare "ID pagina". Oppure vai su [developers.facebook.com/tools/explorer](https://developers.facebook.com/tools/explorer) e fai una query su `/me/accounts` per vedere tutte le tue pagine.

Queste 4 informazioni (App ID, App Secret, Access Token, Ad Account ID + Page ID) le inserirai direttamente nell'app al primo avvio — non devi modificare nessun file manualmente.

## After deploying

N/A — questa app gira solo in locale, non ha bisogno di deploy.
