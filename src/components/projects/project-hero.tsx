import { Reveal } from "@/components/motion/reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { Breadcrumb } from "@/components/sections/breadcrumb";
import { Container } from "@/components/ui/container";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { SmartLink } from "@/components/ui/smart-link";
import { Tag } from "@/components/ui/tag";
import { Text } from "@/components/ui/text";
import { ConceptArtwork } from "@/components/visuals/concept-artwork";
import type { CaseStudy } from "@/content/case-studies";
import type { Concept } from "@/content/concepts";
import { pages } from "@/content/pages";
import { getService, servicePath } from "@/content/services";

/**
 * Apertura del case study: percorso, etichetta "Concept dimostrativo", nome, sintesi,
 * scheda del progetto (con lo stato dichiarato) e illustrazione del concept.
 */
export function ProjectHero({ concept, study }: { concept: Concept; study: CaseStudy }) {
  const mainService = getService(study.services[0] ?? "");

  return (
    <Section
      spacing="none"
      aria-labelledby="progetto-titolo"
      className="pt-8 pb-section-sm md:pt-12"
    >
      <Container>
        <Breadcrumb
          items={[
            { label: "Home", href: pages.home.path },
            { label: "Progetti", href: pages.projects.path },
            { label: concept.name },
          ]}
        />

        <Grid className="mt-12 gap-y-12 md:mt-16 lg:items-end">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <Reveal trigger="mount" y={12} className="flex flex-wrap items-center gap-3">
              <Tag variant="accent" dot>
                Concept dimostrativo
              </Tag>
              <span className="text-label text-ink-muted uppercase">{concept.kind}</span>
            </Reveal>
            <h1 id="progetto-titolo" className="mt-8 font-display text-display text-ink">
              <RevealText text={concept.name} trigger="mount" />
            </h1>
            <Reveal trigger="mount" delay={0.3}>
              <p className="mt-8 max-w-[22ch] font-display text-h3 text-ink">{study.tagline}</p>
              <Text tone="muted" className="mt-6 max-w-prose">
                {concept.summary}
              </Text>
            </Reveal>

            <Reveal trigger="mount" delay={0.4}>
              <dl className="mt-12 grid grid-cols-2 gap-x-grid-gap gap-y-6 border-t border-line pt-6 md:grid-cols-4">
                <div>
                  <dt className="text-label text-ink-muted uppercase">Tipo</dt>
                  <dd className="mt-2 text-small">{concept.kind}</dd>
                </div>
                <div>
                  <dt className="text-label text-ink-muted uppercase">Area</dt>
                  <dd className="mt-2 text-small">
                    {mainService ? (
                      <SmartLink
                        href={servicePath(mainService.slug)}
                        lang="en"
                        className="underline decoration-line-strong underline-offset-[0.25em] transition-colors hover:decoration-accent"
                      >
                        {mainService.title}
                      </SmartLink>
                    ) : (
                      concept.area
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-label text-ink-muted uppercase">Ambiti</dt>
                  <dd className="mt-2 text-small">{study.scope.join(", ")}</dd>
                </div>
                <div>
                  <dt className="text-label text-ink-muted uppercase">Stato</dt>
                  <dd className="mt-2 text-small">
                    Scenario ipotetico, non realizzato per un cliente
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <div className="col-span-4 md:col-span-6 lg:col-span-4 lg:col-start-9">
            <div className="aspect-[4/5] overflow-hidden rounded-xs border border-line bg-graphite-800">
              <ConceptArtwork slug={concept.slug} />
            </div>
          </div>
        </Grid>
      </Container>
    </Section>
  );
}
