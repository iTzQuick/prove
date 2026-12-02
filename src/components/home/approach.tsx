import { DrawLine } from "@/components/motion/draw-line";
import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/sections/section-intro";
import { Container } from "@/components/ui/container";
import { Icon } from "@/components/ui/icon";
import { Section } from "@/components/ui/section";
import { homeContent } from "@/content/home";
import { cn } from "@/lib/cn";

/**
 * Metodo in quattro fasi su una linea temporale che si disegna allo scroll.
 * Il ritorno da Evolve a Discover chiude il ciclo: il progetto continua a evolvere.
 */
export function Approach() {
  const { approach } = homeContent;
  const lastIndex = approach.steps.length - 1;

  return (
    <Section id="metodo" aria-labelledby="metodo-titolo">
      <Container>
        <SectionIntro
          titleId="metodo-titolo"
          index="04"
          eyebrow={approach.eyebrow}
          title={approach.title}
          intro={approach.intro}
        />

        <div className="relative mt-14 md:mt-20">
          {/* Linea temporale: verticale su mobile, filetto per fase su tablet, orizzontale da 1024px */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-[5px] h-full w-px bg-line md:hidden"
          >
            <DrawLine axis="y" className="h-full w-px bg-line-strong" />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[5px] hidden h-px bg-line lg:block"
          >
            <DrawLine className="h-px w-full bg-line-strong" />
          </div>

          <ol className="relative grid gap-y-12 pl-10 md:grid-cols-2 md:gap-x-grid-gap md:gap-y-16 md:pl-0 lg:grid-cols-4">
            {approach.steps.map((step, index) => (
              <li
                key={step.name}
                className="relative md:border-t md:border-line md:pt-12 lg:border-t-0"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1 -left-10 size-[11px] md:-top-1.5 md:left-0 lg:top-0",
                    index === lastIndex ? "bg-accent" : "border border-line-strong bg-canvas",
                  )}
                />
                <Reveal delay={index * 0.1}>
                  <p className="font-display text-small text-ink-muted tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 lang="en" className="mt-4 font-display text-h3">
                    {step.name}
                  </h3>
                  <p className="mt-2 font-medium">{step.subtitle}</p>
                  <p className="mt-4 max-w-[40ch] text-small text-ink-muted">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>

          <div className="mt-14 flex items-center gap-4 pl-10 text-small text-ink-muted md:pl-0">
            <Icon name="arrow-down" size={18} className="shrink-0 rotate-180 text-ink" />
            <p>{approach.loopNote}</p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
