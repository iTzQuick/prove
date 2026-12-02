import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { homeContent } from "@/content/home";
import { contactNav } from "@/content/navigation";

/** Invito finale: titolo a tutta misura chiuso dal quadrato d'accento del wordmark. */
export function FinalCta() {
  const { finalCta } = homeContent;

  return (
    <Section aria-labelledby="cta-titolo" data-final-cta className="border-t border-line">
      <Container>
        <Reveal>
          <Eyebrow index="06">{finalCta.eyebrow}</Eyebrow>
          <h2 id="cta-titolo" className="mt-8 max-w-[15ch] font-display text-display text-ink">
            {finalCta.title}
            <span
              aria-hidden="true"
              className="ml-[0.08em] inline-block size-[0.15em] bg-accent align-baseline"
            />
          </h2>
        </Reveal>
        <Grid className="mt-12 gap-y-8 md:mt-16 lg:items-end">
          <Reveal delay={0.1} className="col-span-4 md:col-span-6 lg:col-span-5">
            <Text size="lead" tone="muted">
              {finalCta.text}
            </Text>
          </Reveal>
          <Reveal
            delay={0.15}
            className="col-span-4 md:col-span-8 lg:col-span-4 lg:col-start-9 lg:justify-self-end"
          >
            <ButtonLink href={contactNav.href} size="lg">
              {finalCta.ctaLabel}
            </ButtonLink>
          </Reveal>
        </Grid>
      </Container>
    </Section>
  );
}
