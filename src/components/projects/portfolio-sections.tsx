import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/sections/section-intro";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { Text } from "@/components/ui/text";
import { TextLink } from "@/components/ui/text-link";
import { BoardFrame, caseStudyBoards } from "@/components/visuals/case-study-boards";
import { ConceptArtwork } from "@/components/visuals/concept-artwork";
import type { CaseStudy } from "@/content/case-studies";
import { conceptPath, type Concept } from "@/content/concepts";
import { cn } from "@/lib/cn";

type Entry = { concept: Concept; study: CaseStudy };

/** STOCKFLOW in evidenza: testo e tavola della dashboard (superficie chiara). */
export function PortfolioFeatured({ concept, study }: Entry) {
  const board = caseStudyBoards[concept.slug]?.[0];
  return (
    <Section id={concept.slug} theme="light" aria-labelledby={`${concept.slug}-titolo`}>
      <Container>
        <Grid className="gap-y-12 lg:items-center">
          <Reveal className="col-span-4 md:col-span-8 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3">
              <Eyebrow index="01">In evidenza</Eyebrow>
            </div>
            <h2 id={`${concept.slug}-titolo`} className="mt-8 font-display text-h1">
              {concept.name}
            </h2>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Tag dot>Concept dimostrativo</Tag>
              <span className="text-label text-ink-muted uppercase">{concept.kind}</span>
            </div>
            <p className="mt-8 max-w-[22ch] font-display text-h3">{study.tagline}</p>
            <Text tone="muted" className="mt-5 max-w-prose">
              {concept.summary}
            </Text>
            <ButtonLink href={conceptPath(concept.slug)} size="lg" className="mt-10">
              Leggi il case study
            </ButtonLink>
          </Reveal>
          {board ? (
            <Reveal delay={0.1} className="col-span-4 md:col-span-8 lg:col-span-7">
              <BoardFrame board={board} />
            </Reveal>
          ) : null}
        </Grid>
      </Container>
    </Section>
  );
}

/** Gli altri concept, in righe con illustrazione alternata (superficie scura). */
export function PortfolioList({ entries }: { entries: Entry[] }) {
  return (
    <Section aria-labelledby="altri-concept-titolo">
      <Container>
        <SectionIntro
          titleId="altri-concept-titolo"
          index="02"
          eyebrow="Altri concept"
          title="Tre scenari, tre linguaggi."
          intro="Un ecommerce, un'identità visiva e una campagna realizzata con l'intelligenza artificiale."
        />
        <div className="mt-14 space-y-section-sm md:mt-20">
          {entries.map(({ concept, study }, i) => {
            const flip = i % 2 === 1;
            return (
              <article
                key={concept.slug}
                id={concept.slug}
                aria-labelledby={`${concept.slug}-titolo`}
                className="grid gap-x-grid-gap gap-y-8 border-t border-line pt-10 md:grid-cols-8 lg:grid-cols-12 lg:items-center"
              >
                <Reveal
                  className={cn(
                    "md:col-span-4 lg:col-span-6",
                    flip ? "lg:col-start-7" : "lg:col-start-1",
                  )}
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xs border border-line bg-graphite-800">
                    <ConceptArtwork slug={concept.slug} />
                  </div>
                </Reveal>
                <Reveal
                  delay={0.08}
                  className={cn(
                    "md:col-span-4 lg:col-span-5 lg:row-start-1",
                    flip ? "lg:col-start-1" : "lg:col-start-8",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-display text-small text-ink-muted tabular-nums">
                      {String(i + 2).padStart(2, "0")}
                    </span>
                    <Tag dot>Concept dimostrativo</Tag>
                    <span className="text-label text-ink-muted uppercase">{concept.kind}</span>
                  </div>
                  <h3 id={`${concept.slug}-titolo`} className="mt-6 font-display text-h2">
                    {concept.name}
                  </h3>
                  <p className="mt-5 max-w-[24ch] font-display text-h4">{study.tagline}</p>
                  <Text tone="muted" className="mt-4 max-w-prose">
                    {concept.summary}
                  </Text>
                  <TextLink variant="standalone" href={conceptPath(concept.slug)} className="mt-8">
                    Leggi il case study
                  </TextLink>
                </Reveal>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}

const principles = [
  {
    title: "Scenari ipotetici, problemi concreti",
    text: "Ogni concept parte da una situazione verosimile, comune a molte imprese, e la affronta come un progetto vero.",
  },
  {
    title: "Lo stesso metodo",
    text: "Discover, Design, Develop, Evolve: il percorso che proponiamo per ogni progetto, applicato a ciascuno scenario.",
  },
  {
    title: "Nessun dato inventato",
    text: "Niente clienti, numeri o risultati: i concept mostrano un approccio e un livello di cura, non promettono esiti.",
  },
];

/** Come nascono i concept: trasparenza sul perché esistono (superficie chiara). */
export function PortfolioPrinciples() {
  return (
    <Section theme="light" aria-labelledby="principi-titolo">
      <Container>
        <Grid className="gap-y-12">
          <Reveal className="col-span-4 md:col-span-8 lg:col-span-5">
            <Eyebrow index="03">Come nascono</Eyebrow>
            <h2 id="principi-titolo" className="mt-6 max-w-[16ch] font-display text-h2">
              Concept, non casi di successo.
            </h2>
          </Reveal>
          <ol className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
            {principles.map((principle, i) => (
              <li key={principle.title} className="border-t border-line-strong last:border-b">
                <Reveal
                  delay={i * 0.05}
                  className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-8 md:grid-cols-[4rem_1fr]"
                >
                  <span className="pt-1 font-display text-small text-ink-muted tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-h4">{principle.title}</h3>
                    <p className="mt-3 max-w-prose text-ink-muted">{principle.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </Grid>
      </Container>
    </Section>
  );
}
