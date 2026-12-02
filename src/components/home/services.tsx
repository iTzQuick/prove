import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionIntro } from "@/components/sections/section-intro";
import { homeContent } from "@/content/home";
import { services } from "@/content/services";

import { ServicesShowcase } from "./services-showcase";

/** Le cinque divisioni di QALVIO Labs. */
export function Services() {
  const { services: copy } = homeContent;
  return (
    <Section id="servizi" aria-labelledby="servizi-titolo">
      <Container>
        <SectionIntro
          titleId="servizi-titolo"
          index="02"
          eyebrow={copy.eyebrow}
          title={copy.title}
          intro={copy.intro}
        />
        <div className="mt-12 md:mt-16">
          <ServicesShowcase services={services} />
        </div>
      </Container>
    </Section>
  );
}
