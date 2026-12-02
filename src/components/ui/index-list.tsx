import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";
import type { Href } from "@/lib/href";

import { Icon } from "./icon";
import { SmartLink } from "./smart-link";

/**
 * Indice editoriale numerato (servizi, concept, menu).
 * Al passaggio del mouse o al focus: filetto d'accento, titolo che scorre, freccia che si raddrizza.
 */
export function IndexList({ className, ...props }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn("border-b border-line", className)} {...props} />;
}

type IndexListItemProps = {
  href: Href;
  index: string;
  title: string;
  description?: string;
};

export function IndexListItem({ href, index, title, description }: IndexListItemProps) {
  return (
    <li>
      <SmartLink
        href={href}
        className="group/index relative grid grid-cols-[2.25rem_1fr_auto] items-start gap-x-4 border-t border-line py-6 md:grid-cols-[4rem_1fr_auto] md:gap-x-6 md:py-8"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-accent transition-transform duration-700 ease-out-expo group-hover/index:scale-x-100 group-focus-visible/index:scale-x-100"
        />
        <span className="pt-[0.45em] font-display text-small text-ink-muted tabular-nums transition-colors duration-200 group-hover/index:text-accent group-focus-visible/index:text-accent">
          {index}
        </span>
        <span className="min-w-0 transition-transform duration-500 ease-out-expo group-hover/index:translate-x-2 group-focus-visible/index:translate-x-2">
          <span className="block font-display text-h3 text-ink">{title}</span>
          {description ? (
            <span className="mt-2 block max-w-prose text-small text-ink-muted">{description}</span>
          ) : null}
        </span>
        <span className="pt-[0.3em] text-ink">
          <Icon
            name="arrow-right"
            size={24}
            className="-rotate-45 transition-transform duration-500 ease-out-expo group-hover/index:rotate-0 group-focus-visible/index:rotate-0"
          />
        </span>
      </SmartLink>
    </li>
  );
}
