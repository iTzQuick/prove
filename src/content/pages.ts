import type { Route } from "next";

import { site } from "./site";

/**
 * Registro delle pagine: unica fonte per percorsi, titoli e descrizioni SEO.
 * - live: pubblicata, indicizzabile, inclusa nella sitemap;
 * - draft: in preparazione, noindex ed esclusa dalla sitemap.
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
      "QALVIO Labs è un Digital Innovation Studio: approccio, metodo e valori con cui progettiamo.",
    status: "draft",
  },
  contacts: {
    path: "/contatti",
    title: "Contatti",
    description: "Scrivi a QALVIO Labs per raccontare il tuo progetto digitale.",
    status: "draft",
  },
} satisfies Record<string, PageEntry>;

export type PageKey = keyof typeof pages;
