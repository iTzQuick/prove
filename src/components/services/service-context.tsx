import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import type { ServicePageContent } from "@/content/service-pages";

/** Introduzione al servizio e problemi che risolve, su superficie chiara. */
export function ServiceContext({ context }: { context: ServicePageContent["context"] }) {
  return (
    <Section id="contesto" theme="light" aria-labelledby="contesto-titolo">
      <Container>
        <Grid className="gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-3">
            <Eyebrow index="01">Il contesto</Eyebrow>
          </div>
          <Reveal className="col-span-4 md:col-span-8 lg:col-span-9">
            <h2 id="contesto-titolo" className="max-w-[24ch] font-display text-h2 text-ink">
              {context.title}
            </h2>
            <Text size="lead" tone="muted" className="mt-8 max-w-[52ch]">
              {context.text}
            </Text>
          </Reveal>
        </Grid>

        <Grid className="mt-section-sm gap-y-8">
          <h3 className="col-span-4 text-label text-ink-muted uppercase md:col-span-8 lg:col-span-3">
            Problemi che risolve
          </h3>
          <ol className="col-span-4 grid gap-x-grid-gap md:col-span-8 md:grid-cols-2 lg:col-span-9">
            {context.problems.map((problem, index) => (
              <li key={problem.title} className="border-t border-line-strong">
                <Reveal delay={index * 0.06} className="py-6 md:pb-10">
                  <h4 className="flex items-baseline gap-3 font-display text-h4">
                    <span className="text-small text-ink-muted tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {problem.title}
                  </h4>
                  <p className="mt-3 max-w-[44ch] text-ink-muted">{problem.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Grid>
      </Container>
    </Section>
  );
}
