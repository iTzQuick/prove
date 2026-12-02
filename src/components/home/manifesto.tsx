import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { homeContent } from "@/content/home";

/**
 * Manifesto su superficie chiara: una dichiarazione tipografica (prima frase in evidenza)
 * e i tre pilastri dello studio, allineati sotto la dichiarazione.
 */
export function Manifesto() {
  const { manifesto } = homeContent;
  const [lead, ...rest] = manifesto.statement.split(/(?<=\.)\s/);

  return (
    <Section id="manifesto" theme="light" aria-labelledby="manifesto-titolo">
      <Container>
        <Grid className="gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-3">
            <Eyebrow index="01">{manifesto.eyebrow}</Eyebrow>
          </div>
          <Reveal className="col-span-4 md:col-span-8 lg:col-span-9">
            <h2 id="manifesto-titolo" className="font-display text-h2 text-ink">
              {lead} <span className="text-ink-muted">{rest.join(" ")}</span>
            </h2>
          </Reveal>
        </Grid>

        <Grid as="ul" className="mt-section-sm gap-y-10">
          {manifesto.pillars.map((pillar, index) => (
            <li
              key={pillar.title}
              className={
                index === 0
                  ? "col-span-4 md:col-span-4 lg:col-span-3 lg:col-start-4"
                  : "col-span-4 md:col-span-4 lg:col-span-3"
              }
            >
              <Reveal delay={index * 0.1} className="border-t border-line-strong pt-6">
                <h3 className="flex items-baseline gap-3 font-display text-h4">
                  <span className="text-small text-ink-muted tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {pillar.title}
                </h3>
                <p className="mt-4 text-ink-muted">{pillar.text}</p>
              </Reveal>
            </li>
          ))}
        </Grid>
      </Container>
    </Section>
  );
}
