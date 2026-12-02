/** Utility colore per le verifiche dal vivo del design system (WCAG 2.2). */

export type Rgb = [number, number, number];

/** Legge un colore calcolato dal browser: "rgb(…)", "rgba(…)" o "color(srgb …)". */
export function parseCssColor(value: string): Rgb | null {
  const rgb = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];

  const srgb = value.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (srgb) return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255];

  return null;
}

export function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

function relativeLuminance([r, g, b]: Rgb): number {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** Rapporto di contrasto WCAG tra due colori (1–21). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * text: testo normale (AA ≥ 4.5, AAA ≥ 7) · large: testo grande (AA ≥ 3, AAA ≥ 4.5)
 * ui: componenti e grafica (≥ 3) · decorative: nessun requisito
 */
export type ContrastUse = "text" | "large" | "ui" | "decorative";

export function contrastVerdict(ratio: number, use: ContrastUse): { label: string; pass: boolean } {
  switch (use) {
    case "text":
      if (ratio >= 7) return { label: "AAA", pass: true };
      if (ratio >= 4.5) return { label: "AA", pass: true };
      return { label: "Insufficiente", pass: false };
    case "large":
      if (ratio >= 4.5) return { label: "AAA", pass: true };
      if (ratio >= 3) return { label: "AA", pass: true };
      return { label: "Insufficiente", pass: false };
    case "ui":
      return ratio >= 3 ? { label: "≥ 3:1", pass: true } : { label: "Insufficiente", pass: false };
    case "decorative":
      return { label: "Decorativo", pass: true };
  }
}
