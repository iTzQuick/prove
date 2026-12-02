/**
 * Modulo contatti: campi, opzioni e validazione condivisi tra browser e server.
 * Nessuna dipendenza esterna: lo stesso codice valida nel browser e nell'azione server
 * (src/app/(it)/(site)/contatti/actions.ts).
 */

import { services } from "@/content/services";

export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 3000;
const NAME_MAX = 100;
const COMPANY_MAX = 120;
const EMAIL_MAX = 254;

export const serviceOptions = [
  ...services.map((service) => ({ value: service.slug, label: service.title })),
  { value: "piu-aree", label: "Più aree o non so ancora" },
] as const satisfies readonly { value: string; label: string }[];

/**
 * Fasce di budget indicative. Sono una scelta commerciale dello studio, non dati:
 * si possono modificare o togliere qui (il campo è facoltativo).
 */
export const budgetOptions = [
  { value: "da-definire", label: "Da definire insieme" },
  { value: "fino-5k", label: "Fino a 5.000 €" },
  { value: "5k-15k", label: "5.000 – 15.000 €" },
  { value: "15k-30k", label: "15.000 – 30.000 €" },
  { value: "oltre-30k", label: "Oltre 30.000 €" },
] as const satisfies readonly { value: string; label: string }[];

export type ContactField =
  "name" | "email" | "company" | "service" | "budget" | "message" | "privacy";

/** Ordine dei campi nel modulo (anche per il riepilogo degli errori). */
export const contactFields: ContactField[] = [
  "name",
  "email",
  "company",
  "service",
  "budget",
  "message",
  "privacy",
];

export type ContactRequest = {
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  privacy: boolean;
};

export type ContactErrors = Partial<Record<ContactField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Normalizza un oggetto qualsiasi (FormData convertito o JSON) nei campi attesi. */
export function normalizeContactRequest(input: Record<string, unknown>): ContactRequest {
  return {
    name: text(input.name).replace(/\s+/g, " "),
    email: text(input.email).toLowerCase(),
    company: text(input.company).replace(/\s+/g, " "),
    service: text(input.service),
    budget: text(input.budget),
    message: text(input.message).replace(/\r\n/g, "\n"),
    privacy: input.privacy === true || input.privacy === "on" || input.privacy === "true",
  };
}

/** Controlla i campi e restituisce un messaggio per ogni errore (vuoto se tutto è valido). */
export function validateContactRequest(data: ContactRequest): ContactErrors {
  const errors: ContactErrors = {};

  if (data.name.length < 2) errors.name = "Inserisci nome e cognome.";
  else if (data.name.length > NAME_MAX)
    errors.name = `Nome e cognome possono avere al massimo ${NAME_MAX} caratteri.`;

  if (!data.email) errors.email = "Inserisci un indirizzo email.";
  else if (data.email.length > EMAIL_MAX || !EMAIL_PATTERN.test(data.email))
    errors.email = "Inserisci un indirizzo email valido, ad esempio nome@dominio.it.";

  if (data.company.length > COMPANY_MAX)
    errors.company = `Il nome dell'azienda può avere al massimo ${COMPANY_MAX} caratteri.`;

  if (!serviceOptions.some((option) => option.value === data.service))
    errors.service = "Scegli il servizio che ti interessa.";

  if (data.budget && !budgetOptions.some((option) => option.value === data.budget))
    errors.budget = "Scegli una delle fasce proposte oppure lascia il campo vuoto.";

  if (data.message.length < MESSAGE_MIN)
    errors.message = `Descrivi il progetto in almeno ${MESSAGE_MIN} caratteri.`;
  else if (data.message.length > MESSAGE_MAX)
    errors.message = `La descrizione può avere al massimo ${MESSAGE_MAX} caratteri.`;

  if (!data.privacy) errors.privacy = "Conferma di aver letto l'informativa sulla privacy.";

  return errors;
}

export function optionLabel(
  options: readonly { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? "";
}

/**
 * Campo trappola per i bot: nascosto alle persone e ignorato dalla compilazione automatica.
 * Se arriva compilato, la richiesta viene scartata e il modulo lo dice (nessuna finta conferma).
 */
export const HONEYPOT_FIELD = "qv_riferimento";

/**
 * Esito dell'invio, restituito dall'azione server al modulo.
 * - success: il servizio di ricezione ha confermato (risposta 2xx);
 * - unavailable: modulo non collegato, nulla è stato inviato;
 * - invalid: campi da correggere;
 * - rejected: richiesta scartata (campo trappola compilato o provenienza non valida);
 * - error: il servizio di ricezione non ha risposto o ha rifiutato la richiesta.
 */
export type ContactState = {
  status: "idle" | "success" | "unavailable" | "invalid" | "rejected" | "error";
  errors?: ContactErrors;
  /** Valori inviati, per ricompilare il modulo quando JavaScript non è disponibile. */
  values?: Omit<ContactRequest, "privacy"> & { privacy: boolean };
};

export const initialContactState: ContactState = { status: "idle" };
