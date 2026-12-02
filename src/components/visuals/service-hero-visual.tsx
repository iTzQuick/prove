import type { CSSProperties, ReactNode } from "react";

import type { ServiceVisual } from "@/content/service-pages";
import { cn } from "@/lib/cn";

/**
 * Visual delle hero dei servizi (560×420): un carattere riconoscibile per ogni divisione,
 * coerente con i glifi della homepage. Usano i token semantici e un solo elemento Lime.
 * Comparsa con animazioni CSS (ingresso a sequenza, linee che si disegnano);
 * il flusso di Business Automation scorre lentamente. Con prefers-reduced-motion è tutto statico.
 */

const W = 560;
const H = 420;

const css = `
.qv-sv-in { transform-box: fill-box; transform-origin: center; animation: qv-sv-in 800ms cubic-bezier(0.16, 1, 0.3, 1) both; animation-delay: calc(var(--qv-d, 0) * 1ms); }
.qv-sv-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: qv-sv-draw 1600ms cubic-bezier(0.76, 0, 0.24, 1) forwards; animation-delay: calc(var(--qv-d, 0) * 1ms); }
.qv-sv-flow { stroke-dasharray: 3 11; animation: qv-sv-flow 2.8s linear infinite; }
@keyframes qv-sv-in { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: none; } }
@keyframes qv-sv-draw { to { stroke-dashoffset: 0; } }
@keyframes qv-sv-flow { to { stroke-dashoffset: -28; } }
@media (prefers-reduced-motion: reduce) {
  .qv-sv-in, .qv-sv-flow { animation: none; }
  .qv-sv-draw { animation: none; stroke-dasharray: none; stroke-dashoffset: 0; }
}
`;

const d = (ms: number) => ({ "--qv-d": ms }) as CSSProperties;

const line = "stroke-line-strong";
const faint = "stroke-line";

/** Gruppo che compare con un leggero ritardo. */
function In({ delay, children }: { delay: number; children: ReactNode }) {
  return (
    <g className="qv-sv-in" style={d(delay)}>
      {children}
    </g>
  );
}

/* ── Digital Experience: interfacce sovrapposte ─────────────────────────────────────────── */
function Frames() {
  return (
    <>
      <In delay={100}>
        <rect x={36} y={30} width={300} height={210} className={faint} />
      </In>
      <In delay={220}>
        <rect x={80} y={70} width={300} height={210} className={faint} />
      </In>
      <In delay={340}>
        <rect x={130} y={112} width={330} height={250} className={cn(line, "fill-canvas")} />
        <line x1={130} y1={140} x2={460} y2={140} className={line} />
        {[146, 158, 170].map((cx) => (
          <circle key={cx} cx={cx} cy={126} r={3} className="fill-ink-muted" />
        ))}
        <rect x={152} y={162} width={150} height={12} className="fill-ink-muted" />
        <line x1={152} y1={190} x2={270} y2={190} className={faint} />
        <line x1={152} y1={202} x2={250} y2={202} className={faint} />
        <rect x={322} y={162} width={116} height={86} className={faint} />
        <line x1={322} y1={248} x2={438} y2={162} className={faint} />
        {[152, 250, 348].map((x) => (
          <rect key={x} x={x} y={276} width={88} height={64} className={faint} />
        ))}
      </In>
      <In delay={560}>
        <rect x={152} y={222} width={70} height={22} className="fill-lime" />
        <path
          d="M 214 232 L 214 254 L 220 248 L 225 258 L 229 256 L 224 246 L 232 246 Z"
          className="fill-ink"
        />
      </In>
      <In delay={460}>
        <rect
          x={420}
          y={176}
          width={104}
          height={196}
          rx={12}
          className={cn(line, "fill-canvas")}
        />
        <line x1={454} y1={190} x2={490} y2={190} className={line} />
        <rect x={434} y={206} width={76} height={50} className={faint} />
        <line x1={434} y1={272} x2={500} y2={272} className={faint} />
        <line x1={434} y1={284} x2={488} y2={284} className={faint} />
        <rect x={434} y={330} width={44} height={16} className="fill-ink-muted" />
      </In>
    </>
  );
}

/* ── Business Automation: flussi di dati ─────────────────────────────────────────────────── */
function Flows() {
  const sources = [90, 200, 310];
  const paths = sources.map((y) => `M 136 ${y} H 200 V 210 H 246`);
  return (
    <>
      {sources.map((y, i) => (
        <In key={y} delay={100 + i * 120}>
          <rect x={40} y={y - 22} width={96} height={44} className={line} />
          <line x1={56} y1={y - 6} x2={104} y2={y - 6} className={faint} />
          <line x1={56} y1={y + 6} x2={90} y2={y + 6} className={faint} />
        </In>
      ))}
      {paths.map((path, i) => (
        <g key={path}>
          <path d={path} className={faint} />
          <path
            d={path}
            className="qv-sv-flow stroke-ink-muted"
            style={{ animationDelay: `${i * -0.9}s` }}
          />
        </g>
      ))}
      <In delay={520}>
        <circle cx={286} cy={210} r={40} className={cn(line, "fill-canvas")} />
        <circle cx={286} cy={210} r={26} className={faint} strokeDasharray="3 5" />
        <rect x={278} y={202} width={16} height={16} className="fill-lime" />
      </In>
      <path d="M 326 210 H 380" className={faint} />
      <path d="M 326 210 H 380" className="qv-sv-flow stroke-ink-muted" />
      <In delay={680}>
        <rect x={380} y={96} width={144} height={228} className={cn(line, "fill-canvas")} />
        <line x1={396} y1={120} x2={460} y2={120} className={line} />
        {[
          [400, 178, 30],
          [426, 158, 50],
          [452, 168, 40],
          [478, 140, 68],
        ].map(([x, y, h]) => (
          <rect key={x} x={x} y={y} width={16} height={h} className="fill-ink-muted" />
        ))}
        {[236, 256, 276, 296].map((y) => (
          <line key={y} x1={396} y1={y} x2={508} y2={y} className={faint} />
        ))}
      </In>
    </>
  );
}

/* ── AI Creative: campo generativo e selezione ───────────────────────────────────────────── */
function Fields() {
  const dots: { x: number; y: number; r: number; delay: number }[] = [];
  for (let col = 0; col < 20; col++) {
    for (let row = 0; row < 13; row++) {
      const x = 34 + col * 26;
      const y = 30 + row * 26;
      const a = Math.exp(-((x - 200) ** 2 + (y - 170) ** 2) / (2 * 80 ** 2));
      const b = Math.exp(-((x - 390) ** 2 + (y - 220) ** 2) / (2 * 64 ** 2));
      const r = 0.8 + 7.4 * Math.max(a, b * 0.9);
      dots.push({ x, y, r, delay: 80 + Math.hypot(x - 200, y - 170) * 1.6 });
    }
  }
  return (
    <>
      {dots.map(({ x, y, r, delay }) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r={r}
          className="qv-sv-in fill-ink-muted"
          style={d(delay)}
        />
      ))}
      <In delay={900}>
        <rect x={322} y={152} width={136} height={136} className="stroke-lime" strokeWidth={1.5} />
        {[
          [322, 152],
          [458, 152],
          [322, 288],
          [458, 288],
        ].map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            x={x! - 4}
            y={y! - 4}
            width={8}
            height={8}
            className="fill-lime"
          />
        ))}
      </In>
      <In delay={1050}>
        <rect x={34} y={368} width={496} height={34} className={cn(line, "fill-canvas")} />
        <line x1={50} y1={385} x2={250} y2={385} className="stroke-ink-muted" />
        <rect x={258} y={377} width={2} height={16} className="fill-ink" />
      </In>
    </>
  );
}

/* ── Brand & Design: costruzione geometrica ──────────────────────────────────────────────── */
function Construction() {
  return (
    <>
      {[70, 140, 210, 280, 350].map((y, i) => (
        <line
          key={y}
          x1={20}
          y1={y}
          x2={540}
          y2={y}
          pathLength={1}
          className={cn("qv-sv-draw", faint)}
          style={d(i * 60)}
        />
      ))}
      <circle
        cx={250}
        cy={210}
        r={150}
        pathLength={1}
        className={cn("qv-sv-draw", faint)}
        style={d(200)}
      />
      <circle
        cx={250}
        cy={210}
        r={92}
        pathLength={1}
        className={cn("qv-sv-draw", line)}
        style={d(400)}
      />
      <line
        x1={100}
        y1={60}
        x2={400}
        y2={360}
        pathLength={1}
        className={cn("qv-sv-draw", faint)}
        style={d(300)}
      />
      <rect
        x={158}
        y={118}
        width={184}
        height={184}
        pathLength={1}
        className={cn("qv-sv-draw", line)}
        style={d(500)}
      />
      <In delay={1100}>
        <path d="M 196 156 H 304 V 264 A 108 108 0 0 1 196 156 Z" className="fill-ink" />
        <rect x={290} y={250} width={28} height={28} className="fill-lime" />
      </In>
      <In delay={1300}>
        <text
          x={430}
          y={110}
          className="fill-ink-muted font-display"
          fontSize={48}
          letterSpacing={-1}
        >
          Aa
        </text>
        {["fill-ink", "fill-ink-muted", "fill-surface"].map((fill, i) => (
          <rect
            key={fill}
            x={430 + i * 30}
            y={300}
            width={24}
            height={24}
            className={cn(fill, line)}
          />
        ))}
      </In>
    </>
  );
}

/* ── Digital Growth: crescita continua ───────────────────────────────────────────────────── */
function Growth() {
  const steps = [
    [40, 340],
    [120, 340],
    [120, 300],
    [210, 300],
    [210, 250],
    [300, 250],
    [300, 190],
    [390, 190],
    [390, 130],
    [450, 130],
  ];
  const path = steps.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
  return (
    <>
      {[100, 160, 220, 280, 340].map((y) => (
        <line key={y} x1={30} y1={y} x2={530} y2={y} className={faint} />
      ))}
      {[80, 170, 260, 350].map((x, i) => (
        <In key={x} delay={100 + i * 80}>
          <rect
            x={x}
            y={380 - (i + 1) * 30}
            width={28}
            height={(i + 1) * 30}
            className="fill-surface"
          />
        </In>
      ))}
      <path
        d={path}
        pathLength={1}
        className={cn("qv-sv-draw stroke-ink")}
        strokeWidth={2}
        style={d(300)}
      />
      <path
        d="M 450 130 L 520 60"
        pathLength={1}
        className={cn("qv-sv-draw", line)}
        strokeDasharray="4 6"
        style={d(1500)}
      />
      {steps
        .filter((_, i) => i % 2 === 1 && i < steps.length - 1)
        .map(([x, y], i) => (
          <In key={`${x}-${y}`} delay={600 + i * 160}>
            <circle cx={x} cy={y} r={4.5} className="fill-ink" />
          </In>
        ))}
      <In delay={1500}>
        <rect x={440} y={120} width={20} height={20} className="fill-lime" />
      </In>
      <In delay={1700}>
        <path d="M 470 362 A 28 28 0 1 1 498 390" className={line} />
        <path d="M 492 384 L 498 390 L 492 396" className={line} />
      </In>
    </>
  );
}

const compositions: Record<ServiceVisual, () => ReactNode> = {
  frames: Frames,
  flows: Flows,
  fields: Fields,
  construction: Construction,
  growth: Growth,
};

export function ServiceHeroVisual({
  visual,
  className,
}: {
  visual: ServiceVisual;
  className?: string;
}) {
  const Composition = compositions[visual];
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${W} ${H}`}
      fill="none"
      strokeWidth={1}
      className={cn("block h-auto w-full", className)}
    >
      <style>{css}</style>
      <Composition />
    </svg>
  );
}
