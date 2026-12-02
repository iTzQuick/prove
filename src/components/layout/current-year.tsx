"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Anno corrente per il copyright. L'HTML statico contiene l'anno della build;
 * nel browser viene sostituito dall'anno attuale, senza errori di idratazione.
 */
export function CurrentYear({ buildYear }: { buildYear: number }) {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => buildYear,
  );
  return <>{year}</>;
}
