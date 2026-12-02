import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/sections/section-intro";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { ServicePageContent } from "@/content/service-pages";
import { cn } from "@/lib/cn";

const phaseNames = ["Discover", "Design", "Develop", "Evolve"] as const;

/** Le quattro fasi del metodo applicate alla divisione: attività e risultato di ogni fase. */
export function ServiceProcess({
  process,
  serviceTitle,
}: {
  process: ServicePageContent["process"];
  serviceTitle: string;
}) {
  const steps = [process.discover, process.design, process.develop, process.evolve];

  return (
    <Section id="processo" aria-labelledby="processo-titolo">
      <Container>
        <SectionIntro
          titleId="processo-titolo"
          index="04"
          eyebrow="Processo"
          title="Il metodo, passo dopo passo."
          intro={`Le quattro fasi del metodo QALVIO applicate a ${serviceTitle}. Dopo il lancio il ciclo ricomincia.`}
        />

        <ol className="mt-12 border-b border-line md:mt-16">
          {steps.map((step, index) => {
            const last = index === steps.length - 1;
            return (
              <li key={phaseNames[index]} className="border-t border-line">
                <Reveal
                  delay={index * 0.05}
                  className="grid gap-y-4 py-8 md:grid-cols-8 md:gap-x-grid-gap lg:grid-cols-12 lg:py-10"
                >
                  <div className="flex items-center gap-4 md:col-span-3 lg:col-span-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-[11px] shrink-0",
                        last ? "bg-accent" : "border border-line-strong",
                      )}
                    />
                    <span className="font-display text-small text-ink-muted tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 lang="en" className="font-display text-h3">
                      {phaseNames[index]}
                    </h3>
                  </div>
                  <p className="max-w-prose text-ink-muted md:col-span-5 lg:col-span-5 lg:pt-2">
                    {step.text}
                  </p>
                  <div className="md:col-span-5 md:col-start-4 lg:col-span-3 lg:col-start-10 lg:pt-2">
                    <p className="text-label text-ink-muted uppercase">Risultato</p>
                    <p className="mt-2 font-medium">{step.output}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}
