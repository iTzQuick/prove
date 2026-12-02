/**
 * Integrazioni esterne, configurate solo tramite variabili d'ambiente (vedi .env.example
 * e docs/CONFIGURAZIONE.md). Modulo lato server: i valori non arrivano al browser.
 * Nessun valore predefinito: senza configurazione le funzioni restano disattivate o nascoste.
 */

type HttpsUrl = `https://${string}`;

function readHttpsUrl(name: string): HttpsUrl | null {
  const raw = process.env[name]?.trim();
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`${name} non è un URL valido.`);
  }
  if (url.protocol !== "https:") {
    throw new Error(`${name} deve usare https.`);
  }
  return url.toString() as HttpsUrl;
}

/**
 * Modulo contatti. CONTACT_FORM_ENDPOINT è l'indirizzo (https) di un servizio che riceve
 * le richieste in JSON: ad esempio un endpoint Formspree, Web3Forms, Make, Zapier o n8n.
 * CONTACT_FORM_ACCESS_KEY è facoltativa (alcuni servizi, come Web3Forms, la richiedono nel corpo).
 */
export const contactForm = {
  endpoint: readHttpsUrl("CONTACT_FORM_ENDPOINT"),
  accessKey: process.env.CONTACT_FORM_ACCESS_KEY?.trim() || null,
  get enabled() {
    return this.endpoint !== null;
  },
};

function bookingProviderName(url: string): string {
  const host = new URL(url).hostname;
  if (host === "calendly.com" || host.endsWith(".calendly.com")) return "Calendly";
  if (host === "cal.com" || host.endsWith(".cal.com")) return "Cal.com";
  return "piattaforma esterna";
}

/**
 * Prenotazione consulenze. BOOKING_URL è il link pubblico della pagina di prenotazione
 * (es. Calendly o Cal.com). Il sito non incorpora script di terze parti: il link apre la
 * piattaforma in una nuova scheda, così non vengono installati cookie sul sito.
 */
const bookingUrl = readHttpsUrl("BOOKING_URL");

export const booking = {
  url: bookingUrl,
  provider: bookingUrl ? bookingProviderName(bookingUrl) : null,
  get enabled() {
    return this.url !== null;
  },
};
