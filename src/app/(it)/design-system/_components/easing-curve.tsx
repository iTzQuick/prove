type EasingCurveProps = {
  name: string;
  points: [number, number, number, number];
  usage: string;
};

const SIZE = 200;
const PAD = 20;
const AREA = SIZE - PAD * 2;

const point = (x: number, y: number) => `${PAD + x * AREA},${SIZE - PAD - y * AREA}`;

/** Grafico di una curva cubic-bezier: tempo in orizzontale, avanzamento in verticale. */
export function EasingCurve({ name, points, usage }: EasingCurveProps) {
  const [x1, y1, x2, y2] = points;
  return (
    <figure className="rounded-xs border border-line p-5 md:p-6">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="aspect-square w-full max-w-60"
        role="img"
        aria-label={`Curva ${name}: cubic-bezier(${points.join(", ")})`}
        fill="none"
      >
        <rect x={PAD} y={PAD} width={AREA} height={AREA} className="stroke-line" />
        <line
          x1={PAD}
          y1={SIZE - PAD}
          x2={SIZE - PAD}
          y2={PAD}
          className="stroke-line"
          strokeDasharray="3 4"
        />
        <line {...lineProps(0, 0, x1, y1)} className="stroke-ink-muted" />
        <line {...lineProps(1, 1, x2, y2)} className="stroke-ink-muted" />
        <path
          d={`M ${point(0, 0)} C ${point(x1, y1)} ${point(x2, y2)} ${point(1, 1)}`}
          className="stroke-accent"
          strokeWidth={2}
        />
        <circle cx={PAD + x1 * AREA} cy={SIZE - PAD - y1 * AREA} r={3} className="fill-ink" />
        <circle cx={PAD + x2 * AREA} cy={SIZE - PAD - y2 * AREA} r={3} className="fill-ink" />
      </svg>
      <figcaption className="mt-5">
        <p className="font-display text-h4">{name}</p>
        <p className="mt-1 text-small text-ink-muted tabular-nums">
          cubic-bezier({points.join(", ")})
        </p>
        <p className="mt-3 text-small text-ink-muted">{usage}</p>
      </figcaption>
    </figure>
  );
}

function lineProps(ax: number, ay: number, bx: number, by: number) {
  return {
    x1: PAD + ax * AREA,
    y1: SIZE - PAD - ay * AREA,
    x2: PAD + bx * AREA,
    y2: SIZE - PAD - by * AREA,
  };
}
