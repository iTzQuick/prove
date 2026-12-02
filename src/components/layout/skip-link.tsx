/** Primo elemento focalizzabile della pagina: porta direttamente al contenuto principale. */
export function SkipLink() {
  return (
    <a
      href="#contenuto"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-xs focus:bg-action focus:px-5 focus:text-small focus:font-medium focus:text-on-action"
    >
      Vai al contenuto principale
    </a>
  );
}
