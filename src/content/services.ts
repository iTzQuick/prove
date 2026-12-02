/**
 * Le cinque aree di business di QALVIO Labs.
 * Lo slug diventerà l'URL della pagina di dettaglio (/servizi/<slug>) nella Fase 4.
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
