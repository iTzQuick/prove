import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Tavole visive dei case study: interfacce, flussi e applicazioni dei concept dimostrativi,
 * disegnate in SVG con la palette approvata. Nessun numero nelle interfacce: valori e
 * quantità sono rappresentati da barre e linee, per non suggerire dati o risultati reali.
 */

const c = {
  graphite: "#0F1116",
  soft: "#1E222A",
  line: "#2A2C30",
  warm: "#F4F2ED",
  light: "#E9E7E2",
  lightLine: "#D4D3CF",
  steel: "#8A9099",
  steelDark: "#53575E",
  lime: "#D8FF43",
};

type TextProps = {
  x: number;
  y: number;
  size?: number;
  fill?: string;
  display?: boolean;
  spacing?: number;
  weight?: number;
  anchor?: "start" | "middle" | "end";
  children: ReactNode;
};

function T({
  x,
  y,
  size = 13,
  fill = c.warm,
  display,
  spacing,
  weight,
  anchor,
  children,
}: TextProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={fill}
      letterSpacing={spacing}
      fontWeight={weight}
      textAnchor={anchor}
      className={display ? "font-display" : "font-sans"}
    >
      {children}
    </text>
  );
}

/** Barra "segnaposto di testo/valore". */
function Bar({
  x,
  y,
  w,
  h = 6,
  fill = c.steelDark,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  fill?: string;
}) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} />;
}

/** Cornice di finestra del browser. */
function Browser({
  x,
  y,
  w,
  h,
  fill,
  bar,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  bar: string;
}) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      <rect x={x} y={y} width={w} height={34} fill={bar} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 20 + i * 14} cy={y + 17} r={4} fill={c.steelDark} />
      ))}
    </>
  );
}

/** Campo di punti radiale (motivo NEON LAB). */
function Orb({
  cx,
  cy,
  radius,
  step,
  maxR,
  clip,
}: {
  cx: number;
  cy: number;
  radius: number;
  step: number;
  maxR: number;
  clip?: string;
}) {
  const dots = [];
  const n = Math.ceil((radius * 1.3) / step);
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = cx + i * step;
      const y = cy + j * step;
      const d = Math.hypot(x - cx, y - cy) / radius;
      const r = Math.max(0, (1 - d) * maxR);
      if (r > 0.35) dots.push(<circle key={`${i}-${j}`} cx={x} cy={y} r={r} fill={c.warm} />);
    }
  }
  return <g clipPath={clip}>{dots}</g>;
}

/* ── STOCKFLOW ──────────────────────────────────────────────────────────────────────────── */

function StockflowDashboard() {
  const nav = ["Dashboard", "Giacenze", "Ordini", "Riordini", "Report"];
  const tiles = ["Sotto soglia", "Da evadere", "In arrivo", "Movimenti"];
  return (
    <svg viewBox="0 0 1200 720">
      <rect width={1200} height={720} fill={c.graphite} />
      <Browser x={40} y={40} w={1120} h={640} fill={c.soft} bar={c.graphite} />
      <rect x={40} y={74} width={200} height={606} fill={c.graphite} />
      <rect x={64} y={100} width={14} height={14} fill={c.lime} />
      <T x={88} y={112} display weight={600} spacing={2}>
        STOCKFLOW
      </T>
      {nav.map((label, i) => (
        <g key={label}>
          {i === 0 ? <rect x={40} y={150 + i * 40} width={3} height={28} fill={c.lime} /> : null}
          <T x={64} y={169 + i * 40} size={14} fill={i === 0 ? c.warm : c.steel}>
            {label}
          </T>
        </g>
      ))}
      <T x={272} y={124} size={26} display weight={500}>
        Dashboard
      </T>
      <rect x={880} y={102} width={248} height={32} fill="none" stroke={c.line} />
      <Bar x={896} y={115} w={90} />
      {tiles.map((label, i) => (
        <g key={label}>
          <rect x={272 + i * 216} y={160} width={200} height={104} fill={c.graphite} />
          <T x={292 + i * 216} y={190} size={12} fill={c.steel} spacing={1}>
            {label.toUpperCase()}
          </T>
          <Bar x={292 + i * 216} y={214} w={[64, 88, 52, 104][i] ?? 64} h={22} fill={c.warm} />
          <Bar x={292 + i * 216} y={246} w={120} h={3} fill={c.line} />
          <Bar
            x={292 + i * 216}
            y={246}
            w={[30, 80, 54, 96][i] ?? 40}
            h={3}
            fill={i === 0 ? c.lime : c.steel}
          />
        </g>
      ))}
      <rect x={272} y={288} width={560} height={360} fill={c.graphite} />
      <T x={292} y={320} size={14} display>
        Movimenti di magazzino
      </T>
      {[380, 440, 500, 560].map((y) => (
        <line key={y} x1={292} y1={y} x2={812} y2={y} stroke={c.line} />
      ))}
      <path
        d="M 292 560 L 360 520 L 430 535 L 500 470 L 570 485 L 640 430 L 710 445 L 812 390"
        fill="none"
        stroke={c.warm}
        strokeWidth={2}
      />
      <path
        d="M 292 600 L 360 590 L 430 595 L 500 570 L 570 580 L 640 560 L 710 565 L 812 545"
        fill="none"
        stroke={c.steelDark}
        strokeWidth={2}
      />
      <rect x={856} y={288} width={272} height={360} fill={c.graphite} />
      <T x={876} y={320} size={14} display>
        Proposte di riordino
      </T>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <line x1={876} y1={348 + i * 72} x2={1108} y2={348 + i * 72} stroke={c.line} />
          <Bar x={876} y={366 + i * 72} w={[120, 96, 132, 108][i] ?? 100} fill={c.warm} />
          <Bar x={876} y={382 + i * 72} w={70} />
          <rect
            x={1036}
            y={362 + i * 72}
            width={72}
            height={26}
            fill={i === 0 ? c.lime : "none"}
            stroke={i === 0 ? "none" : c.steelDark}
          />
          <T
            x={1072}
            y={379 + i * 72}
            size={11}
            anchor="middle"
            fill={i === 0 ? c.graphite : c.steel}
          >
            Conferma
          </T>
        </g>
      ))}
    </svg>
  );
}

function StockflowFlow() {
  const steps: [string, string][] = [
    ["Giacenza", "sotto soglia"],
    ["Proposta di", "riordino"],
    ["Conferma", ""],
    ["Ordine al", "fornitore"],
    ["Giacenze", "aggiornate"],
  ];
  const w = 184;
  const gap = 44;
  const x0 = (1200 - steps.length * w - (steps.length - 1) * gap) / 2;
  return (
    <svg viewBox="0 0 1200 520">
      <rect width={1200} height={520} fill={c.graphite} />
      <T x={60} y={80} size={15} fill={c.steel} spacing={2}>
        FLUSSO AUTOMATICO DI RIORDINO
      </T>
      {steps.map(([line1, line2], i) => {
        const x = x0 + i * (w + gap);
        const human = i === 2;
        return (
          <g key={line1}>
            <rect
              x={x}
              y={190}
              width={w}
              height={120}
              fill={human ? c.lime : c.soft}
              stroke={human ? "none" : c.line}
            />
            <T x={x + 18} y={224} size={14} fill={human ? c.graphite : c.steel}>
              {String(i + 1).padStart(2, "0")}
            </T>
            <T x={x + 18} y={264} size={18} display weight={500} fill={human ? c.graphite : c.warm}>
              {line1}
            </T>
            <T x={x + 18} y={288} size={18} display weight={500} fill={human ? c.graphite : c.warm}>
              {line2}
            </T>
            {i < steps.length - 1 ? (
              <g>
                <line x1={x + w} y1={250} x2={x + w + gap - 8} y2={250} stroke={c.steel} />
                <path
                  d={`M ${x + w + gap - 14} 244 L ${x + w + gap - 6} 250 L ${x + w + gap - 14} 256`}
                  fill="none"
                  stroke={c.steel}
                />
              </g>
            ) : null}
          </g>
        );
      })}
      <path
        d={`M ${x0 + 4 * (w + gap) + w / 2} 310 V 400 H ${x0 + w / 2} V 318`}
        fill="none"
        stroke={c.steelDark}
        strokeDasharray="4 6"
      />
      <path
        d={`M ${x0 + w / 2 - 6} 326 L ${x0 + w / 2} 316 L ${x0 + w / 2 + 6} 326`}
        fill="none"
        stroke={c.steelDark}
      />
      <T x={600} y={440} size={17} fill={c.steel} anchor="middle">
        Il controllo resta umano: il sistema propone, il responsabile conferma.
      </T>
    </svg>
  );
}

function StockflowTablet() {
  return (
    <svg viewBox="0 0 800 640">
      <rect width={800} height={640} fill={c.graphite} />
      <rect x={110} y={60} width={580} height={520} rx={28} fill={c.soft} stroke={c.line} />
      <rect x={140} y={90} width={520} height={460} fill={c.graphite} />
      <T x={164} y={130} size={22} display weight={500}>
        Prelievi di oggi
      </T>
      {[0, 1, 2, 3].map((i) => {
        const done = i < 2;
        return (
          <g key={i}>
            <line x1={164} y1={156 + i * 72} x2={636} y2={156 + i * 72} stroke={c.line} />
            <rect
              x={164}
              y={180 + i * 72}
              width={24}
              height={24}
              fill={done ? c.steelDark : "none"}
              stroke={c.steel}
            />
            {done ? (
              <path
                d={`M 169 ${192 + i * 72} l 5 5 l 9 -10`}
                fill="none"
                stroke={c.warm}
                strokeWidth={2}
              />
            ) : null}
            <Bar
              x={206}
              y={184 + i * 72}
              w={[150, 120, 170, 140, 110][i] ?? 120}
              fill={done ? c.steelDark : c.warm}
            />
            <Bar x={206} y={198 + i * 72} w={80} />
            <rect
              x={556}
              y={178 + i * 72}
              width={80}
              height={28}
              fill="none"
              stroke={c.steelDark}
            />
          </g>
        );
      })}
      <rect x={164} y={500} width={472} height={36} fill={c.lime} />
      <T x={400} y={523} size={14} anchor="middle" fill={c.graphite} weight={600}>
        Conferma prelievo
      </T>
    </svg>
  );
}

/* ── MODA DISTRICT ──────────────────────────────────────────────────────────────────────── */

function ModaHome() {
  const arch = (x: number, y: number, w: number, h: number) =>
    `M ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V ${y + h} H ${x} Z`;
  return (
    <svg viewBox="0 0 1200 760">
      <rect width={1200} height={760} fill={c.light} />
      <Browser x={40} y={40} w={1120} h={680} fill={c.warm} bar={c.lightLine} />
      <T x={80} y={118} size={16} display spacing={6} fill={c.graphite}>
        MODA DISTRICT
      </T>
      {["Boutique", "Collezioni", "Storie"].map((label, i) => (
        <T key={label} x={720 + i * 110} y={117} size={14} fill={c.steelDark}>
          {label}
        </T>
      ))}
      <rect x={1080} y={102} width={20} height={20} fill="none" stroke={c.graphite} />
      <rect x={1094} y={98} width={10} height={10} fill={c.lime} />
      <line x1={80} y1={146} x2={1120} y2={146} stroke={c.lightLine} />
      <rect x={80} y={176} width={560} height={330} fill={c.graphite} />
      <path d={arch(150, 210, 150, 296)} fill={c.soft} />
      <path d={arch(330, 210, 150, 296)} fill={c.steel} />
      <circle cx={225} cy={360} r={40} fill="none" stroke={c.steel} />
      <T x={690} y={250} size={46} display weight={500} fill={c.graphite}>
        Il quartiere,
      </T>
      <T x={690} y={304} size={46} display weight={500} fill={c.graphite}>
        online.
      </T>
      <Bar x={690} y={340} w={330} h={6} fill={c.steel} />
      <Bar x={690} y={356} w={280} h={6} fill={c.steel} />
      <rect x={690} y={392} width={170} height={44} fill={c.graphite} />
      <T x={775} y={420} size={14} anchor="middle" fill={c.warm}>
        Scopri le boutique
      </T>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect
            x={80 + i * 354}
            y={540}
            width={330}
            height={120}
            fill={i === 1 ? c.soft : c.lightLine}
          />
          <Bar x={80 + i * 354} y={676} w={140} h={7} fill={c.graphite} />
          <Bar x={80 + i * 354} y={692} w={90} h={5} fill={c.steel} />
        </g>
      ))}
    </svg>
  );
}

function ModaProduct() {
  return (
    <svg viewBox="0 0 1200 760">
      <rect width={1200} height={760} fill={c.light} />
      <Browser x={40} y={40} w={780} h={680} fill={c.warm} bar={c.lightLine} />
      <rect x={80} y={100} width={360} height={460} fill={c.graphite} />
      <path d="M 170 520 L 170 260 A 90 90 0 0 1 350 260 L 350 520 Z" fill={c.steel} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={80 + i * 124}
          y={576}
          width={112}
          height={112}
          fill={i === 0 ? c.soft : c.lightLine}
        />
      ))}
      <T x={480} y={128} size={12} fill={c.steelDark} spacing={2}>
        BOUTIQUE
      </T>
      <Bar x={480} y={150} w={240} h={14} fill={c.graphite} />
      <Bar x={480} y={176} w={160} h={14} fill={c.graphite} />
      <Bar x={480} y={214} w={70} h={10} fill={c.steelDark} />
      <T x={480} y={268} size={12} fill={c.steelDark} spacing={2}>
        TAGLIA
      </T>
      {["S", "M", "L", "XL"].map((size, i) => (
        <g key={size}>
          <rect
            x={480 + i * 58}
            y={282}
            width={48}
            height={40}
            fill={i === 1 ? c.graphite : "none"}
            stroke={c.graphite}
          />
          <T
            x={504 + i * 58}
            y={307}
            size={14}
            anchor="middle"
            fill={i === 1 ? c.warm : c.graphite}
          >
            {size}
          </T>
        </g>
      ))}
      <rect x={480} y={352} width={300} height={48} fill={c.graphite} />
      <T x={630} y={382} size={14} anchor="middle" fill={c.warm}>
        Aggiungi al carrello
      </T>
      {[430, 446, 462].map((y, i) => (
        <Bar key={y} x={480} y={y} w={[290, 260, 220][i] ?? 200} h={5} fill={c.steel} />
      ))}
      <rect x={880} y={90} width={260} height={560} rx={30} fill={c.graphite} />
      <rect x={898} y={118} width={224} height={504} fill={c.warm} />
      <T x={914} y={150} size={16} display weight={500} fill={c.graphite}>
        Carrello
      </T>
      {[0, 1].map((i) => (
        <g key={i}>
          <line x1={914} y1={172 + i * 120} x2={1106} y2={172 + i * 120} stroke={c.lightLine} />
          <rect
            x={914}
            y={188 + i * 120}
            width={64}
            height={84}
            fill={i === 0 ? c.soft : c.steel}
          />
          <T x={992} y={204 + i * 120} size={10} fill={c.steelDark} spacing={1}>
            {i === 0 ? "BOUTIQUE A" : "BOUTIQUE B"}
          </T>
          <Bar x={992} y={216 + i * 120} w={100} h={7} fill={c.graphite} />
          <Bar x={992} y={232 + i * 120} w={60} h={5} fill={c.steel} />
        </g>
      ))}
      <line x1={914} y1={420} x2={1106} y2={420} stroke={c.lightLine} />
      <Bar x={914} y={444} w={120} h={6} fill={c.steel} />
      <Bar x={914} y={460} w={90} h={6} fill={c.steel} />
      <rect x={914} y={560} width={192} height={44} fill={c.lime} />
      <T x={1010} y={588} size={13} anchor="middle" fill={c.graphite} weight={600}>
        Vai al pagamento
      </T>
    </svg>
  );
}

/* ── MONOFORM ───────────────────────────────────────────────────────────────────────────── */

function Monogram({
  x,
  y,
  s,
  color,
  weight = 22,
}: {
  x: number;
  y: number;
  s: number;
  color: string;
  weight?: number;
}) {
  // Due archi uguali: la M di MONOFORM. Box di riferimento 168×98 (scalato di s).
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M 0 98 V 42 A 42 42 0 0 1 84 42 V 98 M 84 42 A 42 42 0 0 1 168 42 V 98"
      fill="none"
      stroke={color}
      strokeWidth={weight / s}
    />
  );
}

function MonoformConstruction() {
  return (
    <svg viewBox="0 0 1200 700">
      <rect width={1200} height={700} fill={c.light} />
      {[120, 220, 320, 420, 520, 620].map((y) => (
        <line key={y} x1={40} y1={y} x2={640} y2={y} stroke={c.lightLine} />
      ))}
      {[100, 200, 300, 400, 500, 600].map((x) => (
        <line key={x} x1={x} y1={60} x2={x} y2={660} stroke={c.lightLine} />
      ))}
      <circle cx={256} cy={320} r={84} fill="none" stroke={c.steel} strokeDasharray="4 6" />
      <circle cx={424} cy={320} r={84} fill="none" stroke={c.steel} strokeDasharray="4 6" />
      <line x1={120} y1={516} x2={560} y2={516} stroke={c.steel} strokeDasharray="4 6" />
      <line x1={120} y1={320} x2={560} y2={320} stroke={c.steel} strokeDasharray="4 6" />
      <Monogram x={172} y={320} s={2} color={c.graphite} weight={40} />
      <T x={172} y={600} size={12} fill={c.steelDark} spacing={2}>
        DUE ARCHI UGUALI · RAGGIO COMUNE · BASE ALLINEATA
      </T>
      <line x1={700} y1={60} x2={700} y2={660} stroke={c.lightLine} />
      <T x={760} y={200} size={54} display spacing={14} weight={500} fill={c.graphite}>
        MONOFORM
      </T>
      <T x={760} y={250} size={12} fill={c.steelDark} spacing={2}>
        LOGOTIPO
      </T>
      <rect
        x={760}
        y={330}
        width={180}
        height={150}
        fill="none"
        stroke={c.steel}
        strokeDasharray="4 6"
      />
      <Monogram x={790} y={366} s={0.72} color={c.graphite} weight={14} />
      <T x={760} y={510} size={12} fill={c.steelDark} spacing={2}>
        AREA DI RISPETTO
      </T>
      {[0.42, 0.26, 0.14].map((s, i) => (
        <Monogram
          key={s}
          x={990 + i * 70}
          y={430 - i * 8}
          s={s}
          color={c.graphite}
          weight={[9, 6, 3.5][i] ?? 4}
        />
      ))}
      <T x={990} y={510} size={12} fill={c.steelDark} spacing={2}>
        DIMENSIONI MINIME
      </T>
      <rect x={760} y={570} width={28} height={28} fill={c.graphite} />
      <rect x={796} y={570} width={28} height={28} fill={c.steel} />
      <rect x={832} y={570} width={14} height={14} fill={c.lime} />
    </svg>
  );
}

function MonoformApplications() {
  return (
    <svg viewBox="0 0 1200 700">
      <rect width={1200} height={700} fill={c.graphite} />
      <g transform="rotate(-6 260 240)">
        <rect x={110} y={150} width={320} height={190} fill={c.warm} />
        <Monogram x={140} y={192} s={0.5} color={c.graphite} weight={8} />
        <Bar x={140} y={292} w={120} h={5} fill={c.graphite} />
        <Bar x={140} y={304} w={80} h={5} fill={c.steel} />
      </g>
      <rect x={150} y={410} width={300} height={200} fill={c.soft} />
      <Monogram x={180} y={450} s={0.5} color={c.warm} weight={8} />
      <T x={180} y={584} size={13} display spacing={6} fill={c.warm}>
        MONOFORM
      </T>
      <path d="M 560 140 H 720 V 400 L 640 440 L 560 400 Z" fill={c.light} />
      <circle cx={640} cy={175} r={10} fill={c.graphite} />
      <Monogram x={598} y={250} s={0.5} color={c.graphite} weight={8} />
      <Bar x={590} y={340} w={100} h={5} fill={c.steelDark} />
      <Bar x={590} y={352} w={70} h={5} fill={c.steel} />
      <rect x={540} y={480} width={240} height={140} fill={c.steelDark} />
      <rect x={560} y={500} width={200} height={100} fill={c.graphite} />
      <Monogram x={618} y={526} s={0.5} color={c.warm} weight={8} />
      <rect x={840} y={120} width={300} height={400} fill={c.warm} />
      <T x={870} y={210} size={84} display weight={500} fill={c.graphite}>
        Aa
      </T>
      <Bar x={870} y={250} w={200} h={7} fill={c.graphite} />
      <Bar x={870} y={266} w={230} h={5} fill={c.steel} />
      <Bar x={870} y={278} w={180} h={5} fill={c.steel} />
      {[c.graphite, c.steel, c.light].map((fill, i) => (
        <rect
          key={fill}
          x={870 + i * 64}
          y={330}
          width={52}
          height={52}
          fill={fill}
          stroke={c.lightLine}
        />
      ))}
      <rect x={870 + 3 * 64} y={344} width={24} height={24} fill={c.lime} />
      <T x={870} y={470} size={12} fill={c.steelDark} spacing={2}>
        PALETTE · TIPOGRAFIA
      </T>
    </svg>
  );
}

/* ── NEON LAB ───────────────────────────────────────────────────────────────────────────── */

function NeonFormats() {
  const frames = [
    { label: "1:1", w: 220, h: 220 },
    { label: "4:5", w: 220, h: 275 },
    { label: "9:16", w: 180, h: 320 },
    { label: "16:9", w: 360, h: 203 },
  ];
  const gap = 40;
  const total = frames.reduce((sum, f) => sum + f.w, 0) + gap * (frames.length - 1);
  const start = (1200 - total) / 2;
  // Ascissa di ogni riquadro, calcolata una volta sola.
  const xs = frames.map(
    (_, i) => start + frames.slice(0, i).reduce((sum, g) => sum + g.w + gap, 0),
  );
  const base = 520;
  return (
    <svg viewBox="0 0 1200 640">
      <rect width={1200} height={640} fill={c.graphite} />
      <defs>
        {frames.map((f, i) => (
          <clipPath key={f.label} id={`neon-frame-${i}`}>
            <rect x={xs[i]} y={base - f.h} width={f.w} height={f.h} />
          </clipPath>
        ))}
      </defs>
      {frames.map((f, i) => {
        const fx = xs[i] ?? start;
        const cx = fx + f.w / 2;
        const cy = base - f.h / 2;
        const radius = Math.min(f.w, f.h) * 0.42;
        return (
          <g key={f.label}>
            <rect x={fx} y={base - f.h} width={f.w} height={f.h} fill={c.soft} />
            <Orb
              cx={cx}
              cy={cy}
              radius={radius}
              step={11}
              maxR={4}
              clip={`url(#neon-frame-${i})`}
            />
            <circle
              cx={cx}
              cy={cy}
              r={radius * 0.82}
              fill="none"
              stroke={c.lime}
              strokeWidth={1.2}
            />
            <T x={fx + 14} y={base - f.h + 24} size={10} display spacing={3}>
              NEON LAB
            </T>
            <T x={fx} y={base + 34} size={12} fill={c.steel} spacing={1}>
              {f.label}
            </T>
          </g>
        );
      })}
      <T x={600} y={96} size={12} fill={c.steel} spacing={2} anchor="middle">
        UN KEY VISUAL, QUATTRO FORMATI
      </T>
    </svg>
  );
}

function NeonStoryboard() {
  const frames = [0, 1, 2, 3];
  return (
    <svg viewBox="0 0 1200 500">
      <rect width={1200} height={500} fill={c.graphite} />
      <defs>
        {frames.map((i) => (
          <clipPath key={i} id={`neon-story-${i}`}>
            <rect x={60 + i * 280} y={90} width={240} height={240} />
          </clipPath>
        ))}
      </defs>
      {frames.map((i) => {
        const fx = 60 + i * 280;
        const cx = fx + 120;
        const cy = 210;
        return (
          <g key={i}>
            <rect x={fx} y={90} width={240} height={240} fill={c.soft} />
            {i === 0
              ? [...Array(28)].map((_, k) => (
                  <circle
                    key={k}
                    cx={fx + 20 + ((k * 53) % 200)}
                    cy={110 + ((k * 37) % 200)}
                    r={1.5 + (k % 3)}
                    fill={c.warm}
                  />
                ))
              : null}
            {i === 1 ? (
              <Orb cx={cx} cy={cy} radius={70} step={12} maxR={3} clip={`url(#neon-story-${i})`} />
            ) : null}
            {i === 2 ? (
              <>
                <Orb
                  cx={cx}
                  cy={cy}
                  radius={100}
                  step={11}
                  maxR={4.5}
                  clip={`url(#neon-story-${i})`}
                />
                <circle cx={cx} cy={cy} r={86} fill="none" stroke={c.lime} strokeWidth={1.2} />
              </>
            ) : null}
            {i === 3 ? (
              <>
                <circle cx={cx} cy={cy} r={86} fill="none" stroke={c.lime} strokeWidth={1.2} />
                <T x={cx} y={cy + 6} size={22} display spacing={6} anchor="middle">
                  NEON LAB
                </T>
              </>
            ) : null}
            <T x={fx} y={360} size={12} fill={c.steel} spacing={1}>
              {`0${i + 1}`}
            </T>
          </g>
        );
      })}
      <line x1={60} y1={420} x2={1140} y2={420} stroke={c.line} strokeWidth={4} />
      <line x1={60} y1={420} x2={780} y2={420} stroke={c.steel} strokeWidth={4} />
      <rect x={774} y={410} width={12} height={20} fill={c.lime} />
    </svg>
  );
}

/* ── Registro ───────────────────────────────────────────────────────────────────────────── */

export type CaseStudyBoard = {
  id: string;
  caption: string;
  /** wide: tavola a tutta larghezza; altrimenti metà colonna. */
  wide?: boolean;
  Board: () => ReactNode;
};

export const caseStudyBoards: Record<string, CaseStudyBoard[]> = {
  stockflow: [
    {
      id: "dashboard",
      caption: "Dashboard di sintesi: giacenze, ordini e proposte di riordino in un'unica vista.",
      wide: true,
      Board: StockflowDashboard,
    },
    {
      id: "flusso",
      caption: "Flusso di riordino: il sistema propone, il responsabile conferma.",
      wide: true,
      Board: StockflowFlow,
    },
    {
      id: "tablet",
      caption: "Vista operativa da tablet per il magazzino, con azioni grandi e chiare.",
      Board: StockflowTablet,
    },
  ],
  "moda-district": [
    {
      id: "home",
      caption: "Home editoriale: il distretto raccontato come una rivista.",
      wide: true,
      Board: ModaHome,
    },
    {
      id: "prodotto",
      caption: "Scheda prodotto e carrello unico, con la boutique di provenienza sempre visibile.",
      wide: true,
      Board: ModaProduct,
    },
  ],
  monoform: [
    {
      id: "costruzione",
      caption: "Costruzione del monogramma, logotipo, area di rispetto e dimensioni minime.",
      wide: true,
      Board: MonoformConstruction,
    },
    {
      id: "applicazioni",
      caption: "Applicazioni: biglietto da visita, etichetta, insegna, palette e tipografia.",
      wide: true,
      Board: MonoformApplications,
    },
  ],
  "neon-lab": [
    {
      id: "formati",
      caption: "Il key visual declinato nei formati principali senza perdere composizione.",
      wide: true,
      Board: NeonFormats,
    },
    {
      id: "storyboard",
      caption: "Storyboard di un video breve: i punti si raccolgono fino a formare il segno.",
      wide: true,
      Board: NeonStoryboard,
    },
  ],
};

/** Contenitore delle tavole: SVG decorativo, il significato è nella didascalia. */
export function BoardFrame({ board, className }: { board: CaseStudyBoard; className?: string }) {
  const { Board } = board;
  return (
    <figure className={cn("w-full", className)}>
      <div
        aria-hidden="true"
        className="overflow-hidden rounded-xs border border-line [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
      >
        <Board />
      </div>
      <figcaption className="mt-4 max-w-prose text-small text-ink-muted">
        {board.caption}
      </figcaption>
    </figure>
  );
}
