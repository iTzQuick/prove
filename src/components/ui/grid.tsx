import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type GridProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "ul" | "ol" | "section";
};

/**
 * Griglia del sito: 4 colonne (mobile) · 8 colonne (da 768px) · 12 colonne (da 1024px).
 * I figli dichiarano la propria estensione, es. "col-span-4 md:col-span-4 lg:col-span-6".
 */
export function Grid({ as: Tag = "div", className, ...props }: GridProps) {
  return (
    <Tag
      className={cn("grid grid-cols-4 gap-x-grid-gap md:grid-cols-8 lg:grid-cols-12", className)}
      {...props}
    />
  );
}
