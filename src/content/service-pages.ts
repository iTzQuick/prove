/**
 * Contenuti delle pagine di dettaglio dei servizi (/servizi/<slug>).
 *
 * Regole editoriali: si descrivono servizi che QALVIO Labs intende offrire.
 * Nessun cliente, collaborazione, certificazione, risultato, statistica o caso studio reale.
 * Gli "scenari" sono esempi indicativi di applicazione, dichiarati come tali nella pagina.
 * I nomi delle fasi del metodo restano in inglese (lang="en" nel markup).
 */

export type ServiceVisual = "frames" | "flows" | "fields" | "construction" | "growth";

export type ServicePageContent = {
  slug: string;
  /** Titolo SEO (il sito aggiunge "— QALVIO Labs"). */
  seoTitle: string;
  seoDescription: string;
  /** Carattere visivo della divisione. */
  visual: ServiceVisual;
  hero: {
    statement: string;
    text: string;
  };
  context: {
    title: string;
    text: string;
    problems: { title: string; text: string }[];
  };
  solutions: {
    title: string;
    items: { title: string; text: string }[];
  };
  examples: {
    title: string;
    scenarios: { situation: string; solution: string }[];
    /** Concept dimostrativo correlato (vedi concepts.ts). */
    relatedConcept?: string;
  };
  process: {
    discover: { text: string; output: string };
    design: { text: string; output: string };
    develop: { text: string; output: string };
    evolve: { text: string; output: string };
  };
  cta: {
    title: string;
    text: string;
  };
};

export const servicePages: Record<string, ServicePageContent> = {
  "digital-experience": {
    slug: "digital-experience",
    seoTitle: "Digital Experience: siti web, ecommerce e UX/UI",
    seoDescription:
      "Siti web, ecommerce e landing page progettati con un approccio UX/UI: esperienze digitali chiare, veloci, accessibili e pronte a crescere insieme all'impresa.",
    visual: "frames",
    hero: {
      statement: "Esperienze digitali chiare, veloci e progettate attorno alle persone.",
      text: "Siti web, ecommerce e landing page che comunicano il valore di un'impresa e accompagnano chi li visita verso un obiettivo preciso.",
    },
    context: {
      title: "Il sito è spesso il primo incontro con un'impresa.",
      text: "Prima di una telefonata o di una visita, molte persone conoscono un'azienda attraverso il suo sito. Quando l'esperienza è confusa, lenta o datata, quel primo incontro diventa un ostacolo. Progettiamo esperienze che rendono semplice capire, scegliere e mettersi in contatto.",
      problems: [
        {
          title: "Un sito che non racconta più l'impresa",
          text: "Contenuti datati e un'immagine non più coerente con il posizionamento attuale.",
        },
        {
          title: "Navigazione faticosa, soprattutto da smartphone",
          text: "Informazioni difficili da trovare e pagine che non si adattano agli schermi piccoli.",
        },
        {
          title: "Prestazioni e visibilità limitate",
          text: "Pagine lente, struttura poco leggibile per i motori di ricerca, accessibilità trascurata.",
        },
        {
          title: "Vendere online sembra complicato",
          text: "Catalogo, pagamenti e ordini da gestire senza strumenti adatti.",
        },
      ],
    },
    solutions: {
      title: "Dalla landing page all'ecommerce.",
      items: [
        {
          title: "Siti web istituzionali",
          text: "Siti aziendali e professionali con un'architettura dei contenuti chiara, un design su misura e una gestione semplice.",
        },
        {
          title: "Ecommerce",
          text: "Negozi online con catalogo, schede prodotto, carrello e pagamento, progettati per rendere l'acquisto lineare.",
        },
        {
          title: "Landing page",
          text: "Pagine dedicate a una campagna, a un prodotto o a un evento, costruite attorno a un solo obiettivo.",
        },
        {
          title: "UX/UI design",
          text: "Analisi, architettura dell'informazione, wireframe e interfacce: il progetto viene definito prima dello sviluppo.",
        },
        {
          title: "Restyling e migrazioni",
          text: "Rinnovo di siti esistenti, migrazione dei contenuti e passaggio a tecnologie più moderne.",
        },
        {
          title: "Accessibilità e prestazioni",
          text: "Progettazione secondo le linee guida WCAG 2.2 e ottimizzazione di velocità e stabilità delle pagine.",
        },
      ],
    },
    examples: {
      title: "Dove può fare la differenza.",
      scenarios: [
        {
          situation: "Uno studio professionale che vuole rinnovare la propria immagine online.",
          solution:
            "Un sito istituzionale con servizi chiari, presentazione del team e un percorso di contatto semplice.",
        },
        {
          situation: "Un'azienda che vuole presentare un catalogo di prodotti.",
          solution:
            "Un catalogo online consultabile per categoria, con schede dettagliate e richiesta di informazioni.",
        },
        {
          situation: "Un brand che lancia un nuovo prodotto.",
          solution:
            "Una landing page dedicata e veloce, collegata alle campagne e facile da aggiornare.",
        },
      ],
      relatedConcept: "moda-district",
    },
    process: {
      discover: {
        text: "Analisi di obiettivi, pubblico e contenuti esistenti; definizione delle priorità del progetto.",
        output: "Brief e mappa dei contenuti",
      },
      design: {
        text: "Architettura dell'informazione, wireframe e design delle interfacce per desktop e mobile.",
        output: "Prototipo navigabile",
      },
      develop: {
        text: "Sviluppo, inserimento dei contenuti, verifiche di accessibilità e prestazioni.",
        output: "Sito pronto alla pubblicazione",
      },
      evolve: {
        text: "Pubblicazione, osservazione dell'uso reale e miglioramenti progressivi.",
        output: "Piano di evoluzione",
      },
    },
    cta: {
      title: "Progettiamo la tua prossima esperienza digitale",
      text: "Raccontaci che cosa vuoi comunicare o vendere online: partiamo dagli obiettivi per definire il progetto più adatto.",
    },
  },

  "business-automation": {
    slug: "business-automation",
    seoTitle: "Business Automation: web app, dashboard e automazioni",
    seoDescription:
      "Web app, dashboard e automazioni su misura per semplificare i processi aziendali, ridurre le attività manuali ripetitive e rendere i dati più accessibili.",
    visual: "flows",
    hero: {
      statement: "Meno attività ripetitive, più tempo per il lavoro che conta.",
      text: "Web app, dashboard e automazioni che collegano strumenti e dati, semplificano i processi e rendono le informazioni disponibili quando servono.",
    },
    context: {
      title: "Molti processi vivono ancora tra fogli di calcolo ed email.",
      text: "Copie manuali, file duplicati, informazioni sparse tra strumenti diversi: sono attività che rallentano il lavoro e aumentano il rischio di errori. Analizziamo come lavora l'impresa e costruiamo strumenti digitali su misura per quei processi, non il contrario.",
      problems: [
        {
          title: "Dati sparsi in file e strumenti diversi",
          text: "Le stesse informazioni copiate più volte, senza una fonte unica e aggiornata.",
        },
        {
          title: "Attività ripetitive svolte a mano",
          text: "Inserimenti, controlli e comunicazioni che potrebbero avvenire in automatico.",
        },
        {
          title: "Nessuna visione d'insieme",
          text: "Difficile capire a colpo d'occhio l'andamento di ordini, scorte o attività.",
        },
        {
          title: "Software generici che non si adattano",
          text: "Strumenti standard che costringono a cambiare il proprio modo di lavorare.",
        },
      ],
    },
    solutions: {
      title: "Strumenti costruiti sui processi reali.",
      items: [
        {
          title: "Web app su misura",
          text: "Applicazioni accessibili dal browser, progettate attorno ai processi dell'impresa: gestionali, portali, aree riservate.",
        },
        {
          title: "Dashboard e reportistica",
          text: "Pannelli che riuniscono i dati importanti in un'unica vista, aggiornata e leggibile.",
        },
        {
          title: "Automazione dei flussi",
          text: "Attività ripetitive eseguite in automatico: notifiche, passaggi di stato, generazione di documenti.",
        },
        {
          title: "Integrazioni tra sistemi",
          text: "Collegamento tra gestionali, ecommerce, CRM e servizi esterni tramite API.",
        },
        {
          title: "Gestione dei dati",
          text: "Strutturazione, pulizia e migrazione dei dati per renderli affidabili e consultabili.",
        },
      ],
    },
    examples: {
      title: "Dove può fare la differenza.",
      scenarios: [
        {
          situation: "Un magazzino che controlla le scorte su fogli di calcolo.",
          solution:
            "Una web app con giacenze aggiornate, soglie di riordino e avvisi automatici quando un articolo sta per esaurirsi.",
        },
        {
          situation: "Un'azienda che riceve ordini da più canali.",
          solution:
            "Un pannello unico che raccoglie gli ordini da ecommerce, email e telefono e ne segue lo stato fino alla consegna.",
        },
        {
          situation: "Un team commerciale che prepara i preventivi a mano.",
          solution:
            "Un flusso che genera il preventivo a partire da un modulo, lo invia e lo archivia in automatico.",
        },
      ],
      relatedConcept: "stockflow",
    },
    process: {
      discover: {
        text: "Mappatura dei processi attuali, degli strumenti in uso e dei passaggi più onerosi.",
        output: "Mappa dei processi",
      },
      design: {
        text: "Definizione dei flussi, del modello dei dati e delle interfacce per chi userà lo strumento ogni giorno.",
        output: "Specifiche e prototipo",
      },
      develop: {
        text: "Sviluppo per fasi, integrazioni, test con gli utenti e migrazione dei dati.",
        output: "Applicazione in produzione",
      },
      evolve: {
        text: "Formazione, supporto e nuove funzioni man mano che i processi cambiano.",
        output: "Roadmap delle evoluzioni",
      },
    },
    cta: {
      title: "Semplifichiamo i tuoi processi",
      text: "Descrivici l'attività che oggi richiede più tempo: valuteremo insieme come renderla più semplice.",
    },
  },

  "ai-creative": {
    slug: "ai-creative",
    seoTitle: "AI Creative: immagini, video e campagne con l'AI",
    seoDescription:
      "Immagini, video e campagne realizzati con l'intelligenza artificiale sotto una direzione creativa umana: contenuti visivi coerenti con il brand e pronti per ogni canale.",
    visual: "fields",
    hero: {
      statement: "Intelligenza artificiale, direzione creativa umana.",
      text: "Immagini, video e campagne visive realizzati con strumenti di intelligenza artificiale e guidati da una direzione artistica precisa, perché ogni contenuto resti coerente con il brand.",
    },
    context: {
      title: "L'AI moltiplica le possibilità. La direzione creativa le rende coerenti.",
      text: "Gli strumenti generativi permettono di esplorare molte idee in poco tempo, ma senza una visione chiara producono contenuti generici. Usiamo l'intelligenza artificiale dentro un processo creativo completo: brief, direzione artistica, selezione e rifinitura.",
      problems: [
        {
          title: "Servono molti contenuti, per molti canali",
          text: "Social, sito, campagne e presentazioni richiedono formati e varianti diversi.",
        },
        {
          title: "Produzioni tradizionali non sempre sostenibili",
          text: "Servizi fotografici e video non si adattano ai tempi di ogni progetto.",
        },
        {
          title: "Contenuti generati che sembrano tutti uguali",
          text: "Immagini prodotte senza direzione, che non rappresentano il brand.",
        },
        {
          title: "Dubbi sull'uso dell'AI",
          text: "Il bisogno di capire come integrare questi strumenti in modo consapevole e trasparente.",
        },
      ],
    },
    solutions: {
      title: "Dal brief al contenuto finito.",
      items: [
        {
          title: "Immagini generate con l'AI",
          text: "Visual per sito, social e campagne, sviluppati a partire da un brief e da una direzione artistica definita.",
        },
        {
          title: "Video brevi",
          text: "Clip, animazioni e contenuti in movimento per social, sito e presentazioni.",
        },
        {
          title: "Campagne visive",
          text: "Key visual e sistema di varianti coerenti per una campagna su più canali e formati.",
        },
        {
          title: "Concept e moodboard",
          text: "Esplorazione rapida di direzioni creative da confrontare prima di una produzione.",
        },
        {
          title: "Linee guida visive per l'AI",
          text: "Stili, riferimenti e regole per generare nuovi contenuti coerenti con l'identità del brand.",
        },
      ],
    },
    examples: {
      title: "Dove può fare la differenza.",
      scenarios: [
        {
          situation: "Un brand che presenta una nuova collezione.",
          solution:
            "Un key visual e una serie di varianti per sito e social, con uno stile riconoscibile e coerente.",
        },
        {
          situation: "Un evento che ha bisogno di comunicazione visiva.",
          solution:
            "Immagini e video brevi per annunci, conto alla rovescia e materiali promozionali.",
        },
        {
          situation: "Un'azienda che vuole esplorare nuove direzioni creative.",
          solution:
            "Moodboard e concept visivi da confrontare prima di investire in una produzione.",
        },
      ],
      relatedConcept: "neon-lab",
    },
    process: {
      discover: {
        text: "Obiettivi, pubblico, canali e riferimenti visivi del brand.",
        output: "Brief creativo",
      },
      design: {
        text: "Direzione artistica, moodboard e prime esplorazioni generate.",
        output: "Direzione visiva condivisa",
      },
      develop: {
        text: "Generazione, selezione, rifinitura e adattamento ai diversi formati.",
        output: "Contenuti pronti all'uso",
      },
      evolve: {
        text: "Nuove varianti e aggiornamenti per le campagne successive.",
        output: "Libreria visiva e linee guida",
      },
    },
    cta: {
      title: "Diamo forma alla tua prossima campagna",
      text: "Raccontaci il messaggio e il pubblico a cui ti rivolgi: costruiremo una direzione creativa su misura.",
    },
  },

  "brand-design": {
    slug: "brand-design",
    seoTitle: "Brand & Design: branding, identità visiva e comunicazione",
    seoDescription:
      "Branding, identità visiva e comunicazione: strategia, logo, sistema visivo e linee guida per un'immagine riconoscibile e coerente su ogni canale.",
    visual: "construction",
    hero: {
      statement: "Un'identità riconoscibile, coerente su ogni canale.",
      text: "Branding, identità visiva e comunicazione per imprese e professionisti che vogliono presentarsi con chiarezza e distinguersi.",
    },
    context: {
      title: "Un brand è un sistema, non solo un logo.",
      text: "Marchio, colori, caratteri tipografici, tono di voce e applicazioni lavorano insieme. Quando sono coerenti rendono un'impresa riconoscibile; quando sono frammentati ne indeboliscono il messaggio. Progettiamo identità complete e semplici da applicare.",
      problems: [
        {
          title: "Un'immagine nata senza un progetto",
          text: "Logo e materiali realizzati nel tempo, senza una visione comune.",
        },
        {
          title: "Comunicazione incoerente tra i canali",
          text: "Sito, social e stampati che sembrano appartenere a imprese diverse.",
        },
        {
          title: "Difficoltà a distinguersi",
          text: "Un'identità simile a quella di molti altri nello stesso settore.",
        },
        {
          title: "Nessuna regola da seguire",
          text: "Mancano indicazioni chiare per chi produce nuovi materiali.",
        },
      ],
    },
    solutions: {
      title: "Dalla strategia alle applicazioni.",
      items: [
        {
          title: "Strategia di brand",
          text: "Posizionamento, valori, personalità e tono di voce: le basi su cui costruire l'identità.",
        },
        {
          title: "Logo e identità visiva",
          text: "Marchio, palette, tipografia ed elementi grafici progettati come un unico sistema.",
        },
        {
          title: "Linee guida del brand",
          text: "Un manuale chiaro per applicare l'identità in modo coerente, anche da parte di altri.",
        },
        {
          title: "Materiali di comunicazione",
          text: "Presentazioni, stampati, template per social e documenti aziendali.",
        },
        {
          title: "Rebranding",
          text: "Evoluzione di un'identità esistente, mantenendo ciò che la rende riconoscibile.",
        },
      ],
    },
    examples: {
      title: "Dove può fare la differenza.",
      scenarios: [
        {
          situation: "Una nuova impresa che deve presentarsi al mercato.",
          solution:
            "Un'identità completa: marchio, palette, tipografia e una presentazione aziendale.",
        },
        {
          situation: "Un'azienda con un'immagine ormai datata.",
          solution:
            "Un rebranding che rinnova il marchio senza perdere ciò che lo rende riconoscibile.",
        },
        {
          situation: "Un professionista che vuole un'immagine coerente.",
          solution: "Un sistema visivo essenziale per sito, profili social e documenti.",
        },
      ],
      relatedConcept: "monoform",
    },
    process: {
      discover: {
        text: "Ascolto, analisi del contesto, del posizionamento e dei riferimenti.",
        output: "Piattaforma di brand",
      },
      design: {
        text: "Esplorazione dei concept, sviluppo del marchio e del sistema visivo.",
        output: "Identità visiva",
      },
      develop: {
        text: "Linee guida, file esecutivi e applicazioni principali.",
        output: "Brand kit completo",
      },
      evolve: {
        text: "Nuove applicazioni ed estensioni del sistema nel tempo.",
        output: "Identità aggiornata",
      },
    },
    cta: {
      title: "Costruiamo un'identità che ti rappresenti",
      text: "Partiamo da chi sei e da dove vuoi arrivare: il resto prende forma da lì.",
    },
  },

  "digital-growth": {
    slug: "digital-growth",
    seoTitle: "Digital Growth: manutenzione, ottimizzazione e supporto",
    seoDescription:
      "Manutenzione, ottimizzazione e supporto continuativo per siti e applicazioni: sicurezza, prestazioni, SEO tecnica e miglioramenti progressivi dopo il lancio.",
    visual: "growth",
    hero: {
      statement: "Dopo il lancio, il lavoro continua.",
      text: "Manutenzione, ottimizzazione e supporto continuativo per mantenere siti e applicazioni sicuri, veloci e in linea con gli obiettivi dell'impresa.",
    },
    context: {
      title: "Un progetto digitale fermo invecchia in fretta.",
      text: "Aggiornamenti di sicurezza, nuove esigenze, contenuti da cambiare, prestazioni da migliorare: un sito o un'applicazione hanno bisogno di cura costante. Offriamo un supporto continuativo che fa evolvere il progetto insieme all'impresa.",
      problems: [
        {
          title: "Aggiornamenti trascurati",
          text: "Software e componenti non aggiornati possono esporre a problemi di sicurezza.",
        },
        {
          title: "Prestazioni che peggiorano nel tempo",
          text: "Pagine sempre più lente e contenuti difficili da gestire.",
        },
        {
          title: "Nessun riferimento tecnico",
          text: "Quando serve una modifica, non è chiaro a chi rivolgersi.",
        },
        {
          title: "Decisioni senza dati",
          text: "Difficile capire che cosa funziona e che cosa migliorare.",
        },
      ],
    },
    solutions: {
      title: "Cura continua, miglioramenti misurabili.",
      items: [
        {
          title: "Manutenzione e sicurezza",
          text: "Aggiornamenti, backup, monitoraggio e gestione degli interventi in caso di problemi.",
        },
        {
          title: "Ottimizzazione delle prestazioni",
          text: "Analisi e miglioramento di velocità, stabilità e Core Web Vitals.",
        },
        {
          title: "SEO tecnica",
          text: "Struttura, metadati e dati strutturati per rendere il sito più leggibile dai motori di ricerca.",
        },
        {
          title: "Analisi e misurazione",
          text: "Configurazione di strumenti di analisi rispettosi della privacy e lettura periodica dei dati.",
        },
        {
          title: "Evoluzione continua",
          text: "Nuove funzioni, pagine e contenuti pianificati e rilasciati per fasi.",
        },
        {
          title: "Supporto",
          text: "Un riferimento diretto per richieste, dubbi e modifiche.",
        },
      ],
    },
    examples: {
      title: "Dove può fare la differenza.",
      scenarios: [
        {
          situation: "Un sito che nessuno aggiorna da tempo.",
          solution:
            "Un piano di manutenzione con aggiornamenti periodici, backup e verifiche di sicurezza.",
        },
        {
          situation: "Un ecommerce che vuole migliorare l'esperienza d'acquisto.",
          solution:
            "Un'analisi del percorso di acquisto e interventi mirati su velocità e usabilità.",
        },
        {
          situation: "Un'applicazione che deve crescere con nuovi utenti e funzioni.",
          solution: "Una roadmap di evoluzione con rilasci programmati e test a ogni passaggio.",
        },
      ],
    },
    process: {
      discover: {
        text: "Analisi tecnica di sicurezza, prestazioni e accessibilità dello stato attuale.",
        output: "Report iniziale",
      },
      design: {
        text: "Definizione delle priorità e di un piano di intervento sostenibile.",
        output: "Piano di manutenzione ed evoluzione",
      },
      develop: {
        text: "Aggiornamenti, ottimizzazioni e nuove funzioni rilasciate per fasi.",
        output: "Rilasci periodici",
      },
      evolve: {
        text: "Monitoraggio, lettura dei dati e nuove priorità: il ciclo ricomincia.",
        output: "Report periodici",
      },
    },
    cta: {
      title: "Facciamo crescere il tuo progetto digitale",
      text: "Che si tratti di un sito esistente o di un progetto appena pubblicato, possiamo prendercene cura.",
    },
  },
};

export function getServicePage(slug: string): ServicePageContent | undefined {
  return servicePages[slug];
}
