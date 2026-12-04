/**
 * Token di movimento. Le curve rispecchiano --ease-* in globals.css.
 *
 * Le comparse (Reveal, RevealText, Stagger, DrawLine) e il menu mobile sono animati in CSS,
 * così il contenuto è visibile anche prima che JavaScript sia caricato. Motion resta per le
 * transizioni interattive (Disclosure, pannello dei servizi in homepage).
 *
 * Principi:
 * - il movimento accompagna la lettura, non la interrompe: niente scroll-jacking o parallax;
 * - le animazioni di comparsa avvengono una sola volta;
 * - con prefers-reduced-motion le trasformazioni sono disattivate.
 */

type CubicBezier = [number, number, number, number];

export const ease = {
  /** Uscita morbida e decisa: comparse, hover, aperture. */
  outExpo: [0.16, 1, 0.3, 1] as CubicBezier,
  /** Simmetrica: transizioni di stato e cambi di layout. */
  inOutQuart: [0.76, 0, 0.24, 1] as CubicBezier,
};

/** Durate in secondi. */
export const duration = {
  fast: 0.2,
  base: 0.4,
  slow: 0.7,
  slower: 1,
} as const;

/** Distanze di spostamento in pixel. */
export const distance = {
  sm: 12,
  md: 24,
  lg: 48,
} as const;

/** Ritardo tra elementi in sequenza, in secondi. */
export const stagger = {
  tight: 0.04,
  base: 0.08,
} as const;

/** Area di attivazione delle animazioni allo scroll: una sola volta, poco prima di entrare. */
export const inViewport = {
  once: true,
  margin: "0px 0px -10% 0px",
} as const;
