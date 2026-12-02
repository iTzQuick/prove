import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/sections/section-intro";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Icon } from "@/components/ui/icon";
import { IndexList, IndexListItem } from "@/components/ui/index-list";
import { Section } from "@/components/ui/section";
import { SmartLink } from "@/components/ui/smart-link";
import { Tag } from "@/components/ui/tag";
import { Text } from "@/components/ui/text";
import { BoardFrame, caseStudyBoards } from "@/components/visuals/case-study-boards";
import { ConceptArtwork } from "@/components/visuals/concept-artwork";
import type { CaseStudy } from "@/content/case-studies";
import { conceptPath, type Concept } from "@/content/concepts";
import { getService, servicePath } from "@/content/services";
import { cn } from "@/lib/cn";

const index = (n: number) => String(n).padStart(2, "0");

/** 01 · Scenario ipotetico e obiettivi qualitativi (superficie chiara). */
export function ProjectScenario({ study }: { study: CaseStudy }) {
  return (
    <Section id="scenario" theme="light" aria-labelledby="scenario-titolo">
      <Container>
        <Grid className="gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-3">
            <Eyebrow index="01">Scenario ipotetico</Eyebrow>
          </div>
          <Reveal className="col-span-4 md:col-span-8 lg:col-span-9">
            <h2 id="scenario-titolo" className="font-display text-h2">
              Il punto di partenza.
            </h2>
            <Text size="lead" className="mt-8 max-w-[52ch]">
              {study.scenario.text}
            </Text>
            <p className="mt-6 max-w-[60ch] text-small text-ink-muted">
              Lo scenario è ideato da QALVIO Labs per mostrare il proprio approccio: non descrive un
              cliente reale né un progetto commissionato.
            </p>
          </Reveal>
        </Grid>

        <Grid className="mt-section-sm gap-y-8">
          <h3 className="col-span-4 text-label text-ink-muted uppercase md:col-span-8 lg:col-span-3">
            Obiettivi
          </h3>
          <ol className="col-span-4 grid gap-x-grid-gap md:col-span-8 md:grid-cols-2 lg:col-span-9">
            {study.scenario.goals.map((goal, i) => (
              <li key={goal} className="border-t border-line-strong">
                <Reveal delay={i * 0.05} className="flex gap-4 py-6">
                  <span className="pt-1 font-display text-small text-ink-muted tabular-nums">
                    {index(i + 1)}
                  </span>
                  <p className="font-display text-h4">{goal}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Grid>
      </Container>
    </Section>
  );
}

/** 02 · La sfida: tre colonne editoriali (superficie scura). */
export function ProjectChallenges({ study }: { study: CaseStudy }) {
  return (
    <Section id="sfida" aria-labelledby="sfida-titolo">
      <Container>
        <SectionIntro
          titleId="sfida-titolo"
          index="02"
          eyebrow="La sfida"
          title="Che cosa rende il progetto complesso."
        />
        <ol className="mt-12 grid gap-x-grid-gap gap-y-10 md:mt-16 md:grid-cols-3">
          {study.challenges.map((challenge, i) => (
            <li key={challenge.title}>
              <Reveal delay={i * 0.08} className="border-t border-line-strong pt-6">
                <span className="font-display text-small text-accent tabular-nums">
                  {index(i + 1)}
                </span>
                <h3 className="mt-6 font-display text-h3">{challenge.title}</h3>
                <p className="mt-4 max-w-[36ch] text-ink-muted">{challenge.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

/** 03 · La soluzione: tavole visive e scelte di progetto (superficie chiara). */
export function ProjectSolution({ study }: { study: CaseStudy }) {
  const boards = caseStudyBoards[study.slug] ?? [];
  const [first, ...rest] = boards;

  return (
    <Section id="soluzione" theme="light" aria-labelledby="soluzione-titolo">
      <Container>
        <SectionIntro
          titleId="soluzione-titolo"
          index="03"
          eyebrow="La soluzione"
          title={study.solution.title}
          intro={study.solution.intro}
        />

        {first ? (
          <Reveal className="mt-12 md:mt-16">
            <BoardFrame board={first} />
          </Reveal>
        ) : null}

        <ol className="mt-section-sm grid gap-x-grid-gap md:grid-cols-2">
          {study.solution.decisions.map((decision, i) => (
            <li key={decision.title} className="border-t border-line-strong">
              <Reveal delay={i * 0.05} className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-8">
                <span className="pt-1 font-display text-small text-ink-muted tabular-nums">
                  {index(i + 1)}
                </span>
                <div>
                  <h3 className="font-display text-h4">{decision.title}</h3>
                  <p className="mt-3 max-w-[44ch] text-ink-muted">{decision.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        {rest.length > 0 ? (
          <div className="mt-section-sm grid gap-x-grid-gap gap-y-16 lg:grid-cols-12">
            {rest.map((board) => (
              <Reveal
                key={board.id}
                className={cn(board.wide ? "lg:col-span-12" : "lg:col-span-7 lg:col-start-6")}
              >
                <BoardFrame board={board} />
              </Reveal>
            ))}
          </div>
        ) : null}
      </Container>
    </Section>
  );
}

/** 04 · Che cosa comprende: elenco numerato a due colonne (superficie scura). */
export function ProjectFeatures({ study }: { study: CaseStudy }) {
  return (
    <Section id="funzionalita" aria-labelledby="funzionalita-titolo">
      <Container>
        <Grid className="gap-y-10">
          <Reveal className="col-span-4 md:col-span-8 lg:col-span-4">
            <Eyebrow index="04">Contenuti del progetto</Eyebrow>
            <h2 id="funzionalita-titolo" className="mt-6 font-display text-h2">
              {study.features.title}
            </h2>
          </Reveal>
          <ul className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
            {study.features.items.map((item, i) => (
              <li key={item} className="border-t border-line last:border-b">
                <Reveal delay={i * 0.03} className="flex items-baseline gap-5 py-5">
                  <span className="font-display text-small text-ink-muted tabular-nums">
                    {index(i + 1)}
                  </span>
                  <span className="text-lead">{item}</span>
                </Reveal>
              </li>
            ))}
          </ul>
        </Grid>
      </Container>
    </Section>
  );
}

/** 06 · Aree di QALVIO coinvolte nel concept (superficie scura). */
export function ProjectServices({ study }: { study: CaseStudy }) {
  const related = study.services
    .map((slug) => getService(slug))
    .filter((service) => service !== undefined)
    .sort((a, b) => a.index.localeCompare(b.index));

  return (
    <Section id="aree" aria-labelledby="aree-titolo">
      <Container>
        <SectionIntro
          titleId="aree-titolo"
          index="06"
          eyebrow="Aree coinvolte"
          title="Le competenze che il concept mette in gioco."
          intro="Un progetto simile può partire da una sola area o coinvolgerne più di una."
        />
        <IndexList className="mt-12 md:mt-16">
          {related.map((service) => (
            <IndexListItem
              key={service.slug}
              href={servicePath(service.slug)}
              index={service.index}
              title={service.title}
              description={service.summary}
            />
          ))}
        </IndexList>
      </Container>
    </Section>
  );
}

/** 07 · Concept successivo, per continuare a esplorare il portfolio (superficie chiara). */
export function ProjectNext({ next }: { next: Concept }) {
  return (
    <Section id="successivo" theme="light" spacing="compact" aria-labelledby="successivo-titolo">
      <Container>
        <SmartLink
          href={conceptPath(next.slug)}
          className="group/next grid items-center gap-x-grid-gap gap-y-8 md:grid-cols-8 lg:grid-cols-12"
        >
          <div className="md:col-span-5 lg:col-span-7">
            <p className="text-label text-ink-muted uppercase">Concept successivo</p>
            <h2
              id="successivo-titolo"
              className="mt-6 flex items-center gap-4 font-display text-h1 transition-transform duration-500 ease-out-expo group-hover/next:translate-x-2"
            >
              {next.name}
              <Icon
                name="arrow-right"
                size={40}
                className="shrink-0 transition-transform duration-500 ease-out-expo group-hover/next:translate-x-2"
              />
            </h2>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Tag dot>Concept dimostrativo</Tag>
              <span className="text-label text-ink-muted uppercase">{next.kind}</span>
            </div>
          </div>
          <div className="md:col-span-3 lg:col-span-4 lg:col-start-9">
            <div className="aspect-[4/3] overflow-hidden rounded-xs border border-line bg-graphite-800">
              <div className="size-full transition-transform duration-700 ease-out-expo group-hover/next:scale-[1.03]">
                <ConceptArtwork slug={next.slug} />
              </div>
            </div>
          </div>
        </SmartLink>
      </Container>
    </Section>
  );
}
