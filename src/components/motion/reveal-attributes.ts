import type { CSSProperties } from "react";

/**
 * Attributi comuni delle comparse (stili in globals.css, sezione "Comparse").
 * - mount: l'animazione parte subito, via CSS, anche senza JavaScript;
 * - inView: l'elemento resta visibile finché RevealController non lo nasconde
 *   (solo se è fuori dallo schermo) e lo fa comparire quando entra nella vista.
 */
export type RevealTrigger = "inView" | "mount";

export function triggerAttributes(trigger: RevealTrigger) {
  return trigger === "mount"
    ? ({ "data-reveal-state": "play" } as const)
    : ({ "data-reveal-trigger": "view" } as const);
}

/** Ritardo (secondi) e distanza (px) come proprietà CSS, solo se diversi dai valori predefiniti. */
export function revealStyle({ delay = 0, y }: { delay?: number; y?: number }) {
  const style: Record<string, string> = {};
  if (delay > 0) style["--qv-delay"] = `${Math.round(delay * 1000)}ms`;
  if (y !== undefined && y !== 24) style["--qv-y"] = `${y}px`;
  return Object.keys(style).length > 0 ? (style as CSSProperties) : undefined;
}
