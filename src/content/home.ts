/**
 * Testi della homepage (italiano). Prima stesura professionale: nessun cliente, risultato
 * o dato aziendale inventato. Le frasi in inglese sono marcate con lang="en" nel markup.
 */

export const homeContent = {
  hero: {
    eyebrow: "Digital Innovation Studio",
    headline: ["Ideas become experiences.", "Technology becomes progress."],
    lead: "Progettiamo esperienze digitali, sviluppiamo tecnologia e creiamo nuove possibilità per le imprese.",
    primaryCta: { label: "Scopri QALVIO", href: "#manifesto" },
    secondaryCta: { label: "Esplora i servizi", href: "#servizi" },
    visualCaption: { from: "Idea", to: "Progresso" },
  },

  manifesto: {
    eyebrow: "Manifesto",
    statement:
      "Un progetto digitale non finisce il giorno del lancio. Per questo uniamo design, tecnologia e strategia in un unico processo: ogni scelta deve funzionare oggi ed essere pronta a evolvere domani.",
    pillars: [
      {
        title: "Design",
        text: "Interfacce chiare e identità riconoscibili. Il design orienta le persone e dà forma al valore di un'impresa.",
      },
      {
        title: "Tecnologia",
        text: "Architetture moderne, veloci e manutenibili. Scegliamo strumenti solidi, adatti al progetto e pronti a crescere.",
      },
      {
        title: "Strategia",
        text: "Ogni progetto parte da obiettivi concreti. Definiamo le priorità e pianifichiamo l'evoluzione fin dal primo giorno.",
      },
    ],
  },

  services: {
    eyebrow: "Servizi",
    title: "Cinque aree, un solo progetto.",
    intro:
      "Ogni area ha competenze specifiche. Insieme coprono l'intero ciclo di un progetto digitale: dall'idea al lancio, fino alla crescita.",
  },

  concepts: {
    eyebrow: "Concept",
    title: "Idee in forma di progetto.",
    intro:
      "Concept dimostrativi ideati dallo studio per mostrare il nostro approccio. Non sono progetti realizzati per clienti.",
    linkLabel: "Tutti i concept",
    badge: "Concept dimostrativo",
  },

  approach: {
    eyebrow: "Metodo",
    title: "Quattro fasi. L'ultima non finisce.",
    intro:
      "Un percorso chiaro per chi commissiona il progetto e rigoroso per chi lo realizza. Dopo il lancio il ciclo ricomincia.",
    steps: [
      {
        name: "Discover",
        subtitle: "Ascoltare e capire",
        text: "Obiettivi, pubblico, contesto e vincoli. Definiamo che cosa serve davvero prima di decidere come realizzarlo.",
      },
      {
        name: "Design",
        subtitle: "Dare forma alle idee",
        text: "Architettura dei contenuti, interfacce e identità visiva, con prototipi da verificare prima dello sviluppo.",
      },
      {
        name: "Develop",
        subtitle: "Costruire con solidità",
        text: "Sviluppo con tecnologie moderne e attenzione a prestazioni, accessibilità e sicurezza. Tutto viene testato prima della pubblicazione.",
      },
      {
        name: "Evolve",
        subtitle: "Migliorare nel tempo",
        text: "Dopo il lancio osserviamo, ottimizziamo e aggiungiamo funzioni. Il progetto cresce insieme all'impresa.",
      },
    ],
    loopNote: "Evolve riporta a Discover: ogni fase di crescita parte da nuovi obiettivi.",
  },

  why: {
    eyebrow: "Perché QALVIO",
    title: "Uno studio, una visione d'insieme.",
    points: [
      {
        title: "Design, tecnologia e strategia insieme",
        text: "Un unico studio segue il progetto dalla prima idea al lancio: meno passaggi tra fornitori diversi, più coerenza nel risultato.",
      },
      {
        title: "Cinque competenze integrate",
        text: "Esperienze digitali, automazione, AI creativa, brand e crescita lavorano sullo stesso progetto con un linguaggio comune.",
      },
      {
        title: "Progettato per evolvere",
        text: "Soluzioni modulari, pensate per accogliere nuove funzioni e nuovi canali senza ricominciare da capo.",
      },
      {
        title: "Qualità come requisito",
        text: "Prestazioni, accessibilità e cura dei dettagli fanno parte di ogni fase, non sono un'aggiunta finale.",
      },
    ],
  },

  finalCta: {
    eyebrow: "Contatti",
    title: "Parliamo del tuo prossimo progetto",
    text: "Per aziende e professionisti che vogliono crescere nel digitale. Raccontaci idea, obiettivi e tempi: valuteremo insieme il percorso più adatto.",
    ctaLabel: "Contattaci",
  },
} as const;
