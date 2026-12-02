import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/cn";
import type { Href } from "@/lib/href";

import { Icon } from "./icon";
import { SmartLink } from "./smart-link";

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: "article" | "div" | "li";
  /** surface: pannello pieno · plain: solo filetto superiore, per elenchi editoriali. */
  variant?: "surface" | "plain";
  /** Attiva gli stati hover/focus. Da usare quando CardTitle ha un href. */
  interactive?: boolean;
};

/**
 * Card componibile: Card > CardMedia? > CardMeta? > CardTitle > CardDescription? > CardFooter?
 * Se CardTitle riceve href, l'intera card diventa cliccabile (un solo link, accessibile).
 */
export function Card({
  as: Tag = "article",
  variant = "surface",
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <Tag
      className={cn(
        "group/card relative flex flex-col",
        variant === "surface" ? "rounded-xs bg-surface p-6 md:p-8" : "border-t border-line pt-6",
        className,
      )}
      {...props}
    >
      {interactive ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 h-px origin-left scale-x-0 bg-accent",
            "transition-transform duration-700 ease-out-expo",
            "group-focus-within/card:scale-x-100 group-hover/card:scale-x-100",
            variant === "surface" ? "top-0" : "-top-px",
          )}
        />
      ) : null}
      {children}
    </Tag>
  );
}

/** Area immagine 4:3. Il contenuto si ingrandisce leggermente al passaggio del mouse. */
export function CardMedia({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn("relative mb-6 aspect-[4/3] overflow-hidden rounded-xs bg-surface", className)}
    >
      <div className="size-full transition-transform duration-700 ease-out-expo group-hover/card:scale-[1.03]">
        {children}
      </div>
    </div>
  );
}

/** Riga superiore: indice/etichette a sinistra, freccia a destra. */
export function CardMeta({
  className,
  children,
  arrow = false,
}: {
  className?: string;
  children?: ReactNode;
  /** Mostra la freccia ↗ animata (card con link). */
  arrow?: boolean;
}) {
  return (
    <div className={cn("mb-10 flex items-center justify-between gap-4 md:mb-14", className)}>
      <div className="flex flex-wrap items-center gap-2 text-label text-ink-muted uppercase">
        {children}
      </div>
      {arrow ? (
        <Icon
          name="arrow-up-right"
          size={22}
          className="shrink-0 text-ink transition-transform duration-500 ease-out-expo group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5"
        />
      ) : null}
    </div>
  );
}

type CardTitleProps = {
  as?: "h2" | "h3" | "h4";
  size?: "h3" | "h4";
  /** Rende cliccabile l'intera card. */
  href?: Href;
  className?: string;
  children: ReactNode;
};

export function CardTitle({
  as: Tag = "h3",
  size = "h3",
  href,
  className,
  children,
}: CardTitleProps) {
  return (
    <Tag className={cn("font-display text-ink", size === "h3" ? "text-h3" : "text-h4", className)}>
      {href ? (
        <SmartLink
          href={href}
          className={cn(
            "after:absolute after:inset-0 after:rounded-xs after:content-['']",
            "focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-focus focus-visible:after:outline-solid",
          )}
        >
          {children}
        </SmartLink>
      ) : (
        children
      )}
    </Tag>
  );
}

export function CardDescription({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <p className={cn("mt-3 text-small text-ink-muted", className)}>{children}</p>;
}

/** Spinto in fondo alla card: tag, metadati, link secondari. */
export function CardFooter({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("mt-auto flex flex-wrap items-center gap-2 pt-8", className)}>
      {children}
    </div>
  );
}
