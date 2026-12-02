import type { Href } from "@/lib/href";

import { SmartLink } from "@/components/ui/smart-link";
import { cn } from "@/lib/cn";

export type BreadcrumbItem = { label: string; href?: Href };

/**
 * Percorso di navigazione. L'ultima voce è la pagina corrente (aria-current="page").
 * Aree di tocco di almeno 24px (WCAG 2.5.8).
 */
export function Breadcrumb({ items, className }: { items: BreadcrumbItem[]; className?: string }) {
  return (
    <nav aria-label="Percorso" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 text-small text-ink-muted">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-x-2">
              {item.href && !last ? (
                <SmartLink
                  href={item.href}
                  className="inline-flex min-h-6 items-center transition-colors duration-200 hover:text-ink"
                >
                  {item.label}
                </SmartLink>
              ) : (
                <span aria-current={last ? "page" : undefined} className={cn(last && "text-ink")}>
                  {item.label}
                </span>
              )}
              {!last ? (
                <span aria-hidden="true" className="text-line-strong">
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
