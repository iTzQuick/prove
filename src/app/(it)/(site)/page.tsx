import { Approach } from "@/components/home/approach";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { Manifesto } from "@/components/home/manifesto";
import { SelectedWork } from "@/components/home/selected-work";
import { Services } from "@/components/home/services";
import { WhyQalvio } from "@/components/home/why-qalvio";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("home");

/**
 * Homepage. Alternanza di superfici: scuro (hero) → chiaro (manifesto) → scuro (servizi)
 * → chiaro (concept) → scuro (metodo) → chiaro (perché QALVIO) → scuro (invito finale).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Services />
      <SelectedWork />
      <Approach />
      <WhyQalvio />
      <FinalCta />
    </>
  );
}
