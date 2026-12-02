import { SectionIntro } from "@/components/sections/section-intro";
import { Container } from "@/components/ui/container";
import { IndexList, IndexListItem } from "@/components/ui/index-list";
import { Section } from "@/components/ui/section";
import { servicePath, services } from "@/content/services";

/** Collegamenti alle altre quattro divisioni, con l'indice numerato del Design System. */
export function OtherServices({ currentSlug }: { currentSlug: string }) {
  const others = services.filter((service) => service.slug !== currentSlug);

  return (
    <Section id="altre-aree" theme="light" aria-labelledby="altre-aree-titolo">
      <Container>
        <SectionIntro
          titleId="altre-aree-titolo"
          index="05"
          eyebrow="Altre aree"
          title="Le altre divisioni."
          intro="Ogni area può lavorare da sola o insieme alle altre sullo stesso progetto."
        />
        <IndexList className="mt-12 md:mt-16">
          {others.map((service) => (
            <IndexListItem
              key={service.slug}
              href={servicePath(service.slug)}
              index={service.index}
              title={service.title}
              description={service.summary}
            />
          ))}
        </IndexList>
      </Container>
    </Section>
  );
}
