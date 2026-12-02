import type { MetadataRoute } from "next";

import { absoluteUrl, indexingEnabled, siteUrl } from "@/lib/seo";

/**
 * Senza NEXT_PUBLIC_SITE_URL (sviluppo, anteprime) il sito è chiuso ai motori di ricerca.
 * In produzione è aperto e indica la sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  if (!indexingEnabled) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteUrl,
  };
}
