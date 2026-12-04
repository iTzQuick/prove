import type { Metadata } from "next";

import { pages, type PageKey } from "@/content/pages";
import { services } from "@/content/services";
import { getPublicContactEmail, site } from "@/content/site";
import { defaultLocale, localeSettings } from "@/i18n/config";

import { isPublishable } from "./readiness";

/**
 * URL pubblico del sito, da NEXT_PUBLIC_SITE_URL (vedi .env.example).
 * Finché non è impostato il sito NON è indicizzabile: noindex su tutte le pagine,
 * robots.txt chiuso e JSON-LD senza URL. Così un'anteprima non finisce nei motori di ricerca.
 */
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || null;

if (configuredSiteUrl) {
  // Fallisce subito in build se il valore non è un URL valido.
  new URL(configuredSiteUrl);
}

export const siteUrl = configuredSiteUrl ?? "http://localhost:3000";

export const indexingEnabled = configuredSiteUrl !== null;

export function absoluteUrl(path: string): string {
  return new URL(path, `${siteUrl}/`).toString();
}

const ogLocale = localeSettings[defaultLocale].ogLocale;

/** Immagine di condivisione comune a tutte le pagine (generata da src/app/og-image.png). */
export const ogImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: `${site.name} — ${site.payoff}`,
  type: "image/png",
};

/** Metadati comuni a tutto il sito (root layout). */
export const baseMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: pages.home.title,
    template: `%s — ${site.name}`,
  },
  description: site.description[defaultLocale],
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: ogLocale,
    siteName: site.name,
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", images: [ogImage.url] },
  robots: indexingEnabled ? { index: true, follow: true } : { index: false, follow: false },
  formatDetection: { email: false, telephone: false, address: false },
};

type MetadataInput = {
  title: string;
  description: string;
  path: string;
  /** Titolo completo, senza il suffisso "— QALVIO Labs". */
  absoluteTitle?: boolean;
  noindex?: boolean;
};

/** Metadati di una pagina: titolo, descrizione, canonical, Open Graph e robots. */
export function buildMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noindex = false,
}: MetadataInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} — ${site.name}`;
  const index = indexingEnabled && !noindex;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    // Canonical e og:url solo con il dominio definitivo: senza, punterebbero a un host provvisorio.
    ...(indexingEnabled ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type: "website",
      locale: ogLocale,
      siteName: site.name,
      ...(indexingEnabled ? { url: path } : {}),
      title: fullTitle,
      description,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [ogImage.url] },
    robots: index ? { index: true, follow: true } : { index: false, follow: indexingEnabled },
  };
}

/** Pagina 404: mai indicizzata, né seguita. Usata da not-found.tsx e dalla rotta [...percorso]. */
export const notFoundMetadata: Metadata = {
  title: "Pagina non trovata",
  description: "La pagina richiesta non esiste o è stata spostata.",
  robots: { index: false, follow: false },
};

/** Metadati di una pagina del registro (src/content/pages.ts). */
export function pageMetadata(key: PageKey): Metadata {
  const page = pages[key];
  return buildMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    absoluteTitle: key === "home",
    noindex: !isPublishable(key),
  });
}

/**
 * Dati strutturati schema.org con soli dati reali:
 * URL solo se il dominio è configurato, email solo se non è un segnaposto.
 */
export function siteJsonLd() {
  const email = getPublicContactEmail() ?? undefined;
  const organizationId = indexingEnabled ? `${siteUrl}/#organization` : undefined;

  const organization = {
    "@type": "Organization",
    ...(organizationId ? { "@id": organizationId, url: siteUrl } : {}),
    name: site.name,
    slogan: site.payoff,
    description: site.description[defaultLocale],
    knowsAbout: services.map((service) => service.title),
    ...(email ? { email } : {}),
  };

  const website = {
    "@type": "WebSite",
    ...(indexingEnabled ? { "@id": `${siteUrl}/#website`, url: siteUrl } : {}),
    name: site.name,
    inLanguage: localeSettings[defaultLocale].htmlLang,
    publisher: organizationId
      ? { "@id": organizationId }
      : { "@type": "Organization", name: site.name },
  };

  return { "@context": "https://schema.org", "@graph": [organization, website] };
}

type ServiceJsonLdInput = { title: string; slug: string; description: string };

/**
 * Dati strutturati di una pagina servizio: Service (fornito da QALVIO Labs) e, solo con il
 * dominio configurato, BreadcrumbList con URL assoluti.
 */
export function serviceJsonLd({ title, slug, description }: ServiceJsonLdInput) {
  const url = absoluteUrl(`/servizi/${slug}`);
  const service = {
    "@type": "Service",
    name: title,
    serviceType: title,
    description,
    inLanguage: localeSettings[defaultLocale].htmlLang,
    ...(indexingEnabled ? { url } : {}),
    provider: indexingEnabled
      ? { "@id": `${siteUrl}/#organization` }
      : { "@type": "Organization", name: site.name },
  };

  const breadcrumbs = indexingEnabled
    ? [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Servizi", item: absoluteUrl("/servizi") },
            { "@type": "ListItem", position: 3, name: title, item: url },
          ],
        },
      ]
    : [];

  return { "@context": "https://schema.org", "@graph": [service, ...breadcrumbs] };
}

type ConceptJsonLdInput = { name: string; slug: string; description: string; genre: string };

/**
 * Dati strutturati di un case study: CreativeWork esplicitamente marcato come concept
 * dimostrativo (creativeWorkStatus), creato da QALVIO Labs. Nessun cliente o committente.
 */
export function conceptJsonLd({ name, slug, description, genre }: ConceptJsonLdInput) {
  const url = absoluteUrl(`/progetti/${slug}`);
  const work = {
    "@type": "CreativeWork",
    name,
    description,
    genre,
    creativeWorkStatus: "Concept dimostrativo",
    inLanguage: localeSettings[defaultLocale].htmlLang,
    ...(indexingEnabled ? { url } : {}),
    creator: indexingEnabled
      ? { "@id": `${siteUrl}/#organization` }
      : { "@type": "Organization", name: site.name },
  };

  const breadcrumbs = indexingEnabled
    ? [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Progetti", item: absoluteUrl("/progetti") },
            { "@type": "ListItem", position: 3, name, item: url },
          ],
        },
      ]
    : [];

  return { "@context": "https://schema.org", "@graph": [work, ...breadcrumbs] };
}
