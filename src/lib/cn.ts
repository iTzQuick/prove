import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Compone classi condizionali (clsx) e risolve i conflitti tra utility Tailwind (tailwind-merge).
 * Esempio: cn("px-4", isLarge && "px-8") → "px-8".
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
