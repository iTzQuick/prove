import type { Route } from "next";

/** Link verso altri siti o protocolli (email, telefono). */
export type ExternalHref =
  `http://${string}` | `https://${string}` | `mailto:${string}` | `tel:${string}`;

/** Ancora nella pagina corrente. */
export type AnchorHref = `#${string}`;

/**
 * Destinazione di un link. Le rotte interne sono tipizzate da Next.js (typedRoutes):
 * un href verso una pagina inesistente è un errore di compilazione.
 */
export type Href = Route | ExternalHref | AnchorHref;

export function isExternalHref(href: string): href is ExternalHref {
  return /^(https?:|mailto:|tel:)/.test(href);
}

export function isAnchorHref(href: string): href is AnchorHref {
  return href.startsWith("#");
}

/** I siti esterni si aprono in una nuova scheda; email e telefono no. */
export function opensInNewTab(href: string): boolean {
  return /^https?:/.test(href);
}

export function mailtoHref(email: string): ExternalHref {
  return `mailto:${email}`;
}
