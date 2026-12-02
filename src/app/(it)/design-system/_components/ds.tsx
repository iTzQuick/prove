import type { HTMLAttributes, ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/cn";

/** Componenti di impaginazione usati solo dalla pagina /design-system. */

type DsSectionProps = {
  id: string;
  index: string;
  label: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
};

export function DsSection({ id, index, label, title, description, children }: DsSectionProps) {
  const titleId = `${id}-titolo`;
  return (
    <Section id={id} spacing="compact" aria-labelledby={titleId} className="border-t border-line">
      <Container>
        <Grid className="gap-y-6">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <Eyebrow index={index}>{label}</Eyebrow>
            <Heading id={titleId} as="h2" className="mt-6">
              {title}
            </Heading>
          </div>
          {description ? (
            <Text
              tone="muted"
              className="col-span-4 md:col-span-6 lg:col-span-4 lg:col-start-9 lg:self-end"
            >
              {description}
            </Text>
          ) : null}
        </Grid>
        <div className="mt-12 md:mt-16">{children}</div>
      </Container>
    </Section>
  );
}

type DsBlockProps = {
  title: string;
  note?: ReactNode;
  /** Filetto sotto il titolo. Da togliere quando il contenuto inizia già con un filetto. */
  divider?: boolean;
  children: ReactNode;
  className?: string;
};

export function DsBlock({ title, note, divider = true, children, className }: DsBlockProps) {
  return (
    <div className={cn("mt-16 first:mt-0 md:mt-20", className)}>
      <div
        className={cn(
          "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2",
          divider ? "mb-8 border-b border-line pb-4" : "mb-4",
        )}
      >
        <Heading as="h3" size="h4">
          {title}
        </Heading>
        {note ? (
          <Text as="span" size="small" tone="muted">
            {note}
          </Text>
        ) : null}
      </div>
      {children}
    </div>
  );
}

type ThemePanelProps = HTMLAttributes<HTMLDivElement> & {
  theme: "dark" | "light";
};

/** Pannello che applica un tema: mostra i componenti su sfondo scuro o chiaro. */
export function ThemePanel({ theme, className, ...props }: ThemePanelProps) {
  return (
    <div
      data-theme={theme}
      className={cn("rounded-xs border border-line bg-canvas p-6 text-ink md:p-8", className)}
      {...props}
    />
  );
}

/** Nome di token o classe in linea. */
export function TokenName({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code
      className={cn(
        "rounded-xs bg-surface px-1.5 py-0.5 font-sans text-label tracking-normal text-ink",
        className,
      )}
    >
      {children}
    </code>
  );
}

/** Breakpoint attivo, calcolato solo con CSS. */
export function BreakpointBadge() {
  const base =
    "inline-flex h-7 items-center rounded-full border border-line px-3 text-label tracking-[0.08em] text-ink-muted uppercase tabular-nums";
  return (
    <span className={base}>
      <span className="sr-only">Breakpoint attivo: </span>
      <span className="sm:hidden">base · &lt; 640px</span>
      <span className="hidden sm:inline md:hidden">sm · ≥ 640px</span>
      <span className="hidden md:inline lg:hidden">md · ≥ 768px</span>
      <span className="hidden lg:inline xl:hidden">lg · ≥ 1024px</span>
      <span className="hidden xl:inline 2xl:hidden">xl · ≥ 1280px</span>
      <span className="hidden 2xl:inline">2xl · ≥ 1536px</span>
    </span>
  );
}
