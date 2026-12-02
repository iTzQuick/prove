/**
 * Contenuti della pagina Studio.
 * Nessun dato inventato: niente nomi, biografie, anni di esperienza, collaboratori,
 * qualifiche, clienti o risultati. Il profilo del fondatore è quello approvato
 * (creativo e tecnologico); il nome compare solo se viene inserito in founder.name.
 */

type Point = { title: string; text: string };

export const studio = {
  hero: {
    eyebrow: "Studio",
    title: "Uno studio digitale indipendente.",
    statement: "Design, tecnologia e innovazione nello stesso progetto.",
    text: "QALVIO Labs è un Digital Innovation Studio. Aiutiamo imprese e professionisti a trasformare un'idea in un prodotto digitale chiaro, costruito bene e pronto a crescere.",
    /** Scheda d'identità: solo fatti già decisi. */
    facts: [
      { label: "Studio", value: "Digital Innovation Studio" },
      { label: "Modello", value: "Indipendente" },
      { label: "Discipline", value: "Design · Tecnologia · Innovazione" },
      { label: "Aree", value: "Cinque divisioni" },
    ],
    sequence: ["Idea", "Forma", "Struttura", "Evoluzione"],
  },

  why: {
    eyebrow: "Perché QALVIO",
    title: "Troppi progetti digitali nascono a pezzi.",
    intro:
      "Il sito da un fornitore, le automazioni da un altro, i contenuti da un terzo. Ogni parte funziona da sola, ma l'insieme fatica a reggere. QALVIO Labs nasce per tenere insieme le parti.",
    points: [
      {
        title: "Un solo punto di riferimento",
        text: "Strategia, design e sviluppo seguiti dallo stesso studio, senza passaggi di consegne tra fornitori diversi.",
      },
      {
        title: "Scelte motivate",
        text: "Ogni decisione, di layout, di tecnologia o di strumento, ha una ragione che si può spiegare e verificare.",
      },
      {
        title: "Progetti che restano aperti",
        text: "Un sito, un'app o un'automazione non finiscono con il lancio: li progettiamo per poter cambiare.",
      },
    ] satisfies Point[],
  },

  vision: {
    eyebrow: "Visione",
    title: "Un digitale più chiaro, utile e duraturo.",
    text: "Crediamo che la tecnologia valga quando semplifica: quando rende un servizio più facile da usare, un processo più leggero, un'idea più facile da capire. Il nostro payoff lo dice in tre parole.",
    principles: [
      {
        title: "Indipendenza",
        text: "Scegliamo piattaforme e strumenti in base a ciò che serve al progetto.",
      },
      {
        title: "Semplicità",
        text: "Togliamo ciò che non serve prima di aggiungere qualcosa di nuovo.",
      },
      {
        title: "Responsabilità",
        text: "Diciamo che cosa è possibile, che cosa no e che cosa comporta mantenerlo nel tempo.",
      },
      {
        title: "Continuità",
        text: "Lasciamo basi ordinate e documentate, perché il progetto possa crescere senza ripartire da zero.",
      },
    ] satisfies Point[],
  },

  integration: {
    eyebrow: "Integrazione",
    title: "Tre discipline, un solo progetto.",
    intro:
      "Design, tecnologia e innovazione non sono fasi in sequenza: lavorano insieme dall'inizio. Così ciò che si progetta si può costruire, e ciò che si costruisce resta semplice da usare.",
    disciplines: [
      {
        title: "Design",
        question: "È chiaro?",
        text: "Dà forma all'esperienza: struttura dei contenuti, interfacce, identità visiva. Rende un servizio comprensibile al primo sguardo.",
      },
      {
        title: "Tecnologia",
        question: "Regge?",
        text: "Rende l'esperienza solida: sviluppo, integrazioni, dati e prestazioni. Sceglie l'architettura più semplice adatta al progetto.",
      },
      {
        title: "Innovazione",
        question: "Serve?",
        text: "Porta strumenti nuovi dove migliorano davvero il risultato: automazioni, intelligenza artificiale, nuovi formati.",
      },
    ],
  },

  method: {
    eyebrow: "Metodo",
    title: "Un metodo, ogni progetto.",
    intro:
      "Dal sito vetrina alla web app, ogni progetto segue le stesse quattro fasi. Cambiano durata e strumenti, non l'ordine.",
    steps: [
      {
        text: "Ascoltiamo obiettivi, vincoli e persone coinvolte. Analizziamo ciò che esiste prima di proporre qualcosa di nuovo.",
        output: "Obiettivi e priorità condivisi",
      },
      {
        text: "Diamo forma alla soluzione: struttura, flussi e interfacce, verificati prima di scrivere il codice.",
        output: "Progetto approvato",
      },
      {
        text: "Costruiamo con tecnologie solide e codice ordinato, con avanzamenti verificabili passo dopo passo.",
        output: "Prodotto funzionante",
      },
      {
        text: "Dopo il lancio osserviamo, misuriamo e miglioriamo. Il progetto continua a crescere con l'impresa.",
        output: "Piano di evoluzione",
      },
    ],
  },

  founder: {
    eyebrow: "Chi c'è dietro",
    title: "Tra creatività e tecnologia.",
    /** Nome del fondatore: compare solo se compilato. Non inserire nomi provvisori. */
    name: null as string | null,
    role: "Fondatore",
    paragraphs: [
      "QALVIO Labs nasce dall'iniziativa di un fondatore con un profilo creativo e tecnologico. È questo doppio sguardo a dare forma allo studio: pensare un'esperienza come chi la progetta e costruirla come chi la sviluppa.",
      "Per questo, in QALVIO Labs, l'idea e la sua realizzazione non vengono separate: chi immagina il progetto ne segue anche la costruzione.",
    ],
    sides: [
      { title: "Creatività", text: "Identità, contenuti, esperienza visiva." },
      {
        title: "Tecnologia",
        text: "Sviluppo, automazioni, strumenti di intelligenza artificiale.",
      },
    ] satisfies Point[],
  },

  divisions: {
    eyebrow: "Aree",
    title: "Cinque aree, uno studio.",
    intro:
      "Le competenze dello studio sono organizzate in cinque divisioni. Ognuna ha un perimetro chiaro; insieme coprono l'intero percorso di un progetto digitale.",
  },

  cta: {
    eyebrow: "Contatti",
    title: "Iniziamo da una conversazione",
    text: "Un'idea da definire, un progetto da rifare, un processo da semplificare: raccontaci a che punto sei e capiamo insieme il primo passo.",
    ctaLabel: "Racconta il tuo progetto",
  },
};
