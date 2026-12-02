import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Breadcrumb } from "@/components/sections/breadcrumb";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { pages } from "@/content/pages";

export type LegalSectionEntry = { id: string; title: string; content: ReactNode };

type LegalDocumentProps = {
  title: string;
  intro: ReactNode;
  /** Voci ancora mancanti: se presenti il documento è una bozza dichiarata. */
  missing: string[];
  lastReviewed: string | null;
  sections: LegalSectionEntry[];
};

/** Dato non ancora disponibile: resta visibile come tale, senza valori provvisori. */
export function Pending({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5 rounded-xs border border-dashed border-line-strong px-2 py-0.5 text-small text-ink">
      <span className="font-medium uppercase">Da completare:</span>
      <span>{children}</span>
    </span>
  );
}

/** Elenco puntato con il quadrato del sistema (anziché il punto tondo). */
export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-4 space-y-2">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 bg-ink-muted" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Struttura comune di Privacy e Cookie: apertura scura, avviso di bozza quando mancano dati,
 * indice laterale e testo su superficie chiara (più adatta alla lettura lunga).
 */
export function LegalDocument({
  title,
  intro,
  missing,
  lastReviewed,
  sections,
}: LegalDocumentProps) {
  const draft = missing.length > 0;
  return (
    <>
      <Section
        spacing="none"
        aria-labelledby="documento-titolo"
        className="pt-8 pb-section-sm md:pt-12"
      >
        <Container>
          <Breadcrumb items={[{ label: "Home", href: pages.home.path }, { label: title }]} />
          <Reveal trigger="mount" className="mt-12 md:mt-16">
            <Eyebrow>{draft ? "Documento in preparazione" : "Note legali"}</Eyebrow>
            <h1 id="documento-titolo" className="mt-6 max-w-[16ch] font-display text-h1 text-ink">
              {title}
            </h1>
            <Text size="lead" tone="muted" className="mt-8 max-w-prose">
              {intro}
            </Text>
            <p className="mt-8 text-small text-ink-muted">
              {lastReviewed
                ? `Ultimo aggiornamento: ${lastReviewed}`
                : "Bozza non ancora revisionata da un consulente."}
            </p>
          </Reveal>

          {draft ? (
            <Reveal trigger="mount" delay={0.15} className="mt-12">
              <aside
                aria-labelledby="bozza-titolo"
                className="border border-line-strong p-6 md:p-8"
              >
                <p
                  id="bozza-titolo"
                  className="flex items-center gap-3 font-display text-h4 text-ink"
                >
                  <span aria-hidden="true" className="size-2.5 bg-accent" />
                  Bozza: documento non definitivo
                </p>
                <Text size="small" tone="muted" className="mt-3 max-w-prose">
                  Questo testo descrive soltanto gli strumenti realmente presenti nel sito, ma non è
                  ancora completo e non è stato verificato da un consulente: non va inteso come
                  dichiarazione di conformità alla normativa. Mancano:
                </Text>
                <ul className="mt-4 grid gap-x-grid-gap gap-y-2 text-small text-ink md:grid-cols-2">
                  {missing.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[0.55em] size-1.5 shrink-0 border border-ink-muted"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </aside>
            </Reveal>
          ) : null}
        </Container>
      </Section>

      <Section theme="light" aria-label={`Testo: ${title}`}>
        <Container>
          <Grid className="gap-y-12">
            <nav
              aria-labelledby="indice-titolo"
              className="col-span-4 md:col-span-8 lg:sticky lg:top-28 lg:col-span-3 lg:self-start"
            >
              <h2 id="indice-titolo" className="text-label text-ink-muted uppercase">
                Indice
              </h2>
              <ol className="mt-4 border-b border-line">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex min-h-11 items-baseline gap-3 border-t border-line py-2.5 text-small text-ink transition-colors duration-200 hover:text-ink-muted"
                    >
                      <span className="font-display text-ink-muted tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-5">
              {sections.map((section, index) => (
                <section
                  key={section.id}
                  id={section.id}
                  aria-labelledby={`${section.id}-titolo`}
                  className="border-t border-line-strong pt-8 pb-14 first:pt-8 last:pb-0"
                >
                  <h2
                    id={`${section.id}-titolo`}
                    className="flex items-baseline gap-4 font-display text-h3 text-ink"
                  >
                    <span className="text-small text-ink-muted tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {section.title}
                  </h2>
                  <div className="mt-6 max-w-prose space-y-4 text-ink [&_a]:link-underline">
                    {section.content}
                  </div>
                </section>
              ))}
            </div>
          </Grid>
        </Container>
      </Section>
    </>
  );
}
