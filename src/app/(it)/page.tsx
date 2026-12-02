import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Text } from "@/components/ui/text";
import { Wordmark } from "@/components/ui/wordmark";
import { site } from "@/content/site";

/**
 * Pagina temporanea: verrà sostituita dalla Home nella Fase 3.
 */
export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col justify-center">
      <Container>
        <Reveal trigger="mount">
          <h1>
            <Wordmark size="lg" />
          </h1>
          <Text size="lead" tone="muted" className="mt-6">
            {site.payoff}
          </Text>
          <Text size="small" tone="muted" className="mt-16">
            Sito in costruzione.
          </Text>
        </Reveal>
      </Container>
    </main>
  );
}
