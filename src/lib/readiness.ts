import { legal } from "@/content/legal";
import { pages, type PageKey } from "@/content/pages";

import { booking, contactForm } from "./integrations";

/**
 * Che cosa manca prima di poter pubblicare le pagine che dipendono da dati reali.
 * Le etichette sono mostrate nelle bozze di Privacy e Cookie e documentate in docs/CONFIGURAZIONE.md.
 */
export function missingLegalData(): string[] {
  const missing: string[] = [];
  const { controller, providers, retention, legalBasis } = legal;
  if (!controller.name) missing.push("Titolare del trattamento (ragione sociale o nome)");
  if (!controller.vatNumber) missing.push("Partita IVA");
  if (!controller.address) missing.push("Sede legale");
  if (!controller.email && !process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim())
    missing.push("Email per le richieste privacy");
  if (!providers.hosting) missing.push("Fornitore di hosting");
  if (!retention.serverLogs) missing.push("Tempi di conservazione dei log del server");
  if (contactForm.enabled) {
    if (!providers.contactForm) missing.push("Servizio di ricezione del modulo contatti");
    if (!retention.contactRequests) missing.push("Tempi di conservazione delle richieste");
    if (!legalBasis.contactRequests) missing.push("Base giuridica per le richieste di contatto");
  }
  if (booking.enabled && !providers.booking) missing.push("Piattaforma di prenotazione");
  if (!legal.lastReviewed) missing.push("Revisione dei testi con un consulente");
  return missing;
}

export function legalComplete(): boolean {
  return missingLegalData().length === 0;
}

/**
 * Vero se la pagina può essere indicizzata e inserita nella sitemap.
 * - Contatti: solo con il modulo collegato a un servizio reale e l'informativa completa.
 * - Privacy e Cookie: solo con i dati legali completi.
 */
export function isPublishable(key: PageKey): boolean {
  if (pages[key].status !== "live") return false;
  if (key === "contacts") return contactForm.enabled && legalComplete();
  if (key === "privacy" || key === "cookie") return legalComplete();
  return true;
}
