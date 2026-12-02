# Configurazione del sito QALVIO Labs

Questo documento elenca che cosa va inserito prima della pubblicazione e dove.
Il sito non contiene dati provvisori: finché un valore manca, la funzione relativa resta
nascosta o disattivata e lo dichiara apertamente.

Le variabili d'ambiente vengono lette **durante la build**: dopo ogni modifica serve una nuova
build (o un nuovo deploy). L'elenco completo, con i commenti, è in [`.env.example`](../.env.example).

## Riepilogo

| Cosa                                                             | Dove                                                  | Senza valore                                    |
| ---------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------- |
| Dominio definitivo e URL canonico                                | `NEXT_PUBLIC_SITE_URL`                                | Sito non indicizzabile, URL relativi            |
| Email professionale                                              | `NEXT_PUBLIC_CONTACT_EMAIL`                           | Nessuna email mostrata nel sito                 |
| Ricezione del modulo contatti                                    | `CONTACT_FORM_ENDPOINT` (+ `CONTACT_FORM_ACCESS_KEY`) | Modulo visibile, invio disattivato e dichiarato |
| Prenotazione consulenze                                          | `BOOKING_URL`                                         | Blocco di prenotazione nascosto                 |
| Titolare, P.IVA, sede, fornitori, conservazione, basi giuridiche | `src/content/legal.ts`                                | Privacy e Cookie restano bozze `noindex`        |
| Nome del fondatore (facoltativo)                                 | `src/content/studio.ts` → `founder.name`              | Compare solo il ruolo "Fondatore"               |

## 1. Dominio e URL canonico

`NEXT_PUBLIC_SITE_URL=https://www.dominio.it` (senza barra finale), **solo in produzione**.

Con questo valore canonical, Open Graph, sitemap e `robots.txt` usano il dominio definitivo e il
sito diventa indicizzabile. Nelle anteprime va lasciato vuoto: le pagine restano `noindex`.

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
