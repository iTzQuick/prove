import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { SmartLink } from "@/components/ui/smart-link";
import { TextLink } from "@/components/ui/text-link";
import { Wordmark } from "@/components/ui/wordmark";
import { contactCtaLabel, contactNav, primaryNav } from "@/content/navigation";
import { pages } from "@/content/pages";
import { services } from "@/content/services";
import { getPublicContactEmail, site } from "@/content/site";
import { defaultLocale } from "@/i18n/config";
import { mailtoHref } from "@/lib/href";

import { CurrentYear } from "./current-year";

/**
 * Footer: contatti, navigazione, le cinque aree, wordmark a tutta larghezza e copyright.
 * I dati legali compaiono solo se compilati in src/content/site.ts.
 */
export function SiteFooter() {
  const email = getPublicContactEmail();
  const footerNav = [{ label: "Home", href: pages.home.path }, ...primaryNav, contactNav];
  const legalNav = [
    { label: "Privacy", href: pages.privacy.path },
    { label: "Cookie", href: pages.cookie.path },
  ];
  const legal = [
    site.legal.companyName,
    site.legal.vatNumber ? `P.IVA ${site.legal.vatNumber}` : undefined,
  ].filter(Boolean);

  return (
    <footer className="border-t border-line">
      <Container>
        <Grid className="gap-y-14 pt-section-sm pb-14">
          <div className="col-span-4 md:col-span-8 lg:col-span-6">
            {/* Le pagine con un invito finale proprio (data-final-cta) evitano il doppione */}
            <div className="[body:has([data-final-cta])_&]:hidden">
              <Eyebrow>Contatti</Eyebrow>
              <p className="mt-6 max-w-[14ch] font-display text-h2">Hai un progetto in mente?</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
                <ButtonLink href={contactNav.href} size="lg">
                  {contactCtaLabel}
                </ButtonLink>
                {email ? (
                  <TextLink variant="standalone" href={mailtoHref(email)}>
                    {email}
                  </TextLink>
                ) : null}
              </div>
            </div>
            <div className="hidden [body:has([data-final-cta])_&]:block">
              <Eyebrow>{site.positioning}</Eyebrow>
              <p className="mt-6 max-w-[30ch] text-lead text-ink-muted">
                {site.description[defaultLocale]}
              </p>
            </div>
          </div>

          <nav
            aria-labelledby="footer-navigazione"
            className="col-span-2 md:col-span-3 lg:col-span-2 lg:col-start-8"
          >
            <h2 id="footer-navigazione" className="text-label text-ink-muted uppercase">
              Navigazione
            </h2>
            <ul className="mt-6 space-y-1">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <SmartLink
                    href={item.href}
                    className="inline-flex min-h-8 items-center text-small text-ink transition-colors duration-200 hover:text-accent"
                  >
                    {item.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-5 lg:col-span-3">
            <h2 className="text-label text-ink-muted uppercase">Aree</h2>
            <ul className="mt-6 space-y-1">
              {services.map((service) => (
                <li
                  key={service.slug}
                  className="flex min-h-8 items-baseline gap-3 pt-1.5 text-small"
                >
                  <span className="font-display text-ink-muted tabular-nums">{service.index}</span>
                  <span>{service.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </Grid>

        <div className="border-t border-line py-10 md:py-14">
          {/* Dimensione calcolata perché il wordmark occupi tutta la larghezza del contenuto */}
          <Wordmark className="text-[calc((min(100vw,90rem)-2*var(--spacing-gutter))/5.84)]" />
        </div>

        <div className="flex flex-col gap-4 border-t border-line py-6 text-small text-ink-muted md:flex-row md:items-center md:justify-between">
          <p>
            © <CurrentYear buildYear={new Date().getFullYear()} /> {site.name}
            {legal.length > 0 ? ` · ${legal.join(" · ")}` : null}
          </p>
          <nav aria-label="Note legali">
            <ul className="flex gap-6">
              {legalNav.map((item) => (
                <li key={item.href}>
                  <SmartLink
                    href={item.href}
                    className="inline-flex min-h-8 items-center transition-colors duration-200 hover:text-ink"
                  >
                    {item.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>
          <p className="font-display text-ink">{site.payoff}</p>
          <TextLink
            variant="standalone"
            href="#top"
            icon="arrow-down"
            className="self-start text-small md:self-auto [&_svg]:rotate-180"
          >
            Torna su
          </TextLink>
        </div>
      </Container>
    </footer>
  );
}
