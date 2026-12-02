import type { MetadataRoute } from "next";

import { pages } from "@/content/pages";
import { servicePath, services } from "@/content/services";
import { absoluteUrl } from "@/lib/seo";

/**
 * Sitemap generata dal registro delle pagine: include solo le pagine pubblicate ("live").
 * Nessuna data di modifica inventata: lastModified verrà aggiunto con i contenuti reali.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = Object.values(pages)
    .filter((page) => page.status === "live")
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

  return [...staticPages, ...servicePages];
}
