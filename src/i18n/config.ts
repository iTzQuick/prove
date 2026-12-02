/**
 * Configurazione delle lingue del sito.
 *
 * Oggi il sito è solo in italiano. Le rotte italiane vivono nel route group `src/app/(it)/`
 * e non hanno prefisso negli URL (`/servizi`, `/contatti`, …).
 *
 * Per aggiungere l'inglese in futuro:
 *   1. aggiungere "en" a `locales` e la sua voce in `localeSettings`;
 *   2. creare `src/app/(en)/en/` con un proprio root layout (`<html lang="en">`);
 *   3. aggiungere i contenuti tradotti per "en".
 * Le pagine italiane esistenti e i loro URL restano invariati.
 */

export const locales = ["it"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "it";

type LocaleSettings = {
  /** Valore dell'attributo `lang` su `<html>`. */
  htmlLang: string;
  /** Locale per i metadati OpenGraph. */
  ogLocale: string;
  /** Nome della lingua mostrato nel selettore. */
  label: string;
};

export const localeSettings: Record<Locale, LocaleSettings> = {
  it: { htmlLang: "it", ogLocale: "it_IT", label: "Italiano" },
};
