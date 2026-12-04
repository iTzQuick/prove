"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { inViewport } from "@/lib/motion";

const SELECTOR = '[data-reveal-trigger="view"]:not([data-reveal-state])';

/**
 * Comparse allo scroll per tutto il sito, con un solo IntersectionObserver.
 * A ogni pagina nasconde ("pending") solo gli elementi ancora fuori dallo schermo e li fa
 * comparire ("play") quando entrano nella vista. Ciò che è già visibile resta com'è:
 * nessun lampeggio, e senza JavaScript o con movimento ridotto il contenuto è sempre visibile.
 */
export function RevealController() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealState = "play";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: inViewport.margin },
    );

    // Stessa soglia del rootMargin: il 90% superiore della finestra.
    const limit = window.innerHeight * 0.9;
    for (const element of document.querySelectorAll<HTMLElement>(SELECTOR)) {
      const rect = element.getBoundingClientRect();
      if (rect.top < limit && rect.bottom > 0) continue;
      element.dataset.revealState = "pending";
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
