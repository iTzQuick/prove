import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge deve conoscere i nomi dei token personalizzati di globals.css,
 * altrimenti scambierebbe ad esempio `text-h1` (dimensione) per un colore e lo rimuoverebbe
 * quando compare insieme a `text-ink`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "h1", "h2", "h3", "h4", "lead", "body", "small", "label"],
      spacing: ["gutter", "grid-gap", "section-sm", "section"],
      container: ["site", "narrow", "prose"],
      ease: ["out-expo", "in-out-quart"],
    },
  },
});

/**
 * Compone classi condizionali (clsx) e risolve i conflitti tra utility Tailwind (tailwind-merge).
 * Esempio: cn("px-4", isLarge && "px-8") → "px-8".
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
