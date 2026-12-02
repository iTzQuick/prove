import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { contactCtaLabel, contactNav } from "@/content/navigation";

type CtaBandProps = {
  index?: string;
  eyebrow?: string;
  title: string;
  text: string;
  ctaLabel?: string;
};

/**
 * Invito finale delle pagine interne. Stesso linguaggio dell'invito della homepage:
 * titolo a tutta misura chiuso dal quadrato d'accento. data-final-cta evita che il footer
 * ripeta la propria call to action.
 */
export function CtaBand({
  index,
  eyebrow = "Contatti",
  title,
  text,
  ctaLabel = contactCtaLabel,
}: CtaBandProps) {
  return (
    <Section aria-labelledby="cta-titolo" data-final-cta className="border-t border-line">
      <Container>
        <Reveal>
          <Eyebrow index={index}>{eyebrow}</Eyebrow>
          <h2 id="cta-titolo" className="mt-8 max-w-[16ch] font-display text-h1 text-ink">
            {title}
            <span
              aria-hidden="true"
              className="ml-[0.08em] inline-block size-[0.15em] bg-accent align-baseline"
            />
          </h2>
        </Reveal>
        <Grid className="mt-10 gap-y-8 md:mt-14 lg:items-end">
          <Reveal delay={0.1} className="col-span-4 md:col-span-6 lg:col-span-5">
            <Text size="lead" tone="muted">
              {text}
            </Text>
          </Reveal>
          <Reveal
            delay={0.15}
            className="col-span-4 md:col-span-8 lg:col-span-4 lg:col-start-9 lg:justify-self-end"
          >
            <ButtonLink href={contactNav.href} size="lg">
              {ctaLabel}
            </ButtonLink>
          </Reveal>
        </Grid>
      </Container>
    </Section>
  );
}
