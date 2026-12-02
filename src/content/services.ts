import type { Route } from "next";

/**
 * Le cinque aree di business di QALVIO Labs.
 * Ogni area ha una pagina di dettaglio su /servizi/<slug> e una sezione con id="<slug>"
 * nella pagina /servizi (destinazione dei link /servizi#<slug> della homepage).
 */
export type Service = {
  index: string;
  slug: string;
  title: string;
  summary: string;
  /** Attività principali dell'area (dal posizionamento approvato). */
  capabilities: string[];
};

export const services: Service[] = [
  {
    index: "01",
    slug: "digital-experience",
    title: "Digital Experience",
    summary: "Siti web, ecommerce, landing page e UX/UI.",
    capabilities: ["Siti web", "Ecommerce", "Landing page", "UX/UI"],
  },
  {
    index: "02",
    slug: "business-automation",
    title: "Business Automation",
    summary: "Web app, dashboard, automazioni e gestione dati.",
    capabilities: ["Web app", "Dashboard", "Automazioni", "Gestione dati"],
  },
  {
    index: "03",
    slug: "ai-creative",
    title: "AI Creative",
    summary: "Immagini, video e campagne realizzati con l'intelligenza artificiale.",
    capabilities: ["Immagini AI", "Video AI", "Campagne"],
  },
  {
    index: "04",
    slug: "brand-design",
    title: "Brand & Design",
    summary: "Branding, identità visiva e comunicazione.",
    capabilities: ["Branding", "Identità visiva", "Comunicazione"],
  },
  {
    index: "05",
    slug: "digital-growth",
    title: "Digital Growth",
    summary: "Manutenzione, ottimizzazione e supporto continuativo.",
    capabilities: ["Manutenzione", "Ottimizzazione", "Supporto"],
  },
];

/** Percorso della pagina di dettaglio di un'area. */
export function servicePath(slug: string): Route {
  return `/servizi/${slug}` as Route;
}

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}
