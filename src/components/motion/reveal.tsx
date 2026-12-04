import type { ReactNode } from "react";

import { distance } from "@/lib/motion";

import { revealStyle, triggerAttributes, type RevealTrigger } from "./reveal-attributes";

type RevealElement = "div" | "section" | "article" | "li" | "p" | "span";

type RevealProps = {
  as?: RevealElement;
  children: ReactNode;
  className?: string;
  /** Ritardo in secondi. */
  delay?: number;
  /** Spostamento verticale iniziale in pixel. */
  y?: number;
  /** inView: alla prima comparsa nello schermo · mount: subito. */
  trigger?: RevealTrigger;
};

/**
 * Comparsa con dissolvenza e leggero spostamento verso l'alto (700ms, out-expo). Una sola volta.
 * Animazione CSS: il contenuto è già nell'HTML ed è visibile anche senza JavaScript.
 */
export function Reveal({
  as: Tag = "div",
  children,
  className,
  delay = 0,
  y = distance.md,
  trigger = "inView",
}: RevealProps) {
  return (
    <Tag
      className={className}
      data-reveal="rise"
      {...triggerAttributes(trigger)}
      style={revealStyle({ delay, y })}
    >
      {children}
    </Tag>
  );
}
