import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/sections/section-intro";
import { Card, CardDescription, CardMedia, CardMeta, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Icon } from "@/components/ui/icon";
import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { ConceptArtwork } from "@/components/visuals/concept-artwork";
import { conceptPath, concepts } from "@/content/concepts";
import type { ServicePageContent } from "@/content/service-pages";

/**
 * Esempi di applicazione: scenari indicativi (dichiarati come tali) e, se esiste,
 * il concept dimostrativo collegato alla divisione.
 */
export function ServiceExamples({ examples }: { examples: ServicePageContent["examples"] }) {
  const concept = concepts.find((item) => item.slug === examples.relatedConcept);

  return (
    <Section id="esempi" theme="light" aria-labelledby="esempi-titolo">
      <Container>
        <SectionIntro
          titleId="esempi-titolo"
          index="03"
          eyebrow="Esempi di applicazione"
          title={examples.title}
          intro="Scenari indicativi in cui questo servizio è utile. Sono esempi, non progetti già realizzati."
        />

        <ol className="mt-12 border-b border-line md:mt-16">
          {examples.scenarios.map((scenario, index) => (
            <li key={scenario.situation} className="border-t border-line-strong">
              <Reveal
                delay={index * 0.05}
                className="grid gap-y-5 py-8 md:grid-cols-8 md:gap-x-grid-gap lg:grid-cols-12 lg:py-10"
              >
                <p className="text-label text-ink-muted uppercase md:col-span-8 lg:col-span-2 lg:pt-1">
                  Scenario {String(index + 1).padStart(2, "0")}
                </p>
                <div className="md:col-span-4 lg:col-span-5">
                  <p className="text-label text-ink-muted uppercase">Situazione</p>
                  <h3 className="mt-3 max-w-[30ch] font-display text-h4">{scenario.situation}</h3>
                </div>
                <div className="md:col-span-4 lg:col-span-5">
                  <p className="flex items-center gap-2 text-label text-ink-muted uppercase">
                    <Icon name="arrow-right" size={14} />
                    Possibile soluzione
                  </p>
                  <p className="mt-3 max-w-[44ch]">{scenario.solution}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        {concept ? (
          <Reveal className="mt-section-sm">
            <p className="mb-6 text-label text-ink-muted uppercase">Concept correlato</p>
            <Card
              variant="plain"
              interactive
              className="md:grid md:grid-cols-8 md:gap-x-grid-gap lg:grid-cols-12"
            >
              <CardMedia className="bg-graphite-800 md:col-span-4 md:mb-0 lg:col-span-6">
                <ConceptArtwork slug={concept.slug} />
              </CardMedia>
              <div className="flex flex-col md:col-span-4 lg:col-span-5 lg:col-start-8">
                <CardMeta className="mb-6 md:mb-8">
                  <Tag dot>Concept dimostrativo</Tag>
                  <span className="tracking-[0.1em]">{concept.kind}</span>
                </CardMeta>
                <CardTitle href={conceptPath(concept.slug)}>{concept.name}</CardTitle>
                <CardDescription className="max-w-prose text-body">
                  {concept.summary}
                </CardDescription>
                <p className="mt-8 flex items-center gap-2 text-small font-medium text-ink">
                  Leggi il case study
                  <Icon
                    name="arrow-right"
                    size={18}
                    className="transition-transform duration-500 ease-out-expo group-hover/card:translate-x-1"
                  />
                </p>
              </div>
            </Card>
          </Reveal>
        ) : null}
      </Container>
    </Section>
  );
}
