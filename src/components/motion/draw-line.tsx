import { cn } from "@/lib/cn";

import { revealStyle } from "./reveal-attributes";

type DrawLineProps = {
  className?: string;
  /** x: si disegna da sinistra a destra · y: dall'alto in basso. */
  axis?: "x" | "y";
  delay?: number;
};

/**
 * Filetto che si "disegna" (1400ms, in-out-quart) la prima volta che entra nello schermo.
 * È una trasformazione (scale): con movimento ridotto, o senza JavaScript, compare già completo.
 */
export function DrawLine({ className, axis = "x", delay = 0 }: DrawLineProps) {
  return (
    <span
      aria-hidden="true"
      data-reveal={axis === "x" ? "draw-x" : "draw-y"}
      data-reveal-trigger="view"
      style={revealStyle({ delay })}
      className={cn("block", axis === "x" ? "origin-left" : "origin-top", className)}
    />
  );
}
