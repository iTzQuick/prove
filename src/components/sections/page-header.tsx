import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
};

/** Apertura delle pagine interne: etichetta, titolo H1 e introduzione. */
export function PageHeader({ eyebrow, title, intro, children }: PageHeaderProps) {
  return (
    <Section spacing="none" className="pt-16 pb-section-sm md:pt-24">
      <Container>
        <Reveal trigger="mount">
          <Eyebrow>{eyebrow}</Eyebrow>
          <Heading as="h1" className="mt-6 max-w-[18ch]">
            {title}
          </Heading>
          {intro ? (
            <Text size="lead" tone="muted" className="mt-8 max-w-prose">
              {intro}
            </Text>
          ) : null}
        </Reveal>
        {children}
      </Container>
    </Section>
  );
}
