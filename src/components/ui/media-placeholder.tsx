import { cn } from "@/lib/cn";

/**
 * Illustrazione astratta generata in modo deterministico da un testo (seed).
 * Sostituisce le immagini finché non arrivano quelle definitive: niente foto stock,
 * nessun contenuto che possa sembrare un progetto reale. Puramente decorativa.
 */

const W = 400;
const H = 300;
const STEP = 25;

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Generatore pseudo-casuale con seme (mulberry32): stesso seed, stessa illustrazione. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const snap = (value: number) => Math.round(value / STEP) * STEP;

function Orbit({ r }: { r: () => number }) {
  const cx = snap(150 + r() * 100);
  const cy = snap(120 + r() * 60);
  const radius = snap(70 + r() * 40);
  const angle = r() * Math.PI * 2;
  return (
    <>
      <circle cx={cx} cy={cy} r={radius} strokeOpacity={0.35} />
      <circle cx={cx} cy={cy} r={radius / 2} strokeOpacity={0.2} />
      <line x1={cx - radius - 50} y1={cy} x2={cx + radius + 50} y2={cy} strokeOpacity={0.2} />
      <rect
        x={cx + Math.cos(angle) * radius - 6}
        y={cy + Math.sin(angle) * radius - 6}
        width={12}
        height={12}
        className="fill-lime"
        stroke="none"
      />
    </>
  );
}

function Steps({ r }: { r: () => number }) {
  const count = 5 + Math.floor(r() * 3);
  const barWidth = 25;
  const gap = 15;
  const startX = (W - count * barWidth - (count - 1) * gap) / 2;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const height = snap(40 + (i / (count - 1)) * 150 + r() * 20);
        const x = startX + i * (barWidth + gap);
        const last = i === count - 1;
        return (
          <g key={i}>
            <rect x={x} y={240 - height} width={barWidth} height={height} strokeOpacity={0.35} />
            {last ? (
              <rect
                x={x + barWidth / 2 - 6}
                y={240 - height - 24}
                width={12}
                height={12}
                className="fill-lime"
                stroke="none"
              />
            ) : null}
          </g>
        );
      })}
      <line x1={0} y1={240} x2={W} y2={240} strokeOpacity={0.35} />
    </>
  );
}

function Lines({ r }: { r: () => number }) {
  const rows = 7;
  const accentRow = 1 + Math.floor(r() * (rows - 2));
  return (
    <>
      {Array.from({ length: rows }, (_, i) => {
        const y = 75 + i * 25;
        const start = snap(50 + r() * 100);
        const end = snap(250 + r() * 100);
        const accent = i === accentRow;
        return (
          <line
            key={i}
            x1={start}
            y1={y}
            x2={end}
            y2={y}
            strokeOpacity={accent ? 1 : 0.3}
            strokeWidth={accent ? 3 : 1}
            className={accent ? "stroke-lime" : undefined}
          />
        );
      })}
    </>
  );
}

const compositions = { orbit: Orbit, steps: Steps, lines: Lines } as const;
const compositionNames = Object.keys(compositions) as (keyof typeof compositions)[];

type MediaPlaceholderProps = {
  /** Testo da cui deriva la composizione, es. lo slug del concept. */
  seed: string;
  /** Didascalia in basso a sinistra, es. "Concept 01". */
  label?: string;
  /** Forza una composizione; altrimenti è scelta dal seed. */
  composition?: keyof typeof compositions;
  className?: string;
};

export function MediaPlaceholder({ seed, label, composition, className }: MediaPlaceholderProps) {
  const r = random(hash(seed));
  const name = composition ?? compositionNames[hash(seed) % compositionNames.length] ?? "orbit";
  const Composition = compositions[name];

  return (
    <div aria-hidden="true" className={cn("relative size-full bg-graphite-800", className)}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full stroke-warm-white"
        fill="none"
      >
        {Array.from({ length: W / STEP - 1 }, (_, i) => (
          <line
            key={`v${i}`}
            x1={(i + 1) * STEP}
            y1={0}
            x2={(i + 1) * STEP}
            y2={H}
            strokeOpacity={0.05}
          />
        ))}
        {Array.from({ length: H / STEP - 1 }, (_, i) => (
          <line
            key={`h${i}`}
            x1={0}
            y1={(i + 1) * STEP}
            x2={W}
            y2={(i + 1) * STEP}
            strokeOpacity={0.05}
          />
        ))}
        <Composition r={r} />
      </svg>
      {label ? (
        <span className="absolute bottom-4 left-4 font-sans text-label text-steel uppercase">
          {label}
        </span>
      ) : null}
    </div>
  );
}
