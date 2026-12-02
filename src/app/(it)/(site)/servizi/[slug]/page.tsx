import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/json-ld";
import { CtaBand } from "@/components/sections/cta-band";
import { OtherServices } from "@/components/services/other-services";
import { ServiceContext } from "@/components/services/service-context";
import { ServiceExamples } from "@/components/services/service-examples";
import { ServiceHero } from "@/components/services/service-hero";
import { ServiceProcess } from "@/components/services/service-process";
import { ServiceSolutions } from "@/components/services/service-solutions";
import { getServicePage } from "@/content/service-pages";
import { getService, servicePath, services } from "@/content/services";
import { buildMetadata, serviceJsonLd } from "@/lib/seo";

// Solo le cinque aree esistono: qualsiasi altro slug restituisce la pagina 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/servizi/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) return {};
  return buildMetadata({
    title: page.seoTitle,
    description: page.seoDescription,
    path: servicePath(slug),
  });
}

/**
 * Pagina di una divisione. Alternanza di superfici come in homepage:
 * scuro (hero) → chiaro (contesto) → scuro (soluzioni) → chiaro (esempi)
 * → scuro (processo) → chiaro (altre aree) → scuro (invito finale).
 */
export default async function ServicePage({ params }: PageProps<"/servizi/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  const page = getServicePage(slug);
  if (!service || !page) notFound();

  return (
    <>
      <JsonLd
        data={serviceJsonLd({ title: service.title, slug, description: page.seoDescription })}
      />
      <ServiceHero service={service} page={page} />
      <ServiceContext context={page.context} />
      <ServiceSolutions solutions={page.solutions} />
      <ServiceExamples examples={page.examples} />
      <ServiceProcess process={page.process} serviceTitle={service.title} />
      <OtherServices currentSlug={slug} />
      <CtaBand index="06" title={page.cta.title} text={page.cta.text} />
    </>
  );
}
