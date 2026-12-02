import { Reveal } from "@/components/motion/reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { EvolutionField } from "@/components/visuals/evolution-field";
import { homeContent } from "@/content/home";

/**
 * Hero: headline in due tempi (la seconda riga rientra di due colonne su desktop),
 * introduzione con le due call to action e il "campo evolutivo".
 */
export function Hero() {
  const { hero } = homeContent;
  const [first, second] = hero.headline;

  return (
    <Section spacing="none" aria-labelledby="home-titolo" className="pt-10 pb-section-sm md:pt-14">
      <Container>
        <Reveal trigger="mount" y={12}>
          <Eyebrow>{hero.eyebrow}</Eyebrow>
        </Reveal>

        <h1 id="home-titolo" lang="en" className="mt-6 font-display text-display text-ink md:mt-8">
          <RevealText text={first} trigger="mount" className="block" />
          <RevealText
            text={second}
            trigger="mount"
            delay={0.25}
            className="block text-ink-muted lg:pl-[calc((100%+var(--spacing-grid-gap))/12*2)]"
          />
        </h1>

        <Grid className="mt-10 gap-y-14 md:mt-12 lg:items-start">
          <Reveal trigger="mount" delay={0.55} className="col-span-4 md:col-span-6 lg:col-span-5">
            <Text size="lead" className="max-w-[34ch]">
              {hero.lead}
            </Text>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={hero.primaryCta.href} size="lg">
                {hero.primaryCta.label}
              </ButtonLink>
              <ButtonLink
                href={hero.secondaryCta.href}
                size="lg"
                variant="secondary"
                icon="arrow-down"
              >
                {hero.secondaryCta.label}
              </ButtonLink>
            </div>
          </Reveal>

          <div className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
            <EvolutionField caption={hero.visualCaption} />
          </div>
        </Grid>
      </Container>
    </Section>
  );
}
