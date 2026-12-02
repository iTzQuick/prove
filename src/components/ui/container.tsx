import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

const sizes = {
  /** 1440px: larghezza del sito. */
  site: "max-w-site",
  /** 960px: contenuti raccolti. */
  narrow: "max-w-narrow",
  /** 672px: misura di lettura per testi lunghi. */
  prose: "max-w-prose",
} as const;

type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "header" | "footer" | "nav" | "article";
  size?: keyof typeof sizes;
};

/** Centra il contenuto e applica i margini laterali fluidi (20 → 48px). */
export function Container({ as: Tag = "div", size = "site", className, ...props }: ContainerProps) {
  return <Tag className={cn("mx-auto w-full px-gutter", sizes[size], className)} {...props} />;
}
