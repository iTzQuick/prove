import type { Metadata } from "next";

import { Reveal } from "@/components/motion/reveal";
import { ButtonLink, Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardMedia,
  CardMeta,
  CardTitle,
} from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Disclosure, DisclosureGroup } from "@/components/ui/disclosure";
import { Divider } from "@/components/ui/divider";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Grid } from "@/components/ui/grid";
import { Heading } from "@/components/ui/heading";
import { Icon, iconNames } from "@/components/ui/icon";
import { IndexList, IndexListItem } from "@/components/ui/index-list";
import { MediaPlaceholder } from "@/components/ui/media-placeholder";
import { Section } from "@/components/ui/section";
import { SmartLink } from "@/components/ui/smart-link";
import { Tag } from "@/components/ui/tag";
import { Text } from "@/components/ui/text";
import { TextLink } from "@/components/ui/text-link";
import { Wordmark } from "@/components/ui/wordmark";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { mailtoHref } from "@/lib/href";
import { duration, ease } from "@/lib/motion";

import { BreakpointBadge, DsBlock, DsSection, ThemePanel, TokenName } from "./_components/ds";
import { EasingCurve } from "./_components/easing-curve";
import { ColorValue, ContrastValue, MeasuredBar, TypeMetrics } from "./_components/live";
import { MotionDemos } from "./_components/motion-demos";
import type { ContrastUse } from "./_lib/color";

export const metadata: Metadata = {
  title: "Design System",
  description: "Pagina interna di verifica del design system di QALVIO Labs.",
  robots: { index: false, follow: false },
};

/* ── Dati della pagina ─────────────────────────────────────────────────────────────────────── */

const sections = [
  { id: "identita", label: "Identità" },
  { id: "colore", label: "Colore" },
  { id: "tipografia", label: "Tipografia" },
  { id: "layout", label: "Layout e griglia" },
  { id: "spaziature", label: "Spaziature" },
  { id: "pulsanti", label: "Pulsanti e link" },
  { id: "etichette", label: "Etichette" },
  { id: "card", label: "Card" },
  { id: "interattivi", label: "Elementi interattivi" },
  { id: "motion", label: "Motion" },
  { id: "accessibilita", label: "Accessibilità" },
] as const;

const indexOf = (id: (typeof sections)[number]["id"]) =>
  String(sections.findIndex((section) => section.id === id) + 1).padStart(2, "0");

const palette = [
  {
    name: "Graphite",
    token: "--color-graphite-900",
    swatch: "bg-graphite-900",
    role: "Sfondo principale",
    share: "≈ 60%",
  },
  {
    name: "Graphite Soft",
    token: "--color-graphite-800",
    swatch: "bg-graphite-800",
    role: "Superfici, card e pannelli",
    share: "≈ 20%",
  },
  {
    name: "Warm White",
    token: "--color-warm-white",
    swatch: "bg-warm-white",
    role: "Testo su scuro, sezioni chiare",
    share: "≈ 12%",
  },
  {
    name: "Steel Gray",
    token: "--color-steel",
    swatch: "bg-steel",
    role: "Testo secondario, bordi dei controlli",
    share: "≈ 6%",
  },
  {
    name: "Electric Lime",
    token: "--color-lime",
    swatch: "bg-lime",
    role: "Azione primaria, focus, dettagli",
    share: "≤ 2%",
  },
] as const;

const proportions = [
  { swatch: "bg-graphite-900", basis: "basis-[60%]" },
  { swatch: "bg-graphite-800", basis: "basis-[20%]" },
  { swatch: "bg-warm-white", basis: "basis-[12%]" },
  { swatch: "bg-steel", basis: "basis-[6%]" },
  { swatch: "bg-lime", basis: "basis-[2%]" },
] as const;

const semanticTokens = [
  { name: "canvas", utility: "bg-canvas", use: "Sfondo di pagina" },
  { name: "surface", utility: "bg-surface", use: "Card e pannelli" },
  { name: "ink", utility: "text-ink", use: "Testo primario" },
  { name: "ink-muted", utility: "text-ink-muted", use: "Testo secondario" },
  { name: "line", utility: "border-line", use: "Filetti decorativi" },
  { name: "line-strong", utility: "border-line-strong", use: "Bordi dei controlli" },
  { name: "accent", utility: "text-accent", use: "Enfasi, indici, segni" },
  { name: "action", utility: "bg-action", use: "Azione primaria" },
  { name: "on-action", utility: "text-on-action", use: "Testo sull'azione primaria" },
  { name: "focus", utility: "outline-focus", use: "Anello di focus" },
] as const;

const typeScale = [
  {
    token: "text-display",
    range: "52 → 144px",
    spec: "Space Grotesk 500 · interlinea 0.92 · tracking −4,5%",
    className: "font-display text-display",
    sample: "Designed to evolve.",
  },
  {
    token: "text-h1",
    range: "40 → 88px",
    spec: "Space Grotesk 500 · interlinea 0.98 · tracking −3,5%",
    className: "font-display text-h1",
    sample: "Esperienze digitali progettate per crescere.",
  },
  {
    token: "text-h2",
    range: "32 → 60px",
    spec: "Space Grotesk 500 · interlinea 1.04 · tracking −3%",
    className: "font-display text-h2",
    sample: "Strategia, design e tecnologia in un unico studio.",
  },
  {
    token: "text-h3",
    range: "24 → 36px",
    spec: "Space Grotesk 500 · interlinea 1.12 · tracking −2%",
    className: "font-display text-h3",
    sample: "Digital Experience",
  },
  {
    token: "text-h4",
    range: "20px",
    spec: "Space Grotesk 500 · interlinea 1.3 · tracking −1%",
    className: "font-display text-h4",
    sample: "Business Automation",
  },
  {
    token: "text-lead",
    range: "18 → 22px",
    spec: "Inter 400 · interlinea 1.5",
    className: "text-lead",
    sample:
      "Uno studio digitale che unisce strategia, design e sviluppo per costruire strumenti chiari e pronti a evolvere.",
  },
  {
    token: "text-body",
    range: "16px",
    spec: "Inter 400 · interlinea 1.65",
    className: "text-body max-w-prose",
    sample:
      "Il testo corrente usa Inter, progettato per lo schermo. La misura di lettura resta tra 60 e 75 caratteri per riga, con un'interlinea generosa che accompagna la lettura anche su smartphone.",
  },
  {
    token: "text-small",
    range: "14px",
    spec: "Inter 400 · interlinea 1.55",
    className: "text-small text-ink-muted max-w-prose",
    sample:
      "Note, didascalie e metadati: informazioni di supporto che non competono con il contenuto.",
  },
  {
    token: "text-label",
    range: "12px",
    spec: "Inter 500 · maiuscolo · tracking +14%",
    className: "text-label uppercase text-ink-muted",
    sample: "Etichetta · Sezione 01",
  },
] as const;

const gridCells = Array.from({ length: 12 }, (_, i) => i);

const layouts = [
  {
    label: "Pieno",
    legend: "4 · 8 · 12",
    spans: ["col-span-4 md:col-span-8 lg:col-span-12"],
  },
  {
    label: "Editoriale",
    legend: "4 · 5+3 · 7+5",
    spans: ["col-span-4 md:col-span-5 lg:col-span-7", "col-span-4 md:col-span-3 lg:col-span-5"],
  },
  {
    label: "Metà",
    legend: "4 · 4 · 6",
    spans: ["col-span-4 md:col-span-4 lg:col-span-6", "col-span-4 md:col-span-4 lg:col-span-6"],
  },
  {
    label: "Terzi",
    legend: "4 · 4 · 4",
    spans: [
      "col-span-4 md:col-span-4 lg:col-span-4",
      "col-span-4 md:col-span-4 lg:col-span-4",
      "col-span-4 md:col-span-8 lg:col-span-4",
    ],
  },
  {
    label: "Quarti",
    legend: "2 · 2 · 3",
    spans: [
      "col-span-2 md:col-span-2 lg:col-span-3",
      "col-span-2 md:col-span-2 lg:col-span-3",
      "col-span-2 md:col-span-2 lg:col-span-3",
      "col-span-2 md:col-span-2 lg:col-span-3",
    ],
  },
] as const;

const breakpoints = [
  { name: "base", min: "0", columns: "4", check: "390px" },
  { name: "sm", min: "640px", columns: "4", check: "—" },
  { name: "md", min: "768px", columns: "8", check: "768px" },
  { name: "lg", min: "1024px", columns: "12", check: "—" },
  { name: "xl", min: "1280px", columns: "12", check: "1440px" },
  { name: "2xl", min: "1536px", columns: "12", check: "—" },
] as const;

const spacingScale = [
  { className: "w-1", value: 4 },
  { className: "w-2", value: 8 },
  { className: "w-3", value: 12 },
  { className: "w-4", value: 16 },
  { className: "w-6", value: 24 },
  { className: "w-8", value: 32 },
  { className: "w-12", value: 48 },
  { className: "w-16", value: 64 },
  { className: "w-24", value: 96 },
  { className: "w-32", value: 128 },
] as const;

const semanticSpacing = [
  {
    token: "gutter",
    className: "w-gutter",
    range: "20 → 48px",
    use: "Margini laterali del container",
  },
  { token: "grid-gap", className: "w-grid-gap", range: "16 → 24px", use: "Spazio tra le colonne" },
  {
    token: "section-sm",
    className: "w-section-sm",
    range: "56 → 104px",
    use: "Ritmo delle sezioni compatte",
  },
  { token: "section", className: "w-section", range: "80 → 176px", use: "Ritmo delle sezioni" },
] as const;

const businessAreas = [
  {
    index: "01",
    title: "Digital Experience",
    description: "Siti web, ecommerce, landing page e UX/UI.",
  },
  {
    index: "02",
    title: "Business Automation",
    description: "Web app, dashboard, automazioni e gestione dati.",
  },
  {
    index: "03",
    title: "AI Creative",
    description: "Immagini, video e campagne realizzati con l'intelligenza artificiale.",
  },
  {
    index: "04",
    title: "Brand & Design",
    description: "Branding, identità visiva e comunicazione.",
  },
  {
    index: "05",
    title: "Digital Growth",
    description: "Manutenzione, ottimizzazione e supporto continuativo.",
  },
] as const;

const durations = [
  { name: "fast", value: duration.fast, use: "Colore, hover semplici", width: "w-[20%]" },
  { name: "base", value: duration.base, use: "Aperture, piccoli spostamenti", width: "w-[40%]" },
  { name: "slow", value: duration.slow, use: "Comparse, filetti, frecce", width: "w-[70%]" },
  { name: "slower", value: duration.slower, use: "Titoli parola per parola", width: "w-full" },
] as const;

const contrastPairs: { label: string; fg: string; bg: string; use: ContrastUse }[] = [
  { label: "Testo primario su sfondo", fg: "--color-ink", bg: "--color-canvas", use: "text" },
  {
    label: "Testo secondario su sfondo",
    fg: "--color-ink-muted",
    bg: "--color-canvas",
    use: "text",
  },
  {
    label: "Testo secondario su card",
    fg: "--color-ink-muted",
    bg: "--color-surface",
    use: "text",
  },
  { label: "Accento su sfondo", fg: "--color-accent", bg: "--color-canvas", use: "text" },
  { label: "Testo su azione primaria", fg: "--color-on-action", bg: "--color-action", use: "text" },
  { label: "Bordo dei controlli", fg: "--color-line-strong", bg: "--color-canvas", use: "ui" },
  { label: "Anello di focus", fg: "--color-focus", bg: "--color-canvas", use: "ui" },
];

const a11yChecklist = [
  "Contrasti WCAG 2.2 AA verificati dal vivo in entrambi i temi (tabelle qui sopra).",
  "Il Lime non è mai usato come testo su sfondo chiaro: lì accento, azione e focus diventano Graphite.",
  "Focus sempre visibile da tastiera: anello di 2px con 3px di distanza, mai rimosso.",
  "Aree di tocco di almeno 44px per pulsanti, accordion e righe d'indice.",
  "Con movimento ridotto Motion disattiva gli spostamenti e le transizioni CSS diventano istantanee.",
  "Link esterni annunciati agli screen reader («si apre in una nuova scheda»).",
  "Icone decorative nascoste alle tecnologie assistive; il significato è sempre anche testuale.",
  'Lingua del documento dichiarata (lang="it") e gerarchia dei titoli continua.',
] as const;

/* ── Pagina ────────────────────────────────────────────────────────────────────────────────── */

export default function DesignSystemPage() {
  return (
    <>
      <header className="border-b border-line">
        <Container className="flex h-16 items-center justify-between gap-4 md:h-20">
          <SmartLink href="/" className="rounded-xs">
            <Wordmark size="sm" />
          </SmartLink>
          <div className="flex items-center gap-2">
            <BreakpointBadge />
            <Tag variant="solid" className="hidden sm:inline-flex">
              v0.1
            </Tag>
          </div>
        </Container>
      </header>

      <main id="top">
        <Section spacing="compact">
          <Container>
            <Reveal trigger="mount">
              <Eyebrow>Uso interno · pagina non indicizzata</Eyebrow>
              <Heading as="h1" size="display" className="mt-8">
                Design System
              </Heading>
            </Reveal>
            <Grid className="mt-10 gap-y-12 md:mt-14">
              <Text size="lead" tone="muted" className="col-span-4 md:col-span-6 lg:col-span-6">
                Le fondamenta visive di {site.name}: token, tipografia, layout, componenti e
                movimento. Ogni esempio di questa pagina usa i componenti reali del sito.
              </Text>
              <nav
                aria-label="Indice del design system"
                className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8"
              >
                <ol className="grid grid-cols-1 gap-x-grid-gap sm:grid-cols-2">
                  {sections.map((section, i) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="group/toc flex items-baseline gap-4 border-t border-line py-3 text-small text-ink transition-colors duration-200 hover:text-accent"
                      >
                        <span className="font-display text-ink-muted tabular-nums transition-colors duration-200 group-hover/toc:text-accent">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {section.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </Grid>
          </Container>
        </Section>

        {/* 01 — Identità */}
        <DsSection
          id="identita"
          index={indexOf("identita")}
          label="Identità"
          title="Wordmark tipografico"
          description="Versione provvisoria in Space Grotesk, in attesa del logo SVG definitivo. Nessun simbolo ® o ™: il brand non è presentato come marchio registrato."
        >
          <Grid className="gap-y-grid-gap">
            <ThemePanel
              theme="dark"
              className="col-span-4 flex min-h-72 flex-col justify-between gap-12 md:col-span-8 lg:col-span-7"
            >
              <Wordmark size="xl" />
              <div className="flex flex-wrap items-end justify-between gap-4">
                <p className="font-display text-h3">{site.payoff}</p>
                <span className="text-label text-ink-muted uppercase">Su scuro · principale</span>
              </div>
            </ThemePanel>
            <div className="col-span-4 grid gap-grid-gap md:col-span-8 md:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <ThemePanel theme="light" className="flex min-h-40 flex-col justify-between gap-8">
                <Wordmark size="lg" />
                <span className="text-label text-ink-muted uppercase">
                  Su chiaro · accento Graphite
                </span>
              </ThemePanel>
              <ThemePanel theme="dark" className="flex min-h-40 flex-col justify-between gap-8">
                <div className="flex flex-wrap items-baseline gap-x-8 gap-y-4">
                  <Wordmark variant="compact" size="lg" />
                  <Wordmark size="sm" />
                </div>
                <span className="text-label text-ink-muted uppercase">Compatto · minimo 18px</span>
              </ThemePanel>
            </div>
          </Grid>

          <DsBlock title="Regole d'uso">
            <Grid as="ul" className="gap-y-6">
              {[
                [
                  "Costruzione",
                  "QALVIO in semibold, Labs in regular Steel Gray, separati da un quadrato d'accento sulla linea di base.",
                ],
                [
                  "Area di rispetto",
                  "Almeno l'altezza della Q su ogni lato. Nessun elemento dentro quest'area.",
                ],
                [
                  "Dimensione minima",
                  "18px per la versione completa; sotto questa misura usare la versione compatta.",
                ],
                [
                  "Colore",
                  "Warm White su scuro con quadrato Lime; Graphite su chiaro con quadrato Graphite.",
                ],
              ].map(([title, body]) => (
                <li key={title} className="col-span-4 md:col-span-4 lg:col-span-3">
                  <p className="font-display text-h4">{title}</p>
                  <Text size="small" tone="muted" className="mt-2">
                    {body}
                  </Text>
                </li>
              ))}
            </Grid>
          </DsBlock>
        </DsSection>

        {/* 02 — Colore */}
        <DsSection
          id="colore"
          index={indexOf("colore")}
          label="Colore"
          title="Palette e token"
          description="Cinque colori approvati. I componenti non usano mai i colori della palette direttamente: usano i token semantici, che cambiano valore nel tema chiaro."
        >
          <DsBlock title="Palette approvata" note="Valori letti dal CSS compilato">
            <ul className="grid grid-cols-2 gap-grid-gap md:grid-cols-3 lg:grid-cols-5">
              {palette.map((color) => (
                <li key={color.name} className="flex flex-col">
                  <div className={cn("aspect-[4/5] rounded-xs border border-line", color.swatch)} />
                  <p className="mt-4 font-display text-h4">{color.name}</p>
                  <p className="mt-1 text-small text-ink tabular-nums">
                    <ColorValue token={color.token} />
                  </p>
                  <p className="mt-2 text-small text-ink-muted">{color.role}</p>
                  <p className="mt-3 text-label text-ink-muted uppercase">
                    Superficie {color.share}
                  </p>
                </li>
              ))}
            </ul>
          </DsBlock>

          <DsBlock
            title="Proporzioni"
            note="Il Lime resta sotto il 2% della superficie: una sola enfasi per schermata"
          >
            <div className="flex h-16 overflow-hidden rounded-xs border border-line md:h-20">
              {proportions.map((item) => (
                <div key={item.swatch} className={cn("h-full shrink-0", item.swatch, item.basis)} />
              ))}
            </div>
          </DsBlock>

          <DsBlock title="Token semantici" note="Stesso componente, due temi">
            <div className="grid gap-grid-gap lg:grid-cols-2">
              {(["dark", "light"] as const).map((theme) => (
                <ThemePanel key={theme} theme={theme}>
                  <p className="mb-6 text-label text-ink-muted uppercase">
                    {theme === "dark" ? "Tema scuro · default" : 'Tema chiaro · data-theme="light"'}
                  </p>
                  <ul>
                    {semanticTokens.map((token) => (
                      <li
                        key={token.name}
                        className="grid grid-cols-[2rem_1fr_auto] items-center gap-x-4 border-t border-line py-3"
                      >
                        <span
                          aria-hidden="true"
                          className="size-8 rounded-xs border border-line"
                          style={{ backgroundColor: `var(--color-${token.name})` }}
                        />
                        <span className="min-w-0">
                          <span className="block text-small font-medium text-ink">
                            {token.name}
                          </span>
                          <span className="block truncate text-small text-ink-muted">
                            {token.use}
                          </span>
                        </span>
                        <span className="text-right">
                          <ColorValue
                            token={`--color-${token.name}`}
                            className="block text-small"
                          />
                          <TokenName className="mt-1 hidden sm:inline-block">
                            {token.utility}
                          </TokenName>
                        </span>
                      </li>
                    ))}
                  </ul>
                </ThemePanel>
              ))}
            </div>
          </DsBlock>
        </DsSection>

        {/* 03 — Tipografia */}
        <DsSection
          id="tipografia"
          index={indexOf("tipografia")}
          label="Tipografia"
          title="Due famiglie, una gerarchia netta"
          description="Space Grotesk per titoli e headline, Inter per testi e interfaccia. Le dimensioni sono fluide: crescono con lo schermo tra un minimo e un massimo."
        >
          <DsBlock
            title="Famiglie"
            note="Self-hosted con next/font: nessuna richiesta a Google dal browser"
          >
            <div className="grid gap-grid-gap md:grid-cols-2">
              {[
                {
                  name: "Space Grotesk",
                  role: "Titoli, headline, wordmark",
                  className: "font-display",
                },
                { name: "Inter", role: "Testi e interfaccia", className: "font-sans" },
              ].map((family) => (
                <div key={family.name} className="rounded-xs bg-surface p-6 md:p-8">
                  <p
                    className={cn("text-[7rem] leading-none tracking-[-0.04em]", family.className)}
                  >
                    Aa
                  </p>
                  <p className="mt-8 font-display text-h3">{family.name}</p>
                  <p className="mt-1 text-small text-ink-muted">{family.role}</p>
                  <p className={cn("mt-6 text-lead break-words", family.className)}>
                    ABCDEFGHIJKLMNOPQRSTUVWXYZ
                    <br />
                    abcdefghijklmnopqrstuvwxyz
                    <br />
                    0123456789 àèéìòù — &amp; @ € %
                  </p>
                </div>
              ))}
            </div>
          </DsBlock>

          <DsBlock title="Scala" note="Valori a 390px → 1440px · «Ora» mostra la misura attuale">
            <ul>
              {typeScale.map((step) => (
                <li
                  key={step.token}
                  className="grid gap-x-grid-gap gap-y-4 border-t border-line py-8 first:border-t-0 first:pt-0 lg:grid-cols-12"
                >
                  <div className="lg:col-span-3">
                    <TokenName>{step.token}</TokenName>
                    <p className="mt-3 text-small text-ink tabular-nums">{step.range}</p>
                    <p className="mt-1 text-small text-ink-muted">{step.spec}</p>
                  </div>
                  <div className="min-w-0 lg:col-span-9">
                    <TypeMetrics>
                      <p className={step.className}>{step.sample}</p>
                    </TypeMetrics>
                  </div>
                </li>
              ))}
            </ul>
          </DsBlock>

          <DsBlock title="Gerarchia in contesto">
            <ThemePanel theme="light" className="py-12 md:px-12 md:py-16">
              <Grid className="gap-y-8">
                <div className="col-span-4 md:col-span-8 lg:col-span-7">
                  <Eyebrow index="02">Approccio</Eyebrow>
                  <Heading as="h3" size="h2" className="mt-6">
                    Progetti digitali costruiti per cambiare insieme al tuo business.
                  </Heading>
                </div>
                <div className="col-span-4 md:col-span-6 lg:col-span-5 lg:col-start-8 lg:pt-12">
                  <Text size="lead">
                    Partiamo dagli obiettivi, scegliamo la tecnologia adatta e progettiamo ogni
                    elemento perché possa crescere nel tempo.
                  </Text>
                  <Text tone="muted" className="mt-5">
                    Questo blocco mostra la gerarchia completa su una sezione chiara: etichetta con
                    indice, titolo, paragrafo introduttivo, testo corrente e link.
                  </Text>
                  <TextLink variant="standalone" href="#tipografia" className="mt-8">
                    Torna alla scala
                  </TextLink>
                </div>
              </Grid>
            </ThemePanel>
          </DsBlock>
        </DsSection>

        {/* 04 — Layout */}
        <DsSection
          id="layout"
          index={indexOf("layout")}
          label="Layout"
          title="Container e griglia"
          description="Larghezza massima 1440px con margini fluidi. Griglia a 4, 8 e 12 colonne: ogni blocco dichiara quante colonne occupa a ciascun breakpoint."
        >
          <DsBlock title="Griglia attiva" note="4 colonne · 8 da 768px · 12 da 1024px">
            <Grid aria-hidden="true" className="h-40 md:h-48">
              {gridCells.map((i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-end justify-center rounded-xs bg-surface pb-3 text-label text-ink-muted tabular-nums",
                    i < 4 ? "flex" : i < 8 ? "hidden md:flex" : "hidden lg:flex",
                  )}
                >
                  {i + 1}
                </div>
              ))}
            </Grid>
          </DsBlock>

          <DsBlock title="Composizioni" note="Colonne occupate: mobile · tablet · desktop">
            <div className="space-y-grid-gap">
              {layouts.map((layout) => (
                <Grid key={layout.label} className="gap-y-grid-gap">
                  {layout.spans.map((span, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex h-16 items-center justify-between gap-3 rounded-xs border border-line px-4",
                        span,
                      )}
                    >
                      {index === 0 ? (
                        <>
                          <span className="truncate text-small text-ink">{layout.label}</span>
                          <span className="hidden text-label text-ink-muted tabular-nums sm:inline">
                            {layout.legend}
                          </span>
                        </>
                      ) : null}
                    </div>
                  ))}
                </Grid>
              ))}
            </div>
          </DsBlock>

          <DsBlock title="Container" note="max-w-site (1440px) + px-gutter">
            <div className="relative overflow-hidden rounded-xs border border-line">
              <div className="flex h-24">
                <div className="flex w-gutter shrink-0 items-center justify-center bg-surface">
                  <span className="sr-only">Margine</span>
                </div>
                <div className="flex flex-1 items-center justify-center border-x border-dashed border-line-strong px-4 text-center text-small text-ink-muted">
                  Contenuto · massimo 1440px
                </div>
                <div className="w-gutter shrink-0 bg-surface" />
              </div>
            </div>
            <p className="mt-3 text-small text-ink-muted">
              In grigio i margini laterali (gutter): 20px a 390px, 48px oltre i 1440px.
            </p>
          </DsBlock>

          <DsBlock title="Breakpoint" note="Valori standard di Tailwind CSS">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-small">
                <thead className="text-label text-ink-muted uppercase">
                  <tr>
                    <th scope="col" className="pb-3 font-medium">
                      Nome
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Da
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Colonne
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Verifica
                    </th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {breakpoints.map((bp) => (
                    <tr key={bp.name} className="border-t border-line">
                      <td className="py-3">
                        <TokenName>{bp.name}</TokenName>
                      </td>
                      <td className="py-3">{bp.min}</td>
                      <td className="py-3">{bp.columns}</td>
                      <td className="py-3 text-ink-muted">{bp.check}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DsBlock>
        </DsSection>

        {/* 05 — Spaziature */}
        <DsSection
          id="spaziature"
          index={indexOf("spaziature")}
          label="Spaziature"
          title="Ritmo e spazio negativo"
          description="Unità base di 4px per i dettagli; token fluidi per margini, griglia e distanza tra le sezioni."
        >
          <div className="grid gap-x-grid-gap gap-y-16 lg:grid-cols-2">
            <DsBlock title="Scala base" note="1 unità = 4px" className="mt-0 md:mt-0">
              <ul className="space-y-3">
                {spacingScale.map((step) => (
                  <li
                    key={step.className}
                    className="grid grid-cols-[3.5rem_1fr] items-center gap-4"
                  >
                    <TokenName>{step.className.replace("w-", "")}</TokenName>
                    <div className="flex items-center gap-4">
                      <div className={cn("h-3 shrink-0 bg-line-strong", step.className)} />
                      <span className="text-small text-ink-muted tabular-nums">{step.value}px</span>
                    </div>
                  </li>
                ))}
              </ul>
            </DsBlock>

            <DsBlock
              title="Token semantici"
              note="Misura attuale calcolata"
              className="mt-0 md:mt-0"
            >
              <ul className="space-y-6">
                {semanticSpacing.map((token) => (
                  <li key={token.token}>
                    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                      <TokenName>{token.token}</TokenName>
                      <span className="text-small text-ink-muted tabular-nums">{token.range}</span>
                    </div>
                    <MeasuredBar className={token.className} />
                    <p className="mt-1 text-small text-ink-muted">{token.use}</p>
                  </li>
                ))}
              </ul>
            </DsBlock>
          </div>

          <DsBlock title="Raggi" note="Angoli quasi netti; pillola solo per tag e indicatori">
            <ul className="flex flex-wrap gap-8">
              {[
                { name: "xs · 2px", className: "rounded-xs" },
                { name: "sm · 4px", className: "rounded-sm" },
                { name: "full", className: "rounded-full" },
              ].map((radius) => (
                <li key={radius.name} className="flex flex-col items-start gap-3">
                  <div
                    className={cn("size-20 border border-line-strong bg-surface", radius.className)}
                  />
                  <TokenName>{radius.name}</TokenName>
                </li>
              ))}
            </ul>
          </DsBlock>
        </DsSection>

        {/* 06 — Pulsanti e link */}
        <DsSection
          id="pulsanti"
          index={indexOf("pulsanti")}
          label="Pulsanti e link"
          title="Azioni"
          description="Un'azione primaria per schermata. Le frecce indicano la destinazione: → pagina interna, ↗ sito esterno. Passa il mouse o usa Tab per vedere gli stati."
        >
          <div className="grid gap-grid-gap lg:grid-cols-2">
            {(["dark", "light"] as const).map((theme) => (
              <ThemePanel key={theme} theme={theme}>
                <p className="mb-8 text-label text-ink-muted uppercase">
                  {theme === "dark" ? "Tema scuro" : "Tema chiaro"}
                </p>
                <div className="flex flex-col items-start gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <ButtonLink href="#pulsanti" size="lg">
                      Parliamo del progetto
                    </ButtonLink>
                    <ButtonLink href="#pulsanti" size="lg" variant="secondary">
                      I servizi
                    </ButtonLink>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button>Primario</Button>
                    <Button variant="secondary">Secondario</Button>
                    <Button variant="ghost">Discreto</Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <ButtonLink href="https://nextjs.org" variant="secondary">
                      Sito esterno
                    </ButtonLink>
                    <Button disabled>Disabilitato</Button>
                  </div>
                </div>
              </ThemePanel>
            ))}
          </div>

          <DsBlock title="Stati" note="Riposo · hover · focus da tastiera">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-6">
              {[
                { label: "Riposo", className: "" },
                { label: "Hover", className: "bg-action-hover" },
                { label: "Focus", className: "outline-2 outline-offset-3 outline-focus" },
              ].map((state) => (
                <div key={state.label} className="flex flex-col items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex h-11 items-center gap-3 rounded-xs bg-action px-5 text-small font-medium text-on-action",
                      state.className,
                    )}
                  >
                    Primario
                    <Icon name="arrow-right" size={18} />
                  </span>
                  <span className="text-label text-ink-muted uppercase">{state.label}</span>
                </div>
              ))}
            </div>
          </DsBlock>

          <DsBlock title="Link testuali">
            <Grid className="gap-y-10">
              <div className="col-span-4 md:col-span-5 lg:col-span-6">
                <Text>
                  Un link nel testo è sempre sottolineato, come{" "}
                  <TextLink href="#tipografia">questo collegamento alla tipografia</TextLink>, così
                  è riconoscibile senza affidarsi al solo colore.
                </Text>
              </div>
              <ul className="col-span-4 flex flex-col items-start gap-5 md:col-span-3 lg:col-span-5 lg:col-start-8">
                <li>
                  <TextLink variant="standalone" href="#colore">
                    Link interno
                  </TextLink>
                </li>
                <li>
                  <TextLink variant="standalone" href="https://tailwindcss.com">
                    Link esterno
                  </TextLink>
                </li>
                <li>
                  <TextLink variant="standalone" href={mailtoHref(site.contactEmail)}>
                    {site.contactEmail}
                  </TextLink>
                </li>
              </ul>
            </Grid>
          </DsBlock>
        </DsSection>

        {/* 07 — Etichette */}
        <DsSection
          id="etichette"
          index={indexOf("etichette")}
          label="Etichette"
          title="Tag, eyebrow e filetti"
          description="Elementi di classificazione e orientamento. Il tag d'accento è raro: al massimo uno per vista."
        >
          <div className="grid gap-x-grid-gap gap-y-16 lg:grid-cols-2">
            <DsBlock title="Tag" className="mt-0 md:mt-0">
              <div className="flex flex-col items-start gap-6">
                <div className="flex flex-wrap gap-2">
                  <Tag>UX/UI</Tag>
                  <Tag>Web app</Tag>
                  <Tag>Branding</Tag>
                  <Tag dot>Concept dimostrativo</Tag>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Tag variant="solid">Next.js</Tag>
                  <Tag variant="solid">TypeScript</Tag>
                  <Tag variant="accent" dot>
                    In evidenza
                  </Tag>
                </div>
                <p className="text-small text-ink-muted">
                  <TokenName>outline</TokenName> · <TokenName>solid</TokenName> ·{" "}
                  <TokenName>accent</TokenName> · opzione <TokenName>dot</TokenName>
                </p>
              </div>
            </DsBlock>

            <DsBlock title="Eyebrow e filetti" className="mt-0 md:mt-0">
              <div className="space-y-8">
                <Eyebrow index="01">Digital Experience</Eyebrow>
                <Eyebrow>Etichetta senza indice</Eyebrow>
                <Divider label="Filetto con etichetta" />
                <Divider />
                <Divider strong />
              </div>
            </DsBlock>
          </div>
        </DsSection>

        {/* 08 — Card */}
        <DsSection
          id="card"
          index={indexOf("card")}
          label="Card"
          title="Card componibili"
          description="Pannello pieno, variante editoriale e card con immagine. Con un link l'intera card è cliccabile, ma resta un solo elemento focalizzabile."
        >
          <Grid className="gap-y-grid-gap">
            <Card interactive className="col-span-4 md:col-span-4 lg:col-span-4">
              <CardMeta arrow>
                <span className="font-display text-accent tabular-nums">01</span>
              </CardMeta>
              <CardTitle href="#card">Digital Experience</CardTitle>
              <CardDescription>Siti web, ecommerce, landing page e UX/UI.</CardDescription>
              <CardFooter>
                <Tag>Web</Tag>
                <Tag>UX/UI</Tag>
              </CardFooter>
            </Card>

            <Card variant="plain" interactive className="col-span-4 md:col-span-4 lg:col-span-4">
              <CardMeta arrow>
                <span className="font-display text-accent tabular-nums">02</span>
                <span>Editoriale</span>
              </CardMeta>
              <CardTitle href="#card">Business Automation</CardTitle>
              <CardDescription>Web app, dashboard, automazioni e gestione dati.</CardDescription>
              <CardFooter>
                <span aria-hidden="true" className="inline-flex items-center gap-2 font-medium">
                  <span className="link-underline group-hover/card:link-underline-active">
                    Scopri
                  </span>
                  <Icon
                    name="arrow-right"
                    size={18}
                    className="transition-transform duration-500 ease-out-expo group-hover/card:translate-x-1"
                  />
                </span>
              </CardFooter>
            </Card>

            <Card variant="plain" interactive className="col-span-4 md:col-span-8 lg:col-span-4">
              <CardMedia className="md:aspect-[16/9] lg:aspect-[4/3]">
                <MediaPlaceholder seed="concept-esempio" composition="orbit" label="Concept 01" />
              </CardMedia>
              <CardMeta className="mb-5 md:mb-5">
                <Tag dot>Concept dimostrativo</Tag>
              </CardMeta>
              <CardTitle href="#card" size="h4">
                Esempio di card per un concept
              </CardTitle>
              <CardDescription>
                Struttura per i progetti dimostrativi. L&apos;illustrazione è generata e verrà
                sostituita dalle immagini definitive.
              </CardDescription>
            </Card>
          </Grid>

          <DsBlock
            title="Illustrazioni segnaposto"
            note="Generate da un testo: stesso seed, stessa immagine"
          >
            <ul className="grid gap-grid-gap md:grid-cols-3">
              {(["orbit", "steps", "lines"] as const).map((composition, i) => (
                <li key={composition} className="aspect-[4/3] overflow-hidden rounded-xs">
                  <MediaPlaceholder
                    seed={`segnaposto-${composition}`}
                    composition={composition}
                    label={`${composition} · 0${i + 1}`}
                  />
                </li>
              ))}
            </ul>
          </DsBlock>
        </DsSection>

        {/* 09 — Elementi interattivi */}
        <DsSection
          id="interattivi"
          index={indexOf("interattivi")}
          label="Elementi interattivi"
          title="Indice e accordion"
          description="L'indice numerato è l'elemento editoriale ricorrente del sito: servizi, concept e menu. L'accordion raccoglie contenuti di approfondimento."
        >
          <DsBlock title="Indice editoriale" note="Le cinque aree di QALVIO Labs" divider={false}>
            <IndexList>
              {businessAreas.map((area) => (
                <IndexListItem key={area.index} href="#interattivi" {...area} />
              ))}
            </IndexList>
          </DsBlock>

          <DsBlock title="Accordion" divider={false}>
            <Grid>
              <DisclosureGroup className="col-span-4 md:col-span-8 lg:col-span-8">
                <Disclosure title="Quando si usa l'Electric Lime?" defaultOpen headingLevel="h4">
                  Su sfondo scuro, per una sola enfasi per schermata: l&apos;azione primaria, il
                  focus, un indice o un dettaglio. Mai come colore del testo su sfondo chiaro, dove
                  il contrasto scende a 1,03:1.
                </Disclosure>
                <Disclosure title="Come funzionano i due temi?" headingLevel="h4">
                  Ogni sezione può dichiarare data-theme=&quot;light&quot;: i token semantici
                  (canvas, ink, accent…) vengono ridefiniti e i componenti si adattano senza
                  varianti dedicate.
                </Disclosure>
                <Disclosure title="Cosa succede con il movimento ridotto?" headingLevel="h4">
                  Se il sistema operativo lo richiede, Motion disattiva spostamenti e trasformazioni
                  e le transizioni CSS diventano istantanee. I contenuti restano sempre visibili.
                </Disclosure>
              </DisclosureGroup>
            </Grid>
          </DsBlock>

          <DsBlock title="Icone" note="24×24 · tratto 1.5px · decorative">
            <ul className="flex flex-wrap gap-3">
              {iconNames.map((name) => (
                <li
                  key={name}
                  className="flex w-28 flex-col items-center gap-3 rounded-xs border border-line py-5"
                >
                  <Icon name={name} size={24} />
                  <span className="text-label tracking-[0.06em] text-ink-muted">{name}</span>
                </li>
              ))}
            </ul>
          </DsBlock>
        </DsSection>

        {/* 10 — Motion */}
        <DsSection
          id="motion"
          index={indexOf("motion")}
          label="Motion"
          title="Movimento misurato"
          description="Il movimento accompagna la lettura e non la interrompe: niente scroll-jacking, parallax o cursori personalizzati. Le comparse avvengono una sola volta."
        >
          <DsBlock title="Curve" note="Identiche in CSS (--ease-*) e in Motion (src/lib/motion.ts)">
            <div className="grid gap-grid-gap sm:grid-cols-2 lg:grid-cols-4">
              <EasingCurve
                name="out-expo"
                points={ease.outExpo}
                usage="Default: comparse, hover, aperture. Parte decisa, arriva morbida."
              />
              <EasingCurve
                name="in-out-quart"
                points={ease.inOutQuart}
                usage="Transizioni simmetriche tra due stati."
              />
              <div className="sm:col-span-2">
                <p className="mb-5 text-label text-ink-muted uppercase">Durate</p>
                <ul className="space-y-5">
                  {durations.map((item) => (
                    <li key={item.name}>
                      <div className="mb-2 flex items-baseline justify-between gap-4">
                        <TokenName>{item.name}</TokenName>
                        <span className="text-small text-ink tabular-nums">
                          {Math.round(item.value * 1000)}ms
                        </span>
                      </div>
                      <div className="h-px bg-line">
                        <div className={cn("h-px bg-accent", item.width)} />
                      </div>
                      <p className="mt-2 text-small text-ink-muted">{item.use}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </DsBlock>

          <DsBlock title="Componenti" note="Reveal · Stagger · RevealText">
            <MotionDemos />
          </DsBlock>
        </DsSection>

        {/* 11 — Accessibilità */}
        <DsSection
          id="accessibilita"
          index={indexOf("accessibilita")}
          label="Accessibilità"
          title="Verifiche dal vivo"
          description="I contrasti sono calcolati nel browser dai token effettivi di ciascun tema, secondo WCAG 2.2: AA richiede 4.5:1 per il testo e 3:1 per i componenti."
        >
          <div className="grid gap-grid-gap lg:grid-cols-2">
            {(["dark", "light"] as const).map((theme) => (
              <ThemePanel key={theme} theme={theme}>
                <p className="mb-6 text-label text-ink-muted uppercase">
                  {theme === "dark" ? "Tema scuro" : "Tema chiaro"}
                </p>
                <ul>
                  {contrastPairs.map((pair) => (
                    <li
                      key={pair.label}
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line py-3"
                    >
                      <span className="flex items-center gap-3 text-small">
                        <span
                          aria-hidden="true"
                          className="inline-flex size-7 shrink-0 items-center justify-center rounded-xs border border-line font-display text-small"
                          style={{ backgroundColor: `var(${pair.bg})`, color: `var(${pair.fg})` }}
                        >
                          Aa
                        </span>
                        {pair.label}
                      </span>
                      <span className="text-small">
                        <ContrastValue fg={pair.fg} bg={pair.bg} use={pair.use} />
                      </span>
                    </li>
                  ))}
                </ul>
              </ThemePanel>
            ))}
          </div>

          <DsBlock title="Checklist">
            <Grid as="ul" className="gap-y-5">
              {a11yChecklist.map((item) => (
                <li
                  key={item}
                  className="col-span-4 flex items-start gap-3 text-small md:col-span-4 lg:col-span-6"
                >
                  <Icon name="check" size={18} className="mt-0.5 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </Grid>
          </DsBlock>
        </DsSection>
      </main>

      <footer className="border-t border-line">
        <Container className="flex flex-wrap items-center justify-between gap-6 py-10">
          <p className="text-small text-ink-muted">
            {site.name} · Design System v0.1 — pagina interna, esclusa dall&apos;indicizzazione.
          </p>
          <TextLink
            variant="standalone"
            href="#top"
            icon="arrow-down"
            className="[&_svg]:rotate-180"
          >
            Torna all&apos;inizio
          </TextLink>
        </Container>
      </footer>
    </>
  );
}
