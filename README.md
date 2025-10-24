# JELU · Politico Pro (Italia)

Dashboard statica (GitHub Pages) per monitorare **disegni di legge** e consultare **profili dei senatori** (XIX Legislatura).

**Live data** via:
- SPARQL endpoint del Senato: `https://dati.senato.it/sparql`
- Feed RSS “Ultimi Atti”: `https://www.senato.it/static/bgt/UltimiAtti/feedDDL.xml`

> Se CORS impedisce le chiamate dirette dal browser, il progetto include una **GitHub Action** che scarica e materializza i dati in `/data/` su base programmata.

## Deploy rapido (GitHub Pages)

1. Crea un nuovo repo e carica questa cartella come branch `main`.
2. Imposta **Settings → Pages → Deploy from a branch → Branch: main / /root**.
3. Apri l'URL pubblicato. Fatto.

## Aggiornamento automatico dati

Il workflow `update-data.yml`:
- Interroga l'endpoint SPARQL per l'elenco dei senatori (nome, gruppo, regione, foto).
- Scarica e compatta il feed RSS “Ultimi Atti” in JSON.
- Scrive/aggiorna `data/senators.json` e `data/bills.json`, effettua commit.

Se l'endpoint non consente CORS dal browser, la UI userà i file JSON materializzati dall'action.

## Struttura

```
/
├─ index.html           # SPA leggera, Tailwind CDN
├─ assets/
│  ├─ app.js            # bootstrap UI
│  ├─ senateApi.js      # fetch SPARQL + fallback
│  ├─ rss.js            # feed DDL
│  └─ utils.js
├─ data/
│  ├─ senators.sample.json
│  └─ README.md
└─ .github/workflows/update-data.yml
```

## Fonti e licenze

- Dati: [dati.senato.it](https://dati.senato.it/) — licenza **CC BY 3.0**.
- Feed DDL: [senato.it — Ultimi Atti](https://www.senato.it/static/bgt/UltimiAtti/feedDDL.xml).

© 2025 JELU Consulting — uso interno e demo PA.
