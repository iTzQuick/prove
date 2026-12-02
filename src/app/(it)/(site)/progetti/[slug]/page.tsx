import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectHero } from "@/components/projects/project-hero";
import {
  ProjectChallenges,
  ProjectFeatures,
  ProjectNext,
  ProjectScenario,
  ProjectServices,
  ProjectSolution,
} from "@/components/projects/project-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { CtaBand } from "@/components/sections/cta-band";
import { MethodPhases } from "@/components/sections/method-phases";
import { getCaseStudy, portfolioOrder } from "@/content/case-studies";
import { conceptPath, getConcept } from "@/content/concepts";
import { buildMetadata, conceptJsonLd } from "@/lib/seo";

// Solo i quattro concept esistono: qualsiasi altro slug restituisce la pagina 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return portfolioOrder.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/progetti/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  return buildMetadata({
    title: study.seoTitle,
    description: study.seoDescription,
    path: conceptPath(slug),
  });
}

/**
 * Case study di un concept dimostrativo. Alternanza di superfici:
 * scuro (hero) → chiaro (scenario) → scuro (sfida) → chiaro (soluzione) → scuro (contenuti)
 * → chiaro (percorso) → scuro (aree) → chiaro (successivo) → scuro (invito finale).
 */
export default async function CaseStudyPage({ params }: PageProps<"/progetti/[slug]">) {
  const { slug } = await params;
  const concept = getConcept(slug);
  const study = getCaseStudy(slug);
  if (!concept || !study) notFound();

  const position = portfolioOrder.indexOf(slug as (typeof portfolioOrder)[number]);
  const next = getConcept(portfolioOrder[(position + 1) % portfolioOrder.length] ?? "");

  return (
    <>
      <JsonLd
        data={conceptJsonLd({
          name: concept.name,
          slug,
          description: study.seoDescription,
          genre: concept.kind,
        })}
      />
      <ProjectHero concept={concept} study={study} />
      <ProjectScenario study={study} />
      <ProjectChallenges study={study} />
      <ProjectSolution study={study} />
      <ProjectFeatures study={study} />
      <MethodPhases
        id="percorso"
        index="05"
        eyebrow="Percorso proposto"
        title="Come lo affronteremmo."
        intro="Le quattro fasi del metodo QALVIO applicate a questo scenario."
        steps={[
          { text: study.process.discover },
          { text: study.process.design },
          { text: study.process.develop },
          { text: study.process.evolve },
        ]}
        theme="light"
      />
      <ProjectServices study={study} />
      {next ? <ProjectNext next={next} /> : null}
      <CtaBand
        index="08"
        title="Hai un progetto simile in mente?"
        text="Raccontaci il tuo scenario reale: partiamo dagli obiettivi per capire insieme come affrontarlo."
      />
    </>
  );
}
