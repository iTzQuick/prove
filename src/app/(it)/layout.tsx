import type { Metadata } from "next";

import { MotionProvider } from "@/components/motion/motion-provider";
import { site } from "@/content/site";
import { localeSettings, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { fontDisplay, fontSans } from "@/lib/fonts";

import "../globals.css";

// Root layout della versione italiana (route group "(it)": non compare negli URL).
const locale: Locale = "it";

export const metadata: Metadata = {
  title: {
    default: `${site.name} — ${site.payoff}`,
    template: `%s — ${site.name}`,
  },
  description: site.description[locale],
};

export default function ItalianRootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={localeSettings[locale].htmlLang}
      className={cn(fontDisplay.variable, fontSans.variable)}
    >
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
