import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

const sizes = {
  display: "text-display",
  h1: "text-h1",
  h2: "text-h2",
  h3: "text-h3",
  h4: "text-h4",
} as const;

export type HeadingSize = keyof typeof sizes;

const defaultSize: Record<HeadingLevel, HeadingSize> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h4",
  h6: "h4",
};

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /** Livello semantico (struttura del documento). */
  as?: HeadingLevel;
  /** Dimensione visiva, indipendente dal livello. */
  size?: HeadingSize;
};

/** Titoli in Space Grotesk. Livello semantico e dimensione visiva sono separati. */
export function Heading({ as: Tag = "h2", size, className, ...props }: HeadingProps) {
  return (
    <Tag
      className={cn("font-display text-ink", sizes[size ?? defaultSize[Tag]], className)}
      {...props}
    />
  );
}
