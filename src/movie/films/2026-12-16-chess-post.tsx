import React from "react";
import { interpolate, random } from "remotion";
import { Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { GROUND, Sky } from "../sets";

// Places and props for "The Chess Board of Plum Square".
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;

// ------------------------------------------------------------ the board
// A low oblique board: rank 0 is the front (white, nearest the camera), rank 7 the back.
const WID = (k: number) => 196 - k * 11;
const px = (f: number, r: number) => 1200 + (f - 3.5) * WID(r);
const py = (r: number) => G + 250 - r * 100;
const ps = (r: number) => 1.12 - r * 0.065;
const depthOf = (y: number) => Math.min(1.25, Math.max(0.55, ps((G + 250 - y) / 100) / 1.12));
const PIP_S = 1.5;

type Kind = "P" | "R" | "N" | "B" | "Q" | "K";
type P = { id: string; kind: Kind; white: boolean; f: number; r: number };
const BACK: Kind[] = ["R", "N", "B", "Q", "K", "B", "N", "R"];
const START: P[] = [];
BACK.forEach((k, f) => {
  START.push({ id: `w${k}${f}`, kind: k, white: true, f, r: 0 });
  START.push({ id: `wP${f}`, kind: "P", white: true, f, r: 1 });
  START.push({ id: `bP${f}`, kind: "P", white: false, f, r: 6 });
  START.push({ id: `b${k}${f}`, kind: k, white: false, f, r: 7 });
});
// The twelve postcards: one move each.
const MOVES: { id: string; to: [number, number]; cap?: string }[] = [
  { id: "wP4", to: [4, 3] },
  { id: "bP4", to: [4, 4] },
  { id: "wN6", to: [5, 2] },
  { id: "bN1", to: [2, 5] },
  { id: "wB5", to: [2, 3] },
  { id: "bN6", to: [5, 5] },
  { id: "wP3", to: [3, 3] },
  { id: "bP3", to: [3, 5] },
  { id: "wN6", to: [4, 4], cap: "bP4" },
  { id: "bN1", to: [4, 4], cap: "wN6" },
  { id: "wP2", to: [2, 2] },
  { id: "bN6", to: [3, 4] },
];

type Pc = P & { fx: number; fr: number; lift: number; out: number };
// The position after k moves (k may be fractional: the next move is in the air).
const stateAt = (k: number): Pc[] => {
  const whole = Math.floor(k);
  const frac = k - whole;
  const live = new Map<string, Pc>(START.map((p) => [p.id, { ...p, fx: p.f, fr: p.r, lift: 0, out: 0 }]));
  for (let i = 0; i < Math.min(whole, MOVES.length); i++) {
    const m = MOVES[i];
    if (m.cap) live.delete(m.cap);
    const p = live.get(m.id)!;
    p.f = m.to[0];
    p.r = m.to[1];
    p.fx = p.f;
    p.fr = p.r;
  }
  if (whole < MOVES.length && frac > 0) {
    const m = MOVES[whole];
    const p = live.get(m.id)!;
    const q = frac * frac * (3 - 2 * frac);
    p.fx = p.f + (m.to[0] - p.f) * q;
    p.fr = p.r + (m.to[1] - p.r) * q;
    p.lift = Math.sin(frac * Math.PI) * 70;
    if (m.cap) {
      const t = live.get(m.cap)!;
      t.out = Math.max(0, (frac - 0.45) / 0.55);
    }
  }
  return [...live.values()];
};
const sq = (id: string, k = 12) => {
  const p = stateAt(k).find((q) => q.id === id)!;
  return { x: px(p.f, p.r), y: py(p.r), s: ps(p.r) };
};

const WOOD_W = "#fff3d6";
const WOOD_B = "#5a2f63";
const Shape: React.FC<{ kind: Kind; fill: string }> = ({ kind, fill }) => {
  const sw = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const };
  const base = (
    <>
      <ellipse cx={0} cy={-8} rx={56} ry={14} fill={fill} {...sw} />
      <path d="M-48,-8 Q-48,-34 -28,-40 L28,-40 Q48,-34 48,-8 Z" fill={fill} {...sw} />
    </>
  );
  const shine = <path d="M-20,-60 Q-24,-110 -16,-140" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.35} fill="none" />;
  switch (kind) {
    case "P":
      return (
        <g>
          {base}
          <path d="M-22,-40 Q-12,-100 -16,-126 L16,-126 Q12,-100 22,-40 Z" fill={fill} {...sw} />
          <ellipse cx={0} cy={-128} rx={32} ry={10} fill={fill} {...sw} />
          <circle cx={0} cy={-160} r={34} fill={fill} {...sw} />
          {shine}
        </g>
      );
    case "R":
      return (
        <g>
          {base}
          <path d="M-42,-40 L-34,-186 L34,-186 L42,-40 Z" fill={fill} {...sw} />
          <path d="M-52,-186 L-52,-236 L-30,-236 L-30,-212 L-12,-212 L-12,-236 L12,-236 L12,-212 L30,-212 L30,-236 L52,-236 L52,-186 Z" fill={fill} {...sw} />
          {shine}
        </g>
      );
    case "N":
      return (
        <g>
          {base}
          <path d="M-46,-40 Q-44,-120 -8,-158 Q-40,-172 -54,-204 L-30,-220 Q-8,-262 30,-248 Q62,-228 56,-160 Q52,-96 46,-40 Z" fill={fill} {...sw} />
          <path d="M14,-246 L24,-276 L38,-244 Z" fill={fill} {...sw} />
          <circle cx={14} cy={-208} r={8} fill={INK} />
          <path d="M32,-240 Q52,-196 36,-130 M20,-236 Q40,-196 26,-140" stroke={INK} strokeWidth={5} fill="none" opacity={0.5} />
          {shine}
        </g>
      );
    case "B":
      return (
        <g>
          {base}
          <path d="M-34,-40 Q-56,-120 -28,-200 Q-10,-240 0,-276 Q10,-240 28,-200 Q56,-120 34,-40 Z" fill={fill} {...sw} />
          <circle cx={0} cy={-284} r={15} fill={fill} {...sw} />
          <path d="M-12,-200 L16,-228" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          {shine}
        </g>
      );
    case "Q":
      return (
        <g>
          {base}
          <path d="M-42,-40 Q-66,-130 -36,-224 L36,-224 Q66,-130 42,-40 Z" fill={fill} {...sw} />
          <path d="M-46,-224 L-52,-276 L-26,-250 L0,-292 L26,-250 L52,-276 L46,-224 Z" fill={fill} {...sw} />
          <circle cx={0} cy={-300} r={14} fill={fill} {...sw} />
          {shine}
        </g>
      );
    default:
      return (
        <g>
          {base}
          <path d="M-42,-40 Q-66,-130 -36,-232 L36,-232 Q66,-130 42,-40 Z" fill={fill} {...sw} />
          <path d="M-40,-232 L40,-232 L30,-268 L-30,-268 Z" fill={fill} {...sw} />
          <rect x={-8} y={-336} width={16} height={72} rx={4} fill={fill} {...sw} />
          <rect x={-26} y={-312} width={52} height={16} rx={4} fill={fill} {...sw} />
          {shine}
        </g>
      );
  }
};

// One piece standing (or lying, fall 0..1) at board square (fx, fr).
const scat = (i: number) => ({ sign: i % 2 ? 1 : -1, rot: 72 + ((i * 37) % 24), dx: ((i * 53) % 140) - 70, dy: ((i * 29) % 36) - 8 });
const pieceNode = (p: Pc, i: number, fall = 0, glow = 0): { y: number; node: React.ReactNode } => {
  const x = px(p.fx, p.fr);
  const y = py(p.fr);
  const s = ps(p.fr);
  const sc = scat(i);
  const outDx = (p.f > 3 ? 1 : -1) * 420 * p.out;
  return {
    y: y + sc.dy * fall + 1,
    node: (
      <g key={p.id} opacity={1 - p.out} transform={`translate(${x + sc.dx * fall + outDx} ${y + sc.dy * fall - p.lift - p.out * 60}) scale(${s})`}>
        <ellipse cx={0} cy={0} rx={62} ry={16} fill="#000" opacity={0.25} />
        <g transform={`rotate(${sc.sign * sc.rot * fall + sc.sign * p.out * 160})`}>
          <Shape kind={p.kind} fill={p.white ? WOOD_W : WOOD_B} />
          {glow > 0 ? <circle cx={0} cy={-130} r={150} fill="#fff3a0" opacity={0.35 * glow} /> : null}
        </g>
      </g>
    ),
  };
};

type Item = { y: number; node: React.ReactNode };
// Pieces and people, back to front.
const stage = (items: (Item | null)[]) => (
  <>
    {(items.filter(Boolean) as Item[])
      .sort((a, b) => a.y - b.y)
      .map((it, i) => (
        <g key={i}>{it.node}</g>
      ))}
  </>
);
const man = (c: Ctx, id: string, x: number, o: WhoOptions = {}): Item => ({ y: o.y ?? G, node: who(c, id, x, o) });
const pipAt = (c: Ctx, x: number, y: number, o: WhoOptions = {}): Item => ({ y, node: who(c, "pip", x, { hat: "🧢", s: PIP_S * depthOf(y), y, ...o }) });

const FALL_FROM = { f: 3, r: 0 };
// piece fall amount for the crash: starts at the queen and spreads outwards.
const crashFall = (t0: number, t: number) => (_p: Pc, i: number) => {
  const p = START[i];
  const d = Math.max(Math.abs(p.f - FALL_FROM.f), p.r - FALL_FROM.r);
  return ease(t, t0 + d * 0.13, t0 + d * 0.13 + 0.38);
};
const pieces = (k: number, fall?: (p: Pc, i: number) => number, glow = 0): Item[] =>
  stateAt(k).map((p) => {
    const i = START.findIndex((q) => q.id === p.id);
    return pieceNode(p, i, fall ? fall(p, i) : 0, glow && p.id === "bN6" ? glow : 0);
  });

const BoardSlab: React.FC = () => {
  const sq4: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const yf = py(r) + 50;
      const yb = py(r) - 50;
      const wf = WID(r - 0.5);
      const wb = WID(r + 0.5);
      const pts = `${1200 + (f - 4) * wf},${yf} ${1200 + (f - 3) * wf},${yf} ${1200 + (f - 3) * wb},${yb} ${1200 + (f - 4) * wb},${yb}`;
      sq4.push(<polygon key={`${f}${r}`} points={pts} fill={(f + r) % 2 ? "#8a6a54" : "#e6d3a8"} stroke={INK} strokeWidth={2} />);
    }
  const fw = WID(-0.5);
  const bw = WID(7.5);
  return (
    <g>
      <polygon points={`${1200 - 4 * fw - 40},${py(0) + 112} ${1200 + 4 * fw + 40},${py(0) + 112} ${1200 + 4 * bw + 40},${py(7) - 80} ${1200 - 4 * bw - 40},${py(7) - 80}`} fill="#5b3a2a" stroke={INK} strokeWidth={8} />
      <polygon points={`${1200 - 4 * fw},${py(0) + 50} ${1200 + 4 * fw},${py(0) + 50} ${1200 + 4 * fw + 40},${py(0) + 112} ${1200 - 4 * fw - 40},${py(0) + 112}`} fill="#3d2519" stroke={INK} strokeWidth={6} />
      {sq4}
    </g>
  );
};

// ------------------------------------------------------------ places
type Season = "spring" | "summer" | "autumn" | "winter";
const CANOPY: Record<Season, [string, string]> = { spring: ["#f7a8c8", "#ffd2e4"], summer: ["#4fae5e", "#7ccf7a"], autumn: ["#e58f2b", "#c9461f"], winter: ["#ffffff", "#dbe8fb"] };
const PlumTree: React.FC<{ x: number; y: number; s?: number; season: Season; frame: number }> = ({ x, y, s = 1, season, frame }) => {
  const [a, b] = CANOPY[season];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-26,0 L-18,-280 Q-60,-330 -120,-350 M18,-280 L26,0 M0,-280 Q40,-340 130,-370 M-4,-260 L-6,-420" fill="none" stroke="#4a2f2a" strokeWidth={30} strokeLinecap="round" />
      {season === "winter" ? (
        <g stroke="#4a2f2a" strokeWidth={10} strokeLinecap="round" fill="none">
          <path d="M-120,-350 L-170,-400 M-120,-350 L-150,-300 M130,-370 L190,-410 M130,-370 L170,-310 M-6,-420 L-30,-480 M-6,-420 L24,-470" />
          {[-150, -60, 40, 140].map((cx, i) => <ellipse key={i} cx={cx} cy={-380 - (i % 2) * 40} rx={70} ry={20} fill="#fff" stroke="none" />)}
        </g>
      ) : (
        <g>
          {[[-130, -360, 120], [0, -440, 140], [130, -370, 120], [-60, -330, 100], [70, -320, 100]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx + Math.sin(frame / 22 + i) * 4} cy={cy} r={r} fill={i % 2 ? a : b} />
          ))}
          {season === "summer" ? [[-120, -330], [60, -400], [150, -330], [-30, -300]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={16} fill="#6a2c70" stroke={INK} strokeWidth={4} />) : null}
        </g>
      )}
    </g>
  );
};

const HOUSES = [
  { x: -140, w: 340, h: 600, c: "#f6c9a0" },
  { x: 230, w: 300, h: 700, c: "#cfe3c6" },
  { x: 560, w: 360, h: 540, c: "#f2b8c6" },
  { x: 950, w: 320, h: 660, c: "#c9d2f3" },
  { x: 1300, w: 340, h: 580, c: "#f8e0a0" },
  { x: 1670, w: 300, h: 700, c: "#e5c9f0" },
  { x: 1990, w: 520, h: 640, c: "#ffcf9c" },
];
const BASE = G - 470; // the back wall of the plaza
const Clock: React.FC<{ x: number; y: number; r: number; min: number; hour: number }> = ({ x, y, r, min, hour }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fff8e7" stroke={INK} strokeWidth={r / 9} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-r * 0.86} x2={0} y2={-r * (i % 3 ? 0.76 : 0.68)} stroke={INK} strokeWidth={r / (i % 3 ? 18 : 10)} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={r / 8} strokeLinecap="round" transform={`rotate(${hour * 30 + min * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={INK} strokeWidth={r / 13} strokeLinecap="round" transform={`rotate(${min * 6})`} />
    <circle r={r / 11} fill={INK} />
  </g>
);

const Plaza: React.FC<{ frame: number; season?: Season; dusk?: boolean; min?: number; snowOn?: boolean }> = ({ frame, season = "summer", dusk, min = 40, snowOn }) => {
  const winter = season === "winter";
  return (
    <>
      <Sky mood={dusk ? "dusk" : "day"} frame={frame} />
      {HOUSES.map((h, k) => (
        <g key={k}>
          <polygon points={`${h.x - 14},${BASE - h.h} ${h.x + h.w / 2},${BASE - h.h - 140} ${h.x + h.w + 14},${BASE - h.h}`} fill={winter ? "#f4f8ff" : "#7a3f6e"} stroke={INK} strokeWidth={8} />
          <rect x={h.x} y={BASE - h.h} width={h.w} height={h.h} fill={h.c} stroke={INK} strokeWidth={8} />
          {[0, 1].map((r) =>
            [0, 1].map((cc) => (
              <rect key={`${r}${cc}`} x={h.x + 50 + cc * (h.w / 2 - 20)} y={BASE - h.h + 70 + r * 170} width={90} height={110} rx={8} fill={dusk && random(`w${k}${r}${cc}`) < 0.6 ? "#ffd773" : "#e2f4fb"} stroke={INK} strokeWidth={6} />
            )),
          )}
          {k === 6 ? (
            <>
              <rect x={h.x + 60} y={BASE - 300} width={400} height={120} rx={18} fill="#7a3e2b" stroke={INK} strokeWidth={6} />
              <text x={h.x + 260} y={BASE - 210} fontSize={82} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
                BAKERY
              </text>
              <Clock x={h.x + 260} y={BASE - h.h + 130} r={74} min={min} hour={3} />
            </>
          ) : (
            <rect x={h.x + h.w / 2 - 45} y={BASE - 200} width={90} height={200} rx={40} fill="#8a4b2f" stroke={INK} strokeWidth={6} />
          )}
        </g>
      ))}
      <PlumTree x={180} y={BASE + 30} s={1.1} season={season} frame={frame} />
      <PlumTree x={1560} y={BASE + 30} s={1.0} season={season} frame={frame} />
      <PlumTree x={-60} y={BASE + 40} s={1.2} season={season} frame={frame} />
      <rect x={-400} y={BASE} width={3200} height={2600} fill={dusk ? "#6d5a72" : "#c9b79c"} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 60 }).map((_, i) => {
        const row = Math.floor(i / 12);
        return <ellipse key={i} cx={(i % 12) * 230 + (row % 2) * 115 - 100} cy={BASE + 70 + row * 130} rx={70 + row * 6} ry={18 + row * 3} fill={dusk ? "#5d4b63" : "#b8a487"} />;
      })}
      {winter || snowOn ? <rect x={-400} y={BASE} width={3200} height={2600} fill="#eef4ff" opacity={0.85} /> : null}
      <BoardSlab />
      {/* bus stop at the right edge */}
      <g transform={`translate(2200 ${G - 40})`}>
        <rect x={-8} y={-300} width={16} height={300} fill="#2d2a3a" stroke={INK} strokeWidth={4} />
        <rect x={-90} y={-380} width={180} height={100} rx={12} fill="#3a7bd5" stroke={INK} strokeWidth={6} />
        <text x={0} y={-304} fontSize={64} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Montserrat">
          BUS
        </text>
      </g>
    </>
  );
};

const Flakes: React.FC<{ frame: number; n?: number }> = ({ frame, n = 90 }) => (
  <g fill="#fff">
    {Array.from({ length: n }).map((_, i) => (
      <circle key={i} cx={random(`fx${i}`) * 2600 - 100 + Math.sin(frame / 20 + i) * 30} cy={((random(`fy${i}`) * 1900 + frame * (4 + (i % 4))) % 1900) - 100} r={5 + (i % 4) * 2} opacity={0.9} />
    ))}
  </g>
);

const Bus: React.FC<{ x: number; frame: number; door?: number; inside?: React.ReactNode; moving?: boolean }> = ({ x, frame, door = 0, inside, moving }) => (
  <g transform={`translate(${x} ${G - 50 + (moving ? Math.sin(frame / 2) * 3 : 0)})`}>
    <rect x={-330} y={-330} width={660} height={290} rx={50} fill="#f2b632" stroke={INK} strokeWidth={9} />
    <rect x={-330} y={-130} width={660} height={34} fill="#d9902f" stroke={INK} strokeWidth={5} />
    {[-250, -120, 10].map((wx) => <rect key={wx} x={wx} y={-290} width={110} height={110} rx={14} fill="#d8f1fa" stroke={INK} strokeWidth={7} />)}
    <rect x={150} y={-300} width={130} height={250} rx={12} fill={door ? "#37414d" : "#d8f1fa"} stroke={INK} strokeWidth={8} />
    {inside}
    <circle cx={-190} cy={-40} r={52} fill="#2d2a3a" stroke={INK} strokeWidth={8} />
    <circle cx={190} cy={-40} r={52} fill="#2d2a3a" stroke={INK} strokeWidth={8} />
    <circle cx={318} cy={-100} r={16} fill="#fff6a8" stroke={INK} strokeWidth={5} />
  </g>
);

const Postcard: React.FC<{ x: number; y: number; s?: number; rot?: number; text?: string; sub?: string }> = ({ x, y, s = 1, rot = 0, text, sub }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-270} y={-180} width={540} height={360} rx={14} fill="#fff8e7" stroke={INK} strokeWidth={8} />
    <rect x={-250} y={-160} width={230} height={170} fill="#9ad0f0" stroke={INK} strokeWidth={5} />
    <polygon points="-250,10 -190,-80 -130,-20 -80,-100 -20,10" fill="#6aa86a" stroke={INK} strokeWidth={4} />
    <rect x={190} y={-160} width={60} height={72} fill="#e8202f" stroke={INK} strokeWidth={4} />
    <path d="M10,-60 H160 M10,-20 H160 M-250,40 H250" stroke={INK} strokeWidth={4} opacity={0.35} />
    {text ? text.split("|").map((line, i) => (
      <text key={i} x={0} y={78 + i * 46} fontSize={40} fontWeight={800} textAnchor="middle" fill="#3a2a1a" fontFamily="Montserrat">
        {line}
      </text>
    )) : null}
    {sub ? (
      <text x={0} y={162} fontSize={34} fontWeight={800} textAnchor="end" transform="translate(240 0)" fill="#7a1f1f" fontFamily="Montserrat">
        {sub}
      </text>
    ) : null}
  </g>
);

// Olu's house at the top of Plum Hill.
const OluHouse: React.FC<{ frame: number; open?: number }> = ({ frame, open = 0 }) => (
  <>
    <Sky mood="day" frame={frame} />
    <rect x={-400} y={G - 40} width={3200} height={1000} fill="#8cc084" stroke={INK} strokeWidth={6} />
    <path d="M-400,G Q1200,G-120 2800,G" fill="none" />
    <PlumTree x={500} y={G} s={1.3} season="spring" frame={frame} />
    <g>
      <polygon points={`860,${G - 700} 1330,${G - 960} 1800,${G - 700}`} fill="#7a3f6e" stroke={INK} strokeWidth={9} />
      <rect x={880} y={G - 700} width={900} height={700} fill="#f1d6a0" stroke={INK} strokeWidth={9} />
      <rect x={950} y={G - 560} width={170} height={170} fill="#e2f4fb" stroke={INK} strokeWidth={7} />
      <rect x={1540} y={G - 560} width={170} height={170} fill="#e2f4fb" stroke={INK} strokeWidth={7} />
      <rect x={1200} y={G - 460} width={260} height={460} rx={20} fill="#2c2338" />
      {open > 0 ? <rect x={1200} y={G - 460} width={260} height={460} rx={20} fill="#ffcf73" opacity={open} /> : null}
      <rect x={1200} y={G - 460} width={260 * (1 - open * 0.85)} height={460} rx={20} fill="#3a7bd5" stroke={INK} strokeWidth={8} />
      <circle cx={1200 + 220 * (1 - open * 0.85)} cy={G - 230} r={14} fill="#ffd23f" />
    </g>
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={140 + i * 70} y={G - 120} width={30} height={130} fill="#f4efe4" stroke={INK} strokeWidth={5} />)}
  </>
);

// Inside the post office: a box of postcards.
const PostOffice: React.FC<{ frame: number; fan?: number }> = ({ frame, fan = 0 }) => (
  <>
    <rect x={-400} y={-400} width={3200} height={2400} fill="#e8d4b0" />
    <rect x={-400} y={G - 30} width={3200} height={900} fill="#a98a62" stroke={INK} strokeWidth={6} />
    <g transform="translate(1200 0)">
      <rect x={-760} y={G - 1000} width={1520} height={760} fill="#8a5a38" stroke={INK} strokeWidth={9} />
      {Array.from({ length: 24 }).map((_, i) => {
        const cx = -700 + (i % 8) * 180;
        const cy = G - 960 + Math.floor(i / 8) * 240;
        return (
          <g key={i}>
            <rect x={cx} y={cy} width={160} height={210} fill="#4a2d1c" stroke={INK} strokeWidth={5} />
            {random(`pc${i}`) < 0.7 ? <rect x={cx + 14} y={cy + 70 + random(`pd${i}`) * 30} width={132} height={110} fill="#fff8e7" stroke={INK} strokeWidth={4} transform={`rotate(${(random(`pr${i}`) - 0.5) * 8} ${cx + 80} ${cy + 130})`} /> : null}
          </g>
        );
      })}
      <rect x={-640} y={G - 180} width={1280} height={150} fill="#c98a4b" stroke={INK} strokeWidth={8} />
    </g>
    <Clock x={300} y={G - 1160} r={90} min={frame / 30} hour={3} />
    {/* the old box, with every card in it */}
    <g transform={`translate(1200 ${G - 180})`}>
      <rect x={-250} y={-130} width={500} height={130} rx={8} fill="#b8743c" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => {
        const p = Math.min(1, Math.max(0, fan * 14 - i));
        return (
          <g key={i} transform={`translate(${-210 + i * 38} ${-130 - p * 90}) rotate(${(i - 5.5) * 5 * p})`}>
            <rect x={-60} y={-130} width={120} height={150} fill="#fff8e7" stroke={INK} strokeWidth={5} />
            <rect x={-48} y={-118} width={50} height={40} fill="#9ad0f0" stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      <text x={0} y={-50} fontSize={40} fontWeight={900} textAnchor="middle" fill="#fbeec1" fontFamily="Montserrat">
        OLU &amp; TEO
      </text>
    </g>
  </>
);

// Plum Hill, a slope of road, drawn with the camera at the foot of it.
const slopeY = (x: number) => G + 260 - x * 0.2;
const Hill: React.FC<{ frame: number; bus?: number }> = ({ frame, bus }) => (
  <>
    <Sky mood="day" frame={frame} />
    <path d={`M-400,${G - 300} Q500,${G - 900} 1300,${G - 520} T2800,${G - 700} V2400 H-400 Z`} fill="#a8c6e8" />
    <polygon points={`-400,${slopeY(-400) + 40} 2800,${slopeY(2800) + 40} 2800,2400 -400,2400`} fill="#8cc084" stroke={INK} strokeWidth={6} />
    <polygon points={`-400,${slopeY(-400) - 90} 2800,${slopeY(2800) - 90} 2800,${slopeY(2800) + 40} -400,${slopeY(-400) + 40}`} fill="#c9b79c" stroke={INK} strokeWidth={6} />
    <PlumTree x={1500} y={slopeY(1500) - 80} s={1.1} season="spring" frame={frame} />
    <PlumTree x={700} y={slopeY(700) - 80} s={0.9} season="spring" frame={frame} />
    <g transform={`translate(2260 ${slopeY(2260) - 100})`}>
      <polygon points="-140,0 0,-150 140,0" fill="#7a3f6e" stroke={INK} strokeWidth={7} />
      <rect x={-130} y={0} width={260} height={190} fill="#f1d6a0" stroke={INK} strokeWidth={7} />
      <rect x={-34} y={50} width={68} height={140} rx={14} fill="#3a7bd5" stroke={INK} strokeWidth={5} />
    </g>
    {bus !== undefined ? (
      <g transform={`translate(${bus} ${G - 640 + (bus - 100) * -0.1}) scale(0.38)`}>
        <Bus x={0} frame={frame} moving />
      </g>
    ) : null}
  </>
);

const Cup: React.FC<{ x: number; y: number; s?: number; rot?: number; steam?: number }> = ({ x, y, s = 1, rot = 0, steam = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-34,-60 H34 L26,0 H-26 Z" fill="#fff8e7" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M34,-48 q30,4 24,26 q-6,16 -26,12" fill="none" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-60} rx={34} ry={9} fill="#9a5b30" stroke={INK} strokeWidth={5} />
    {steam > 0 ? [-12, 12].map((dx, i) => <path key={i} d={`M${dx},-76 q-10,-20 0,-38 q10,-18 0,-36`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />) : null}
  </g>
);

const Stool: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-50,-90 L-60,0 M50,-90 L60,0" stroke={INK} strokeWidth={16} strokeLinecap="round" />
    <rect x={-70} y={-112} width={140} height={28} rx={10} fill="#c98a4b" stroke={INK} strokeWidth={7} />
  </g>
);

const rankAround = (k: number) => 1;
void rankAround;

// ---------------------------------------------------------------- the shots
const KN = sq("bN6"); // the black knight that moves last: the picture the film starts and ends on
const knightClose = (z: number): Cam => ({ x: KN.x, y: KN.y - 150 * KN.s, z });
const sep = (n: number) => n;
void sep;

const plaza = (c: Ctx, o: { season?: Season; dusk?: boolean; min?: number; snowOn?: boolean } = {}) => <Plaza frame={c.frame} {...o} />;


const shots: Film["shots"] = {
  // "Nobody here may touch the chess board. Yesterday, I knocked it flat."
  rule: (c) => {
    const yes = c.at("yesterday", 2.9);
    // the people of Yapton tiptoe round the board in wide arcs
    const walkers = [
      { id: "baker", x0: 300, x1: 2100, y: G + 330, hat: "chefhat", ph: 0 },
      { id: "a", x0: 2200, x1: 400, y: G - 160, hat: undefined, ph: 0.4 },
      { id: "b", x0: 1900, x1: 600, y: G + 420, hat: undefined, ph: 0.2 },
    ].map((w) => {
      const x = interpolate(c.t, [0, yes + 1.2], [w.x0, w.x1], clamp);
      return man(c, w.id, x, { y: w.y, s: 1.2, hat: w.hat, flip: w.x1 < w.x0, mood: "shock", step: c.frame / 8 });
    });
    if (c.t < yes)
      return {
        cam: lerpCam(knightClose(3.6), { x: 1200, y: G + 40, z: 0.8 }, ease(c.t, 0.35, yes - 0.1)),
        set: plaza(c, { season: "winter" }),
        actors: stage([...pieces(12), ...walkers]),
        fx: <Flakes frame={c.frame} />,
      };
    return {
      cam: lerpCam({ x: 330, y: pipFace(c) + 20, z: 2.5 }, { x: 330, y: pipFace(c) + 20, z: 3.1 }, ease(c.t, yes, end(c))),
      set: plaza(c, { season: "winter" }),
      actors: stage([...pieces(12), pipAt(c, 330, G, { mood: "sad", talk: c.t < c.dur, s: 1.5 })]),
      fx: <Flakes frame={c.frame} />,
    };
  },
  // "Thirty wooden pieces stand in Plum Square. One game. Forty years."
  square: (c) => {
    const one = c.at("one", 2.6);
    const forty = c.at("forty", 3.4);
    const season: Season = c.t < forty ? "winter" : (["spring", "summer", "autumn", "winter"] as Season[])[Math.floor((c.t - forty) / 0.45) % 4];
    if (c.t < one - 0.1)
      return {
        cam: lerpCam({ x: 600, y: G + 200, z: 1.9 }, { x: 1900, y: G + 200, z: 1.9 }, ease(c.t, 0, one)),
        set: plaza(c, { season: "winter" }),
        actors: stage(pieces(12)),
        fx: <Flakes frame={c.frame} n={50} />,
      };
    return {
      cam: lerpCam({ x: 1200, y: G - 40, z: 0.9 }, { x: 1200, y: G - 120, z: 0.75 }, ease(c.t, one - 0.1, end(c))),
      set: plaza(c, { season }),
      actors: stage(pieces(12)),
      fx: season === "winter" ? <Flakes frame={c.frame} n={50} /> : undefined,
    };
  },
  // "I'm Pip, the mailman. I asked Mr. Olu why. He said, "Not one finger, Pip. Especially yours."" + Yap! Yap! YAP!
  pip: (c) => {
    const asked = c.at("asked", 1.6) - 0.3;
    const finger = c.at("finger", 4.3) - 0.2;
    const open = ease(c.t, asked, asked + 0.4);
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 760, y: pipFace(c), z: 3 }, { x: 760, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <OluHouse frame={c.frame} open={1} />,
        actors: who(c, "pip", 760, { hat: "🧢", s: 1.5, mood: "happy", talk: true }),
        shake: 5,
      };
    if (c.t < asked)
      return {
        cam: lerpCam({ x: 900, y: G - 330, z: 1.9 }, { x: 900, y: G - 330, z: 2.2 }, ease(c.t, 0, asked)),
        set: <OluHouse frame={c.frame} />,
        actors: who(c, "pip", 900, { hat: "🧢", s: 1.5, hold: "✉️", mood: "smug", talk: true }),
      };
    return {
      cam: c.t > finger ? lerpCam({ x: 1180, y: G - 360, z: 1.5 }, { x: 1300, y: G - 370, z: 2.1 }, ease(c.t, finger, finger + 0.5)) : lerpCam({ x: 1110, y: G - 340, z: 1.4 }, { x: 1130, y: G - 350, z: 1.5 }, ease(c.t, asked, finger)),
      set: <OluHouse frame={c.frame} open={open} />,
      actors: (
        <>
          {who(c, "olu", 1330, { s: 1.5, flip: true, cane: true, mood: c.t > finger ? "angry" : "sad", hold: c.t > finger - 0.2 ? "☝️" : undefined, talk: c.t > c.at("not", 3.4) && c.t < c.dur })}
          {who(c, "pip", 880, { hat: "🧢", s: 1.5, hold: "✉️", mood: c.t > finger + 0.5 ? "shock" : "happy", talk: c.t < asked + 1.2 })}
        </>
      ),
    };
  },
  // "Postcards have no envelopes, so I read them all. Teo's newest said, "Home on the four o'clock bus.""
  cards: (c) => {
    const read = c.at("read", 1.9);
    const newest = c.at("newest", 3.2) - 0.1;
    const pre = ease(c.t, 0.2, read + 0.4);
    if (c.t < newest)
      return {
        cam: lerpCam({ x: 1200, y: G - 520, z: 1.05 }, { x: 1200, y: G - 520, z: 1.4 }, ease(c.t, 0, newest)),
        set: <PostOffice frame={c.frame} fan={pre} />,
        actors: who(c, "pip", 1200, { hat: "🧢", s: 1.5, y: G + 20, mood: "smug", hold: "✉️", talk: c.t < read }),
      };
    return {
      cam: { x: 1200, y: 900, z: 1.4 + ease(c.t, newest, end(c)) * 0.12 },
      set: <rect x={-400} y={-400} width={3200} height={2400} fill="#e8d4b0" />,
      actors: <Postcard x={1200} y={900} s={1.3} rot={-3} text="HOME ON THE|4 O'CLOCK BUS." sub="— TEO" />,
    };
  },
  // "I read it again, walking, straight into a queen. Crash."
  crash: (c) => {
    const queen = c.at("queen", 2.6);
    const crash = c.at("crash", 3.4);
    const qx = px(3, 0);
    const walk = ease(c.t, 0.1, queen);
    const py0 = interpolate(walk, [0, 1], [G + 560, py(0) + 70]);
    const fall = crashFall(queen + 0.05, c.t);
    const bump = Math.max(0, 1 - Math.abs(c.t - queen) * 5);
    return {
      cam: lerpCam({ x: qx, y: G + 190, z: 1.6 }, { x: 1200, y: G + 0, z: 0.85 }, ease(c.t, queen, end(c))),
      set: plaza(c, { season: "winter", snowOn: true }),
      actors: stage([...pieces(0, fall), pipAt(c, qx - 20 * bump, py0, { hold: "✉️", mood: c.t > queen ? "shock" : "happy", step: c.t < queen ? c.frame / 6 : undefined, rot: bump * -8 })]),
      fx: c.t > crash - 0.1 ? Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={qx + (i - 4) * 140} cy={G + 150 - ((c.t - crash) * 60) % 60} r={30 + (i % 3) * 14} fill="#fff" opacity={0.5 * Math.max(0, 1 - (c.t - crash + 0.1) / 1.2)} />) : undefined,
      shake: c.t > queen && c.t < queen + 0.9 ? 6 : 0,
    };
  },
  // "The square went silent. The baker whispered, "Twenty minutes.""
  hush: (c) => {
    const baker = c.at("baker", 1.6);
    const twenty = c.at("twenty", 2.9) - 0.1;
    if (c.t < baker - 0.2)
      return {
        cam: lerpCam({ x: 1200, y: G + 40, z: 0.85 }, { x: 1200, y: G + 80, z: 1.0 }, ease(c.t, 0, baker)),
        grey: true,
        set: plaza(c, { season: "winter", snowOn: true }),
        actors: stage([...pieces(0, () => 1), pipAt(c, 1200, py(3), { mood: "shock" }), man(c, "a", 700, { y: G + 500, mood: "shock", s: 1.3 }), man(c, "b", 1750, { y: G + 500, mood: "shock", s: 1.3, flip: true }), man(c, "baker", 1500, { y: G + 600, mood: "shock", hat: "chefhat", s: 1.4, flip: true })]),
      };
    if (c.t < twenty)
      return {
        cam: lerpCam({ x: 2120, y: G - 330, z: 1.9 }, { x: 2120, y: G - 310, z: 2.2 }, ease(c.t, baker - 0.2, twenty)),
        grey: true,
        set: plaza(c, { season: "winter", snowOn: true, min: 40 }),
        actors: stage([man(c, "baker", 2120, { hat: "chefhat", mood: "shock", s: 1.5, talk: c.t < c.dur - 0.5 })]),
      };
    return {
      cam: lerpCam({ x: 2250, y: BASE - 560, z: 2.3 }, { x: 2250, y: BASE - 560, z: 2.9 }, ease(c.t, twenty, end(c))),
      grey: true,
      set: plaza(c, { season: "winter", snowOn: true, min: 40 + (c.t - twenty) * 2 }),
      actors: null,
    };
  },
  // "Forty years ago, brothers Olu and Teo were mid-game. Teo went for tea."
  forty: (c) => {
    const tea = c.at("tea", 3.5);
    const go = interpolate(c.t, [tea - 0.3, end(c)], [0, 1], clamp);
    return {
      cam: lerpCam({ x: 1150, y: G + 30, z: 0.95 }, { x: 1200, y: G + 30, z: 1.05 }, ease(c.t, 0, end(c))),
      sepia: true,
      set: plaza(c, { season: "autumn" }),
      actors: stage([
        ...pieces(6),
        man(c, "olu", 760, { y: G + 400, s: 1.6, mood: "happy" }),
        man(c, "teo", interpolate(go, [0, 1], [1500, 2100]), { y: py(7) - 40, s: 1.0, hat: "🎩", mood: "happy", flip: go > 0, step: go > 0 ? c.frame / 7 : undefined }),
      ]),
    };
  },
  // "He came back. A knight had moved. "You cheated," said Teo. "Not one finger," said Olu."
  knight: (c) => {
    const knight = c.at("knight", 1.2);
    const cheated = c.at("cheated", 2.8) - 0.2;
    const finger = c.at("finger", 5.2) - 0.35;
    const moved = (id: string): Pc[] => {
      const s = stateAt(6);
      const k = s.find((p) => p.id === "wN6")!;
      k.fx = 6;
      k.fr = 4;
      return s.filter((p) => p.id !== id);
    };
    void moved;
    const board = stateAt(6).map((p) => (p.id === "wN6" ? { ...p, f: 6, r: 4, fx: 6, fr: 4 } : p));
    const nodes = board.map((p) => pieceNode(p, START.findIndex((q) => q.id === p.id), 0, p.id === "wN6" ? ease(c.t, knight - 0.2, knight + 0.2) : 0));
    const kp = { x: px(6, 4), y: py(4) };
    if (c.t < cheated - 0.3)
      return {
        cam: lerpCam({ x: 1700, y: G - 20, z: 1.0 }, { x: kp.x, y: kp.y - 120, z: 2.6 }, ease(c.t, knight - 0.4, cheated - 0.3)),
        sepia: true,
        set: plaza(c, { season: "autumn" }),
        actors: stage([...nodes, man(c, "olu", 760, { y: G + 400, s: 1.6, mood: "happy" }), man(c, "teo", 2050, { y: py(7) - 40, s: 1.0, hat: "🎩", flip: true, mood: "shock", hold: c.t < knight ? "☕" : undefined })]),
      };
    if (c.t < finger)
      return {
        cam: lerpCam({ x: 1980, y: G - 520, z: 2.3 }, { x: 1980, y: G - 520, z: 2.6 }, ease(c.t, cheated - 0.3, finger)),
        sepia: true,
        set: plaza(c, { season: "autumn" }),
        actors: stage([man(c, "teo", 1980, { y: G - 120, s: 1.5, hat: "🎩", flip: true, mood: "angry", talk: c.t < finger - 0.3 })]),
      };
    return {
      cam: lerpCam({ x: 360, y: pipFace(c) + 10, z: 2.0 }, { x: 360, y: pipFace(c) + 10, z: 2.3 }, ease(c.t, finger, end(c))),
      sepia: true,
      set: plaza(c, { season: "autumn" }),
      actors: stage([man(c, "olu", 360, { y: G, s: 1.5, mood: "angry", hold: "☝️", talk: c.t < c.dur })]),
    };
  },
  // "Teo took the four o'clock bus. Olu watched it go."
  bus: (c) => {
    const took = c.at("took", 0.5);
    const olu = c.at("olu", 2.6) - 0.1;
    const walkEnd = took + 1.0;
    const aboard = c.t > walkEnd;
    const go = Math.max(0, c.t - (walkEnd + 0.3));
    const tx = 2480 + go * go * 900;
    const teoX = interpolate(c.t, [0, walkEnd], [1900, 2690], clamp);
    if (c.t >= olu)
      return {
        cam: lerpCam({ x: 360, y: pipFace(c) + 10, z: 1.7 }, { x: 360, y: pipFace(c) + 10, z: 2.0 }, ease(c.t, olu, end(c))),
        sepia: true,
        set: plaza(c, { season: "autumn", dusk: true }),
        actors: stage([man(c, "olu", 360, { y: G, s: 1.5, mood: "sad" })]),
      };
    return {
      cam: lerpCam({ x: 2200, y: G - 260, z: 1.15 }, { x: 2300, y: G - 260, z: 1.2 }, ease(c.t, 0, olu)),
      sepia: true,
      set: (
        <>
          {plaza(c, { season: "autumn", dusk: true })}
          <Bus x={tx} frame={c.frame} door={aboard ? 1 : 0} moving={go > 0} inside={aboard ? who(c, "teo", 215, { s: 0.9, y: G - 50 + 40, mood: "sad", hat: "🎩" }) : undefined} />
        </>
      ),
      actors: stage([aboard ? null : man(c, "teo", teoX, { y: G + 30, s: 1.4, hat: "🎩", mood: "sad", step: c.frame / 7 })]),
    };
  },
  // "So they play by postcard. And the town guards the board, so nobody can say a piece moved."
  guard: (c) => {
    const town = c.at("town", 2.6) - 0.1;
    if (c.t < town) {
      const k = ease(c.t, 0.3, town) * 12;
      return {
        cam: lerpCam({ x: 1200, y: G - 520, z: 1.05 }, { x: 1200, y: G - 520, z: 1.3 }, ease(c.t, 0, town)),
        sepia: true,
        set: <PostOffice frame={c.frame} fan={ease(c.t, 0, town)} />,
        actors: who(c, "olu", 1200, { s: 1.5, y: G + 20, mood: "sad", cane: true, hold: k > 0 ? "✉️" : undefined }),
      };
    }
    const ring = [
      { id: "baker", x: 500, y: G + 200, hat: "chefhat", flip: false },
      { id: "a", x: 800, y: G + 640, hat: undefined, flip: false },
      { id: "b", x: 1600, y: G + 640, hat: undefined, flip: true },
      { id: "c", x: 1900, y: G + 200, hat: undefined, flip: true },
    ];
    return {
      cam: lerpCam({ x: 1200, y: G + 200, z: 0.66 }, { x: 1200, y: G + 160, z: 0.72 }, ease(c.t, town, end(c))),
      set: plaza(c, { season: "winter" }),
      actors: stage([...pieces(12), ...ring.map((r) => man(c, r.id, r.x, { y: r.y, s: 1.3, hat: r.hat, flip: r.flip, mood: "angry" }))]),
      fx: <Flakes frame={c.frame} n={60} />,
    };
  },
  // "Mr. Olu was climbing Plum Hill with two cups of tea. The bus was coming."
  hill: (c) => {
    const bus = c.at("bus", 4.6) - 0.3;
    if (c.t < bus) {
      const x = interpolate(c.t, [0, bus], [700, 1400], clamp);
      const y = slopeY(x) - 95;
      return {
        cam: { x: x + 120, y: y - 210, z: 1.45 },
        set: <Hill frame={c.frame} />,
        actors: (
          <>
            {who(c, "olu", x, { y, s: 1.5, cane: true, mood: "sad", step: c.frame / 11, rot: -9 })}
            <g transform={`translate(${x + 190} ${y - 190}) rotate(-9)`}>
              <rect x={-90} y={0} width={180} height={14} rx={6} fill="#c9c2b8" stroke={INK} strokeWidth={5} />
              <Cup x={-38} y={0} s={0.8} steam={1} />
              <Cup x={38} y={0} s={0.8} steam={1} />
            </g>
          </>
        ),
      };
    }
    const p = ease(c.t, bus, end(c));
    return {
      cam: lerpCam({ x: 800, y: G - 560, z: 1.3 }, { x: 1500, y: G - 560, z: 1.4 }, p),
      set: <Hill frame={c.frame} bus={interpolate(p, [0, 1], [300, 1700])} />,
      actors: null,
      fx: [0, 1, 2].map((i) => <circle key={i} cx={interpolate(p, [0, 1], [300, 1700]) - 120 - ((c.frame + i * 6) % 18) * 6} cy={G - 600 - ((c.frame + i * 6) % 18) * 1.5} r={14 + ((c.frame + i * 6) % 18)} fill="#fff" opacity={0.4} />),
    };
  },
  // "I stood them up like a new game. Wrong. The bus horn blew."
  reset: (c) => {
    const wrong = c.at("wrong", 2.6);
    const horn = c.at("horn", 3.4);
    const up = (_p: Pc, i: number) => 1 - ease(c.t, 0.3 + (i % 16) * 0.07, 0.8 + (i % 16) * 0.07);
    const px0 = interpolate(c.t, [0.3, wrong], [700, 1700], clamp);
    return {
      cam: c.t < wrong - 0.1 ? lerpCam({ x: 1200, y: G + 140, z: 0.9 }, { x: 1200, y: G + 60, z: 1.0 }, ease(c.t, 0, wrong)) : lerpCam({ x: 1200, y: G + 60, z: 1.0 }, { x: 1200, y: G + 80, z: 1.1 }, ease(c.t, wrong, end(c))),
      set: plaza(c, { season: "winter", snowOn: true }),
      actors: stage([...pieces(0, up), pipAt(c, c.t < wrong ? px0 : 1200, c.t < wrong ? G + 480 : py(3.5) + 20, { mood: c.t > wrong ? "shock" : "angry", step: c.t < wrong ? c.frame / 6 : undefined })]),
      fx: c.t > wrong ? (
        <g opacity={Math.min(1, (c.t - wrong) * 5) * (c.t > horn ? 0.4 : 1)} stroke="#e8202f" strokeWidth={46} strokeLinecap="round">
          <line x1={1480} y1={G - 330} x2={1680} y2={G - 130} />
          <line x1={1680} y1={G - 330} x2={1480} y2={G - 130} />
        </g>
      ) : undefined,
      shake: c.t > horn && c.t < horn + 0.5 ? 6 : 0,
    };
  },
  // "Twelve cards. I had read every one."
  recall: (c) => {
    const read = c.at("read", 1.6);
    const fan = ease(c.t, 0.1, 1.3);
    return {
      cam: lerpCam({ x: 1200, y: pipFace(c) - 190, z: 1.7 }, { x: 1200, y: pipFace(c) - 190, z: 2.0 }, ease(c.t, 0, end(c))),
      set: <rect x={-400} y={-400} width={3200} height={2800} fill="#e8d4b0" />,
      actors: (
        <>
          {Array.from({ length: 12 }).map((_, i) => {
            const p = Math.min(1, Math.max(0, fan * 13 - i));
            const a = (i - 5.5) * 0.2;
            return p > 0 ? (
              <g key={i} transform={`translate(${1200 + Math.sin(a) * 330} ${G - 520 - Math.cos(a) * 150 * p}) rotate(${a * 57 * p}) scale(${0.3 * p})`}>
                <Postcard x={0} y={0} />
              </g>
            ) : null;
          })}
          {who(c, "pip", 1200, { hat: "🧢", s: 1.5, mood: c.t > read ? "smug" : "shock", talk: false })}
        </>
      ),
    };
  },
  // "Pawn. Pawn. Knight. Knight."
  m1: (c) => play(c, 0, 4, "pawn", { x: 1200, y: G + 20, z: 0.85 }),
  // "Bishop. Knight. Pawn. Pawn."
  m2: (c) => play(c, 4, 4, "bishop", { x: 1200, y: G + 20, z: 0.85 }),
  // "Knight takes pawn. Knight takes knight."
  m3: (c) => play(c, 8, 2, "knight", { x: px(4, 4) - 40, y: py(4) - 40, z: 1.5 }),
  // "Pawn. Knight, to the middle."
  last: (c) => {
    const s = play(c, 10, 2, "pawn", { x: 1200, y: G + 20, z: 0.95 });
    const done = c.at("middle", c.dur - 0.3) + 0.35;
    if (c.t > done) {
      const q = ease(c.t, done, end(c));
      return {
        ...s,
        cam: lerpCam({ x: 1200, y: G + 20, z: 0.95 }, knightClose(2.2), q),
        warm: true,
        fx: [...Array(10)].map((_, i) => {
          const a = (i / 10) * 6.283;
          const r = 110 + Math.min(1, (c.t - done) / 0.5) * 80;
          return <line key={i} x1={KN.x + Math.cos(a) * r} y1={KN.y - 140 + Math.sin(a) * r} x2={KN.x + Math.cos(a) * (r + 34)} y2={KN.y - 140 + Math.sin(a) * (r + 34)} stroke="#fff3c4" strokeWidth={8} strokeLinecap="round" opacity={Math.max(0, 1 - (c.t - done) / 1.2)} />;
        }),
      };
    }
    return s;
  },
  // "The bus stopped. A man in a grey coat stepped off."
  arrive: (c) => {
    const stopped = c.at("stopped", 1.2);
    const man_ = c.at("man", 1.9);
    const door = ease(c.t, stopped, stopped + 0.3);
    const bx = interpolate(c.t, [0, stopped], [3400, 2480], clamp);
    const teoX = interpolate(c.t, [man_, end(c)], [2695, 2380], clamp);
    return {
      cam: lerpCam({ x: 2150, y: G - 250, z: 1.05 }, { x: 2300, y: G - 300, z: 1.3 }, ease(c.t, 0, end(c))),
      warm: true,
      set: (
        <>
          {plaza(c, { season: "winter", dusk: true })}
          <Bus x={bx} frame={c.frame} door={door} moving={c.t < stopped} />
        </>
      ),
      actors: stage([...pieces(12), c.t > man_ - 0.3 ? man(c, "teo", teoX, { y: G + 30, s: 1.4, hat: "🎩", mood: "sad", flip: true, step: c.frame / 8 }) : null]),
      fx: <Flakes frame={c.frame} n={40} />,
    };
  },
  // "Teo stared at the board. "Anyone touch it?" "Not one finger," I said."
  touch: (c) => {
    const anyone = c.at("anyone", 2.4) - 0.1;
    const finger = c.at("finger", 4.3) - 0.25;
    if (c.t < anyone)
      return {
        cam: lerpCam({ x: 900, y: G + 120, z: 1.1 }, { x: 1250, y: G + 120, z: 1.1 }, ease(c.t, 0.2, anyone)),
        set: plaza(c, { season: "winter", dusk: true }),
        actors: stage([...pieces(12), man(c, "teo", interpolate(c.t, [0, anyone], [620, 1000], clamp), { y: G + 560, s: 1.4, hat: "🎩", mood: "sad", step: c.t < anyone - 0.4 ? c.frame / 9 : undefined })]),
        fx: <Flakes frame={c.frame} n={40} />,
      };
    if (c.t < finger)
      return {
        cam: lerpCam({ x: 300, y: pipFace(c) + 10, z: 2.1 }, { x: 300, y: pipFace(c) + 10, z: 2.4 }, ease(c.t, anyone, finger)),
        set: plaza(c, { season: "winter", dusk: true }),
        actors: stage([man(c, "teo", 300, { y: G, s: 1.5, hat: "🎩", mood: "sad", talk: c.t < finger - 0.4 })]),
        fx: <Flakes frame={c.frame} n={40} />,
      };
    return {
      cam: lerpCam({ x: 330, y: pipFace(c) + 10, z: 2.4 }, { x: 330, y: pipFace(c) + 10, z: 2.8 }, ease(c.t, finger, end(c))),
      set: plaza(c, { season: "winter", dusk: true }),
      actors: who(c, "pip", 330, { hat: "🧢", s: 1.5, mood: "smug", hold: c.t > finger + 0.25 ? "☝️" : undefined, talk: c.t < c.dur - 0.2 }),
      fx: <Flakes frame={c.frame} n={40} />,
    };
  },
  // "Teo sat. Olu handed him tea. "Your move," said Teo."
  sat: (c) => {
    const sat = c.at("sat", 0.6);
    const handed = c.at("handed", 1.5);
    const move = c.at("move", 3.4);
    const q = ease(c.t, handed, handed + 0.7);
    const seated = ease(c.t, sat - 0.3, sat + 0.2);
    return {
      cam: lerpCam({ x: 1000, y: G + 300, z: 1.15 }, { x: 1080, y: G + 280, z: 0.95 }, ease(c.t, 0.3, end(c))),
      warm: true,
      set: plaza(c, { season: "winter", dusk: true }),
      actors: stage([
        ...pieces(12),
        { y: G + 560, node: <Stool x={1250} y={G + 560} /> },
        man(c, "teo", interpolate(seated, [0, 1], [1500, 1250]), { y: G + 560 - 108 * seated, s: 1.5, hat: "🎩", mood: c.t > move - 0.3 ? "happy" : "sad", talk: c.t > move - 0.5 && c.t < c.dur, step: seated < 1 && seated > 0 ? c.frame / 8 : undefined, flip: seated < 1 }),
        man(c, "olu", 800, { y: G + 540, s: 1.5, cane: true, mood: "happy", hold: q <= 0 ? "☕" : undefined }),
        { y: G + 700, node: q > 0 ? <Cup x={interpolate(q, [0, 1], [930, 1130])} y={G + 380 - Math.sin(q * Math.PI) * 40} s={1.3} steam={1} /> : null },
        pipAt(c, 330, G + 560, { mood: "happy", s: 1.3 }),
      ]),
      fx: <Flakes frame={c.frame} n={40} />,
    };
  },
  // "So whatever you do in Yapton..." (loops to the first line)
  end: (c) => ({
    cam: lerpCam({ x: 700, y: G + 20, z: 1.3 }, knightClose(3.6), ease(c.t, 0.6, end(c) + 0.6)),
    set: plaza(c, { season: "winter" }),
    actors: stage([...pieces(12), pipAt(c, 560, G + 400, { mood: "smug", talk: c.t < 1.8 })]),
    fx: <Flakes frame={c.frame} />,
  }),
};

// The montage: pieces move one per word, Pip beside each one.
function play(c: Ctx, base: number, n: number, first: string, cam: Cam) {
  const ts = Math.max(0, c.at(first, 0.2) - 0.1);
  const step = Math.max(0.35, (c.dur - ts - 0.05) / n);
  const x = Math.max(0, Math.min(n, (c.t - ts) / step));
  const k = base + x;
  const idx = Math.min(n - 1, Math.floor(x));
  const m = MOVES[base + idx];
  const frac = x - idx;
  const to = { x: px(m.to[0], m.to[1]), y: py(m.to[1]), r: m.to[1] };
  const from = (() => {
    const s0 = stateAt(base + idx).find((p) => p.id === m.id)!;
    return { x: px(s0.f, s0.r), y: py(s0.r) };
  })();
  const e = ease(frac, 0, 1);
  const bx = from.x + (to.x - from.x) * e - 170;
  const by = Math.min(G + 640, from.y + (to.y - from.y) * e + 110);
  const w = WID(to.r);
  return {
    cam,
    set: (
      <>
        {plaza(c, { season: "winter", snowOn: true })}
        {c.t > ts ? <polygon points={`${to.x - w / 2},${to.y + 48} ${to.x + w / 2},${to.y + 48} ${to.x + w / 2 - 6},${to.y - 48} ${to.x - w / 2 + 6},${to.y - 48}`} fill="#ffe066" opacity={0.6} stroke="#e8a317" strokeWidth={5} /> : null}
      </>
    ),
    actors: stage([...pieces(k), { y: 99999, node: who(c, "pip", bx, { hat: "🧢", s: 1.3 * depthOf(by), y: by, mood: "angry", step: c.frame / 5 }) }]),
    fx: <Flakes frame={c.frame} n={30} />,
  };
}

export const film: Film = {
  shots,
  beats: [
    { scene: "crash", word: "queen", sound: "thud", volume: 0.45 },
    { scene: "crash", word: "crash", sound: "thud", volume: 0.8 },
    { scene: "hush", word: "twenty", sound: "tick", volume: 0.5 },
    { scene: "knight", word: "knight", sound: "sparkle", volume: 0.25 },
    { scene: "bus", word: "bus", sound: "trainWhistle", volume: 0.2 },
    { scene: "reset", word: "wrong", sound: "recordScratch", volume: 0.3 },
    { scene: "reset", word: "horn", sound: "trainWhistle", volume: 0.4 },
    { scene: "recall", word: "twelve", sound: "riser", volume: 0.3 },
    { scene: "m1", word: "pawn", sound: "pop", volume: 0.35 },
    { scene: "m2", word: "bishop", sound: "pop", volume: 0.35 },
    { scene: "m3", word: "takes", sound: "thud", volume: 0.4 },
    { scene: "last", word: "middle", sound: "sparkle", volume: 0.5 },
    { scene: "arrive", word: "bus", sound: "trainWhistle", volume: 0.3 },
    { scene: "sat", word: "move", sound: "ding", volume: 0.5 },
  ],
};
