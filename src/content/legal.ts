/**
 * Dati legali usati da footer, informativa privacy e informativa cookie.
 *
 * L'attività non è ancora stata aperta: TUTTI i campi sono vuoti (null) e non vanno compilati
 * con valori provvisori o di esempio. Finché mancano, le pagine /privacy e /cookie restano
 * bozze non indicizzate e mostrano in modo esplicito che cosa va completato.
 * Le basi giuridiche e i tempi di conservazione vanno definiti con un consulente.
 * Vedi docs/CONFIGURAZIONE.md.
 */

type Field = string | null;

export type LegalData = {
  controller: {
    /** Ragione sociale o nome del titolare del trattamento. */
    name: Field;
    vatNumber: Field;
    /** Sede legale. */
    address: Field;
    /** Email per le richieste privacy. Se vuota si usa l'email di contatto pubblica. */
    email: Field;
  };
  /** Fornitori che trattano dati per conto del titolare. */
  providers: {
    hosting: Field;
    /** Servizio che riceve le richieste del modulo contatti (CONTACT_FORM_ENDPOINT). */
    contactForm: Field;
    /** Piattaforma di prenotazione delle consulenze (BOOKING_URL). */
    booking: Field;
  };
  retention: {
    serverLogs: Field;
    contactRequests: Field;
  };
  legalBasis: {
    contactRequests: Field;
  };
  /** Data di revisione dei testi con il consulente (es. "12 gennaio 2027"). */
  lastReviewed: Field;
};

export const legal: LegalData = {
  controller: {
    name: null,
    vatNumber: null,
    address: null,
    email: null,
  },
  providers: {
    hosting: null,
    contactForm: null,
    booking: null,
  },
  retention: {
    serverLogs: null,
    contactRequests: null,
  },
  legalBasis: {
    contactRequests: null,
  },
  lastReviewed: null,
};
