import { CtaBand } from "@/components/sections/cta-band";
import { MethodPhases } from "@/components/sections/method-phases";
import {
  StudioDivisions,
  StudioFounder,
  StudioHero,
  StudioIntegration,
  StudioVision,
  StudioWhy,
} from "@/components/studio/studio-sections";
import { studio } from "@/content/studio";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("studio");

/**
 * Pagina Studio. Alternanza di superfici:
 * scuro (identità) → chiaro (perché) → scuro (visione) → chiaro (integrazione)
 * → scuro (metodo) → chiaro (fondatore) → scuro (divisioni) → scuro con filetto (invito finale).
 */
export default function StudioPage() {
  const { method, cta } = studio;
  return (
    <>
      <StudioHero />
      <StudioWhy />
      <StudioVision />
      <StudioIntegration />
      <MethodPhases
        id="metodo"
        index="04"
        eyebrow={method.eyebrow}
        title={method.title}
        intro={method.intro}
        steps={method.steps}
      />
      <StudioFounder />
      <StudioDivisions />
      <CtaBand
        index="07"
        eyebrow={cta.eyebrow}
        title={cta.title}
        text={cta.text}
        ctaLabel={cta.ctaLabel}
      />
    </>
  );
}
