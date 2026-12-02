"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * Configurazione globale di Motion.
 * `reducedMotion="user"` disattiva le animazioni di trasformazione quando il sistema operativo
 * dell'utente richiede movimento ridotto (prefers-reduced-motion).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
