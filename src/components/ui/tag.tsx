import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

const variants = {
  /** Default: categorie, tecnologie, metadati. */
  outline: "border border-line text-ink-muted",
  /** Su fondo pieno, per staccare da immagini o pannelli. */
  solid: "bg-surface text-ink",
  /** Enfasi rara: un solo tag d'accento per vista. */
  accent: "bg-lime text-graphite-900",
} as const;

type TagProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: keyof typeof variants;
  /** Indicatore quadrato prima del testo. */
  dot?: boolean;
};

export function Tag({ variant = "outline", dot = false, className, children, ...props }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-2 rounded-full px-3 font-sans text-label tracking-[0.1em] whitespace-nowrap uppercase",
        variants[variant],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn("size-1.5 shrink-0", variant === "accent" ? "bg-current" : "bg-accent")}
        />
      ) : null}
      {children}
    </span>
  );
}
