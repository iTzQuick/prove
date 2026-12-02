"use client";

import { useState, type ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Button } from "@/components/ui/button";

import { ReducedMotionStatus } from "./live";

function DemoFrame({
  title,
  spec,
  children,
}: {
  title: string;
  spec: string;
  children: ReactNode;
}) {
  return (
    <figure className="flex flex-col rounded-xs border border-line">
      <div className="flex min-h-56 flex-1 items-center overflow-hidden p-6 md:p-8">{children}</div>
      <figcaption className="border-t border-line px-6 py-4 md:px-8">
        <p className="font-display text-h4">{title}</p>
        <p className="mt-1 text-small text-ink-muted">{spec}</p>
      </figcaption>
    </figure>
  );
}

/**
 * Dimostrazioni dei componenti di movimento. La prima volta partono quando entrano nello schermo;
 * "Riproduci" le rimonta e le fa ripartire subito.
 */
export function MotionDemos() {
  const [run, setRun] = useState(0);
  const trigger = run === 0 ? "inView" : "mount";

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <ReducedMotionStatus />
        <Button variant="secondary" onClick={() => setRun((value) => value + 1)}>
          Riproduci le animazioni
        </Button>
      </div>

      <div key={run} className="grid gap-grid-gap md:grid-cols-2 lg:grid-cols-3">
        <DemoFrame title="Reveal" spec="Dissolvenza + 24px · 700ms · out-expo · una volta">
          <Reveal trigger={trigger} className="w-full">
            <div className="rounded-xs bg-surface p-6">
              <p className="text-label text-ink-muted uppercase">Contenuto</p>
              <p className="mt-3 font-display text-h4">Compare entrando nello schermo.</p>
            </div>
          </Reveal>
        </DemoFrame>

        <DemoFrame title="Stagger" spec="Elementi in sequenza · 80ms di intervallo">
          <Stagger as="ul" trigger={trigger} className="w-full space-y-3">
            {["Strategia", "Design", "Sviluppo", "Evoluzione"].map((item, index) => (
              <StaggerItem
                as="li"
                key={item}
                className="flex items-center justify-between border-b border-line pb-3"
              >
                <span className="font-display">{item}</span>
                <span className="text-small text-ink-muted tabular-nums">0{index + 1}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </DemoFrame>

        <DemoFrame title="RevealText" spec="Titolo parola per parola · 1000ms · 40ms di intervallo">
          <p className="font-display text-h2">
            <RevealText text="Designed to evolve." trigger={trigger} />
          </p>
        </DemoFrame>
      </div>
    </div>
  );
}
