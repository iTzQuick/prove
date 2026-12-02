/**
 * Case study dei concept dimostrativi (/progetti/<slug>).
 *
 * Ogni concept parte da uno SCENARIO IPOTETICO ideato da QALVIO Labs: nessun cliente,
 * collaborazione, risultato, statistica o percentuale. Gli obiettivi sono qualitativi.
 * Il percorso è "proposto": descrive come lo studio affronterebbe il progetto.
 */

export type CaseStudy = {
  slug: string;
  seoTitle: string;
  seoDescription: string;
  tagline: string;
  /** Ambiti del progetto mostrati nella scheda della hero. */
  scope: string[];
  /** Aree QALVIO coinvolte (slug di services.ts), la prima è la principale. */
  services: string[];
  scenario: {
    text: string;
    goals: string[];
  };
  challenges: { title: string; text: string }[];
  solution: {
    title: string;
    intro: string;
    decisions: { title: string; text: string }[];
  };
  features: {
    title: string;
    items: string[];
  };
  process: {
    discover: string;
    design: string;
    develop: string;
    evolve: string;
  };
};

/** Ordine del portfolio: STOCKFLOW in evidenza. */
export const portfolioOrder = ["stockflow", "moda-district", "monoform", "neon-lab"] as const;

export const caseStudies: Record<string, CaseStudy> = {
  stockflow: {
    slug: "stockflow",
    seoTitle: "STOCKFLOW: concept di web app per magazzino e ordini",
    seoDescription:
      "Concept dimostrativo di QALVIO Labs: una web app che riunisce giacenze, ordini e automazioni di riordino in un unico flusso, con interfacce pensate per ogni ruolo.",
    tagline: "Magazzino e ordini in un unico flusso.",
    scope: ["Web app", "Dashboard", "Automazioni", "Gestione dati"],
    services: ["business-automation", "digital-experience"],
    scenario: {
      text: "Un'azienda di distribuzione gestisce scorte e ordini con fogli di calcolo condivisi ed email. Le stesse informazioni vengono copiate più volte, gli aggiornamenti arrivano in ritardo e nessuno ha una visione d'insieme su cosa c'è in magazzino e cosa sta per uscire.",
      goals: [
        "Una fonte unica e aggiornata per giacenze e ordini.",
        "Avvisi automatici prima che un articolo si esaurisca.",
        "Una dashboard leggibile per chi deve decidere.",
        "Uno strumento semplice anche per chi lavora in magazzino, da tablet.",
      ],
    },
    challenges: [
      {
        title: "Dati frammentati",
        text: "Articoli, ordini e movimenti vivono in file diversi, senza regole comuni.",
      },
      {
        title: "Passaggi manuali",
        text: "Controlli delle scorte, riordini e comunicazioni dipendono dalla memoria delle persone.",
      },
      {
        title: "Ruoli con esigenze diverse",
        text: "Magazzino, amministrazione e direzione guardano gli stessi dati con obiettivi differenti.",
      },
    ],
    solution: {
      title: "Un modello di dati, tre modi di usarlo.",
      intro:
        "Il concept parte dalla struttura dei dati e costruisce sopra interfacce diverse per ogni ruolo, collegate da automazioni semplici e controllabili.",
      decisions: [
        {
          title: "Un modello di dati unico",
          text: "Articoli, ubicazioni, movimenti e ordini in un'unica struttura: ogni informazione si inserisce una volta sola.",
        },
        {
          title: "Interfacce per ruolo",
          text: "Vista operativa da tablet per il magazzino, gestione degli ordini per l'amministrazione, dashboard di sintesi per la direzione.",
        },
        {
          title: "Automazioni sulle soglie",
          text: "Quando una giacenza scende sotto la soglia, il sistema propone il riordino e avvisa il responsabile, che conferma con un clic.",
        },
        {
          title: "Integrazioni",
          text: "Ordini importati da ecommerce ed email tramite API e connettori, esportazioni pronte per la contabilità.",
        },
      ],
    },
    features: {
      title: "Che cosa comprende.",
      items: [
        "Dashboard operativa con giacenze e ordini del giorno",
        "Giacenze per articolo e ubicazione",
        "Ordini multicanale con stati e storico",
        "Proposte di riordino automatiche",
        "Storico completo dei movimenti",
        "Ruoli e permessi per ogni reparto",
        "Esportazioni per amministrazione e contabilità",
      ],
    },
    process: {
      discover:
        "Interviste con magazzino, amministrazione e direzione; mappa dei flussi attuali e dei passaggi più onerosi.",
      design:
        "Modello dei dati, flussi di automazione e prototipi navigabili per ogni ruolo, da verificare con gli utenti.",
      develop:
        "Rilascio per moduli (giacenze, ordini, automazioni), con test e migrazione dei dati esistenti.",
      evolve: "Nuove integrazioni e report sulla base dell'uso reale dello strumento.",
    },
  },

  "moda-district": {
    slug: "moda-district",
    seoTitle: "MODA DISTRICT: concept di ecommerce per boutique indipendenti",
    seoDescription:
      "Concept dimostrativo di QALVIO Labs: un ecommerce che riunisce più boutique indipendenti in un catalogo condiviso, con le storie dei negozi e un unico percorso d'acquisto.",
    tagline: "Molte boutique, un unico percorso d'acquisto.",
    scope: ["Ecommerce", "UX/UI", "Art direction"],
    services: ["digital-experience", "brand-design"],
    scenario: {
      text: "Un gruppo di boutique indipendenti dello stesso quartiere vuole vendere online insieme, senza rinunciare all'identità di ciascun negozio. Ogni boutique ha un proprio catalogo, un proprio stile e un proprio modo di raccontarsi.",
      goals: [
        "Un catalogo condiviso facile da esplorare.",
        "Spazio alla storia e allo stile di ogni boutique.",
        "Un carrello unico, anche con prodotti di negozi diversi.",
        "Un'esperienza curata soprattutto da smartphone.",
      ],
    },
    challenges: [
      {
        title: "Identità diverse, un'unica esperienza",
        text: "Valorizzare ogni boutique senza frammentare la navigazione.",
      },
      {
        title: "Cataloghi eterogenei",
        text: "Prodotti descritti e fotografati in modi diversi da negozi diversi.",
      },
      {
        title: "Ordini da più punti vendita",
        text: "Un solo acquisto può coinvolgere più boutique e più spedizioni.",
      },
    ],
    solution: {
      title: "Un quartiere da sfogliare.",
      intro:
        "Il concept tratta il distretto come una rivista: storie e selezioni guidano la scoperta, il catalogo comune rende semplice l'acquisto.",
      decisions: [
        {
          title: "Struttura editoriale",
          text: "Storie dei negozi e selezioni tematiche accanto al catalogo, per scoprire prima ancora di cercare.",
        },
        {
          title: "Catalogo unificato",
          text: "Filtri comuni per categoria, taglia e boutique su prodotti di provenienze diverse.",
        },
        {
          title: "Carrello condiviso",
          text: "Un solo pagamento, con l'indicazione chiara della boutique di provenienza e dei tempi di consegna.",
        },
        {
          title: "Pensato per lo smartphone",
          text: "Navigazione, schede prodotto e acquisto progettati prima per lo schermo piccolo.",
        },
      ],
    },
    features: {
      title: "Che cosa comprende.",
      items: [
        "Home editoriale con storie e selezioni",
        "Pagina dedicata a ogni boutique",
        "Catalogo con filtri condivisi",
        "Schede prodotto con guida alle taglie",
        "Carrello e pagamento unici",
        "Area cliente con storico degli ordini",
        "Gestione degli ordini per singolo negozio",
      ],
    },
    process: {
      discover: "Incontri con le boutique, analisi dei cataloghi esistenti e dei diversi pubblici.",
      design:
        "Architettura dei contenuti, identità del distretto e prototipi mobile del percorso d'acquisto.",
      develop:
        "Piattaforma ecommerce, schede prodotto, pagamenti e gestione degli ordini per negozio.",
      evolve:
        "Nuove boutique, campagne stagionali e ottimizzazione continua del percorso d'acquisto.",
    },
  },

  monoform: {
    slug: "monoform",
    seoTitle: "MONOFORM: concept di identità visiva per un marchio di arredo",
    seoDescription:
      "Concept dimostrativo di QALVIO Labs: l'identità visiva di un marchio di arredo essenziale, con un monogramma costruito su forme primarie, sistema tipografico e linee guida.",
    tagline: "Forme primarie per un arredo essenziale.",
    scope: ["Branding", "Identità visiva", "Linee guida"],
    services: ["brand-design"],
    scenario: {
      text: "Un marchio di arredo dal design essenziale prepara il lancio della sua prima collezione. Serve un'identità coerente con i prodotti: semplice, solida e riconoscibile, che funzioni dal catalogo all'etichetta, dal sito all'insegna.",
      goals: [
        "Un marchio leggibile anche a dimensioni molto ridotte.",
        "Un sistema coerente per prodotto, packaging e digitale.",
        "Regole chiare per chi produrrà nuovi materiali.",
      ],
    },
    challenges: [
      {
        title: "Essenziale, non anonimo",
        text: "Un segno semplice rischia di somigliare a molti altri.",
      },
      {
        title: "Supporti molto diversi",
        text: "Lo stesso marchio deve funzionare su carta, tessuto, metallo e schermo.",
      },
      {
        title: "Coerenza nel tempo",
        text: "Nuove collezioni e nuovi materiali non devono diluire l'identità.",
      },
    ],
    solution: {
      title: "La stessa geometria degli arredi.",
      intro:
        "Il concept costruisce l'identità con le forme dei prodotti: archi, linee rette e proporzioni semplici, regolate da una griglia comune.",
      decisions: [
        {
          title: "Monogramma da forme primarie",
          text: "La M nasce da due archi uguali affiancati: la stessa geometria che ritorna negli arredi.",
        },
        {
          title: "Tipografia e griglia",
          text: "Un sistema tipografico essenziale e una griglia condivisa tra stampa e digitale.",
        },
        {
          title: "Palette sobria",
          text: "Grafite, grigio e un solo colore d'accento, da usare con misura.",
        },
        {
          title: "Linee guida",
          text: "Regole d'uso, aree di rispetto, dimensioni minime ed esempi di applicazione.",
        },
      ],
    },
    features: {
      title: "Che cosa comprende.",
      items: [
        "Monogramma e logotipo",
        "Varianti, dimensioni minime e aree di rispetto",
        "Palette e sistema tipografico",
        "Griglia di impaginazione",
        "Applicazioni: biglietti, etichette, packaging, insegna",
        "Manuale d'uso dell'identità",
      ],
    },
    process: {
      discover: "Analisi del prodotto, dei riferimenti del settore e del pubblico.",
      design: "Esplorazioni del segno, scelta del concept e sviluppo del sistema visivo.",
      develop: "File esecutivi, linee guida e prime applicazioni.",
      evolve: "Estensioni del sistema per nuove collezioni e nuovi canali.",
    },
  },

  "neon-lab": {
    slug: "neon-lab",
    seoTitle: "NEON LAB: concept di campagna visiva realizzata con l'AI",
    seoDescription:
      "Concept dimostrativo di QALVIO Labs: una campagna per un festival di musica elettronica realizzata con l'intelligenza artificiale, con key visual, varianti social e video brevi.",
    tagline: "Un key visual, molti formati, una sola direzione.",
    scope: ["Immagini AI", "Video AI", "Campagne"],
    services: ["ai-creative", "brand-design"],
    scenario: {
      text: "Un festival di musica elettronica deve annunciare la nuova edizione su social, sito e affissioni. I formati sono molti, i tempi stretti e la campagna deve restare riconoscibile dal primo annuncio all'ultimo giorno.",
      goals: [
        "Un key visual immediatamente riconoscibile.",
        "Varianti coerenti per ogni formato e canale.",
        "Video brevi per i social.",
        "Una libreria visiva riutilizzabile per tutta la campagna.",
      ],
    },
    challenges: [
      {
        title: "Molti formati, poco tempo",
        text: "Dal quadrato per i social al manifesto verticale, senza perdere la composizione.",
      },
      {
        title: "L'effetto immagine generica",
        text: "Contenuti generati senza direzione tendono a somigliarsi tutti.",
      },
      {
        title: "Coerenza tra immagini e video",
        text: "Le stesse regole visive devono valere per ogni contenuto in movimento.",
      },
    ],
    solution: {
      title: "Prima la direzione, poi la generazione.",
      intro:
        "Nel concept l'intelligenza artificiale è uno strumento dentro un processo creativo: le regole visive vengono definite prima di generare.",
      decisions: [
        {
          title: "Direzione artistica",
          text: "Moodboard, palette e regole di composizione definite prima di qualsiasi generazione.",
        },
        {
          title: "Un motivo ricorrente",
          text: "Un campo di punti luminosi che diventa sfondo, segno grafico e transizione nei video.",
        },
        {
          title: "Sistema di formati",
          text: "Varianti 1:1, 4:5, 9:16 e 16:9 adattate mantenendo equilibrio e leggibilità.",
        },
        {
          title: "Selezione e rifinitura",
          text: "Ogni contenuto generato viene selezionato e rifinito prima dell'uso.",
        },
      ],
    },
    features: {
      title: "Che cosa comprende.",
      items: [
        "Key visual della campagna",
        "Varianti per i social nei formati principali",
        "Copertine e banner per il sito",
        "Video brevi per annunci e conto alla rovescia",
        "Linee guida visive per nuove generazioni",
      ],
    },
    process: {
      discover: "Brief, pubblico, canali e riferimenti visivi del festival.",
      design: "Moodboard, direzione artistica e primi test generativi.",
      develop: "Generazione, selezione, rifinitura e adattamento ai formati.",
      evolve: "Nuove varianti durante la campagna e per le edizioni successive.",
    },
  },
};

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies[slug];
}
