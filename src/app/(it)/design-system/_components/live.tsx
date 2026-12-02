"use client";

/**
 * Valori letti dal vivo nel browser: mostrano ciò che il CSS produce davvero,
 * nel tema in cui il componente si trova (un pannello chiaro mostra i valori chiari).
 */

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { cn } from "@/lib/cn";

import {
  contrastRatio,
  contrastVerdict,
  parseCssColor,
  toHex,
  type ContrastUse,
  type Rgb,
} from "../_lib/color";

function resolveColor(scope: HTMLElement, token: string): Rgb | null {
  const probe = document.createElement("span");
  probe.hidden = true;
  probe.style.color = `var(${token})`;
  scope.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return parseCssColor(value);
}

function useResolvedColors<T extends HTMLElement>(tokens: string[]) {
  const ref = useRef<T>(null);
  const [colors, setColors] = useState<(Rgb | null)[] | null>(null);
  const key = tokens.join("|");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const scope = ref.current;
      if (scope) setColors(key.split("|").map((token) => resolveColor(scope, token)));
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return [ref, colors] as const;
}

/** Valore esadecimale di un token colore. */
export function ColorValue({ token, className }: { token: string; className?: string }) {
  const [ref, colors] = useResolvedColors<HTMLSpanElement>([token]);
  const color = colors?.[0];
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {color ? toHex(color) : "—"}
    </span>
  );
}

/** Rapporto di contrasto tra due token, con esito WCAG. */
export function ContrastValue({ fg, bg, use }: { fg: string; bg: string; use: ContrastUse }) {
  const [ref, colors] = useResolvedColors<HTMLSpanElement>([fg, bg]);
  const [a, b] = colors ?? [];
  const ratio = a && b ? contrastRatio(a, b) : null;
  const verdict = ratio === null ? null : contrastVerdict(ratio, use);

  return (
    <span ref={ref} className="inline-flex items-center gap-3 tabular-nums">
      <span>{ratio === null ? "—" : `${ratio.toFixed(2)}:1`}</span>
      {verdict ? (
        <span
          className={cn(
            "inline-flex h-6 items-center rounded-full px-2.5 text-label tracking-[0.08em] uppercase",
            verdict.pass ? "border border-line-strong text-ink" : "bg-ink text-canvas",
          )}
        >
          {verdict.label}
        </span>
      ) : null}
    </span>
  );
}

/** Mostra dimensione e interlinea calcolate del primo elemento figlio, aggiornate al resize. */
export function TypeMetrics({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState<string | null>(null);

  useEffect(() => {
    const target = ref.current?.firstElementChild;
    if (!(target instanceof HTMLElement)) return;
    const measure = () => {
      const style = getComputedStyle(target);
      const size = Math.round(parseFloat(style.fontSize));
      const leading = Math.round(parseFloat(style.lineHeight));
      setMetrics(`${size} / ${leading}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  return (
    <div>
      <div ref={ref}>{children}</div>
      <p className="mt-3 text-label tracking-[0.08em] text-ink-muted uppercase tabular-nums">
        Ora: {metrics ?? "—"}
      </p>
    </div>
  );
}

/** Barra di larghezza pari a un token di spaziatura, con il valore in pixel calcolato. */
export function MeasuredBar({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setWidth(Math.round(element.offsetWidth)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex items-center gap-4">
      <div ref={ref} className={cn("h-3 shrink-0 bg-line-strong", className)} />
      <span className="text-small text-ink-muted tabular-nums">{width ?? "—"}px</span>
    </div>
  );
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

/** Stato attuale della preferenza "riduci movimento" del sistema operativo. */
export function ReducedMotionStatus() {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => null,
  );

  return (
    <p className="flex items-center gap-3 text-small text-ink-muted">
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0", reduced ? "bg-ink-muted" : "bg-accent")}
      />
      Movimento ridotto:{" "}
      <strong className="font-medium text-ink">
        {reduced === null ? "—" : reduced ? "attivo (animazioni ridotte)" : "non attivo"}
      </strong>
    </p>
  );
}
