import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { homeContent } from "@/content/home";

/**
 * Punti di forza come scelte di metodo, non come risultati: nessun numero,
 * cliente o esperienza inventati. Titolo fisso a sinistra su desktop.
 */
export function WhyQalvio() {
  const { why } = homeContent;

  return (
    <Section id="perche-qalvio" theme="light" aria-labelledby="perche-titolo">
      <Container>
        <Grid className="gap-y-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-5">
            <Reveal className="lg:sticky lg:top-32">
              <Eyebrow index="05">{why.eyebrow}</Eyebrow>
              <Heading id="perche-titolo" as="h2" className="mt-6 max-w-[14ch]">
                {why.title}
              </Heading>
            </Reveal>
          </div>

          <ol className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
            {why.points.map((point, index) => (
              <li key={point.title} className="border-t border-line last:border-b">
                <Reveal
                  delay={index * 0.05}
                  className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-8 md:grid-cols-[4rem_1fr] md:py-10"
                >
                  <span className="pt-1 font-display text-small text-ink-muted tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-h3">{point.title}</h3>
                    <p className="mt-4 max-w-prose text-ink-muted">{point.text}</p>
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
