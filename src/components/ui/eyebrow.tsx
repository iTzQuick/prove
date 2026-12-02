import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type EyebrowProps = HTMLAttributes<HTMLElement> & {
  as?: "p" | "span" | "div";
  /** Numero d'indice, es. "01". */
  index?: string;
};

/** Etichetta sopra i titoli: indice opzionale, filetto, testo maiuscolo. */
export function Eyebrow({ as: Tag = "p", index, className, children, ...props }: EyebrowProps) {
  return (
    <Tag
      className={cn(
        "flex items-center gap-3 font-sans text-label text-ink-muted uppercase",
        className,
      )}
      {...props}
    >
      {index ? (
        <>
          <span className="font-display text-accent tabular-nums">{index}</span>
          <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
        </>
      ) : null}
      <span>{children}</span>
    </Tag>
  );
}
