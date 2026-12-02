import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

const sizes = {
  lead: "text-lead",
  body: "text-body",
  small: "text-small",
} as const;

const tones = {
  default: "text-ink",
  muted: "text-ink-muted",
} as const;

type TextProps = HTMLAttributes<HTMLElement> & {
  as?: "p" | "span" | "div";
  size?: keyof typeof sizes;
  tone?: keyof typeof tones;
};

/** Testi in Inter. */
export function Text({
  as: Tag = "p",
  size = "body",
  tone = "default",
  className,
  ...props
}: TextProps) {
  return <Tag className={cn("font-sans", sizes[size], tones[tone], className)} {...props} />;
}
