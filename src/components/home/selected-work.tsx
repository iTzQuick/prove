import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/sections/section-intro";
import { Card, CardDescription, CardMedia, CardMeta, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { TextLink } from "@/components/ui/text-link";
import { ConceptArtwork } from "@/components/visuals/concept-artwork";
import { concepts, type Concept } from "@/content/concepts";
import { homeContent } from "@/content/home";
import { pages } from "@/content/pages";
import { cn } from "@/lib/cn";

/**
 * Composizione asimmetrica dei quattro concept in due colonne indipendenti
 * (7 + 5 colonne su desktop, 4 + 4 su tablet), con la colonna destra sfalsata in basso.
 * Su mobile le colonne si sciolgono (display: contents) e le card tornano nell'ordine originale.
 */
const placement: Record<string, { column: "left" | "right"; order: string; media: string }> = {
  "moda-district": { column: "left", order: "order-1", media: "aspect-[4/3] md:aspect-[4/5]" },
  stockflow: { column: "right", order: "order-2", media: "aspect-[4/3]" },
  monoform: { column: "left", order: "order-3", media: "aspect-[4/3] bg-surface lg:w-[78%]" },
  "neon-lab": { column: "right", order: "order-4", media: "aspect-[4/3] md:aspect-[4/5]" },
};

function ConceptCard({ concept, badge }: { concept: Concept; badge: string }) {
  const place = placement[concept.slug];
  return (
    <Reveal className={place?.order}>
      <Card variant="plain" interactive>
        <CardMedia className={cn("bg-graphite-800", place?.media)}>
          <ConceptArtwork slug={concept.slug} />
        </CardMedia>
        <CardMeta className="mb-5 md:mb-6">
          <Tag dot>{badge}</Tag>
          <span className="tracking-[0.1em]">{concept.kind}</span>
        </CardMeta>
        <CardTitle href={`/progetti#${concept.slug}`}>{concept.name}</CardTitle>
        <CardDescription className="max-w-prose">{concept.summary}</CardDescription>
      </Card>
    </Reveal>
  );
}

export function SelectedWork() {
  const { concepts: copy } = homeContent;
  const column = (side: "left" | "right") =>
    concepts.filter((concept) => placement[concept.slug]?.column === side);

  return (
    <Section id="concept" theme="light" aria-labelledby="concept-titolo">
      <Container>
        <SectionIntro
          titleId="concept-titolo"
          index="03"
          eyebrow={copy.eyebrow}
          title={copy.title}
          intro={copy.intro}
        >
          <TextLink variant="standalone" href={pages.projects.path}>
            {copy.linkLabel}
          </TextLink>
        </SectionIntro>

        <div className="mt-14 flex flex-col gap-16 md:mt-20 md:grid md:grid-cols-8 md:gap-x-grid-gap lg:grid-cols-12">
          <div className="contents md:col-span-4 md:flex md:flex-col md:gap-20 lg:col-span-7 lg:gap-28">
            {column("left").map((concept) => (
              <ConceptCard key={concept.slug} concept={concept} badge={copy.badge} />
            ))}
          </div>
          <div className="contents md:col-span-4 md:flex md:flex-col md:gap-20 md:pt-28 lg:col-span-5 lg:gap-28 lg:pt-48">
            {column("right").map((concept) => (
              <ConceptCard key={concept.slug} concept={concept} badge={copy.badge} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
