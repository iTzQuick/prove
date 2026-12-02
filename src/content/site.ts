import type { Locale } from "@/i18n/config";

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
 * I valori segnati con TODO vanno compilati prima della pubblicazione.
 */
export const site: SiteConfig = {
  name: "QALVIO Labs",
  payoff: "Designed to evolve.",
  positioning: "Digital Innovation Studio",

  description: {
    it: "QALVIO Labs è un Digital Innovation Studio: esperienze digitali, automazioni, contenuti AI e brand design, progettati per evolvere.",
  },

  // TODO: inserire l'indirizzo email definitivo (es. "nome@dominio.it"). È l'unico punto da modificare:
  // da quel momento compare automaticamente in footer, menu mobile, pagina Contatti e JSON-LD.
  contactEmail: "",

  // TODO: compilare quando disponibili (ragione sociale e partita IVA).
  legal: {},
};

/** Vero se l'email è vuota o è un indirizzo di esempio (dominio riservato). */
export function isPlaceholderEmail(email: string): boolean {
  return email.trim() === "" || /@example\.(com|org|net)$/i.test(email);
}

/** Email da mostrare nel sito, oppure null finché non è stato inserito un indirizzo reale. */
export function getPublicContactEmail(): string | null {
  return isPlaceholderEmail(site.contactEmail) ? null : site.contactEmail.trim();
}
