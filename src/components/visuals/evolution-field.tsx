import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";

/**
 * Visual della hero: "campo evolutivo". Da sinistra a destra le idee (punti sparsi) diventano
 * forme (quadrati di contorno) e poi struttura (quadrati pieni), fino a un solo quadrato Lime:
 * lo stesso segno del wordmark. Generato in modo deterministico, senza immagini.
 * Comparsa con animazione CSS a ondata; con prefers-reduced-motion è statico.
 */

const COLS = 16;
const ROWS = 9;
const CELL = 40;
const W = COLS * CELL;
const H = ROWS * CELL;
const ACCENT = { col: 14, row: 3 };

/** Rumore deterministico in [0, 1) per cella. */
function noise(col: number, row: number) {
  const x = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type Cell = {
  col: number;
  row: number;
  kind: "dot" | "outline" | "solid" | "accent";
  size: number;
};

function buildCells(): Cell[] {
  const cells: Cell[] = [];
  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < ROWS; row++) {
      const progress = col / (COLS - 1);
      const n = noise(col, row);
      if (col === ACCENT.col && row === ACCENT.row) {
        cells.push({ col, row, kind: "accent", size: 30 });
        continue;
      }
      // Più si va a destra, più celle sono occupate.
      if (n > 0.3 + progress * 0.62) continue;
      if (progress < 0.34) cells.push({ col, row, kind: "dot", size: 3 + n * 3 });
      else if (progress < 0.72) cells.push({ col, row, kind: "outline", size: 12 + progress * 16 });
      else cells.push({ col, row, kind: "solid", size: 18 + progress * 10 });
    }
  }
  return cells;
}

const cells = buildCells();

const css = `
.qv-ef-cell { transform-box: fill-box; transform-origin: center; animation: qv-ef-in 900ms cubic-bezier(0.16, 1, 0.3, 1) both; animation-delay: calc(var(--qv-delay) * 1ms); }
@keyframes qv-ef-in { from { opacity: 0; transform: scale(0.2); } to { opacity: 1; transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .qv-ef-cell { animation: none; } }
`;

export function EvolutionField({
  caption,
  className,
}: {
  caption: { from: string; to: string };
  className?: string;
}) {
  return (
    <figure aria-hidden="true" className={cn("w-full", className)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" fill="none">
        <style>{css}</style>
        {cells.map(({ col, row, kind, size }) => {
          const cx = col * CELL + CELL / 2;
          const cy = row * CELL + CELL / 2;
          const delay = 350 + col * 55 + row * 18 + (kind === "accent" ? 400 : 0);
          const style = { "--qv-delay": delay } as CSSProperties;
          if (kind === "dot") {
            return (
              <circle
                key={`${col}-${row}`}
                className="qv-ef-cell fill-ink-muted"
                style={style}
                cx={cx}
                cy={cy}
                r={size / 2}
              />
            );
          }
          return (
            <rect
              key={`${col}-${row}`}
              className={cn(
                "qv-ef-cell",
                kind === "outline" && "stroke-line-strong",
                kind === "solid" && "fill-surface stroke-line-strong",
                kind === "accent" && "fill-lime",
              )}
              style={style}
              x={cx - size / 2}
              y={cy - size / 2}
              width={size}
              height={size}
              strokeWidth={kind === "accent" ? 0 : 1}
            />
          );
        })}
      </svg>
      <figcaption className="mt-5 flex items-center gap-4 text-label text-ink-muted uppercase">
        <span>{caption.from}</span>
        <span className="relative h-px flex-1 bg-line-strong">
          <span className="absolute top-1/2 right-0 size-1.5 -translate-y-1/2 bg-accent" />
        </span>
        <span>{caption.to}</span>
      </figcaption>
    </figure>
  );
}
