import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";

import { getUiStrings } from "@/i18n/ui-strings";
import { isAnchorHref, isExternalHref, opensInNewTab, type Href } from "@/lib/href";

export type SmartLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: Href;
  children: ReactNode;
};

/**
 * Link unico per tutto il sito:
 * - rotte interne → next/link (navigazione client e prefetch);
 * - siti esterni → nuova scheda con rel="noopener noreferrer" e avviso per screen reader;
 * - email, telefono e ancore → <a> semplice.
 */
export function SmartLink({ href, children, ...props }: SmartLinkProps) {
  if (isExternalHref(href)) {
    const newTab = opensInNewTab(href);
    return (
      <a
        href={href}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
        {newTab ? <span className="sr-only"> ({getUiStrings().opensInNewTab})</span> : null}
      </a>
    );
  }

  if (isAnchorHref(href)) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}
