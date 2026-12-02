import type { Metadata } from "next";

import { SiteShell } from "@/components/layout/site-shell";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Heading } from "@/components/ui/heading";
import { IndexList, IndexListItem } from "@/components/ui/index-list";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { contactCtaLabel, contactNav, primaryNav } from "@/content/navigation";
import { pages } from "@/content/pages";

export const metadata: Metadata = {
  title: "Pagina non trovata",
  description: "La pagina richiesta non esiste o è stata spostata.",
  robots: { index: false, follow: false },
};

/** Pagina 404: stessa struttura del sito, con le strade per continuare la navigazione. */
export default function NotFound() {
  const destinations = [...primaryNav, contactNav];

  return (
    <SiteShell>
      <Section spacing="none" className="pt-16 pb-section md:pt-24">
        <Container>
          <Grid className="gap-y-12">
            <div className="col-span-4 md:col-span-8 lg:col-span-7">
              <Eyebrow index="404">Pagina non trovata</Eyebrow>
              <Heading as="h1" className="mt-8">
                Questa pagina non esiste. O non ancora.
              </Heading>
              <Text size="lead" tone="muted" className="mt-8 max-w-prose">
                Il collegamento potrebbe essere errato oppure la pagina è stata spostata. Il sito è
                in evoluzione: alcune sezioni sono ancora in preparazione.
              </Text>
              <div className="mt-10 flex flex-wrap gap-3">
                <ButtonLink href={pages.home.path} size="lg">
                  Torna alla home
                </ButtonLink>
                <ButtonLink href={contactNav.href} size="lg" variant="secondary">
                  {contactCtaLabel}
                </ButtonLink>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="col-span-4 flex items-end md:col-span-8 lg:col-span-5 lg:justify-end"
            >
              <span className="inline-flex items-baseline font-display text-[clamp(7rem,4rem+14vw,17rem)] leading-[0.8] font-medium tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_var(--color-line-strong)]">
                404
                <span className="ml-[0.06em] inline-block size-[0.16em] shrink-0 bg-accent" />
              </span>
            </div>
          </Grid>

          <div className="mt-section-sm">
            <Eyebrow>Puoi continuare da qui</Eyebrow>
            <IndexList className="mt-6">
              {destinations.map((item, index) => (
                <IndexListItem
                  key={item.href}
                  href={item.href}
                  index={String(index + 1).padStart(2, "0")}
                  title={item.label}
                  description={item.description}
                />
              ))}
            </IndexList>
          </div>
        </Container>
      </Section>
    </SiteShell>
  );
}
