import { cn } from "@/lib/cn";

/**
 * Glifi astratti delle cinque aree (400×400). Un solo elemento Lime ciascuno.
 * Usano i token semantici: si adattano al tema della sezione. Puramente decorativi.
 */

const line = "stroke-line-strong";
const faint = "stroke-line";

function DigitalExperience() {
  // Finestre sovrapposte: interfacce che prendono forma.
  return (
    <>
      <rect x={70} y={70} width={210} height={150} className={faint} />
      <rect x={100} y={110} width={210} height={150} className={faint} />
      <rect x={130} y={150} width={210} height={170} className={cn(line, "fill-canvas")} />
      <line x1={130} y1={176} x2={340} y2={176} className={line} />
      {[146, 158, 170].map((cx) => (
        <circle key={cx} cx={cx} cy={163} r={3} className="fill-ink-muted" />
      ))}
      <rect x={152} y={196} width={92} height={56} className={faint} />
      <line x1={260} y1={202} x2={318} y2={202} className={line} />
      <line x1={260} y1={218} x2={306} y2={218} className={faint} />
      <line x1={260} y1={234} x2={312} y2={234} className={faint} />
      <rect x={152} y={272} width={58} height={22} className="fill-lime" />
    </>
  );
}

function BusinessAutomation() {
  // Nodi e connessioni ortogonali che confluiscono in un pannello.
  const nodes = [
    { x: 90, y: 110 },
    { x: 90, y: 200 },
    { x: 90, y: 290 },
  ];
  return (
    <>
      {nodes.map((node, i) => (
        <g key={node.y}>
          <circle
            cx={node.x}
            cy={node.y}
            r={16}
            className={cn(line, i === 1 && "fill-lime stroke-none")}
          />
          <path d={`M ${node.x + 16} ${node.y} H 180 V 200 H 214`} className={line} />
        </g>
      ))}
      <rect x={214} y={140} width={120} height={120} className={line} />
      <line x1={232} y1={232} x2={232} y2={210} className={line} />
      <line x1={256} y1={232} x2={256} y2={190} className={line} />
      <line x1={280} y1={232} x2={280} y2={200} className={line} />
      <line x1={304} y1={232} x2={304} y2={170} className={line} />
      <line x1={226} y1={160} x2={290} y2={160} className={faint} />
    </>
  );
}

function AiCreative() {
  // Campo di punti modulato: una forma che emerge dai dati.
  const dots = [];
  for (let col = 0; col < 11; col++) {
    for (let row = 0; row < 11; row++) {
      const x = 70 + col * 26;
      const y = 70 + row * 26;
      const d = Math.hypot(x - 230, y - 175) / 170;
      const r = Math.max(0.8, 7 * (1 - d) + Math.sin(col * 0.9 + row * 0.6) * 1.2);
      dots.push({ x, y, r, accent: col === 6 && row === 4 });
    }
  }
  return (
    <>
      {dots.map(({ x, y, r, accent }) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r={accent ? 9 : r}
          className={accent ? "fill-lime" : "fill-ink-muted"}
        />
      ))}
    </>
  );
}

function BrandDesign() {
  // Costruzione geometrica di un segno: cerchio, quadrato, guide.
  return (
    <>
      <circle cx={200} cy={200} r={120} className={faint} strokeDasharray="4 6" />
      <line x1={60} y1={200} x2={340} y2={200} className={faint} />
      <line x1={200} y1={60} x2={200} y2={340} className={faint} />
      <line x1={115} y1={115} x2={285} y2={285} className={faint} strokeDasharray="4 6" />
      <rect x={130} y={130} width={140} height={140} className={line} />
      <circle cx={200} cy={200} r={70} className={line} />
      <rect x={256} y={256} width={28} height={28} className="fill-lime" />
    </>
  );
}

function DigitalGrowth() {
  // Andamento a gradini con proiezione tratteggiata: crescita continua.
  const points = [
    [70, 300],
    [130, 300],
    [130, 255],
    [190, 255],
    [190, 215],
    [250, 215],
    [250, 160],
    [300, 160],
  ];
  const d = points.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
  return (
    <>
      {[100, 160, 220, 280].map((y) => (
        <line key={y} x1={60} y1={y} x2={340} y2={y} className={faint} />
      ))}
      <line x1={60} y1={330} x2={340} y2={330} className={line} />
      <path d={d} className={line} strokeWidth={2} />
      <path d="M 300 160 L 340 100" className={line} strokeDasharray="4 6" />
      {points
        .filter((_, i) => i % 2 === 1)
        .map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={4} className="fill-ink" />
        ))}
      <rect x={292} y={152} width={16} height={16} className="fill-lime" />
    </>
  );
}

const glyphs = {
  "digital-experience": DigitalExperience,
  "business-automation": BusinessAutomation,
  "ai-creative": AiCreative,
  "brand-design": BrandDesign,
  "digital-growth": DigitalGrowth,
} as const;

export type ServiceGlyphName = keyof typeof glyphs;

export function ServiceGlyph({ slug, className }: { slug: string; className?: string }) {
  const Glyph = glyphs[slug as ServiceGlyphName] ?? DigitalExperience;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      fill="none"
      strokeWidth={1}
      className={cn("block size-full", className)}
    >
      <Glyph />
    </svg>
  );
}
