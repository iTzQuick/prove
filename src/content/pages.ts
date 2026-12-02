import type { Route } from "next";

import { site } from "./site";

/**
 * Registro delle pagine: unica fonte per percorsi, titoli e descrizioni SEO.
 * - live: pronta per la pubblicazione;
 * - draft: in preparazione, noindex ed esclusa dalla sitemap.
 * Alcune pagine "live" diventano indicizzabili solo quando sono configurate
 * (Contatti, Privacy, Cookie): vedi isPublishable in src/lib/readiness.ts.
 */
export type PageEntry = {
  path: Route;
  /** Titolo breve: diventa "<titolo> — QALVIO Labs". */
  title: string;
  description: string;
  status: "live" | "draft";
};

export const pages = {
  home: {
    path: "/",
    title: `${site.name} — ${site.payoff}`,
    description:
      "QALVIO Labs progetta esperienze digitali, sviluppa tecnologia e crea nuove possibilità per le imprese: siti ed ecommerce, web app e automazioni, contenuti AI, brand design e crescita digitale.",
    status: "live",
  },
  services: {
    path: "/servizi",
    title: "Servizi",
    description:
      "Le cinque aree di QALVIO Labs: Digital Experience, Business Automation, AI Creative, Brand & Design e Digital Growth. Dall'idea alla crescita di un progetto digitale.",
    status: "live",
  },
  projects: {
    path: "/progetti",
    title: "Progetti",
    description:
      "Concept dimostrativi di QALVIO Labs: STOCKFLOW, MODA DISTRICT, MONOFORM e NEON LAB. Scenari ipotetici che mostrano l'approccio dello studio a web app, ecommerce, identità visive e campagne AI.",
    status: "live",
  },
  studio: {
    path: "/studio",
    title: "Studio",
    description:
      "QALVIO Labs è uno studio digitale indipendente: perché nasce, visione, metodo e le cinque aree con cui accompagna imprese e professionisti.",
    status: "live",
  },
  contacts: {
    path: "/contatti",
    title: "Contatti",
    description:
      "Richiedi un progetto o una consulenza a QALVIO Labs: racconta obiettivi e tempi, ti ricontatteremo per capire insieme come procedere.",
    status: "live",
  },
  privacy: {
    path: "/privacy",
    title: "Informativa sulla privacy",
    description:
      "Quali dati tratta il sito di QALVIO Labs, per quali finalità e con quali strumenti.",
    status: "live",
  },
  cookie: {
    path: "/cookie",
    title: "Cookie",
    description: "Informazioni sull'uso di cookie e tecnologie simili nel sito di QALVIO Labs.",
    status: "live",
  },
} satisfies Record<string, PageEntry>;

export type PageKey = keyof typeof pages;
