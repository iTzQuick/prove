"use client";

import type { Route } from "next";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { SmartLink } from "@/components/ui/smart-link";
import { cn } from "@/lib/cn";
import {
  budgetOptions,
  contactFields,
  HONEYPOT_FIELD,
  initialContactState,
  MESSAGE_MAX,
  MESSAGE_MIN,
  normalizeContactRequest,
  serviceOptions,
  validateContactRequest,
  type ContactErrors,
  type ContactField,
  type ContactRequest,
  type ContactState,
} from "@/lib/contact-form";
import { mailtoHref } from "@/lib/href";

type ContactFormProps = {
  action: (state: ContactState, formData: FormData) => Promise<ContactState>;
  /** Vero se il modulo è collegato a un servizio di ricezione (CONTACT_FORM_ENDPOINT). */
  enabled: boolean;
  privacyHref: Route;
  /** Email pubblica, se configurata: proposta come alternativa in caso di problemi. */
  email: string | null;
};

const emptyValues: ContactRequest = {
  name: "",
  email: "",
  company: "",
  service: "",
  budget: "",
  message: "",
  privacy: false,
};

const fieldLabels: Record<ContactField, string> = {
  name: "Nome e cognome",
  email: "Email",
  company: "Azienda",
  service: "Servizio richiesto",
  budget: "Budget indicativo",
  message: "Descrizione del progetto",
  privacy: "Informativa sulla privacy",
};

const fieldId = (field: ContactField) => `contatto-${field}`;
const errorId = (field: ContactField) => `contatto-${field}-errore`;

/** Porta il focus a un messaggio e lo centra nello schermo, lontano dall'header fisso. */
function reveal(element: HTMLElement | null) {
  if (!element) return;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "center" });
}

function withoutEmpty(errors: ContactErrors): ContactErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => Boolean(message)),
  ) as ContactErrors;
}

/** Segno d'errore: quadrato pieno con "!" (l'errore non è affidato al solo colore). */
function ErrorMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-[0.2em] size-4 shrink-0">
      <rect width={16} height={16} className="fill-ink" />
      <path d="M8 3.5v5.5M8 11v1.5" className="stroke-canvas" strokeWidth={1.75} />
    </svg>
  );
}

function FieldError({ field, message }: { field: ContactField; message?: string }) {
  if (!message) return null;
  return (
    <p id={errorId(field)} className="mt-2 flex gap-2 text-small font-medium text-ink">
      <ErrorMark />
      <span>
        <span className="sr-only">Errore: </span>
        {message}
      </span>
    </p>
  );
}

const controlClasses =
  "w-full rounded-xs border border-line-strong bg-canvas px-4 py-3 text-body text-ink transition-colors duration-200 hover:border-ink focus-visible:border-ink aria-[invalid=true]:border-ink aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-ink";

function Field({
  field,
  optional,
  hint,
  error,
  children,
  className,
}: {
  field: ContactField;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={fieldId(field)} className="flex items-baseline gap-2 font-medium text-ink">
        {fieldLabels[field]}
        {optional ? (
          <span className="text-small font-normal text-ink-muted">(facoltativo)</span>
        ) : null}
      </label>
      {hint ? (
        <p id={`${fieldId(field)}-aiuto`} className="mt-1 text-small text-ink-muted">
          {hint}
        </p>
      ) : null}
      <div className="mt-2">{children}</div>
      <FieldError field={field} message={error} />
    </div>
  );
}

/** aria-describedby: suggerimento ed eventuale errore. */
function describedBy(field: ContactField, error?: string, hint = false, extra?: string) {
  const ids = [
    hint ? `${fieldId(field)}-aiuto` : null,
    extra ?? null,
    error ? errorId(field) : null,
  ];
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}

/**
 * Modulo di richiesta progetto.
 * - Validazione nel browser e di nuovo sul server, con riepilogo degli errori che riceve il focus.
 * - Se il modulo non è collegato (enabled=false) nulla viene inviato e il modulo lo dichiara.
 * - La conferma compare solo dopo la risposta positiva del servizio di ricezione.
 * - Senza JavaScript il modulo funziona comunque tramite l'azione server.
 */
export function ContactForm({ action, enabled, privacyHref, email }: ContactFormProps) {
  const [state, formAction, pending] = useActionState(action, initialContactState);
  const [values, setValues] = useState<ContactRequest>(() => state.values ?? emptyValues);
  const [clientErrors, setClientErrors] = useState<ContactErrors | null>(null);
  const [localUnavailable, setLocalUnavailable] = useState(false);
  // Esito del server già superato da un nuovo tentativo: non va più mostrato.
  const [dismissedState, setDismissedState] = useState<ContactState | null>(null);

  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  const serverErrors = state.status === "invalid" ? (state.errors ?? {}) : {};
  const errors = clientErrors ?? serverErrors;
  const errorList = contactFields.filter((field) => errors[field]);
  const status = localUnavailable
    ? "unavailable"
    : dismissedState === state
      ? "idle"
      : state.status;

  // Dopo una risposta del server, il focus va al riepilogo, al messaggio o alla conferma.
  useEffect(() => {
    if (state.status === "idle") return;
    if (state.status === "success") reveal(successRef.current);
    else if (state.status === "invalid") reveal(summaryRef.current);
    else reveal(statusRef.current);
  }, [state]);

  function update(field: ContactField, value: string | boolean) {
    const next = { ...values, [field]: value };
    setValues(next);
    // Un errore già segnalato si aggiorna mentre si corregge il campo.
    if (errors[field]) {
      const found = validateContactRequest(normalizeContactRequest(next));
      setClientErrors(withoutEmpty({ ...errors, [field]: found[field] }));
    }
  }

  function onChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    const field = name as ContactField;
    if (event.target instanceof HTMLInputElement && event.target.type === "checkbox") {
      update(field, event.target.checked);
    } else {
      update(field, value);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const found = validateContactRequest(normalizeContactRequest(Object.fromEntries(formData)));

    setDismissedState(state);

    if (Object.keys(found).length > 0) {
      flushSync(() => {
        setLocalUnavailable(false);
        setClientErrors(found);
      });
      reveal(summaryRef.current);
      return;
    }

    if (!enabled) {
      // Nessuna infrastruttura di ricezione: non si invia nulla e lo si dice chiaramente.
      flushSync(() => {
        setClientErrors({});
        setLocalUnavailable(true);
      });
      reveal(statusRef.current);
      return;
    }

    setClientErrors({});
    setLocalUnavailable(false);
    startTransition(() => formAction(formData));
  }

  function focusField(event: MouseEvent<HTMLAnchorElement>, field: ContactField) {
    const target = document.getElementById(fieldId(field));
    if (!target) return;
    event.preventDefault();
    reveal(target);
  }

  if (state.status === "success") {
    return (
      <div className="border border-line-strong p-6 md:p-10">
        <Icon name="check" size={32} className="text-ink" />
        <h3 ref={successRef} tabIndex={-1} className="mt-6 font-display text-h3 text-ink">
          Richiesta inviata.
        </h3>
        <p className="mt-4 max-w-prose text-ink-muted">
          Il servizio di ricezione ha confermato l&apos;invio. Ti ricontatteremo all&apos;indirizzo
          email che hai indicato.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="richiesta-titolo"
      className="relative"
    >
      {!enabled ? (
        <div className="mb-10 flex gap-4 border border-line-strong p-5 md:p-6">
          <span aria-hidden="true" className="mt-[0.45em] size-2.5 shrink-0 bg-ink" />
          <div>
            <p className="font-medium text-ink">Invio non ancora attivo</p>
            <p className="mt-1 text-small text-ink-muted">
              Il modulo non è ancora collegato al servizio che riceve le richieste: per ora i dati
              inseriti non vengono inviati.
              {email
                ? " Nel frattempo puoi scriverci all'indirizzo indicato in questa pagina."
                : null}
            </p>
          </div>
        </div>
      ) : null}

      {errorList.length > 0 ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="contatto-riepilogo-titolo"
          className="mb-10 border-2 border-ink p-5 md:p-6"
        >
          <p id="contatto-riepilogo-titolo" className="flex gap-2 font-medium text-ink">
            <ErrorMark />
            {errorList.length === 1
              ? "Controlla un campo prima di inviare"
              : `Controlla ${errorList.length} campi prima di inviare`}
          </p>
          <ul className="mt-3 space-y-1 pl-6">
            {errorList.map((field) => (
              <li key={field}>
                <a
                  href={`#${fieldId(field)}`}
                  onClick={(event) => focusField(event, field)}
                  className="link-underline text-small text-ink"
                >
                  {fieldLabels[field]}: {errors[field]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="text-small text-ink-muted">
        Tutti i campi sono obbligatori, tranne quelli indicati come facoltativi.
      </p>

      <div className="mt-8 grid gap-x-grid-gap gap-y-8 md:grid-cols-2">
        <Field field="name" error={errors.name}>
          <input
            id={fieldId("name")}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={values.name}
            onChange={onChange}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name", errors.name)}
            className={controlClasses}
          />
        </Field>

        <Field field="email" error={errors.email}>
          <input
            id={fieldId("email")}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            required
            maxLength={254}
            value={values.email}
            onChange={onChange}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("email", errors.email)}
            className={controlClasses}
          />
        </Field>

        <Field field="company" optional error={errors.company}>
          <input
            id={fieldId("company")}
            name="company"
            type="text"
            autoComplete="organization"
            maxLength={120}
            value={values.company}
            onChange={onChange}
            aria-invalid={errors.company ? true : undefined}
            aria-describedby={describedBy("company", errors.company)}
            className={controlClasses}
          />
        </Field>

        <Field field="service" error={errors.service}>
          <div className="relative">
            <select
              id={fieldId("service")}
              name="service"
              required
              value={values.service}
              onChange={onChange}
              aria-invalid={errors.service ? true : undefined}
              aria-describedby={describedBy("service", errors.service)}
              className={cn(controlClasses, "appearance-none pr-12")}
            >
              <option value="" disabled>
                Scegli un&apos;area
              </option>
              {serviceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Icon
              name="arrow-down"
              size={18}
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink"
            />
          </div>
        </Field>

        <Field
          field="budget"
          optional
          hint="Una fascia di massima ci aiuta a proporre la soluzione più adatta."
          error={errors.budget}
          className="md:col-span-2"
        >
          <div className="relative md:max-w-[calc(50%-var(--spacing-grid-gap)/2)]">
            <select
              id={fieldId("budget")}
              name="budget"
              value={values.budget}
              onChange={onChange}
              aria-invalid={errors.budget ? true : undefined}
              aria-describedby={describedBy("budget", errors.budget, true)}
              className={cn(controlClasses, "appearance-none pr-12")}
            >
              <option value="">Preferisco non indicarlo</option>
              {budgetOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Icon
              name="arrow-down"
              size={18}
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink"
            />
          </div>
        </Field>

        <Field
          field="message"
          hint="Obiettivi, punto di partenza, tempi desiderati: tutto ciò che ci aiuta a capire il progetto."
          error={errors.message}
          className="md:col-span-2"
        >
          <textarea
            id={fieldId("message")}
            name="message"
            required
            rows={7}
            minLength={MESSAGE_MIN}
            maxLength={MESSAGE_MAX}
            value={values.message}
            onChange={onChange}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={describedBy(
              "message",
              errors.message,
              true,
              "contatto-message-conteggio",
            )}
            className={cn(controlClasses, "min-h-44 resize-y")}
          />
          <p
            id="contatto-message-conteggio"
            className="mt-2 text-right text-small text-ink-muted tabular-nums"
          >
            {values.message.trim().length} / {MESSAGE_MAX} caratteri (minimo {MESSAGE_MIN})
          </p>
        </Field>

        <div className="md:col-span-2">
          <div className="flex gap-3">
            <input
              id={fieldId("privacy")}
              name="privacy"
              type="checkbox"
              required
              checked={values.privacy}
              onChange={onChange}
              aria-invalid={errors.privacy ? true : undefined}
              aria-describedby={describedBy("privacy", errors.privacy)}
              className="mt-0.5 size-5 shrink-0 accent-ink"
            />
            <label htmlFor={fieldId("privacy")} className="text-small text-ink">
              Ho letto l&apos;
              <SmartLink href={privacyHref} target="_blank" className="link-underline font-medium">
                informativa sulla privacy
                <span className="sr-only"> (si apre in una nuova scheda)</span>
              </SmartLink>
              .
            </label>
          </div>
          <FieldError field="privacy" message={errors.privacy} />
        </div>
      </div>

      {/* Campo trappola per i bot: fuori schermo, non raggiungibile da tastiera */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contatto-riferimento">Non compilare questo campo</label>
        <input
          id="contatto-riferimento"
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      {status === "unavailable" || status === "error" || status === "rejected" ? (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="alert"
          className="mt-10 flex gap-3 border-2 border-ink p-5 md:p-6"
        >
          <ErrorMark />
          <div>
            <p className="font-medium text-ink">
              {status === "unavailable" ? "Invio non disponibile" : "Richiesta non inviata"}
            </p>
            <p className="mt-1 text-small text-ink-muted">
              {status === "unavailable"
                ? "Il modulo non è ancora collegato a un servizio di ricezione: la richiesta non è stata inviata. I dati restano solo in questa pagina."
                : status === "error"
                  ? "Il servizio di ricezione non ha confermato l'invio, quindi la richiesta non è arrivata. I dati sono ancora nel modulo: riprova tra qualche minuto."
                  : "La richiesta è stata scartata dai controlli automatici. Ricarica la pagina e riprova."}
              {email && status !== "rejected" ? (
                <>
                  {" "}
                  Puoi anche scriverci a{" "}
                  <a href={mailtoHref(email)} className="link-underline text-ink">
                    {email}
                  </a>
                  .
                </>
              ) : null}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Button type="submit" size="lg" icon="arrow-right" disabled={pending}>
          {pending ? "Invio in corso…" : "Invia la richiesta"}
        </Button>
        {pending ? (
          <p role="status" className="text-small text-ink-muted">
            Stiamo inviando la richiesta, attendi la conferma.
          </p>
        ) : null}
      </div>
    </form>
  );
}
