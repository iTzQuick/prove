import { Reveal } from "@/components/motion/reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { Breadcrumb } from "@/components/sections/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { ServiceHeroVisual } from "@/components/visuals/service-hero-visual";
import { contactNav } from "@/content/navigation";
import { pages } from "@/content/pages";
import type { ServicePageContent } from "@/content/service-pages";
import type { Service } from "@/content/services";

/** Hero di una divisione: percorso, nome a tutta misura, dichiarazione, CTA e visual dedicato. */
export function ServiceHero({ service, page }: { service: Service; page: ServicePageContent }) {
  return (
    <Section
      spacing="none"
      aria-labelledby="servizio-titolo"
      className="pt-8 pb-section-sm md:pt-12"
    >
      <Container>
        <Breadcrumb
          items={[
            { label: "Home", href: pages.home.path },
            { label: "Servizi", href: pages.services.path },
            { label: service.title },
          ]}
        />

        <Reveal trigger="mount" y={12} className="mt-12 md:mt-16">
          <Eyebrow index={service.index}>{service.capabilities.join(" · ")}</Eyebrow>
        </Reveal>
        <h1 id="servizio-titolo" lang="en" className="mt-6 font-display text-display text-ink">
          <RevealText text={service.title} trigger="mount" />
        </h1>

        <Grid className="mt-10 gap-y-12 md:mt-14 lg:items-start">
          <Reveal trigger="mount" delay={0.35} className="col-span-4 md:col-span-8 lg:col-span-5">
            <p className="max-w-[22ch] font-display text-h3 text-ink">{page.hero.statement}</p>
            <Text tone="muted" className="mt-6 max-w-prose">
              {page.hero.text}
            </Text>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={contactNav.href} size="lg">
                Avvia un progetto
              </ButtonLink>
              <ButtonLink href="#soluzioni" size="lg" variant="secondary" icon="arrow-down">
                Le soluzioni
              </ButtonLink>
            </div>
          </Reveal>
          <div className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
            <div className="rounded-xs border border-line p-4 md:p-6">
              <ServiceHeroVisual visual={page.visual} />
            </div>
          </div>
        </Grid>
      </Container>
    </Section>
  );
}
