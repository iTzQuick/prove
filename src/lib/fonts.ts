import { Inter, Space_Grotesk } from "next/font/google";

/**
 * Font self-hosted da next/font: scaricati in fase di build e serviti dal sito stesso,
 * senza richieste a Google dal browser del visitatore. Entrambi sono font variabili.
 */

/** Space Grotesk — titoli, headline e wordmark. */
export const fontDisplay = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

/** Inter — testi e interfaccia. */
export const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
