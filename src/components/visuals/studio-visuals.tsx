import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Visual della pagina Studio, generati in SVG senza immagini. Puramente decorativi:
 * il significato è sempre espresso anche dal testo accanto. Usano i token semantici,
 * quindi si adattano al tema della sezione; un solo elemento Lime ciascuno.
 */

const line = "stroke-line-strong";
const faint = "stroke-line";

function Svg({
  viewBox,
  className,
  children,
}: {
  viewBox: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      fill="none"
      strokeWidth={1}
      className={cn("block h-auto w-full", className)}
    >
      {children}
    </svg>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Sequenza evolutiva: idea → forma → struttura → evoluzione (hero)                              */
/* -------------------------------------------------------------------------------------------- */

const ideaDots = [
  [52, 60, 3],
  [78, 44, 2],
  [96, 72, 4],
  [64, 92, 2.5],
  [110, 104, 2],
  [42, 118, 3.5],
  [84, 124, 2],
  [120, 58, 2.5],
  [70, 70, 1.5],
  [104, 88, 1.5],
] as const;

function StageIdea() {
  return (
    <>
      {ideaDots.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} className="fill-ink-muted" />
      ))}
    </>
  );
}

function StageForm() {
  return (
    <>
      <rect x={36} y={36} width={88} height={88} className={line} />
      <line x1={36} y1={36} x2={124} y2={124} className={faint} />
      <circle cx={36} cy={36} r={3} className="fill-ink-muted" />
      <circle cx={124} cy={124} r={3} className="fill-ink-muted" />
    </>
  );
}

function StageStructure() {
  const cells = [0, 1, 2];
  return (
    <>
      {cells.map((col) =>
        cells.map((row) => (
          <rect
            key={`${col}-${row}`}
            x={36 + col * 30}
            y={36 + row * 30}
            width={28}
            height={28}
            className={cn(line, (col + row) % 2 === 0 && "fill-surface")}
          />
        )),
      )}
    </>
  );
}

function StageEvolution() {
  return (
    <>
      <rect x={20} y={52} width={88} height={88} className={faint} />
      <rect x={36} y={36} width={88} height={88} className={faint} />
      <rect x={52} y={20} width={88} height={88} className="fill-lime" />
    </>
  );
}

const stages = [StageIdea, StageForm, StageStructure, StageEvolution];

/** Quattro tappe dello stesso segno, con didascalia testuale (le etichette sono visibili). */
export function EvolutionSequence({ labels, className }: { labels: string[]; className?: string }) {
  return (
    <ol className={cn("grid grid-cols-2 border-t border-l border-line md:grid-cols-4", className)}>
      {stages.map((Stage, position) => (
        <li key={labels[position]} className="border-r border-b border-line p-5 md:p-6">
          <div className="mx-auto max-w-[200px]">
            <Svg viewBox="0 0 160 160">
              <Stage />
            </Svg>
          </div>
          <p className="mt-4 flex items-baseline gap-3 text-label text-ink-muted uppercase">
            <span className="font-display tabular-nums">
              {String(position + 1).padStart(2, "0")}
            </span>
            <span className={cn(position === stages.length - 1 && "text-ink")}>
              {labels[position]}
            </span>
          </p>
        </li>
      ))}
    </ol>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Convergenza: tre piani che si sovrappongono (Design, Tecnologia, Innovazione)                 */
/* -------------------------------------------------------------------------------------------- */

export function Convergence({ className }: { className?: string }) {
  // Piano 01 (Design): contorno. Piano 02 (Tecnologia): griglia. Piano 03 (Innovazione): punti.
  // L'area comune ai tre piani è l'unico elemento Lime.
  const size = 240;
  const design = { x: 40, y: 40 };
  const tech = { x: 200, y: 40 };
  const innovation = { x: 120, y: 160 };
  const gridLines = Array.from({ length: 11 }, (_, i) => i * 24);
  const dots: { x: number; y: number }[] = [];
  for (let col = 0; col < 10; col++) {
    for (let row = 0; row < 10; row++) {
      // Lascia libero l'angolo dell'indice "03".
      if (row === 9 && col < 2) continue;
      dots.push({ x: innovation.x + 12 + col * 24, y: innovation.y + 12 + row * 24 });
    }
  }
  return (
    <Svg viewBox="0 0 480 440" className={className}>
      {/* 02 Tecnologia */}
      {gridLines.map((offset) => (
        <g key={offset}>
          <line
            x1={tech.x + offset}
            y1={tech.y}
            x2={tech.x + offset}
            y2={tech.y + size}
            className={faint}
          />
          <line
            x1={tech.x}
            y1={tech.y + offset}
            x2={tech.x + size}
            y2={tech.y + offset}
            className={faint}
          />
        </g>
      ))}
      {/* 03 Innovazione */}
      {dots.map(({ x, y }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} className="fill-ink-muted" />
      ))}
      <rect
        x={innovation.x}
        y={innovation.y}
        width={size}
        height={size}
        className={line}
        strokeDasharray="4 6"
      />
      {/* 01 Design */}
      <rect x={design.x} y={design.y} width={size} height={size} className={line} />
      <rect x={tech.x} y={tech.y} width={size} height={size} className={line} />
      {/* Area comune */}
      <rect x={200} y={160} width={80} height={120} className="fill-lime" />
      {/* Indici dei piani */}
      {[
        { x: design.x, y: design.y, label: "01" },
        { x: tech.x + size, y: tech.y, label: "02", end: true },
        { x: innovation.x, y: innovation.y + size, label: "03", bottom: true },
      ].map(({ x, y, label, end, bottom }) => (
        <text
          key={label}
          x={end ? x - 10 : x + 10}
          y={bottom ? y - 12 : y + 24}
          textAnchor={end ? "end" : "start"}
          className="fill-ink-muted font-display text-[15px]"
        >
          {label}
        </text>
      ))}
    </Svg>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Segno del fondatore: archi (creatività) e griglia ortogonale (tecnologia) su un unico asse     */
/* -------------------------------------------------------------------------------------------- */

export function FounderMark({ className }: { className?: string }) {
  const arcs = [40, 80, 120, 160, 200];
  const columns = [260, 300, 340, 380, 420];
  return (
    <Svg viewBox="0 0 480 480" className={className}>
      {/* Creatività: archi concentrici dal centro dell'asse */}
      {arcs.map((r) => (
        <path key={r} d={`M 240 ${240 - r} A ${r} ${r} 0 0 0 240 ${240 + r}`} className={line} />
      ))}
      <circle cx={92} cy={150} r={3} className="fill-ink-muted" />
      <circle cx={70} cy={312} r={2} className="fill-ink-muted" />
      {/* Tecnologia: griglia ortogonale e percorso a gradini */}
      {columns.map((x) => (
        <line key={x} x1={x} y1={40} x2={x} y2={440} className={faint} />
      ))}
      {[80, 160, 240, 320, 400].map((y) => (
        <line key={y} x1={240} y1={y} x2={440} y2={y} className={faint} />
      ))}
      <path d="M 240 400 H 300 V 320 H 340 V 240 H 380 V 160 H 420 V 80" className={line} />
      {/* Asse comune */}
      <line x1={240} y1={20} x2={240} y2={460} className={line} />
      <rect x={228} y={228} width={24} height={24} className="fill-lime" />
    </Svg>
  );
}
