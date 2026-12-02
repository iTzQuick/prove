import type { Route } from "next";

/**
 * Concept dimostrativi: progetti ideati dallo studio per mostrare il proprio approccio.
 * NON sono lavori commissionati da clienti reali e vanno sempre etichettati come tali.
 * Il case study di ogni concept è su /progetti/<slug> (contenuti in case-studies.ts).
 */
export type Concept = {
  slug: string;
  name: string;
  /** Tipo di progetto mostrato nella card. */
  kind: string;
  /** Area di QALVIO Labs a cui appartiene (vedi services.ts). */
  area: string;
  summary: string;
  tags: string[];
};

export const concepts: Concept[] = [
  {
    slug: "moda-district",
    name: "MODA DISTRICT",
    kind: "Ecommerce",
    area: "Digital Experience",
    summary:
      "Ecommerce per un distretto di boutique indipendenti: un catalogo condiviso, le storie dei negozi e un unico percorso d'acquisto.",
    tags: ["Ecommerce", "UX/UI", "Art direction"],
  },
  {
    slug: "stockflow",
    name: "STOCKFLOW",
    kind: "Web app",
    area: "Business Automation",
    summary:
      "Web app per magazzino e ordini: scorte sempre aggiornate, flussi automatizzati e dashboard operative per chi gestisce la logistica.",
    tags: ["Web app", "Dashboard", "Automazioni"],
  },
  {
    slug: "monoform",
    name: "MONOFORM",
    kind: "Identità visiva",
    area: "Brand & Design",
    summary:
      "Identità per un marchio di arredo essenziale: monogramma costruito su forme primarie, sistema tipografico e linee guida.",
    tags: ["Branding", "Identità visiva"],
  },
  {
    slug: "neon-lab",
    name: "NEON LAB",
    kind: "Campagna AI",
    area: "AI Creative",
    summary:
      "Campagna visiva generata con l'intelligenza artificiale per un festival di musica elettronica: key visual, varianti social e video brevi.",
    tags: ["Immagini AI", "Video AI", "Campagne"],
  },
];

/** Percorso del case study di un concept. */
export function conceptPath(slug: string): Route {
  return `/progetti/${slug}` as Route;
}

export function getConcept(slug: string): Concept | undefined {
  return concepts.find((concept) => concept.slug === slug);
}
