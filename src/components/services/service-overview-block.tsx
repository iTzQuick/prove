import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { Text } from "@/components/ui/text";
import { TextLink } from "@/components/ui/text-link";
import { ServiceGlyph } from "@/components/visuals/service-glyph";
import type { ServicePageContent } from "@/content/service-pages";
import { servicePath, type Service } from "@/content/services";
import { cn } from "@/lib/cn";

/**
 * Blocco di un'area nella pagina /servizi. L'id della sezione è lo slug: è la destinazione
 * dei link /servizi#<slug> della homepage. Temi e lato del glifo si alternano.
 */
export function ServiceOverviewBlock({
  service,
  page,
  position,
}: {
  service: Service;
  page: ServicePageContent;
  position: number;
}) {
  const light = position % 2 === 0;
  const glyphFirst = position % 2 === 1;
  const titleId = `${service.slug}-titolo`;

  return (
    <Section
      id={service.slug}
      theme={light ? "light" : "dark"}
      aria-labelledby={titleId}
      className="border-t border-line"
    >
      <Container>
        <Grid className="gap-y-10 lg:items-center">
          <Reveal
            className={cn(
              "col-span-4 md:col-span-8 lg:col-span-6",
              glyphFirst ? "lg:col-start-7" : "lg:col-start-1",
            )}
          >
            <Eyebrow index={service.index}>Area</Eyebrow>
            <h2 id={titleId} lang="en" className="mt-6 font-display text-h1">
              {service.title}
            </h2>
            <p className="mt-6 max-w-[26ch] font-display text-h4 text-ink">{page.hero.statement}</p>
            <Text tone="muted" className="mt-4 max-w-prose">
              {page.hero.text}
            </Text>
            <ul className="mt-8 flex flex-wrap gap-2" aria-label={`Attività di ${service.title}`}>
              {service.capabilities.map((capability) => (
                <li key={capability}>
                  <Tag>{capability}</Tag>
                </li>
              ))}
            </ul>
            <TextLink variant="standalone" href={servicePath(service.slug)} className="mt-10">
              Scopri {service.title}
            </TextLink>
          </Reveal>

          <div
            aria-hidden="true"
            className={cn(
              "col-span-4 md:col-span-6 lg:col-span-5 lg:row-start-1",
              glyphFirst ? "lg:col-start-1" : "lg:col-start-8",
            )}
          >
            <div className="aspect-square max-w-md rounded-xs border border-line p-6 lg:max-w-none">
              <ServiceGlyph slug={service.slug} />
            </div>
          </div>
        </Grid>
      </Container>
    </Section>
  );
}
