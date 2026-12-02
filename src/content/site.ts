import type { Locale } from "@/i18n/config";

type SiteConfig = {
  name: string;
  payoff: string;
  positioning: string;
  description: Record<Locale, string>;
  /** Email di contatto mostrata nel sito. */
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
 * I valori segnati con TODO sono segnaposto da sostituire prima della pubblicazione.
 */
export const site: SiteConfig = {
  name: "QALVIO Labs",
  payoff: "Designed to evolve.",
  positioning: "Digital Innovation Studio",

  description: {
    it: "QALVIO Labs è un Digital Innovation Studio: esperienze digitali, automazioni, contenuti AI e brand design, progettati per evolvere.",
  },

  // TODO: sostituire con l'indirizzo email definitivo. È l'unico punto da modificare.
  contactEmail: "info@example.com",

  // TODO: compilare quando disponibili (ragione sociale e partita IVA).
  legal: {},
};

/** Vero se l'email è ancora un segnaposto (dominio riservato agli esempi). */
export function isPlaceholderEmail(email: string): boolean {
  return /@example\.(com|org|net)$/i.test(email);
}
