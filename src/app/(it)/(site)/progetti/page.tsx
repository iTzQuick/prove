import {
  PortfolioFeatured,
  PortfolioList,
  PortfolioPrinciples,
} from "@/components/projects/portfolio-sections";
import { Reveal } from "@/components/motion/reveal";
import { Breadcrumb } from "@/components/sections/breadcrumb";
import { CtaBand } from "@/components/sections/cta-band";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Section } from "@/components/ui/section";
import { getCaseStudy, portfolioOrder } from "@/content/case-studies";
import { getConcept } from "@/content/concepts";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("projects");

/**
 * Portfolio dei concept dimostrativi. STOCKFLOW è in evidenza; ogni concept ha un'ancora
 * con id = slug, destinazione dei link /progetti#<slug> della homepage.
 */
export default function ProjectsPage() {
  const entries = portfolioOrder.flatMap((slug) => {
    const concept = getConcept(slug);
    const study = getCaseStudy(slug);
    return concept && study ? [{ concept, study }] : [];
  });
  const [featured, ...others] = entries;

  return (
    <>
      <Section
        spacing="none"
        aria-labelledby="progetti-titolo"
        className="pt-8 pb-section-sm md:pt-12"
      >
        <Container>
          <Breadcrumb items={[{ label: "Home", href: pages.home.path }, { label: "Progetti" }]} />
          <Grid className="mt-12 gap-y-12 md:mt-16">
            <Reveal trigger="mount" className="col-span-4 md:col-span-8 lg:col-span-7">
              <Eyebrow>Concept dimostrativi</Eyebrow>
              <h1 id="progetti-titolo" className="mt-6 font-display text-display text-ink">
                Progetti
              </h1>
              <p className="mt-8 max-w-[26ch] font-display text-h3 text-ink">
                Quattro scenari ipotetici, affrontati con il metodo che proponiamo per ogni
                progetto.
              </p>
              <p className="mt-6 max-w-prose text-ink-muted">
                Tutti i progetti di questa pagina sono concept dimostrativi ideati dallo studio: non
                sono lavori commissionati da clienti e non riportano risultati.
              </p>
            </Reveal>

            <Reveal
              trigger="mount"
              delay={0.2}
              className="col-span-4 md:col-span-8 lg:col-span-4 lg:col-start-9 lg:self-end"
            >
              <nav aria-label="Concept">
                <ol className="border-b border-line">
                  {entries.map(({ concept }, i) => (
                    <li key={concept.slug}>
                      <a
                        href={`#${concept.slug}`}
                        className="group/toc flex min-h-12 items-baseline gap-4 border-t border-line py-3 text-ink transition-colors duration-200 hover:text-accent"
                      >
                        <span className="font-display text-small text-ink-muted tabular-nums transition-colors duration-200 group-hover/toc:text-accent">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display">{concept.name}</span>
                        <span className="ml-auto text-label text-ink-muted uppercase">
                          {concept.kind}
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

      {featured ? <PortfolioFeatured {...featured} /> : null}
      <PortfolioList entries={others} />
      <PortfolioPrinciples />
      <CtaBand
        title="Il prossimo progetto può essere il tuo"
        text="Raccontaci lo scenario della tua impresa: lo affronteremo con lo stesso metodo, partendo dai tuoi obiettivi."
      />
    </>
  );
}
