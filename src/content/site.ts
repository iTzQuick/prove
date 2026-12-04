import type { Locale } from "@/i18n/config";

import { legal } from "./legal";

type SiteConfig = {
  name: string;
  payoff: string;
  positioning: string;
  description: Record<Locale, string>;
  /**
   * Email di contatto. Finché è vuota (o un indirizzo di esempio) non viene mostrata
   * da nessuna parte: footer, menu, pagina Contatti e dati strutturati la nascondono.
   */
  contactEmail: string;
  /**
   * Dati legali mostrati nel footer solo se compilati.
   * Non inserire valori provvisori: un campo vuoto non viene mostrato.
   */
  legal: {
    companyName?: string;
    vatNumber?: string;
  };
};

/**
 * Dati generali del sito: unica fonte per nome, payoff, contatti e dati legali.
 * Email e dati legali si configurano senza toccare questo file: vedi docs/CONFIGURAZIONE.md.
 */
export const site: SiteConfig = {
  name: "QALVIO Labs",
  payoff: "Designed to evolve.",
  positioning: "Digital Innovation Studio",

  description: {
    it: "QALVIO Labs è un Digital Innovation Studio: esperienze digitali, automazioni, contenuti AI e brand design, progettati per evolvere.",
  },

  // Email professionale: si imposta con NEXT_PUBLIC_CONTACT_EMAIL (vedi docs/CONFIGURAZIONE.md).
  // Finché è vuota non compare da nessuna parte.
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "",

  // Ragione sociale e partita IVA arrivano da src/content/legal.ts (oggi vuoti: attività non ancora aperta).
  legal: {
    companyName: legal.controller.name ?? undefined,
    vatNumber: legal.controller.vatNumber ?? undefined,
  },
};

/** Vero se l'email è vuota o è un indirizzo di esempio (dominio riservato). */
export function isPlaceholderEmail(email: string): boolean {
  return email.trim() === "" || /@example\.(com|org|net)$/i.test(email);
}

/** Email da mostrare nel sito, oppure null finché non è stato inserito un indirizzo reale. */
export function getPublicContactEmail(): string | null {
  return isPlaceholderEmail(site.contactEmail) ? null : site.contactEmail.trim();
}
