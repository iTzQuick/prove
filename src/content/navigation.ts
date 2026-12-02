import type { Route } from "next";

import { pages } from "./pages";

export type NavItem = {
  label: string;
  href: Route;
  /** Breve descrizione, usata negli indici (es. pagina 404). */
  description: string;
};

/** Navigazione principale (header). */
export const primaryNav: NavItem[] = [
  {
    label: "Servizi",
    href: pages.services.path,
    description: "Le cinque aree di competenza dello studio.",
  },
  {
    label: "Progetti",
    href: pages.projects.path,
    description: "Concept dimostrativi del nostro approccio.",
  },
  {
    label: "Studio",
    href: pages.studio.path,
    description: "Chi siamo, metodo e valori.",
  },
];

/** Pagina contatti: CTA dell'header, menu mobile e footer. */
export const contactNav: NavItem = {
  label: "Contatti",
  href: pages.contacts.path,
  description: "Raccontaci il tuo progetto.",
};

/** Etichetta della call to action principale. */
export const contactCtaLabel = "Contattaci";
