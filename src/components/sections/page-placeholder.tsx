import type { ReactNode } from "react";

import { TextLink } from "@/components/ui/text-link";
import { pages, type PageKey } from "@/content/pages";

import { PageHeader } from "./page-header";

/**
 * Pagina segnaposto per le sezioni non ancora sviluppate: rende funzionante la navigazione
 * senza anticiparne i contenuti. È noindex ed esclusa dalla sitemap (status "draft").
 */
export function PagePlaceholder({ page, children }: { page: PageKey; children?: ReactNode }) {
  const entry = pages[page];
  return (
    <PageHeader eyebrow="In preparazione" title={entry.title} intro={entry.description}>
      <div className="mt-14 flex flex-col items-start gap-6 border-t border-line pt-8 md:mt-20">
        {children}
        <TextLink variant="standalone" href={pages.home.path}>
          Torna alla home
        </TextLink>
      </div>
    </PageHeader>
  );
}
