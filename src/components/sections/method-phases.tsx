import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/sections/section-intro";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/cn";

const phaseNames = ["Discover", "Design", "Develop", "Evolve"] as const;

export type MethodStep = { text: string; output?: string };

type MethodPhasesProps = {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  intro: string;
  /** Le quattro fasi nell'ordine Discover, Design, Develop, Evolve. */
  steps: MethodStep[];
  theme?: "dark" | "light";
};

/** Le quattro fasi del metodo QALVIO su righe a filetto: attività ed eventuale risultato. */
export function MethodPhases({
  id,
  index,
  eyebrow,
  title,
  intro,
  steps,
  theme,
}: MethodPhasesProps) {
  const titleId = `${id}-titolo`;
  return (
    <Section id={id} theme={theme} aria-labelledby={titleId}>
      <Container>
        <SectionIntro
          titleId={titleId}
          index={index}
          eyebrow={eyebrow}
          title={title}
          intro={intro}
        />

        <ol className="mt-12 border-b border-line md:mt-16">
          {steps.map((step, position) => {
            const last = position === steps.length - 1;
            return (
              <li key={phaseNames[position]} className="border-t border-line">
                <Reveal
                  delay={position * 0.05}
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
                      {String(position + 1).padStart(2, "0")}
                    </span>
                    <h3 lang="en" className="font-display text-h3">
                      {phaseNames[position]}
                    </h3>
                  </div>
                  <p
                    className={cn(
                      "max-w-prose text-ink-muted md:col-span-5 lg:pt-2",
                      step.output ? "lg:col-span-5" : "lg:col-span-7",
                    )}
                  >
                    {step.text}
                  </p>
                  {step.output ? (
                    <div className="md:col-span-5 md:col-start-4 lg:col-span-3 lg:col-start-10 lg:pt-2">
                      <p className="text-label text-ink-muted uppercase">Risultato</p>
                      <p className="mt-2 font-medium">{step.output}</p>
                    </div>
                  ) : null}
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}
