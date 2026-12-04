import type { Metadata, Viewport } from "next";

import { RevealController } from "@/components/motion/reveal-controller";
import { JsonLd } from "@/components/seo/json-ld";
import { localeSettings, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { fontDisplay, fontSans } from "@/lib/fonts";
import { baseMetadata, siteJsonLd } from "@/lib/seo";

import "../globals.css";

// Root layout della versione italiana (route group "(it)": non compare negli URL).
const locale: Locale = "it";

export const metadata: Metadata = baseMetadata;

export const viewport: Viewport = {
  // Graphite (--color-canvas): colore della barra del browser su mobile.
  themeColor: "#0f1116",
  colorScheme: "dark",
};

export default function ItalianRootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={localeSettings[locale].htmlLang}
      // scroll-pt-20: le ancore non finiscono sotto l'header sticky (80px)
      className={cn(fontDisplay.variable, fontSans.variable, "scroll-pt-20")}
    >
      <body>
        <JsonLd data={siteJsonLd()} />
        {children}
        <RevealController />
      </body>
    </html>
  );
}
