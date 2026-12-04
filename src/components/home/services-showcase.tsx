"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useState, type SyntheticEvent } from "react";

import { Grid } from "@/components/ui/grid";
import { IndexList, IndexListItem } from "@/components/ui/index-list";
import { Tag } from "@/components/ui/tag";
import { ServiceGlyph } from "@/components/visuals/service-glyph";
import type { Service } from "@/content/services";
import { duration, ease } from "@/lib/motion";

/**
 * Indice numerato delle cinque aree (IndexList del Design System) con, da 1024px,
 * un pannello fisso che mostra glifo e attività dell'area sotto il puntatore o il focus.
 * Il pannello è decorativo: le stesse informazioni sono già nel testo dell'indice.
 */
export function ServicesShowcase({ services }: { services: Service[] }) {
  const [active, setActive] = useState(0);
  const current = services[active] ?? services[0];

  // Un solo gestore sulla lista: individua la voce dall'elemento <li> più vicino.
  function activateFromEvent(event: SyntheticEvent<HTMLUListElement>) {
    const item = (event.target as HTMLElement).closest("li");
    if (!item?.parentElement) return;
    const index = Array.from(item.parentElement.children).indexOf(item);
    if (index >= 0 && index !== active) setActive(index);
  }

  if (!current) return null;

  return (
    <Grid className="gap-y-12">
      <div className="col-span-4 md:col-span-8 lg:col-span-7">
        <IndexList onMouseOver={activateFromEvent} onFocus={activateFromEvent}>
          {services.map((service) => (
            <IndexListItem
              key={service.slug}
              href={`/servizi#${service.slug}`}
              index={service.index}
              title={service.title}
              description={service.summary}
            />
          ))}
        </IndexList>
      </div>

      <div aria-hidden="true" className="hidden lg:col-span-4 lg:col-start-9 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-square overflow-hidden rounded-xs border border-line">
            {/* Movimento ridotto: niente scala, solo il cambio di glifo */}
            <MotionConfig reducedMotion="user">
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.slug}
                  className="absolute inset-0 p-6"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: duration.base, ease: ease.outExpo }}
                >
                  <ServiceGlyph slug={current.slug} />
                </motion.div>
              </AnimatePresence>
            </MotionConfig>
          </div>
          <div className="mt-6 flex items-baseline gap-4">
            <span className="font-display text-small text-accent tabular-nums">
              {current.index}
            </span>
            <p className="font-display text-h4">{current.title}</p>
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {current.capabilities.map((capability) => (
              <li key={capability}>
                <Tag>{capability}</Tag>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Grid>
  );
}
