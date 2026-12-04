# Configurazione del sito QALVIO Labs

Questo documento elenca che cosa va inserito prima della pubblicazione e dove.
Il sito non contiene dati provvisori: finché un valore manca, la funzione relativa resta
nascosta o disattivata e lo dichiara apertamente.

Le variabili d'ambiente vengono lette **durante la build**: dopo ogni modifica serve una nuova
build (o un nuovo deploy). L'elenco completo, con i commenti, è in [`.env.example`](../.env.example).

La checklist per la pubblicazione è al [punto 8](#8-checklist-per-il-lancio).

## Stato attuale

**Già operativo, senza configurazione**

- Tutte le pagine: homepage, servizi (indice e cinque aree), portfolio con i quattro concept,
  Studio, Contatti, Privacy, Cookie, 404.
- SEO tecnica: titoli e descrizioni, dati strutturati, sitemap e `robots.txt` generati in
  automatico, `noindex` sulle pagine incomplete.
- Modulo contatti lato sito: validazione, accessibilità, campo trappola per i bot,
  funzionamento anche senza JavaScript, messaggi onesti quando l'invio non è possibile.
- Header di sicurezza (Content Security Policy e altri, in `next.config.ts`).
- Nessun cookie, nessuna archiviazione locale, nessuna richiesta a domini terzi.
- Contenuti visibili anche senza JavaScript; animazioni ridotte quando il sistema lo chiede.

**Richiede configurazione**: le voci della tabella seguente. Finché mancano, nulla di
provvisorio è mostrato.

## Riepilogo

| Cosa                                                             | Dove                                                  | Senza valore                                    |
| ---------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------- |
| Dominio definitivo e URL canonico                                | `NEXT_PUBLIC_SITE_URL`                                | Sito non indicizzabile, nessun canonical        |
| Email professionale                                              | `NEXT_PUBLIC_CONTACT_EMAIL`                           | Nessuna email mostrata nel sito                 |
| Ricezione del modulo contatti                                    | `CONTACT_FORM_ENDPOINT` (+ `CONTACT_FORM_ACCESS_KEY`) | Modulo visibile, invio disattivato e dichiarato |
| Prenotazione consulenze                                          | `BOOKING_URL`                                         | Blocco di prenotazione nascosto                 |
| Titolare, P.IVA, sede, fornitori, conservazione, basi giuridiche | `src/content/legal.ts`                                | Privacy e Cookie restano bozze `noindex`        |
| Nome del fondatore (facoltativo)                                 | `src/content/studio.ts` → `founder.name`              | Compare solo il ruolo "Fondatore"               |

## 1. Dominio e URL canonico

`NEXT_PUBLIC_SITE_URL=https://www.dominio.it` (senza barra finale), **solo in produzione**.

Con questo valore canonical, Open Graph, sitemap e `robots.txt` usano il dominio definitivo e il
sito diventa indicizzabile. Nelle anteprime va lasciato vuoto: le pagine restano `noindex`,
`robots.txt` chiude tutto e non viene emesso alcun canonical (eviterebbe di puntare a un host
provvisorio). Anche con il dominio configurato restano sempre `noindex` la 404 e
`/design-system`; Contatti, Privacy e Cookie restano `noindex` finché non sono complete
(punti 3 e 5).

## 2. Email professionale

`NEXT_PUBLIC_CONTACT_EMAIL=nome@dominio.it`

Compare nel footer, nella pagina Contatti, nell'informativa privacy (se in `legal.ts` non è
indicata un'email dedicata) e nei dati strutturati. Gli indirizzi di esempio
(`@example.com`, `.org`, `.net`) vengono ignorati.

## 3. Modulo contatti

Il modulo è già funzionante lato sito (validazione nel browser e sul server, accessibilità,
protezione dai bot con un campo trappola, funzionamento anche senza JavaScript). Manca solo il
servizio che **riceve** le richieste: il sito non ha un database né invia email da solo.

`CONTACT_FORM_ENDPOINT` è l'indirizzo `https` di un servizio che accetta una richiesta `POST`
in JSON. Alcune possibilità, da scegliere e attivare con un proprio account:

- servizi di inoltro moduli (es. Formspree, Web3Forms), che inviano la richiesta via email;
- automazioni (es. Make, Zapier, n8n) con un webhook, per salvare la richiesta o inoltrarla.

`CONTACT_FORM_ACCESS_KEY` serve solo ai servizi che vogliono la chiave nel corpo della richiesta
(es. Web3Forms, campo `access_key`). Resta sul server e non arriva al browser.

Corpo inviato al servizio:

```json
{
  "access_key": "…solo se configurata…",
  "subject": "Nuova richiesta dal sito QALVIO Labs: Business Automation",
  "from_name": "QALVIO Labs · sito web",
  "name": "…",
  "email": "…",
  "company": "…",
  "service": "Business Automation",
  "budget": "5.000 – 15.000 €",
  "message": "…",
  "privacy_acknowledged": true,
  "source": "/contatti",
  "submitted_at": "2026-12-02T10:00:00.000Z"
}
```

Comportamento:

- **non configurato**: il modulo mostra "Invio non ancora attivo"; alla conferma non parte
  nessuna richiesta e compare "Invio non disponibile: la richiesta non è stata inviata";
- **configurato**: "Richiesta inviata" compare **solo** se il servizio risponde con uno stato
  2xx. In caso di errore o di mancata risposta (10 secondi) compare "Richiesta non inviata" e i
  dati restano nel modulo.

Il sito non salva le richieste e non scrive dati personali nei log (solo lo stato HTTP in caso
di errore). Prima di attivare il modulo vanno completati in `legal.ts` il servizio scelto, la
base giuridica e i tempi di conservazione (vedi punto 5).

Facoltativo: le fasce di budget sono definite in `src/lib/contact-form.ts` (`budgetOptions`) e
sono una scelta commerciale da confermare.

Consigliato in produzione: un limite di frequenza delle richieste sulla pagina `/contatti`
dal pannello dell'hosting (es. regole del firewall applicativo).

## 4. Prenotazione delle consulenze

`BOOKING_URL=https://calendly.com/<account>/<evento>` oppure `https://cal.com/<account>/<evento>`.

Con il link compaiono il collegamento rapido in apertura e la sezione "Preferisci parlarne a
voce?" nella pagina Contatti. Il sito **non incorpora** il calendario: il pulsante apre la
piattaforma in una nuova scheda, così sul sito non vengono installati script o cookie di terzi.
Disponibilità, appuntamenti e conferme sono gestiti interamente dalla piattaforma.

Va creato prima un account sulla piattaforma scelta (Calendly, Cal.com o equivalente) con un
tipo di evento pubblico. Con un link https di un'altra piattaforma il sito la indica come
"piattaforma esterna".

## 5. Dati legali (`src/content/legal.ts`)

Tutti i campi sono `null`. Vanno compilati **con un consulente** quando l'attività sarà aperta:

| Campo                        | Contenuto                                                              |
| ---------------------------- | ---------------------------------------------------------------------- |
| `controller.name`            | Ragione sociale o nome del titolare del trattamento                    |
| `controller.vatNumber`       | Partita IVA (compare anche nel footer)                                 |
| `controller.address`         | Sede legale                                                            |
| `controller.email`           | Email per le richieste privacy (se vuota si usa l'email pubblica)      |
| `providers.hosting`          | Fornitore di hosting                                                   |
| `providers.contactForm`      | Servizio che riceve il modulo (se `CONTACT_FORM_ENDPOINT` è impostato) |
| `providers.booking`          | Piattaforma di prenotazione (se `BOOKING_URL` è impostato)             |
| `retention.serverLogs`       | Tempi di conservazione dei log del server                              |
| `retention.contactRequests`  | Tempi di conservazione delle richieste                                 |
| `legalBasis.contactRequests` | Base giuridica del trattamento delle richieste                         |
| `lastReviewed`               | Data della revisione dei testi (es. "12 gennaio 2027")                 |

Finché manca anche un solo campo necessario, le pagine `/privacy` e `/cookie`:

- mostrano in apertura l'avviso "Bozza: documento non definitivo" con l'elenco di ciò che manca;
- segnano ogni dato mancante con "Da completare";
- sono `noindex` ed escluse dalla sitemap.

La pagina `/contatti` diventa indicizzabile solo con il modulo collegato **e** i dati legali
completi. Va inoltre verificato con il consulente il ruolo dei fornitori (es. responsabili ex
art. 28 GDPR) e l'eventuale trasferimento di dati fuori dallo Spazio economico europeo.

I testi delle pagine sono in `src/app/(it)/(site)/privacy/page.tsx` e
`src/app/(it)/(site)/cookie/page.tsx`.

## 6. Cookie

Oggi il codice del sito non imposta cookie e non usa `localStorage` o `sessionStorage`; i
caratteri tipografici sono serviti dal sito stesso e non ci sono richieste a domini terzi.
Per questo non c'è un banner di consenso.

Dopo la pubblicazione va verificato che il fornitore di hosting non aggiunga propri cookie.
Se in futuro si aggiungono statistiche, pixel, video o mappe incorporati, la pagina `/cookie`
va aggiornata **prima** dell'attivazione e va valutato il banner di consenso.

## 7. Hosting e sicurezza

- Serve un hosting con **runtime Node.js** (Node 20.9 o superiore), non un semplice hosting di
  file statici: il modulo contatti usa un'azione server e gli URL inesistenti sono gestiti dal
  server con risposta 404. Vanno bene, ad esempio, Vercel, Netlify o un server Node con
  `npm run build` e `npm run start`.
- Il sito va servito solo in **https** (l'header `Strict-Transport-Security` è già impostato).
- Gli header di sicurezza sono definiti in `next.config.ts`. La Content Security Policy consente
  solo risorse del sito stesso: se in futuro si aggiungono servizi esterni (statistiche, video,
  mappe, widget), vanno autorizzati lì, insieme all'aggiornamento della pagina Cookie.
- Le chiavi (`CONTACT_FORM_ACCESS_KEY`) vanno inserite solo nel pannello dell'hosting, mai nel
  codice. Le variabili senza prefisso `NEXT_PUBLIC_` non arrivano al browser.
- Consigliato: un limite di frequenza per le richieste a `/contatti` dalle regole dell'hosting.

## 8. Checklist per il lancio

Ogni voce dipende da una scelta o da un account che il sito non può creare da solo.

**Prima del deploy**

- [ ] **Dominio** acquistato e collegato all'hosting, con certificato https.
- [ ] **Email professionale** attiva sul dominio → `NEXT_PUBLIC_CONTACT_EMAIL`.
- [ ] **Hosting** scelto (punto 7) → `providers.hosting` in `legal.ts`.
- [ ] **Variabili d'ambiente** inserite nel pannello dell'hosting, solo in produzione:
      `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`, `CONTACT_FORM_ENDPOINT`
      (+ `CONTACT_FORM_ACCESS_KEY` se richiesta), `BOOKING_URL`.
- [ ] **Servizio di ricezione del modulo** scelto e attivato (punto 3) →
      `providers.contactForm` in `legal.ts`.
- [ ] **Piattaforma di prenotazione** con un evento pubblico (punto 4) → `providers.booking`.
- [ ] **Dati legali** compilati con un consulente (punto 5): titolare, P.IVA, sede, email
      privacy, tempi di conservazione, base giuridica, data di revisione.
- [ ] **Privacy e Cookie** riviste dal consulente: l'avviso "Bozza" sparisce da solo quando
      `legal.ts` è completo.
- [ ] Facoltativo: nome del fondatore (`founder.name`), logo SVG definitivo, fasce di budget.

**Dopo il deploy**

- [ ] `https://<dominio>/robots.txt` consente l'accesso e indica la sitemap.
- [ ] `https://<dominio>/sitemap.xml` elenca solo pagine complete, tutte sul dominio definitivo.
- [ ] Il codice sorgente di una pagina mostra `canonical` e `og:url` sul dominio definitivo e
      `robots` con `index, follow`; la 404 e `/design-system` restano `noindex`.
- [ ] L'anteprima di condivisione di un link (es. in un'app di messaggistica) mostra
      l'immagine `/og-image.png`.
- [ ] Gli header di sicurezza sono presenti (es. con gli strumenti per sviluppatori del
      browser, scheda Rete) e la console non mostra violazioni della CSP.
- [ ] Il browser non mostra cookie per il dominio (verifica del punto 6 sull'hosting reale).
- [ ] **Invio di prova del modulo**: la richiesta arriva davvero al servizio scelto e solo
      allora il sito mostra "Richiesta inviata".
- [ ] Il link di prenotazione apre la piattaforma corretta in una nuova scheda.
- [ ] Un URL inesistente risponde con stato 404 e mostra la pagina del sito.
- [ ] Misura delle prestazioni sul sito pubblicato (es. PageSpeed Insights); i dati reali degli
      utenti (Core Web Vitals) saranno disponibili solo dopo alcune settimane di traffico.
- [ ] Facoltativo: registrazione del dominio in Google Search Console e invio della sitemap.
