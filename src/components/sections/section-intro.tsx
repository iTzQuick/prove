import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";

type SectionIntroProps = {
  /** id del titolo, da collegare alla sezione con aria-labelledby. */
  titleId: string;
  index: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  /** Contenuto sotto l'introduzione (es. un link). */
  children?: ReactNode;
};

/** Apertura di sezione: etichetta numerata e titolo a sinistra, introduzione allineata in basso a destra. */
export function SectionIntro({
  titleId,
  index,
  eyebrow,
  title,
  intro,
  children,
}: SectionIntroProps) {
  return (
    <Grid className="gap-y-6">
      <Reveal className="col-span-4 md:col-span-8 lg:col-span-7">
        <Eyebrow index={index}>{eyebrow}</Eyebrow>
        <Heading id={titleId} as="h2" className="mt-6">
          {title}
        </Heading>
      </Reveal>
      {intro || children ? (
        <Reveal
          delay={0.1}
          className="col-span-4 md:col-span-6 lg:col-span-4 lg:col-start-9 lg:self-end"
        >
          {intro ? <Text tone="muted">{intro}</Text> : null}
          {children ? <div className="mt-6">{children}</div> : null}
        </Reveal>
      ) : null}
    </Grid>
  );
}
