"use client";

import { motion } from "motion/react";

import { cn } from "@/lib/cn";
import { duration, ease, inViewport } from "@/lib/motion";

type DrawLineProps = {
  className?: string;
  /** x: si disegna da sinistra a destra · y: dall'alto in basso. */
  axis?: "x" | "y";
  delay?: number;
};

/**
 * Filetto che si "disegna" la prima volta che entra nello schermo.
 * È una trasformazione (scale): con movimento ridotto compare già completo.
 */
export function DrawLine({ className, axis = "x", delay = 0 }: DrawLineProps) {
  const from = axis === "x" ? { scaleX: 0 } : { scaleY: 0 };
  const to = axis === "x" ? { scaleX: 1 } : { scaleY: 1 };
  return (
    <motion.span
      aria-hidden="true"
      className={cn("block", axis === "x" ? "origin-left" : "origin-top", className)}
      initial={from}
      whileInView={to}
      viewport={inViewport}
      transition={{ duration: duration.slower * 1.4, ease: ease.inOutQuart, delay }}
    />
  );
}
