import { cn } from "@/lib/cn";

/**
 * Illustrazioni originali dei concept dimostrativi (400×500, verticali).
 * Con preserveAspectRatio "slice" funzionano anche nei riquadri 4:3: il contenuto
 * importante sta nella fascia centrale (y 100–400). Usano la palette approvata;
 * sono decorative perché il titolo della card riporta già il nome del concept.
 */

const W = 400;
const H = 500;

const c = {
  graphite: "#0F1116",
  graphiteSoft: "#1E222A",
  warmWhite: "#F4F2ED",
  steel: "#8A9099",
  steelDark: "#53575E",
  lightSurface: "#E9E7E2",
  lime: "#D8FF43",
};

function Label({ x, y, children, fill }: { x: number; y: number; children: string; fill: string }) {
  return (
    <text x={x} y={y} fill={fill} fontSize={13} letterSpacing={4} className="font-display">
      {children}
    </text>
  );
}

function ModaDistrict() {
  const arch = (x: number, y: number) =>
    `M ${x} ${y + 50} A 50 50 0 0 1 ${x + 100} ${y + 50} V ${y + 190} H ${x} Z`;
  return (
    <>
      <rect width={W} height={H} fill={c.graphite} />
      <Label x={40} y={122} fill={c.warmWhite}>
        MODA DISTRICT
      </Label>
      {[300, 316, 332].map((x) => (
        <line key={x} x1={x} y1={110} x2={x + 10} y2={110} stroke={c.steel} />
      ))}
      <rect x={352} y={104} width={10} height={10} fill={c.lime} />
      <line x1={40} y1={140} x2={360} y2={140} stroke={c.graphiteSoft} />
      <path d={arch(40, 160)} fill={c.graphiteSoft} />
      <path d={arch(150, 160)} fill={c.steel} />
      <path d={arch(260, 160)} fill="none" stroke={c.steel} />
      <circle cx={90} cy={250} r={26} fill="none" stroke={c.steel} />
      <rect x={180} y={228} width={40} height={62} fill={c.graphite} />
      <path d="M 285 300 L 310 220 L 335 300 Z" fill="none" stroke={c.steel} />
      {[40, 150, 260].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={368} x2={x + 70} y2={368} stroke={c.warmWhite} />
          <line x1={x} y1={382} x2={x + (i === 1 ? 30 : 44)} y2={382} stroke={c.steel} />
        </g>
      ))}
    </>
  );
}

function Stockflow() {
  const chart = "M 110 300 L 150 285 L 190 292 L 230 255 L 270 262 L 310 225 L 360 210";
  const bars = [30, 44, 26, 52, 38, 60, 46];
  return (
    <>
      <rect width={W} height={H} fill={c.graphiteSoft} />
      <rect x={0} y={0} width={80} height={H} fill={c.graphite} />
      <rect x={24} y={110} width={14} height={14} fill={c.lime} />
      {[150, 172, 194, 216].map((y) => (
        <line key={y} x1={24} y1={y} x2={56} y2={y} stroke={c.steelDark} />
      ))}
      <Label x={104} y={124} fill={c.warmWhite}>
        STOCKFLOW
      </Label>
      {[104, 196, 288].map((x, i) => (
        <g key={x}>
          <rect x={x} y={142} width={84} height={52} fill={c.graphite} />
          <line x1={x + 12} y1={160} x2={x + 44} y2={160} stroke={c.steel} />
          <line
            x1={x + 12}
            y1={178}
            x2={x + (i === 0 ? 60 : 50)}
            y2={178}
            stroke={c.warmWhite}
            strokeWidth={3}
          />
        </g>
      ))}
      {[220, 250, 280, 310].map((y) => (
        <line key={y} x1={104} y1={y} x2={372} y2={y} stroke={c.graphite} />
      ))}
      <path d={chart} fill="none" stroke={c.warmWhite} strokeWidth={1.5} />
      <circle cx={310} cy={225} r={4} fill={c.lime} />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={110 + i * 37}
          y={392 - h}
          width={18}
          height={h}
          fill={i === 5 ? c.lime : c.steelDark}
        />
      ))}
    </>
  );
}

function Monoform() {
  return (
    <>
      <rect width={W} height={H} fill={c.lightSurface} />
      <circle cx={200} cy={250} r={120} fill="none" stroke={c.steel} strokeDasharray="3 6" />
      <line x1={60} y1={330} x2={340} y2={330} stroke={c.steel} strokeDasharray="3 6" />
      <line x1={60} y1={230} x2={340} y2={230} stroke={c.steel} strokeDasharray="3 6" />
      <line x1={200} y1={110} x2={200} y2={390} stroke={c.steel} strokeDasharray="3 6" />
      <path
        d="M 116 330 V 232 A 42 42 0 0 1 200 232 V 330 M 200 232 A 42 42 0 0 1 284 232 V 330"
        fill="none"
        stroke={c.graphite}
        strokeWidth={22}
      />
      <Label x={60} y={376} fill={c.graphite}>
        MONOFORM
      </Label>
      {[c.graphite, c.steel, c.lime].map((fill, i) => (
        <rect key={fill} x={292 + i * 18} y={364} width={14} height={14} fill={fill} />
      ))}
    </>
  );
}

function NeonLab() {
  const dots = [];
  for (let col = 0; col < 17; col++) {
    for (let row = 0; row < 17; row++) {
      const x = 24 + col * 22;
      const y = 74 + row * 22;
      const d = Math.hypot(x - 200, y - 250) / 165;
      const r = Math.max(0, (1 - d) * 7.5);
      const underLabel = x < 190 && y < 140; // lascia libera l'etichetta in alto
      if (r > 0.4 && !underLabel) dots.push({ x, y, r });
    }
  }
  return (
    <>
      <rect width={W} height={H} fill={c.graphite} />
      {dots.map(({ x, y, r }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={c.warmWhite} />
      ))}
      <circle cx={200} cy={250} r={132} fill="none" stroke={c.lime} strokeWidth={1.5} />
      <Label x={40} y={122} fill={c.warmWhite}>
        NEON LAB
      </Label>
      <line x1={40} y1={384} x2={120} y2={384} stroke={c.steel} />
    </>
  );
}

const artworks = {
  "moda-district": ModaDistrict,
  stockflow: Stockflow,
  monoform: Monoform,
  "neon-lab": NeonLab,
} as const;

export function ConceptArtwork({ slug, className }: { slug: string; className?: string }) {
  const Artwork = artworks[slug as keyof typeof artworks] ?? ModaDistrict;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn("block size-full", className)}
    >
      <Artwork />
    </svg>
  );
}
