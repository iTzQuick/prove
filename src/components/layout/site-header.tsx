"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SmartLink } from "@/components/ui/smart-link";
import { Wordmark } from "@/components/ui/wordmark";
import { contactCtaLabel, contactNav, primaryNav, type NavItem } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { isActivePath } from "@/lib/navigation";

import { MobileMenu } from "./mobile-menu";

/**
 * Header sticky. In cima alla pagina è trasparente; dopo i primi pixel di scroll compaiono
 * fondo (Graphite al 95%, sfocato) e filetto. Da 768px navigazione completa, sotto menu mobile.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 8));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-500 ease-out-expo",
        scrolled
          ? "border-line bg-canvas/95 backdrop-blur-lg"
          : "border-transparent bg-transparent",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-6 md:h-20">
        <SmartLink
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className="-m-2 rounded-xs p-2"
        >
          <Wordmark size="sm" />
        </SmartLink>

        <div className="hidden items-center gap-5 md:flex">
          <nav aria-label="Principale">
            <ul className="flex items-center gap-1">
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <HeaderNavLink item={item} active={isActivePath(pathname, item.href)} />
                </li>
              ))}
            </ul>
          </nav>
          <ButtonLink
            href={contactNav.href}
            aria-current={isActivePath(pathname, contactNav.href) ? "page" : undefined}
          >
            {contactCtaLabel}
          </ButtonLink>
        </div>

        <MobileMenu pathname={pathname} className="md:hidden" />
      </Container>
    </header>
  );
}

/** Voce di navigazione: il quadrato d'accento del wordmark segnala hover e pagina attiva. */
function HeaderNavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <SmartLink
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/nav inline-flex h-11 items-center gap-2.5 rounded-xs px-3 text-small font-medium transition-colors duration-200",
        active ? "text-ink" : "text-ink-muted hover:text-ink",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 shrink-0 bg-accent transition-transform duration-300 ease-out-expo",
          active
            ? "scale-100"
            : "scale-0 group-hover/nav:scale-100 group-focus-visible/nav:scale-100",
        )}
      />
      {item.label}
    </SmartLink>
  );
}
