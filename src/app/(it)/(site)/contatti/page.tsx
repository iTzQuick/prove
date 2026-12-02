import { ContactForm } from "@/components/contact/contact-form";
import { Reveal } from "@/components/motion/reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { Breadcrumb } from "@/components/sections/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { TextLink } from "@/components/ui/text-link";
import { contact } from "@/content/contact";
import { pages } from "@/content/pages";
import { getPublicContactEmail } from "@/content/site";
import { mailtoHref } from "@/lib/href";
import { booking, contactForm } from "@/lib/integrations";
import { pageMetadata } from "@/lib/seo";

import { sendContactRequest } from "./actions";

export const metadata = pageMetadata("contacts");

/**
 * Contatti: apertura (scuro) → richiesta di progetto con il modulo (chiaro)
 * → consulenza, solo se è configurato un link di prenotazione reale (scuro).
 * Email, modulo attivo e prenotazione dipendono dalla configurazione (docs/CONFIGURAZIONE.md).
 */
export default function ContactPage() {
  const email = getPublicContactEmail();
  const { hero, request, nextSteps } = contact;

  return (
    <>
      <Section
        spacing="none"
        aria-labelledby="contatti-titolo"
        className="pt-8 pb-section-sm md:pt-12"
      >
        <Container>
          <Breadcrumb items={[{ label: "Home", href: pages.home.path }, { label: "Contatti" }]} />
          <Grid className="mt-12 gap-y-12 md:mt-16 lg:items-end">
            <div className="col-span-4 md:col-span-8 lg:col-span-8">
              <Reveal trigger="mount" y={12}>
                <Eyebrow>{hero.eyebrow}</Eyebrow>
              </Reveal>
              <h1
                id="contatti-titolo"
                className="mt-6 max-w-[13ch] font-display text-display text-ink"
              >
                <RevealText text={hero.title} trigger="mount" />
              </h1>
            </div>
            <Reveal
              trigger="mount"
              delay={0.35}
              className="col-span-4 md:col-span-6 lg:col-span-4 lg:col-start-9"
            >
              <Text size="lead" tone="muted">
                {hero.text}
              </Text>
            </Reveal>
          </Grid>

          <Reveal trigger="mount" delay={0.45} className="mt-14 md:mt-20">
            <nav aria-label="In questa pagina" className="border-y border-line">
              <ul className="flex flex-col divide-y divide-line md:flex-row md:divide-x md:divide-y-0">
                <li className="flex-1">
                  <a
                    href="#richiesta"
                    className="group/jump flex min-h-16 items-center justify-between gap-4 py-4 text-ink transition-colors duration-200 hover:text-accent md:px-6 md:first:pl-0"
                  >
                    <span className="font-display text-h4">Richiedi un progetto</span>
                    <span
                      aria-hidden="true"
                      className="text-ink-muted group-hover/jump:text-accent"
                    >
                      ↓
                    </span>
                  </a>
                </li>
                {booking.enabled ? (
                  <li className="flex-1">
                    <a
                      href="#consulenza"
                      className="group/jump flex min-h-16 items-center justify-between gap-4 py-4 text-ink transition-colors duration-200 hover:text-accent md:px-6"
                    >
                      <span className="font-display text-h4">Prenota una consulenza</span>
                      <span
                        aria-hidden="true"
                        className="text-ink-muted group-hover/jump:text-accent"
                      >
                        ↓
                      </span>
                    </a>
                  </li>
                ) : null}
                {email ? (
                  <li className="flex-1">
                    <div className="flex min-h-16 flex-col justify-center py-4 md:px-6">
                      <span className="text-label text-ink-muted uppercase">
                        {contact.email.label}
                      </span>
                      <TextLink href={mailtoHref(email)} className="mt-1 font-display text-h4">
                        {email}
                      </TextLink>
                    </div>
                  </li>
                ) : null}
              </ul>
            </nav>
          </Reveal>
        </Container>
      </Section>

      {/* data-final-cta: la pagina è essa stessa l'invito, il footer non lo ripete */}
      <Section id="richiesta" theme="light" aria-labelledby="richiesta-titolo" data-final-cta>
        <Container>
          <Grid className="gap-y-14">
            <div className="col-span-4 md:col-span-8 lg:col-span-4">
              <Reveal>
                <Eyebrow index="01">{request.eyebrow}</Eyebrow>
                <Heading id="richiesta-titolo" as="h2" size="h2" className="mt-6">
                  {request.title}
                </Heading>
                <Text tone="muted" className="mt-6 max-w-prose">
                  {request.text}
                </Text>
              </Reveal>

              <Reveal delay={0.1} className="mt-12 lg:mt-16">
                <h3 className="text-label text-ink-muted uppercase">{nextSteps.title}</h3>
                <ol className="mt-4 border-b border-line">
                  {nextSteps.steps.map((step, position) => (
                    <li
                      key={step.title}
                      className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-t border-line py-4"
                    >
                      <span className="font-display text-small text-ink-muted tabular-nums">
                        {String(position + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="font-display text-ink">{step.title}</p>
                        <p className="mt-1 text-small text-ink-muted">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Reveal>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
              <ContactForm
                action={sendContactRequest}
                enabled={contactForm.enabled}
                privacyHref={pages.privacy.path}
                email={email}
              />
            </div>
          </Grid>
        </Container>
      </Section>

      {booking.enabled && booking.url ? (
        <BookingSection url={booking.url} provider={booking.provider} />
      ) : null}
    </>
  );
}

/** Prenotazione: solo un collegamento alla piattaforma esterna, nessuno script incorporato. */
function BookingSection({ url, provider }: { url: `https://${string}`; provider: string | null }) {
  const { booking: content } = contact;
  return (
    <Section id="consulenza" aria-labelledby="consulenza-titolo">
      <Container>
        <Grid className="gap-y-10 lg:items-end">
          <Reveal className="col-span-4 md:col-span-8 lg:col-span-7">
            <Eyebrow index="02">{content.eyebrow}</Eyebrow>
            <Heading id="consulenza-titolo" as="h2" className="mt-6">
              {content.title}
            </Heading>
            <Text size="lead" tone="muted" className="mt-6 max-w-prose">
              {content.text}
            </Text>
          </Reveal>
          <Reveal
            delay={0.1}
            className="col-span-4 md:col-span-8 lg:col-span-4 lg:col-start-9 lg:justify-self-end"
          >
            <ButtonLink href={url} size="lg" icon="arrow-up-right">
              {content.ctaLabel}
            </ButtonLink>
            <Text size="small" tone="muted" className="mt-4 max-w-[36ch]">
              {content.note.replace("{provider}", provider ?? "una piattaforma esterna")}
            </Text>
          </Reveal>
        </Grid>
      </Container>
    </Section>
  );
}
