import type { Locale } from "@/i18n/config";

/**
 * Dati generali del sito: unica fonte per nome, payoff e contatti.
 * I valori segnati con TODO sono segnaposto da sostituire prima della pubblicazione.
 */
export const site = {
  name: "QALVIO Labs",
  payoff: "Designed to evolve.",
  positioning: "Digital Innovation Studio",

  description: {
    it: "QALVIO Labs è un Digital Innovation Studio: esperienze digitali, automazioni, contenuti AI e brand design, progettati per evolvere.",
  } satisfies Record<Locale, string>,

  // TODO: sostituire con l'indirizzo email definitivo. È l'unico punto da modificare.
  contactEmail: "info@example.com",
} as const;
