import type { MetadataRoute } from "next";

import { portfolioOrder } from "@/content/case-studies";
import { conceptPath } from "@/content/concepts";
import { pages } from "@/content/pages";
import { servicePath, services } from "@/content/services";
import { isPublishable } from "@/lib/readiness";
import { absoluteUrl } from "@/lib/seo";

/**
 * Sitemap generata dal registro delle pagine: include solo le pagine pubblicabili
 * (vedi isPublishable: Contatti, Privacy e Cookie entrano solo quando sono configurate).
 * Nessuna data di modifica inventata: lastModified verrà aggiunto con i contenuti reali.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = (Object.keys(pages) as (keyof typeof pages)[])
    .filter((key) => isPublishable(key))
    .map((key) => pages[key])
    .map((page) => ({
      url: absoluteUrl(page.path),
      changeFrequency: "monthly",
      priority: page.path === "/" ? 1 : 0.8,
    }));

  const servicePages: MetadataRoute.Sitemap = services.map((service) => ({
    url: absoluteUrl(servicePath(service.slug)),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const conceptPages: MetadataRoute.Sitemap = portfolioOrder.map((slug) => ({
    url: absoluteUrl(conceptPath(slug)),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticPages, ...servicePages, ...conceptPages];
}
