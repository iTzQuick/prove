"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState, type HTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";

/** Contenitore di più Disclosure: chiude l'elenco con un filetto. */
export function DisclosureGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("border-b border-line", className)} {...props} />;
}

type DisclosureProps = {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  /** Livello del titolo nella struttura della pagina. */
  headingLevel?: "h2" | "h3" | "h4";
};

/**
 * Sezione espandibile (accordion) accessibile: pulsante con aria-expanded,
 * pannello collegato con aria-labelledby, apertura animata (istantanea con movimento ridotto).
 */
export function Disclosure({
  title,
  children,
  defaultOpen = false,
  headingLevel: HeadingTag = "h3",
}: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const reduceMotion = useReducedMotion();
  const id = useId();
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;

  return (
    <div className="border-t border-line">
      <HeadingTag className="font-display text-h4 text-ink">
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 w-full items-center justify-between gap-6 py-6 text-left"
        >
          <span>{title}</span>
          <span aria-hidden="true" className="relative size-4 shrink-0">
            <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
            <span
              className={cn(
                "absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current transition-transform duration-500 ease-out-expo",
                open && "scale-y-0",
              )}
            />
          </span>
        </button>
      </HeadingTag>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="panel"
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : duration.base, ease: ease.outExpo }}
            className="overflow-hidden"
          >
            <div className="max-w-prose pb-8 text-ink-muted">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
