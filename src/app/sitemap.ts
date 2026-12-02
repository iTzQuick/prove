import type { MetadataRoute } from "next";

import { pages } from "@/content/pages";
import { absoluteUrl } from "@/lib/seo";

/**
 * Sitemap generata dal registro delle pagine: include solo le pagine pubblicate ("live").
 * Nessuna data di modifica inventata: lastModified verrà aggiunto con i contenuti reali.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(pages)
    .filter((page) => page.status === "live")
    .map((page) => ({
      url: absoluteUrl(page.path),
      changeFrequency: "monthly",
      priority: page.path === "/" ? 1 : 0.8,
    }));
}
