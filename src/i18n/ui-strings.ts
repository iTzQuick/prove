import { defaultLocale, type Locale } from "./config";

/**
 * Testi di interfaccia usati dai componenti (non contenuti editoriali).
 * Quando arriverà l'inglese, la lingua corrente verrà passata ai componenti;
 * oggi si usa sempre la lingua di default.
 */
type UiStrings = {
  opensInNewTab: string;
};

const uiStrings: Record<Locale, UiStrings> = {
  it: {
    opensInNewTab: "si apre in una nuova scheda",
  },
};

export function getUiStrings(locale: Locale = defaultLocale): UiStrings {
  return uiStrings[locale];
}
