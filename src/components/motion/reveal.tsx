"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { distance, duration, ease, inViewport } from "@/lib/motion";

const elements = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  li: motion.li,
  p: motion.p,
  span: motion.span,
};

type RevealProps = {
  as?: keyof typeof elements;
  children: ReactNode;
  className?: string;
  /** Ritardo in secondi. */
  delay?: number;
  /** Spostamento verticale iniziale in pixel. */
  y?: number;
  /** inView: alla prima comparsa nello schermo · mount: subito. */
  trigger?: "inView" | "mount";
};

/** Comparsa con dissolvenza e leggero spostamento verso l'alto. Una sola volta. */
export function Reveal({
  as = "div",
  children,
  className,
  delay = 0,
  y = distance.md,
  trigger = "inView",
}: RevealProps) {
  // I componenti motion.* condividono la stessa interfaccia: il cast evita un'unione di tipi JSX.
  const Element = elements[as] as typeof motion.div;
  const visible = { opacity: 1, y: 0 };

  return (
    <Element
      className={className}
      initial={{ opacity: 0, y }}
      {...(trigger === "mount"
        ? { animate: visible }
        : { whileInView: visible, viewport: inViewport })}
      transition={{ duration: duration.slow, ease: ease.outExpo, delay }}
    >
      {children}
    </Element>
  );
}
