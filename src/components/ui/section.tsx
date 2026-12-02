import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

const spacings = {
  default: "py-section",
  compact: "py-section-sm",
  none: "",
} as const;

type SectionProps = HTMLAttributes<HTMLElement> & {
  as?: "section" | "div" | "header" | "footer" | "aside";
  /**
   * Tema della sezione. "light" ridefinisce tutti i token semantici (sfondo Warm White);
   * senza valore la sezione eredita il tema del contenitore.
   */
  theme?: "dark" | "light";
  /** Ritmo verticale: 80 → 176px (default) o 56 → 104px (compact). */
  spacing?: keyof typeof spacings;
};

export function Section({
  as: Tag = "section",
  theme,
  spacing = "default",
  className,
  ...props
}: SectionProps) {
  return (
    <Tag
      data-theme={theme}
      className={cn(theme && "bg-canvas text-ink", spacings[spacing], className)}
      {...props}
    />
  );
}
