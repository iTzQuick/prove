"use server";

import { site } from "@/content/site";
import {
  budgetOptions,
  HONEYPOT_FIELD,
  normalizeContactRequest,
  optionLabel,
  serviceOptions,
  validateContactRequest,
  type ContactState,
} from "@/lib/contact-form";
import { contactForm } from "@/lib/integrations";

const UPSTREAM_TIMEOUT_MS = 10_000;

/**
 * Invio del modulo contatti (azione server: funziona anche senza JavaScript).
 * Next.js verifica che la richiesta provenga dallo stesso sito (Origin/Host).
 *
 * I dati non vengono salvati né registrati nei log: se il modulo è collegato
 * (CONTACT_FORM_ENDPOINT) vengono inoltrati al servizio di ricezione; altrimenti
 * l'azione risponde "unavailable" senza trasmettere nulla.
 */
export async function sendContactRequest(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const data = normalizeContactRequest(Object.fromEntries(formData));
  const values = { ...data };

  const honeypot = formData.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { status: "rejected", values };
  }

  const errors = validateContactRequest(data);
  if (Object.keys(errors).length > 0) {
    return { status: "invalid", errors, values };
  }

  if (!contactForm.enabled || !contactForm.endpoint) {
    return { status: "unavailable", values };
  }

  const serviceLabel = optionLabel(serviceOptions, data.service);
  const payload = {
    ...(contactForm.accessKey ? { access_key: contactForm.accessKey } : {}),
    subject: `Nuova richiesta dal sito ${site.name}: ${serviceLabel}`,
    from_name: `${site.name} · sito web`,
    name: data.name,
    email: data.email,
    company: data.company,
    service: serviceLabel,
    budget: optionLabel(budgetOptions, data.budget),
    message: data.message,
    privacy_acknowledged: data.privacy,
    source: "/contatti",
    submitted_at: new Date().toISOString(),
  };

  try {
    const response = await fetch(contactForm.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) {
      // Solo lo stato HTTP: nessun dato personale nei log.
      console.error(`[contatti] il servizio di ricezione ha risposto ${response.status}`);
      return { status: "error", values };
    }
  } catch (error) {
    console.error(
      `[contatti] servizio di ricezione non raggiungibile (${error instanceof Error ? error.name : "errore"})`,
    );
    return { status: "error", values };
  }

  return { status: "success" };
}
