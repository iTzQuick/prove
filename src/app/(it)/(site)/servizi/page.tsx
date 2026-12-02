import { Reveal } from "@/components/motion/reveal";
import { Breadcrumb } from "@/components/sections/breadcrumb";
import { CtaBand } from "@/components/sections/cta-band";
import { ServiceOverviewBlock } from "@/components/services/service-overview-block";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { pages } from "@/content/pages";
import { getServicePage } from "@/content/service-pages";
import { services } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("services");

/**
 * Indice dei servizi: apertura con il sommario delle cinque aree e una sezione per area
 * (id = slug), destinazione dei link /servizi#<slug> della homepage.
 */
export default function ServicesPage() {
  return (
    <>
      <Section
        spacing="none"
        aria-labelledby="servizi-titolo"
        className="pt-8 pb-section-sm md:pt-12"
      >
        <Container>
          <Breadcrumb items={[{ label: "Home", href: pages.home.path }, { label: "Servizi" }]} />
          <Grid className="mt-12 gap-y-12 md:mt-16">
            <Reveal trigger="mount" className="col-span-4 md:col-span-8 lg:col-span-7">
              <Eyebrow>Cinque aree, un solo progetto</Eyebrow>
              <h1 id="servizi-titolo" className="mt-6 font-display text-display text-ink">
                Servizi
              </h1>
              <p className="mt-8 max-w-[28ch] font-display text-h3 text-ink">
                Dall&apos;idea alla crescita: competenze che lavorano da sole o insieme sullo stesso
                progetto.
              </p>
            </Reveal>

            <Reveal
              trigger="mount"
              delay={0.2}
              className="col-span-4 md:col-span-8 lg:col-span-4 lg:col-start-9 lg:self-end"
            >
              <nav aria-label="Aree di servizio">
                <ol className="border-b border-line">
                  {services.map((service) => (
                    <li key={service.slug}>
                      <a
                        href={`#${service.slug}`}
                        className="group/toc flex min-h-12 items-baseline gap-4 border-t border-line py-3 text-ink transition-colors duration-200 hover:text-accent"
                      >
                        <span className="font-display text-small text-ink-muted tabular-nums transition-colors duration-200 group-hover/toc:text-accent">
                          {service.index}
                        </span>
                        <span lang="en" className="font-display">
                          {service.title}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </Reveal>
          </Grid>
        </Container>
      </Section>

      {services.map((service, index) => {
        const page = getServicePage(service.slug);
        return page ? (
          <ServiceOverviewBlock key={service.slug} service={service} page={page} position={index} />
        ) : null;
      })}

      <CtaBand
        title="Un progetto può partire da una sola area"
        text="Un nuovo marchio porta a un nuovo sito, un ecommerce richiede automazioni, ogni lancio ha bisogno di crescere. Raccontaci da dove vuoi iniziare."
      />
    </>
  );
}
