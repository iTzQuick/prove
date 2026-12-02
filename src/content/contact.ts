/**
 * Contenuti della pagina Contatti.
 * Nessuna promessa su tempi di risposta, disponibilità o appuntamenti:
 * la prenotazione compare solo con un link reale configurato (BOOKING_URL).
 */

export const contact = {
  hero: {
    eyebrow: "Contatti",
    title: "Parliamo del tuo progetto.",
    text: "Un sito da costruire, un processo da automatizzare, un marchio da ripensare: raccontaci da dove parti e dove vuoi arrivare. Ogni progetto inizia da una conversazione.",
  },

  request: {
    eyebrow: "Richiesta di progetto",
    title: "Raccontaci che cosa hai in mente.",
    text: "Bastano poche righe: obiettivi, punto di partenza e, se li conosci già, tempi e budget. Non serve un brief completo.",
  },

  nextSteps: {
    title: "Che cosa succede dopo l'invio",
    steps: [
      {
        title: "Lettura",
        text: "Leggiamo la richiesta e, se serve, ti scriviamo per chiarire qualche dettaglio.",
      },
      {
        title: "Conversazione",
        text: "Un primo confronto per capire obiettivi, vincoli e priorità.",
      },
      {
        title: "Proposta",
        text: "Una proposta con perimetro, fasi e costi del progetto.",
      },
      {
        title: "Avvio",
        text: "Se la proposta ti convince, il progetto parte dalla fase Discover.",
      },
    ],
  },

  booking: {
    eyebrow: "Consulenza",
    title: "Preferisci parlarne a voce?",
    text: "Prenota una consulenza conoscitiva scegliendo tu giorno e orario tra quelli disponibili.",
    /** {provider} viene sostituito con il nome della piattaforma (es. Calendly). */
    note: "La prenotazione avviene su {provider}, in una nuova scheda: il calendario e le conferme sono gestiti da quella piattaforma.",
    ctaLabel: "Prenota una consulenza",
  },

  email: {
    label: "Scrivici direttamente",
  },
};
