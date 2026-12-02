import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/sections/section-intro";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { ServicePageContent } from "@/content/service-pages";

/** Elenco editoriale delle soluzioni: indice, titolo e descrizione su righe a filetto. */
export function ServiceSolutions({ solutions }: { solutions: ServicePageContent["solutions"] }) {
  return (
    <Section id="soluzioni" aria-labelledby="soluzioni-titolo">
      <Container>
        <SectionIntro
          titleId="soluzioni-titolo"
          index="02"
          eyebrow="Soluzioni"
          title={solutions.title}
          intro="Che cosa possiamo progettare e realizzare in quest'area, da soli o insieme alle altre divisioni."
        />

        <ol className="mt-12 border-b border-line md:mt-16">
          {solutions.items.map((item, index) => (
            <li key={item.title} className="border-t border-line">
              <Reveal
                delay={index * 0.04}
                className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-3 py-8 md:grid-cols-[4rem_1fr_1fr] md:gap-x-grid-gap lg:grid-cols-12 lg:py-10"
              >
                <span className="pt-2 font-display text-small text-ink-muted tabular-nums lg:col-span-1">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-h3 lg:col-span-5">{item.title}</h3>
                <p className="col-start-2 max-w-prose pt-1 text-ink-muted md:col-start-3 md:row-start-1 lg:col-span-5 lg:col-start-8">
                  {item.text}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
