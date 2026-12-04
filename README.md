# prove

Sito ufficiale di **QALVIO Labs** — _Designed to evolve._

## Stack

- [Next.js](https://nextjs.org) 16 (App Router) · React 19 · TypeScript 5.9 (strict)
- Tailwind CSS 4 (configurazione CSS-first con `@theme` in `src/app/globals.css`)
- Animazioni di comparsa in CSS (contenuto visibile anche senza JavaScript) e Motion (Framer
  Motion) per le transizioni interattive, con supporto a `prefers-reduced-motion`
- ESLint 9 (`eslint-config-next`) · Prettier 3 (con ordinamento delle classi Tailwind)

## Requisiti

- Node.js ≥ 20.9 (consigliato 22, vedi `.nvmrc`)
- npm

## Comandi

| Comando                | Descrizione                                 |
| ---------------------- | ------------------------------------------- |
| `npm install`          | Installa le dipendenze                      |
| `npm run dev`          | Server di sviluppo su http://localhost:3000 |
| `npm run build`        | Build di produzione                         |
| `npm run start`        | Avvia la build di produzione                |
| `npm run lint`         | ESLint                                      |
| `npm run typecheck`    | Controllo dei tipi TypeScript               |
| `npm run format`       | Formatta il codice con Prettier             |
| `npm run format:check` | Verifica la formattazione                   |
| `npm run check`        | Lint + typecheck + formattazione            |

## Struttura

```
src/
├── app/
│   ├── (it)/            # rotte in italiano, senza prefisso negli URL (root layout con lang="it")
│   └── globals.css      # Tailwind CSS + design token
├── components/
│   ├── ui/              # componenti base (Button, Heading, Container, …)
│   ├── layout/          # Header, Footer, menu mobile
│   ├── sections/        # blocchi di pagina (Hero, indice servizi, …)
│   └── motion/          # comparse (Reveal, RevealText, Stagger, DrawLine) e RevealController
├── content/             # contenuti tipizzati (site.ts: nome, payoff, email di contatto)
├── i18n/                # configurazione lingue (oggi solo "it")
├── lib/                 # utility (cn, …)
└── types/               # tipi condivisi
public/
├── brand/               # logo e asset del marchio
└── images/concepts/     # immagini dei progetti concept
```

### Lingue

Il sito è in italiano. Per aggiungere l'inglese: aggiungere `"en"` in `src/i18n/config.ts` e
creare `src/app/(en)/en/` con il proprio root layout. Gli URL italiani non cambiano.

### Configurazione

Dominio, email professionale, ricezione del modulo contatti, prenotazione delle consulenze e
dati legali si configurano con variabili d'ambiente (vedi `.env.example`) e in
`src/content/legal.ts`. Senza configurazione nessun dato provvisorio viene mostrato: la guida
completa è in [`docs/CONFIGURAZIONE.md`](docs/CONFIGURAZIONE.md).
