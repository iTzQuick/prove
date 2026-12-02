import { Reveal } from "@/components/motion/reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Breadcrumb } from "@/components/sections/breadcrumb";
import { SectionIntro } from "@/components/sections/section-intro";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Heading } from "@/components/ui/heading";
import { Icon } from "@/components/ui/icon";
import { Section } from "@/components/ui/section";
import { SmartLink } from "@/components/ui/smart-link";
import { Text } from "@/components/ui/text";
import { ServiceGlyph } from "@/components/visuals/service-glyph";
import { Convergence, EvolutionSequence, FounderMark } from "@/components/visuals/studio-visuals";
import { pages } from "@/content/pages";
import { servicePath, services } from "@/content/services";
import { site } from "@/content/site";
import { studio } from "@/content/studio";

/** 1 · Identità: titolo a tutta misura, dichiarazione, scheda dello studio e sequenza evolutiva. */
export function StudioHero() {
  const { hero } = studio;
  return (
    <Section spacing="none" aria-labelledby="studio-titolo" className="pt-8 pb-section-sm md:pt-12">
      <Container>
        <Breadcrumb items={[{ label: "Home", href: pages.home.path }, { label: "Studio" }]} />

        <Reveal trigger="mount" y={12} className="mt-12 md:mt-16">
          <Eyebrow>{hero.eyebrow}</Eyebrow>
        </Reveal>
        <h1 id="studio-titolo" className="mt-6 max-w-[14ch] font-display text-display text-ink">
          <RevealText text={hero.title} trigger="mount" />
        </h1>

        <Grid className="mt-10 gap-y-10 md:mt-14 lg:items-end">
          <Reveal trigger="mount" delay={0.35} className="col-span-4 md:col-span-8 lg:col-span-6">
            <p className="max-w-[24ch] font-display text-h3 text-ink">{hero.statement}</p>
            <Text tone="muted" className="mt-6 max-w-prose">
              {hero.text}
            </Text>
          </Reveal>
          <Reveal
            trigger="mount"
            delay={0.45}
            className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8"
          >
            <dl className="border-b border-line">
              {hero.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid grid-cols-[7rem_1fr] gap-x-4 border-t border-line py-3 md:grid-cols-[9rem_1fr]"
                >
                  <dt className="text-label text-ink-muted uppercase">{fact.label}</dt>
                  <dd className="font-display text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Grid>

        <Reveal trigger="mount" delay={0.55} className="mt-16 md:mt-20">
          <EvolutionSequence labels={hero.sequence} />
        </Reveal>
      </Container>
    </Section>
  );
}

/** 2 · Perché QALVIO: il problema dei progetti frammentati e la risposta dello studio. */
export function StudioWhy() {
  const { why } = studio;
  return (
    <Section theme="light" aria-labelledby="perche-titolo">
      <Container>
        <SectionIntro
          titleId="perche-titolo"
          index="01"
          eyebrow={why.eyebrow}
          title={why.title}
          intro={why.intro}
        />
        <Stagger as="ol" className="mt-12 grid gap-x-grid-gap md:mt-16 md:grid-cols-3">
          {why.points.map((point, position) => (
            <StaggerItem
              as="li"
              key={point.title}
              className="border-t border-line-strong pt-6 pb-10"
            >
              <span className="font-display text-small text-ink-muted tabular-nums">
                {String(position + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 font-display text-h4">{point.title}</h3>
              <Text tone="muted" className="mt-3 max-w-prose">
                {point.text}
              </Text>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}

/** 3 · Visione: il payoff come manifesto e i quattro principi dello studio. */
export function StudioVision() {
  const { vision } = studio;
  return (
    <Section aria-labelledby="visione-titolo">
      <Container>
        <Grid className="gap-y-10">
          <Reveal className="col-span-4 md:col-span-8 lg:col-span-6">
            <Eyebrow index="02">{vision.eyebrow}</Eyebrow>
            <Heading id="visione-titolo" as="h2" className="mt-6">
              {vision.title}
            </Heading>
            <Text tone="muted" className="mt-8 max-w-prose">
              {vision.text}
            </Text>
          </Reveal>
          <Reveal delay={0.1} className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8">
            <figure className="border-l border-accent pl-6 md:pl-8">
              <blockquote lang="en" className="font-display text-h1 text-ink">
                {site.payoff}
              </blockquote>
              <figcaption className="mt-4 text-label text-ink-muted uppercase">
                Il payoff di {site.name}
              </figcaption>
            </figure>
          </Reveal>
        </Grid>

        <Stagger
          as="ul"
          className="mt-16 grid border-t border-l border-line sm:grid-cols-2 md:mt-20 lg:grid-cols-4"
        >
          {vision.principles.map((principle) => (
            <StaggerItem
              as="li"
              key={principle.title}
              className="border-r border-b border-line p-6 md:p-8"
            >
              <Icon name="plus" size={20} className="text-accent" />
              <h3 className="mt-10 font-display text-h4">{principle.title}</h3>
              <Text size="small" tone="muted" className="mt-3">
                {principle.text}
              </Text>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}

/** 4 · Integrazione: tre piani sovrapposti e le domande che ogni disciplina pone al progetto. */
export function StudioIntegration() {
  const { integration } = studio;
  return (
    <Section theme="light" aria-labelledby="integrazione-titolo">
      <Container>
        <SectionIntro
          titleId="integrazione-titolo"
          index="03"
          eyebrow={integration.eyebrow}
          title={integration.title}
          intro={integration.intro}
        />
        <Grid className="mt-12 gap-y-12 md:mt-16 lg:items-center">
          <Reveal className="col-span-4 md:col-span-6 md:col-start-2 lg:col-span-5 lg:col-start-1">
            <Convergence />
          </Reveal>
          <ol className="col-span-4 border-b border-line md:col-span-8 lg:col-span-6 lg:col-start-7">
            {integration.disciplines.map((discipline, position) => (
              <li key={discipline.title} className="border-t border-line">
                <Reveal
                  delay={position * 0.05}
                  className="grid gap-y-3 py-6 sm:grid-cols-[3rem_1fr_auto] sm:gap-x-4 md:py-8"
                >
                  <span className="font-display text-small text-ink-muted tabular-nums">
                    {String(position + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-h3">{discipline.title}</h3>
                    <Text tone="muted" className="mt-3 max-w-prose">
                      {discipline.text}
                    </Text>
                  </div>
                  <p className="font-display text-ink sm:pt-2 sm:text-right">
                    <span className="sr-only">Domanda guida: </span>
                    {discipline.question}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Grid>
      </Container>
    </Section>
  );
}

/** 6 · Fondatore: presentazione breve, senza dati biografici. Il nome compare solo se configurato. */
export function StudioFounder() {
  const { founder } = studio;
  return (
    <Section theme="light" aria-labelledby="fondatore-titolo">
      <Container>
        <Grid className="gap-y-12 lg:items-center">
          <Reveal className="col-span-4 md:col-span-5 lg:col-span-5">
            <div className="border border-line bg-surface p-6 md:p-10">
              <FounderMark />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
            <Eyebrow index="05">{founder.eyebrow}</Eyebrow>
            <Heading id="fondatore-titolo" as="h2" className="mt-6">
              {founder.title}
            </Heading>
            <p className="mt-8 text-label text-ink-muted uppercase">
              {founder.name ? `${founder.name} · ${founder.role}` : founder.role}
            </p>
            {founder.paragraphs.map((paragraph, position) => (
              <Text
                key={paragraph}
                className={position === 0 ? "mt-3 max-w-prose" : "mt-4 max-w-prose"}
              >
                {paragraph}
              </Text>
            ))}
            <dl className="mt-10 grid gap-x-grid-gap gap-y-6 sm:grid-cols-2">
              {founder.sides.map((side) => (
                <div key={side.title} className="border-t border-line-strong pt-4">
                  <dt className="font-display text-h4">{side.title}</dt>
                  <dd className="mt-2 text-small text-ink-muted">{side.text}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Grid>
      </Container>
    </Section>
  );
}

/** 7 · Le cinque divisioni, ciascuna con il proprio glifo e il collegamento alla pagina dedicata. */
export function StudioDivisions() {
  const { divisions } = studio;
  return (
    <Section aria-labelledby="divisioni-titolo">
      <Container>
        <SectionIntro
          titleId="divisioni-titolo"
          index="06"
          eyebrow={divisions.eyebrow}
          title={divisions.title}
          intro={divisions.intro}
        />
        <Stagger
          as="ul"
          className="mt-12 grid border-t border-l border-line sm:grid-cols-2 md:mt-16 lg:grid-cols-5"
        >
          {services.map((service) => (
            <StaggerItem as="li" key={service.slug} className="border-r border-b border-line">
              <SmartLink
                href={servicePath(service.slug)}
                className="group/division flex h-full flex-col p-6 transition-colors duration-300 hover:bg-surface focus-visible:bg-surface"
              >
                <span className="flex items-center justify-between">
                  <span className="font-display text-small text-ink-muted tabular-nums transition-colors duration-200 group-hover/division:text-accent group-focus-visible/division:text-accent">
                    {service.index}
                  </span>
                  <Icon
                    name="arrow-right"
                    size={20}
                    className="-rotate-45 text-ink transition-transform duration-500 ease-out-expo group-hover/division:rotate-0 group-focus-visible/division:rotate-0"
                  />
                </span>
                <span className="mx-auto mt-6 block w-full max-w-[160px]">
                  <ServiceGlyph slug={service.slug} />
                </span>
                <span lang="en" className="mt-6 block font-display text-h4 text-ink">
                  {service.title}
                </span>
                <span className="mt-2 block text-small text-ink-muted">{service.summary}</span>
              </SmartLink>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}
