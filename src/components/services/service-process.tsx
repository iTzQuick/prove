import { MethodPhases } from "@/components/sections/method-phases";
import type { ServicePageContent } from "@/content/service-pages";

/** Le quattro fasi del metodo applicate alla divisione: attività e risultato di ogni fase. */
export function ServiceProcess({
  process,
  serviceTitle,
}: {
  process: ServicePageContent["process"];
  serviceTitle: string;
}) {
  return (
    <MethodPhases
      id="processo"
      index="04"
      eyebrow="Processo"
      title="Il metodo, passo dopo passo."
      intro={`Le quattro fasi del metodo QALVIO applicate a ${serviceTitle}. Dopo il lancio il ciclo ricomincia.`}
      steps={[process.discover, process.design, process.develop, process.evolve]}
    />
  );
}
