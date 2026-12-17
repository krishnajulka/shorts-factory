import React from "react";
import { interpolate, random } from "remotion";
import { Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { GROUND, Sky } from "../sets";

// Places and props for "The Leaves of Orchard Lane".
const INK = "#15121c";
const G = GROUND;
const PX = 1200; // the pile and the nest under it
const GATE = 520; // the lane gate, where the frost arrives first
const GOLD = "#f2b134";
const RED = "#d9442b";
const BROWN = "#9b5a2c";
const LEAFC = [GOLD, RED, BROWN, "#e8832a", "#c98a1d"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;

// ------------------------------------------------------------ leaves

const LeafShape: React.FC<{ x: number; y: number; rot: number; s: number; col: string; frosty?: boolean; o?: number }> = ({ x, y, rot, s, col, frosty, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M0,-24 Q18,-8 0,25 Q-18,-8 0,-24 Z" fill={col} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M0,-18 L0,22" stroke={INK} strokeWidth={2} opacity={0.45} />
    {frosty ? <path d="M0,-22 Q12,-8 0,6 Q-12,-8 0,-22 Z" fill="#f2f8ff" opacity={0.8} /> : null}
  </g>
);

const NL = 200;
const LEAVES = Array.from({ length: NL })
  .map((_, i) => {
    const u = random(`lx${i}`) * 2 - 1;
    const prof = Math.pow(Math.max(0, 1 - u * u), 0.7);
    return {
      x: u * 410,
      y: -14 - random(`ly${i}`) * prof * 270,
      rot: random(`lr${i}`) * 360,
      s: 0.9 + random(`ls${i}`) * 0.9,
      col: LEAFC[Math.floor(random(`lc${i}`) * 5)],
      r: Math.abs(u) * 0.8 + random(`lq${i}`) * 0.2,
      sx: random(`lsx${i}`),
      sy: random(`lsy${i}`),
    };
  })
  .sort((a, b) => a.y - b.y);

// The leaf that a close-up of one colour looks at: near the top of the pile.
const leafOf = (col: string) => LEAVES.filter((l) => l.col === col && Math.abs(l.x) < 200).sort((a, b) => a.y - b.y)[2] ?? LEAVES[0];

// cover 1 = whole pile; leaves from the middle leave first as it falls. drift blows the loose leaves away.
const Pile: React.FC<{ frame: number; cover?: number; drift?: number; front?: number; wind?: number }> = ({ frame, cover = 1, drift = 0, front = -999, wind = 1 }) => {
  const g = 1 - cover;
  return (
    <g transform={`translate(${PX} ${G}) scale(1.3)`}>
      {LEAVES.map((l, i) => {
        const q = Math.min(1, Math.max(0, (g - l.r) * 6));
        const gx = -330 - l.sx * 520;
        const gy = -12 - l.sy * 22;
        let x = l.x + (gx - l.x) * q;
        let y = l.y + (gy - l.y) * q - Math.sin(q * Math.PI) * 120;
        let o = 1;
        if (q > 0 && drift > 0) {
          x += drift * (1500 + l.sx * 900);
          y -= drift * l.sy * 520;
          o = Math.max(0, 1 - drift * 0.9);
        }
        const rot = l.rot + q * 200 + drift * 400 + Math.sin(frame / 12 + i) * 2.5 * wind;
        const frosty = front > PX + x - 40;
        return <LeafShape key={i} x={x} y={y} rot={rot} s={l.s} col={l.col} frosty={frosty} o={o} />;
      })}
    </g>
  );
};

// Gusts of leaves circling over a point.
const Swirl: React.FC<{ frame: number; cx: number; cy: number; n?: number; spread?: number }> = ({ frame, cx, cy, n = 30, spread = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const a = frame * (0.11 + (i % 3) * 0.03) + i * 0.8;
      const r = (110 + ((i * 53) % 280)) * spread;
      return <LeafShape key={i} x={cx + Math.cos(a) * r} y={cy + Math.sin(a) * r * 0.34 - ((i * 29) % 200) + 60} rot={a * 70} s={1 + (i % 3) * 0.3} col={LEAFC[i % 5]} />;
    })}
  </g>
);

const Fall: React.FC<{ frame: number; n?: number }> = ({ frame, n = 16 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const y = ((i * 211 + frame * (3 + (i % 3))) % 1600) - 150;
      return <LeafShape key={i} x={random(`fx${i}`) * 2600 - 100 + Math.sin(frame / 22 + i) * 60} y={y} rot={frame * 4 + i * 40} s={1.2} col={LEAFC[i % 5]} />;
    })}
  </g>
);

// ------------------------------------------------------------ hedgehog, nest, letters

// Origin at the middle of the belly line. curl 1 = a ball; 0 = awake, snout out to the right.
const Hedgehog: React.FC<{ x: number; y: number; s?: number; curl?: number; shiver?: number; frame: number; step?: number; flip?: boolean; asleep?: boolean }> = ({ x, y, s = 1, curl = 1, shiver = 0, frame, step, flip, asleep }) => {
  const jx = shiver ? Math.sin(frame * 2.3) * 4 * shiver : 0;
  const breathe = asleep ? 1 + Math.sin(frame / 9) * 0.03 : 1;
  const lift = step !== undefined ? Math.abs(Math.sin(step)) * 6 : 0;
  return (
    <g transform={`translate(${x + jx} ${y - lift}) scale(${flip ? -s : s} ${s * breathe})`}>
      {[-1, 1].map((k) => (curl < 0.6 ? <rect key={k} x={k * 30 - 12 + (step !== undefined ? Math.sin(step + k) * 8 : 0)} y={-18} width={24} height={20} rx={10} fill="#d9b48a" stroke={INK} strokeWidth={5} /> : null))}
      <ellipse cx={0} cy={-52} rx={78 - curl * 10} ry={58} fill="#a77a48" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 30 }).map((_, i) => {
        const a = Math.PI + (i / 29) * Math.PI * (curl > 0.6 ? 2 : 1.1);
        const rx = 78 - curl * 10;
        return <line key={i} x1={Math.cos(a) * (rx - 4)} y1={-52 + Math.sin(a) * 52} x2={Math.cos(a) * (rx + 24)} y2={-52 + Math.sin(a) * 82} stroke={i % 2 ? "#4a2f18" : "#d2a870"} strokeWidth={7} strokeLinecap="round" />;
      })}
      {curl < 0.6 ? (
        <g transform="translate(66 -38)">
          <ellipse cx={0} cy={0} rx={40} ry={32} fill="#e8c9a0" stroke={INK} strokeWidth={5} />
          <circle cx={36} cy={4} r={9} fill={INK} />
          {asleep ? <path d="M2,-12 q8,6 16,0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" /> : <circle cx={8} cy={-10} r={7} fill={INK} />}
        </g>
      ) : (
        <circle cx={62} cy={-26} r={9} fill={INK} />
      )}
    </g>
  );
};

const Nest: React.FC = () => (
  <g transform={`translate(${PX} ${G}) scale(1.3)`}>
    <ellipse cx={0} cy={-6} rx={190} ry={46} fill="#5a3b20" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-14} rx={150} ry={34} fill="#cfa85f" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 22 }).map((_, i) => {
      const a = (i / 22) * Math.PI * 2;
      return <line key={i} x1={Math.cos(a) * 150} y1={-10 + Math.sin(a) * 30} x2={Math.cos(a) * 205} y2={-10 + Math.sin(a) * 52 - 6 - (i % 3) * 8} stroke="#6b4423" strokeWidth={6} strokeLinecap="round" />;
    })}
  </g>
);

const Envelope: React.FC<{ x: number; y: number; rot?: number; s?: number; blank?: boolean }> = ({ x, y, rot = 0, s = 1, blank }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-34} y={-22} width={68} height={44} rx={4} fill="#fffaf0" stroke={INK} strokeWidth={4} />
    <path d="M-34,-22 L0,4 L34,-22" fill="none" stroke={INK} strokeWidth={3} />
    {blank ? null : <rect x={14} y={-17} width={14} height={14} fill="#e8587a" stroke={INK} strokeWidth={2} />}
  </g>
);

// n letters heaped around the hedgehog.
const LetterHeap: React.FC<{ n: number }> = ({ n }) => (
  <g transform={`translate(${PX} ${G}) scale(1.3)`}>
    {Array.from({ length: Math.min(40, Math.max(0, Math.floor(n))) }).map((_, i) => {
      const x = (random(`ex${i}`) - 0.5) * 330;
      const y = -8 - random(`ey${i}`) * 80 * (1 - Math.abs(x) / 190);
      return <Envelope key={i} x={x} y={y} rot={(random(`er${i}`) - 0.5) * 80} s={0.95} />;
    })}
  </g>
);

// ------------------------------------------------------------ the lane

const FrostLayer: React.FC<{ front: number; frame: number }> = ({ front, frame }) => {
  if (front <= -300) return null;
  const jag = (y: number) => front + Math.sin(y / 23) * 26 + Math.sin(y / 9 + frame / 5) * 6;
  const ys = Array.from({ length: 28 }).map((_, i) => G - 680 + i * 80);
  const poly = (top: number) => `-500,${top} ${ys.filter((y) => y >= top).map((y) => `${jag(y)},${y}`).join(" ")} ${jag(G + 900)},${G + 900} -500,${G + 900}`;
  return (
    <g>
      <polygon points={poly(G - 30)} fill="#f4faff" opacity={0.93} />
      {Array.from({ length: 16 }).map((_, i) => (
        <path key={i} d={`M${front - 30 - (i % 5) * 40},${G - 20 + i * 28} l16,-10 l-6,12 l18,2 l-16,8 z`} fill="#fff" opacity={0.85 * (0.5 + 0.5 * Math.sin(frame / 6 + i))} />
      ))}
    </g>
  );
};

const Tree: React.FC<{ x: number; k: number; frame: number }> = ({ x, k, frame }) => (
  <g transform={`translate(${x} ${G - 170})`}>
    <rect x={-22} y={-330} width={44} height={330} fill="#6b4423" stroke={INK} strokeWidth={6} />
    {[[-90, -420, 120], [60, -440, 130], [-10, -520, 130], [-130, -350, 90], [120, -360, 95]].map(([cx, cy, r], j) => (
      <circle key={j} cx={cx + Math.sin(frame / 30 + k + j) * 4} cy={cy} r={r} fill={LEAFC[(k + j) % 5]} stroke={INK} strokeWidth={6} />
    ))}
    {[0, 1, 2].map((j) => <circle key={j} cx={-60 + j * 70} cy={-380 - j * 30} r={11} fill="#d6322e" stroke={INK} strokeWidth={3} />)}
  </g>
);

type LaneProps = {
  frame: number;
  mood?: "day" | "dusk";
  cover?: number;
  drift?: number;
  front?: number;
  cold?: number;
  nest?: boolean;
  hog?: { curl?: number; shiver?: number; asleep?: boolean } | null;
  letters?: number;
  wind?: number;
  fall?: boolean;
  glow?: number;
};
const Lane: React.FC<LaneProps> = ({ frame, mood = "day", cover = 1, drift = 0, front = -999, cold = 0, nest = true, hog = { curl: 1 }, letters = 0, wind = 1, fall = true, glow = 0 }) => {
  const dusk = mood === "dusk";
  return (
    <>
      <Sky mood={mood} frame={frame} />
      <path d={`M-400,${G - 330} Q300,${G - 760} 900,${G - 420} T2000,${G - 480} T2900,${G - 380} V${G} H-400 Z`} fill={dusk ? "#5c4b86" : "#9fc77a"} />
      <path d={`M-400,${G - 200} Q500,${G - 520} 1200,${G - 260} T2900,${G - 300} V${G} H-400 Z`} fill={dusk ? "#4a3b74" : "#7fb35f"} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <Tree key={k} x={120 + k * 330} k={k} frame={frame} />)}
      <rect x={-400} y={G - 190} width={3200} height={170} fill={dusk ? "#4f5a52" : "#8fbf62"} />
      {Array.from({ length: 34 }).map((_, i) => (
        <g key={i}>
          <rect x={-300 + i * 90} y={G - 215} width={20} height={150} fill="#b98a55" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <rect x={-400} y={G - 180} width={3200} height={18} fill="#b98a55" stroke={INK} strokeWidth={4} />
      <rect x={-400} y={G - 120} width={3200} height={18} fill="#b98a55" stroke={INK} strokeWidth={4} />
      <g transform={`translate(${GATE} ${G})`}>
        {[-130, 130].map((x) => <rect key={x} x={x - 16} y={-300} width={32} height={300} fill="#8a4b2f" stroke={INK} strokeWidth={6} />)}
        <path d="M-114,-230 H114 M-114,-120 H114 M-114,-230 L114,-120 M-114,-120 L114,-230" stroke="#c98a4b" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M-114,-230 H114 M-114,-120 H114" stroke={INK} strokeWidth={4} fill="none" />
      </g>
      <rect x={-400} y={G - 30} width={3200} height={900} fill={dusk ? "#7c6b52" : "#c9a874"} />
      {Array.from({ length: 24 }).map((_, i) => <ellipse key={i} cx={(i % 8) * 360 - 100 + (Math.floor(i / 8) % 2) * 120} cy={G + 60 + Math.floor(i / 8) * 130} rx={120} ry={22} fill={dusk ? "#6b5b45" : "#b8946a"} />)}
      {nest ? <Nest /> : null}
      {nest && hog ? <Hedgehog x={PX} y={G - 22} s={1.4} curl={hog.curl ?? 1} shiver={hog.shiver ?? 0} asleep={hog.asleep} frame={frame} /> : null}
      {letters > 0 ? <LetterHeap n={letters} /> : null}
      <Pile frame={frame} cover={cover} drift={drift} front={front} wind={wind} />
      {fall ? <Fall frame={frame} n={dusk ? 8 : 14} /> : null}
      <FrostLayer front={front} frame={frame} />
      {cold > 0 ? <rect x={-400} y={-400} width={3400} height={2700} fill="#16286a" opacity={cold} /> : null}
      {glow > 0 ? <ellipse cx={PX} cy={G - 70} rx={320} ry={110} fill="#ffb347" opacity={0.35 * glow} /> : null}
    </>
  );
};

const lane = (c: Ctx, p: Partial<LaneProps> = {}) => <Lane frame={c.frame} {...p} />;

// ------------------------------------------------------------ other places

// The cut-away of the pile: a dark room in the leaves with the nest in it.
const Cutaway: React.FC<{ frame: number; mood?: "day" | "dusk"; roof?: number; frost?: number; children?: React.ReactNode }> = ({ frame, mood = "day", roof = 1, frost = 0, children }) => (
  <>
    <rect x={-400} y={-400} width={3400} height={G + 400} fill={mood === "dusk" ? "#6a4a3a" : "#9a6a2e"} />
    <rect x={-400} y={G - 6} width={3400} height={900} fill="#4a3220" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={(i * 263) % 2400} cy={G + 60 + ((i * 97) % 300)} r={20 + (i % 4) * 9} fill="#6b4a30" stroke={INK} strokeWidth={4} />)}
    <Pile frame={frame} cover={roof} />
    <ellipse cx={PX} cy={G - 110} rx={250} ry={150} fill="#2a1809" stroke={INK} strokeWidth={8} opacity={roof > 0.5 ? 1 : 0} />
    <ellipse cx={PX} cy={G - 120} rx={220} ry={124} fill="#3d2410" opacity={roof > 0.5 ? 1 : 0} />
    <Nest />
    {children}
    {frost > 0 ? <rect x={-400} y={-400} width={3400} height={2400} fill="#cfe6ff" opacity={0.3 * frost} /> : null}
    {frost > 0
      ? Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={780 + i * 28} cy={G - 330 + (i % 5) * 26} r={7 + (i % 3) * 3} fill="#fff" opacity={0.9 * frost} />)
      : null}
  </>
);

const Clock: React.FC<{ h: number; m: number }> = ({ h, m }) => (
  <g transform="translate(1200 780)">
    <circle r={300} fill="#fff8e7" stroke={INK} strokeWidth={18} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-262} x2={0} y2={i % 3 ? -240 : -216} stroke={INK} strokeWidth={i % 3 ? 9 : 16} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={22} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-220} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={20} fill={INK} />
  </g>
);

// The church tower. swing swings the bell; the clock shows h:m.
const Tower: React.FC<{ frame: number; swing?: number; h?: number; m?: number }> = ({ frame, swing = 0, h = 4, m = 0 }) => (
  <>
    <Sky mood="dusk" frame={frame} />
    <path d={`M-400,${G - 200} Q600,${G - 640} 1500,${G - 260} T2900,${G - 300} V${G + 600} H-400 Z`} fill="#4a3b74" />
    <rect x={820} y={G - 1250} width={760} height={1700} fill="#cdb79a" stroke={INK} strokeWidth={10} />
    <polygon points={`790,${G - 1250} 1200,${G - 1560} 1610,${G - 1250}`} fill="#a83f35" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <g transform={`translate(0 ${G - 1250 - 330 + 0})`} />
    <g transform="translate(0 -250)"><Clock h={h} m={m} /></g>
    <rect x={1010} y={G - 470} width={380} height={440} rx={190} fill="#2d1f3a" stroke={INK} strokeWidth={8} />
    <g transform={`translate(1200 ${G - 440}) rotate(${swing * 26})`}>
      <path d="M-18,0 L18,0 L22,40 L-22,40 Z" fill="#6b4423" stroke={INK} strokeWidth={5} />
      <path d="M-80,230 C-82,130 -52,60 0,56 C52,60 82,130 80,230 Z" fill="#e0b23e" stroke={INK} strokeWidth={7} />
      <circle cx={0} cy={236} r={20} fill="#8a6a1e" stroke={INK} strokeWidth={5} />
    </g>
    {Math.abs(swing) > 0.3
      ? [0, 1, 2].map((i) => <path key={i} d={`M${1010 - 30 - i * 40},${G - 200} q-24,${-30 - i * 10} 0,${-60 - i * 20}`} fill="none" stroke="#fff3c4" strokeWidth={8} strokeLinecap="round" opacity={0.7 - i * 0.2} />)
      : null}
    <rect x={-400} y={G - 30} width={3400} height={900} fill="#7c6b52" />
  </>
);

// The hills over the lane at the end of the afternoon, with the frost creeping down them.
const Vista: React.FC<{ frame: number; front: number; sun: number }> = ({ frame, front, sun }) => {
  const hill = (dy: number, y2: number) => `M-400,${G - 360 + dy} Q300,${G - 900 + dy} 900,${G - 560 + dy} T2000,${G - 640 + dy} T2900,${G - 500 + dy} V${y2} H-400 Z`;
  return (
    <>
      <Sky mood="dusk" frame={frame} />
      <circle cx={1750} cy={G - 800 + sun * 200} r={120} fill="#ffd9a0" opacity={0.95} />
      <path d={hill(-120, G)} fill="#6a5a9c" />
      <path d={hill(0, G)} fill="#4f9a6a" stroke={INK} strokeWidth={6} />
      <clipPath id="frostclip">
        <polygon points={`-500,${G - 1200} ${front + 60},${G - 1200} ${front - 40},${G - 900} ${front + 80},${G - 640} ${front - 20},${G - 400} ${front + 50},${G} -500,${G}`} />
      </clipPath>
      <path d={hill(0, G)} fill="#f2f9ff" clipPath="url(#frostclip)" opacity={0.95} />
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={200 + i * 170} cy={G - 330 - (i % 3) * 40} r={44} fill={front > 200 + i * 170 ? "#e8f1fb" : LEAFC[i % 5]} stroke={INK} strokeWidth={5} />)}
      <rect x={-400} y={G - 30} width={3400} height={900} fill="#7c6b52" />
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M${front - 40 - (i % 4) * 22},${G - 800 + i * 70} l22,-14 l-8,16 l24,3 l-22,10 z`} fill="#fff" opacity={0.7 + 0.3 * Math.sin(frame / 5 + i)} />
      ))}
    </>
  );
};

// Inside the dead-letter bag.
const BagInside: React.FC<{ frame: number; sway?: number; blank?: number }> = ({ frame, sway = 1, blank = 0 }) => (
  <>
    <rect x={-400} y={-400} width={3400} height={2800} fill="#5b3a21" />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={-400} y1={-300 + i * 220} x2={2900} y2={-300 + i * 220 + 40} stroke="#4a2e19" strokeWidth={10} />)}
    <path d="M700,560 Q1200,380 1700,560 L1740,1500 L660,1500 Z" fill="#9a5b30" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 28 }).map((_, i) => {
      const x = 760 + (i % 7) * 135 + (random(`bx${i}`) - 0.5) * 30;
      const y = 560 + Math.floor(i / 7) * 180 - 120 + Math.sin(frame / 14 + i) * 5 * sway;
      return <Envelope key={i} x={x} y={y} rot={(random(`br${i}`) - 0.5) * 36} s={2.1} blank />;
    })}
    <g transform="translate(1000 1100)">
      <rect x={-130} y={-60} width={260} height={120} rx={10} fill="#fff4d6" stroke={INK} strokeWidth={6} transform="rotate(-6)" />
      <text x={0} y={-10} fontSize={34} fontWeight={900} textAnchor="middle" fill="#7a3e2b" fontFamily="Montserrat" transform="rotate(-6)">
        DEAD LETTERS
      </text>
      <text x={0} y={32} fontSize={26} fontWeight={800} textAnchor="middle" fill="#7a3e2b" fontFamily="Montserrat" transform="rotate(-6)">
        NO ADDRESS
      </text>
    </g>
    {blank > 0 ? (
      <g transform={`translate(1200 ${1200 - blank * 460}) scale(${1 + blank * 0.4})`} opacity={Math.min(1, blank * 3)}>
        <Envelope x={0} y={0} rot={-4} s={5} blank />
      </g>
    ) : null}
  </>
);

const Goat: React.FC<{ x: number; frame: number; chew?: boolean; flip?: boolean }> = ({ x, frame, chew, flip }) => (
  <g transform={`translate(${x} ${G}) scale(${flip ? -1 : 1} 1)`}>
    {[-70, -35, 45, 80].map((lx) => <rect key={lx} x={lx - 9} y={-80} width={18} height={80} rx={7} fill="#f3efe6" stroke={INK} strokeWidth={5} />)}
    <ellipse cx={0} cy={-130} rx={110} ry={65} fill="#f7f3ea" stroke={INK} strokeWidth={6} />
    <g transform={`translate(112 ${-180 + (chew ? Math.sin(frame / 3) * 4 : 0)})`}>
      <ellipse cx={0} cy={0} rx={48} ry={38} fill="#f7f3ea" stroke={INK} strokeWidth={6} />
      <path d="M-14,-30 q-26,-50 -44,-34 M14,-30 q26,-50 44,-34" fill="none" stroke="#8a6a3a" strokeWidth={10} strokeLinecap="round" />
      <path d="M-6,34 q0,40 8,52 q10,-12 6,-52" fill="#f7f3ea" stroke={INK} strokeWidth={5} />
      <circle cx={14} cy={-8} r={8} fill={INK} />
      <circle cx={44} cy={10} r={6} fill={INK} />
    </g>
  </g>
);

// ------------------------------------------------------------ people

const hatless = { hat: undefined } as Pick<WhoOptions, "hat">;
const pip = (c: Ctx, x: number, o: WhoOptions = {}, lost = false) => who(c, "pip", x, { hat: "🧢", ...(lost ? hatless : {}), ...o });
const finch = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "finch", x, { flip: true, ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });

// A mailbag hanging at Pip's side.
const Bag: React.FC<{ x: number; y?: number; s?: number; swing?: number }> = ({ x, y = G - 150, s = 1, swing = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
    <rect x={-60} y={0} width={120} height={96} rx={16} fill="#9a5b30" stroke={INK} strokeWidth={7} />
    <path d="M-60,22 Q0,70 60,22" fill="none" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={50} r={9} fill="#ffd23f" stroke={INK} strokeWidth={4} />
  </g>
);

const Rake: React.FC<{ x: number; tilt?: number }> = ({ x, tilt = 0 }) => (
  <g transform={`translate(${x} ${G - 20}) rotate(${tilt})`}>
    <line x1={0} y1={0} x2={60} y2={-420} stroke={INK} strokeWidth={17} strokeLinecap="round" />
    <line x1={0} y1={0} x2={60} y2={-420} stroke="#c98a4b" strokeWidth={9} strokeLinecap="round" />
    <path d="M-60,6 H60" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    {[-52, -26, 0, 26, 52].map((tx) => <line key={tx} x1={tx} y1={6} x2={tx} y2={34} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
  </g>
);

const Stamp: React.FC<{ p: number }> = ({ p }) =>
  p <= 0 ? null : (
    <g transform={`translate(1200 1010) rotate(-14) scale(${1 + (1 - Math.min(1, p * 5)) * 1.4})`} opacity={Math.min(1, p * 6)}>
      <rect x={-250} y={-60} width={500} height={120} rx={12} fill="none" stroke="#d6322e" strokeWidth={14} />
      <text x={0} y={30} fontSize={86} fontWeight={900} textAnchor="middle" fill="#d6322e" fontFamily="Montserrat">
        DELIVERED
      </text>
    </g>
  );

// ------------------------------------------------------------ the shots

const NEST_CAM = (z: number): Cam => ({ x: PX, y: G - 90, z });

const shots: Film["shots"] = {
  // "Nobody here may sweep Orchard Lane. Yesterday, I swept it."
  rule: (c) => {
    const yes = c.at("yesterday", 2.7);
    if (c.t < yes)
      return {
        cam: lerpCam({ x: PX, y: G - 300, z: 3.2 }, { x: 1180, y: G - 360, z: 1.15 }, ease(c.t, 0.4, yes - 0.1)),
        set: lane(c, { wind: 1.6 }),
        actors: (
          <>
            {pip(c, 700, { mood: "happy" })}
            <Bag x={760} />
            {finch(c, 1760, { mood: "angry" })}
            <Rake x={1640} tilt={4} />
          </>
        ),
        fx: <Swirl frame={c.frame} cx={PX} cy={G - 330} n={34} />,
      };
    return {
      cam: lerpCam({ x: 880, y: pipFace(c), z: 2.5 }, { x: 880, y: pipFace(c), z: 3 }, ease(c.t, yes, end(c))),
      set: lane(c, { cover: 0.6 }),
      actors: pip(c, 880, { mood: "sad", hold: "🧹", talk: c.t < c.dur }),
    };
  },
  // "Knee-deep leaves fill the lane. Gold, red, brown. Not one swept since October."
  lane: (c) => {
    const gold = c.at("gold", 1.6) - 0.1;
    const red = c.at("red", 2.3) - 0.05;
    const brown = c.at("brown", 2.9) - 0.05;
    const not = c.at("not", 3.5) - 0.1;
    const look = (col: string, t0: number, t1: number) => {
      const l = leafOf(col);
      return { cam: lerpCam({ x: PX + l.x * 1.3 - 30, y: G + l.y * 1.3 + 40, z: 3.2 }, { x: PX + l.x * 1.3 + 20, y: G + l.y * 1.3 + 30, z: 3.6 }, ease(c.t, t0, t1)), set: lane(c, { wind: 1.4 }), actors: null as React.ReactNode };
    };
    if (c.t < gold) return { cam: lerpCam({ x: 620, y: G - 330, z: 1.2 }, { x: 1000, y: G - 330, z: 1.2 }, ease(c.t, 0, gold)), set: lane(c), actors: null };
    if (c.t < red) return look(GOLD, gold, red);
    if (c.t < brown) return look(RED, red, brown);
    if (c.t < not) return look(BROWN, brown, not);
    return {
      cam: lerpCam({ x: 1400, y: G - 300, z: 1.6 }, { x: 1180, y: G - 380, z: 1.05 }, ease(c.t, not, end(c))),
      set: lane(c),
      actors: (
        <>
          {finch(c, 1760, { mood: "angry" })}
          <Rake x={1640} tilt={4} />
        </>
      ),
    };
  },
  // "I'm Pip, the mailman. I asked old Finch why. He said, "Last time I told you a secret, the goat knew by lunch.""
  pip: (c) => {
    const ask = c.at("asked", 1.5) - 0.2;
    const said = c.at("said", 3.2) - 0.1;
    const goat = c.at("goat", 6.2) - 0.3;
    if (c.t >= c.dur)
      return { cam: lerpCam({ x: 1000, y: pipFace(c), z: 3 }, { x: 1000, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)), set: lane(c), actors: pip(c, 1000, { mood: "happy", talk: true }), shake: 5 };
    if (c.t < ask)
      return { cam: lerpCam({ x: 1000, y: G - 330, z: 2 }, { x: 1000, y: G - 330, z: 2.3 }, ease(c.t, 0, ask)), set: lane(c), actors: pip(c, 1000, { mood: "smug", hold: "✉️", talk: true }) };
    if (c.t < said)
      return { cam: lerpCam({ x: 1340, y: G - 330, z: 1.5 }, { x: 1360, y: G - 330, z: 1.65 }, ease(c.t, ask, said)), set: lane(c), actors: (<>{pip(c, 1100, { mood: "happy", talk: c.t > ask && c.t < said - 0.4 })}{finch(c, 1620, { mood: "angry" })}</>) };
    if (c.t < goat)
      return { cam: lerpCam({ x: 1620, y: pipFace(c) + 20, z: 2.3 }, { x: 1620, y: pipFace(c) + 20, z: 2.6 }, ease(c.t, said, goat)), set: lane(c), actors: finch(c, 1620, { mood: "smug", talk: true }) };
    return {
      cam: lerpCam({ x: 1900, y: G - 200, z: 2.2 }, { x: 1900, y: G - 200, z: 2.5 }, ease(c.t, goat, end(c))),
      set: lane(c),
      actors: (
        <>
          <Goat x={1900} frame={c.frame} chew />
          <g transform={`translate(${1960 + Math.sin(c.frame / 3) * 6} ${G - 150})`}><Envelope x={0} y={0} s={1.3} /></g>
        </>
      ),
    };
  },
  // "My bag was heavy. Forty letters for nobody. No address, and I can't bin them."
  bag: (c) => {
    const forty = c.at("forty", 1.6) - 0.1;
    const addr = c.at("address", 3.2) - 0.1;
    if (c.t < forty) {
      const x = interpolate(c.t, [0, forty], [640, 940], clamp);
      return { cam: lerpCam({ x: 780, y: G - 240, z: 1.8 }, { x: 900, y: G - 240, z: 1.9 }, ease(c.t, 0, forty)), set: lane(c), actors: (<>{pip(c, x, { mood: "sad", step: c.frame / 8 })}<Bag x={x + 70} swing={Math.sin(c.frame / 8) * 5} /></>) };
    }
    return {
      cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 900, z: 1.25 }, ease(c.t, forty, end(c))),
      set: <BagInside frame={c.frame} blank={ease(c.t, addr, addr + 0.5)} />,
      actors: null,
    };
  },
  // "Then the wind took my hat into the leaves. So I swept. Swish."
  hat: (c) => {
    const wind = c.at("wind", 0.9);
    const leaves = c.at("leaves", 1.9);
    const swept = c.at("swept", 2.9);
    const swish = c.at("swish", 3.6);
    const p = ease(c.t, wind, leaves);
    const flown = c.t >= wind && c.t < leaves + 0.1;
    const cover = interpolate(c.t, [swept, swish + 0.5], [1, 0.55], clamp);
    const x = interpolate(c.t, [swept, swish + 0.4], [800, 960], clamp);
    return {
      cam: c.t < swept ? lerpCam({ x: 920, y: G - 330, z: 1.35 }, { x: 1000, y: G - 330, z: 1.2 }, ease(c.t, 0, swept)) : lerpCam({ x: 1080, y: G - 300, z: 1.3 }, { x: 1100, y: G - 280, z: 1.45 }, ease(c.t, swept, end(c))),
      set: lane(c, { cover, wind: c.t > wind ? 2.2 : 1 }),
      actors: (
        <>
          {pip(c, c.t < swept ? 800 : x, { mood: c.t < wind ? "happy" : c.t < swept ? "shock" : "angry", hold: c.t >= swept ? "🧹" : undefined, step: c.t > swept ? c.frame / 6 : undefined }, c.t >= wind)}
          {flown ? (
            <text x={800 + (PX - 120 - 800) * p} y={G - 390 - Math.sin(p * Math.PI) * 260 + p * 140} fontSize={96} textAnchor="middle" transform={`rotate(${p * 420} ${800 + (PX - 120 - 800) * p} ${G - 390})`}>
              🧢
            </text>
          ) : null}
        </>
      ),
      fx: c.t >= wind && c.t < swept ? <Swirl frame={c.frame} cx={900} cy={G - 400} n={14} /> : undefined,
    };
  },
  // "The lane went quiet. The baker dropped his bread. Finch whispered, "The frost comes at five.""
  hush: (c) => {
    const baker_ = c.at("baker", 1.4) - 0.1;
    const dropped = c.at("dropped", 2.0);
    const fin = c.at("finch", 3.3) - 0.1;
    const frost = c.at("frost", 4.4) - 0.1;
    const wide = { cover: 0.55 };
    if (c.t < baker_) return { cam: lerpCam({ x: 1200, y: G - 360, z: 1.0 }, { x: 1300, y: G - 360, z: 1.1 }, ease(c.t, 0, baker_)), set: lane(c, wide), actors: (<>{pip(c, 900, { mood: "shock" }, true)}{finch(c, 1700, { mood: "shock" })}{baker(c, 500, { mood: "shock", hold: "🥖" })}</>) };
    if (c.t < fin) {
      const f = ease(c.t, dropped, dropped + 0.5);
      return {
        cam: lerpCam({ x: 1100, y: pipFace(c), z: 2.3 }, { x: 1100, y: pipFace(c), z: 2.5 }, ease(c.t, baker_, fin)),
        set: lane(c, wide),
        actors: (
          <>
            {baker(c, 1100, { mood: "shock", hold: c.t < dropped ? "🥖" : undefined })}
            {c.t >= dropped ? <text x={1235} y={G - 250 + f * 230} fontSize={90} textAnchor="middle" transform={`rotate(${f * 70} 1235 ${G - 250 + f * 230})`}>🥖</text> : null}
          </>
        ),
      };
    }
    if (c.t < frost) return { cam: lerpCam({ x: 1540, y: pipFace(c), z: 2.4 }, { x: 1540, y: pipFace(c), z: 2.8 }, ease(c.t, fin, frost)), set: lane(c, wide), actors: finch(c, 1540, { mood: "shock", talk: true }) };
    return { cam: lerpCam({ x: 1200, y: 1080, z: 1.0 }, { x: 1200, y: 1040, z: 1.12 }, ease(c.t, frost, end(c))), set: <Vista frame={c.frame} front={interpolate(c.t, [frost, end(c)], [640, 1180], clamp)} sun={ease(c.t, frost, end(c))} />, actors: null };
  },
  // "Twenty years ago, a sweeper cleared this lane."
  past: (c) => {
    const sw = c.at("sweeper", 1.6);
    const cover = interpolate(c.t, [sw, end(c)], [1, 0.0], clamp);
    const x = interpolate(c.t, [sw, end(c)], [PX - 500, PX + 520], clamp);
    return {
      cam: lerpCam({ x: 1000, y: G - 320, z: 1.15 }, { x: 1300, y: G - 320, z: 1.2 }, ease(c.t, 0, end(c))),
      set: lane(c, { cover, nest: false, hog: null }),
      actors: c.t > sw - 0.3 ? who(c, "a", x, { mood: "happy", hold: "🧹", step: c.frame / 6 }) : null,
      sepia: true,
    };
  },
  // "Under the leaves, a hedgehog slept. The frost came. She woke, and her bed was gone."
  slept: (c) => {
    const frost = c.at("frost", 2.2);
    const woke = c.at("woke", 3.6);
    const gone = c.at("gone", 5.2) - 0.2;
    const fr = ease(c.t, frost, frost + 0.8);
    const wake = ease(c.t, woke, woke + 0.4);
    const roof = c.t < woke ? 1 : 0;
    return {
      cam: lerpCam(NEST_CAM(1.5), NEST_CAM(2.1), ease(c.t, 0, end(c))),
      set: (
        <Cutaway frame={c.frame} mood="dusk" roof={roof} frost={c.t < woke ? fr : 1}>
          {c.t < gone ? <Hedgehog x={PX} y={G - 18} s={1.5} curl={1 - wake} asleep={c.t < woke} frame={c.frame} shiver={wake > 0 ? 1 : 0} /> : null}
          {c.t < woke && c.t > 0.4
            ? [0, 1, 2].map((i) => <text key={i} x={PX + 90 + i * 34} y={G - 190 - i * 44 - ((c.frame + i * 10) % 50)} fontSize={44 + i * 12} fontWeight={900} fill="#fff" opacity={0.8} fontFamily="Montserrat">z</text>)
            : null}
        </Cutaway>
      ),
      actors: null,
      sepia: true,
    };
  },
  // "She walked away, and never came back. The town stopped sweeping."
  left: (c) => {
    const town = c.at("town", 3.3) - 0.2;
    const x = interpolate(c.t, [0.2, town + 0.6], [PX, PX + 1100], clamp);
    const cover = interpolate(c.t, [town, end(c)], [0, 1], clamp);
    return {
      cam: lerpCam({ x: PX + 100, y: G - 160, z: 1.7 }, { x: PX + 800, y: G - 200, z: 1.5 }, ease(c.t, 0.2, town + 0.8)),
      set: lane(c, { cover, nest: c.t > town, hog: null }),
      actors: c.t < town + 1 ? <Hedgehog x={x} y={G - 8} s={0.8} curl={0} step={c.frame / 4} frame={c.frame} /> : null,
      sepia: true,
    };
  },
  // "Until this autumn. A tiny one crept in, and curled up under the gold."
  new: (c) => {
    const tiny = c.at("tiny", 1.5);
    const curled = c.at("curled", 3.4);
    const gold = c.at("gold", 4.4);
    const x = interpolate(c.t, [tiny, curled], [PX + 700, PX], clamp);
    const curl = ease(c.t, curled, curled + 0.6);
    return {
      cam: lerpCam(NEST_CAM(1.45), NEST_CAM(2.0), ease(c.t, 0, end(c))),
      set: (
        <Cutaway frame={c.frame} roof={1}>
          {c.t > tiny - 0.4 ? <Hedgehog x={x} y={G - 22} s={1.0} curl={curl} step={c.t < curled ? c.frame / 4 : undefined} asleep={curl > 0.9} frame={c.frame} flip={false} /> : null}
          {c.t > gold ? <LeafShape x={PX - 140} y={G - 330} rot={20} s={3} col={GOLD} /> : null}
        </Cutaway>
      ),
      actors: null,
      warm: true,
    };
  },
  // "The nest lay open to the sky. Something small was shaking."
  open: (c) => {
    const sm = c.at("small", 2.4) - 0.2;
    const sh = interpolate(c.t, [0, end(c)], [0.5, 1.3]);
    return {
      cam: c.t < sm ? lerpCam({ x: 900, y: G - 260, z: 1.4 }, NEST_CAM(2.3), ease(c.t, 0, sm)) : lerpCam(NEST_CAM(2.5), NEST_CAM(3.4), ease(c.t, sm, end(c))),
      set: lane(c, { mood: "dusk", cover: 0.55, hog: { curl: 0.5, shiver: sh }, cold: 0.12, front: 120 }),
      actors: c.t < sm ? pip(c, 760, { mood: "shock" }, true) : null,
    };
  },
  // "I raked the leaves back. The wind blew them off. The bell rang four."
  rake: (c) => {
    const back = c.at("back", 1.4);
    const wind = c.at("wind", 2.4);
    const bell = c.at("bell", 3.7) - 0.1;
    if (c.t >= bell) {
      const sw = Math.sin((c.t - bell) * 9) * Math.exp(-(c.t - bell) * 0.5);
      return { cam: lerpCam({ x: 1200, y: G - 650, z: 1.0 }, { x: 1200, y: G - 760, z: 1.3 }, ease(c.t, bell, end(c))), set: <Tower frame={c.frame} swing={sw} h={4} m={0} />, actors: null, shake: 3 };
    }
    const cover = c.t < wind ? interpolate(c.t, [0.4, back], [0.55, 0.95], clamp) : interpolate(c.t, [wind, wind + 0.6], [0.95, 0.2], clamp);
    const drift = ease(c.t, wind, wind + 1.0);
    const rx = 880 + Math.sin(c.t * 8) * 40 * (c.t < wind ? 1 : 0);
    return {
      cam: lerpCam({ x: 1040, y: G - 300, z: 1.35 }, { x: 1100, y: G - 300, z: 1.2 }, ease(c.t, 0, wind)),
      set: lane(c, { mood: "dusk", cover, drift, hog: { curl: 0.5, shiver: 1 }, cold: 0.14, front: 200, wind: 2.5 }),
      actors: (
        <>
          {pip(c, rx - 60, { mood: c.t < wind ? "angry" : "shock", step: c.t < wind ? c.frame / 6 : undefined }, true)}
          <Rake x={rx + 120} tilt={-12 + Math.sin(c.t * 8) * 8} />
          {finch(c, 1700, { mood: "shock" })}
        </>
      ),
      fx: c.t > wind ? <Swirl frame={c.frame} cx={1300} cy={G - 300} n={26} spread={1.8} /> : undefined,
    };
  },
  // "Half past four. The frost reached the gate."
  half: (c) => {
    const past = c.at("past", 1.0);
    const gate = c.at("gate", 2.6) - 0.3;
    if (c.t < gate)
      return { cam: lerpCam({ x: 1200, y: G - 760, z: 1.1 }, { x: 1200, y: G - 780, z: 1.3 }, ease(c.t, 0, gate)), set: <Tower frame={c.frame} h={4} m={30 * ease(c.t, 0.1, past + 0.5)} />, actors: null };
    const front = interpolate(c.t, [gate, end(c)], [330, 600], clamp);
    return {
      cam: lerpCam({ x: 760, y: G - 260, z: 1.45 }, { x: 900, y: G - 280, z: 1.3 }, ease(c.t, gate, end(c))),
      set: lane(c, { mood: "dusk", cover: 0.2, drift: 1, hog: { curl: 0.5, shiver: 1.2 }, cold: 0.2, front }),
      actors: (
        <>
          {pip(c, 1000, { mood: "shock" }, true)}
          {finch(c, 1500, { mood: "shock" })}
        </>
      ),
    };
  },
  // "Then I looked at my bag. Forty letters for nobody."
  nobody: (c) => {
    const bagW = c.at("bag", 1.6) - 0.15;
    const forty = c.at("forty", 2.1) - 0.1;
    if (c.t < bagW) return { cam: lerpCam({ x: 1000, y: pipFace(c), z: 2.4 }, { x: 1000, y: pipFace(c), z: 2.9 }, ease(c.t, 0, bagW)), set: lane(c, { mood: "dusk", cover: 0.2, drift: 1, hog: { curl: 0.5, shiver: 1.2 }, cold: 0.2, front: 640 }), actors: (<>{pip(c, 1000, { mood: c.t > 0.7 ? "smug" : "shock" }, true)}</>) };
    if (c.t < forty) return { cam: lerpCam({ x: 1040, y: G - 120, z: 2.6 }, { x: 1040, y: G - 130, z: 3.0 }, ease(c.t, bagW, forty)), set: lane(c, { mood: "dusk", cover: 0.2, drift: 1, hog: { curl: 0.5, shiver: 1.2 }, cold: 0.2, front: 650 }), actors: (<>{pip(c, 1000, { mood: "smug" }, true)}<Bag x={1090} /></>) };
    return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 900, z: 1.25 }, ease(c.t, forty, end(c))), set: <BagInside frame={c.frame} blank={ease(c.t, forty + 0.5, forty + 1.0)} />, actors: null, warm: true };
  },
  // "I tucked them round her, one by one. Then I pulled the leaves over the top."
  tuck: (c) => {
    const tucked = c.at("tucked", 0.7);
    const pulled = c.at("pulled", 3.4) - 0.2;
    const prog = ease(c.t, tucked, pulled - 0.5);
    const n = prog * 40;
    const f = (prog * 40) % 1;
    const cover = interpolate(c.t, [pulled, pulled + 1.0], [0.2, 0.95], clamp);
    const bx = 880;
    return {
      cam: lerpCam({ x: 940, y: G - 200, z: 1.5 }, { x: 960, y: G - 180, z: 1.6 }, ease(c.t, 0, end(c))),
      set: lane(c, { mood: "dusk", cover, drift: c.t > pulled ? 0 : 1, hog: { curl: 0.8, shiver: Math.max(0, 1 - prog) }, letters: n, cold: 0.2, front: 700, glow: prog }),
      actors: (
        <>
          {pip(c, 760, { mood: "happy", step: c.t > tucked && c.t < pulled ? c.frame / 5 : undefined }, true)}
          <Bag x={bx - 30} />
          {prog > 0 && prog < 1 ? <Envelope x={bx + (PX - 80 - bx) * f} y={G - 150 - Math.sin(f * Math.PI) * 190 + f * 120} rot={f * 300} s={1.1} /> : null}
        </>
      ),
    };
  },
  // "Frost covered the lane. White on every leaf. Under the pile, a tiny snore."
  snore: (c) => {
    const under = c.at("under", 3.4) - 0.1;
    if (c.t < under)
      return {
        cam: lerpCam({ x: 1100, y: G - 340, z: 1.1 }, { x: 1250, y: G - 300, z: 1.4 }, ease(c.t, 0, under)),
        set: lane(c, { mood: "dusk", cover: 0.95, front: interpolate(c.t, [0, 2.2], [760, 2700], clamp), cold: 0.28, wind: 0.3, fall: false }),
        actors: (
          <>
            {pip(c, 800, { mood: "happy" }, true)}
            {finch(c, 1700, { mood: "happy" })}
            {[800, 1700].map((bx) => <circle key={bx} cx={bx + (bx < 1000 ? 40 : -40)} cy={G - 330 - ((c.frame * 2 + bx) % 60)} r={14 + ((c.frame + bx) % 30) * 0.6} fill="#fff" opacity={0.5} />)}
          </>
        ),
      };
    return {
      cam: lerpCam(NEST_CAM(1.7), NEST_CAM(2.1), ease(c.t, under, end(c))),
      set: (
        <Cutaway frame={c.frame} mood="dusk" roof={1}>
          <LetterHeap n={40} />
          <Hedgehog x={PX} y={G - 40} s={1.5} curl={0.9} asleep frame={c.frame} />
          <ellipse cx={PX} cy={G - 100} rx={280} ry={110} fill="#ffb347" opacity={0.3} />
          {[0, 1, 2].map((i) => <text key={i} x={PX + 100 + i * 34} y={G - 230 - i * 44 - ((c.frame + i * 10) % 50)} fontSize={44 + i * 12} fontWeight={900} fill="#fff" opacity={0.85} fontFamily="Montserrat">z</text>)}
        </Cutaway>
      ),
      actors: null,
      warm: true,
    };
  },
  // "Finch picked up one envelope. "To Nobody, Orchard Lane." He tucked it in. "Delivered.""
  delivered: (c) => {
    const to = c.at("to", 1.7) - 0.15;
    const tucked = c.at("tucked", 4.2) - 0.1;
    const deliv = c.at("delivered", 5.6) - 0.1;
    const cold = { mood: "dusk" as const, cover: 0.95, front: 2700, cold: 0.28, wind: 0.3, fall: false, letters: 0, hog: null };
    if (c.t < to) return { cam: lerpCam({ x: 1500, y: pipFace(c), z: 2.0 }, { x: 1500, y: pipFace(c), z: 2.4 }, ease(c.t, 0, to)), set: lane(c, cold), actors: finch(c, 1500, { mood: "smug", hold: "✉️" }), warm: true };
    if (c.t < tucked) return { cam: { x: 1200, y: 960, z: 1.0 }, set: <rect x={-400} y={-400} width={3400} height={2800} fill="#2d3a6b" />, actors: (<><Envelope x={1200} y={1000} rot={-4} s={6.5} /><text x={1200} y={1090} fontSize={44} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat" transform="rotate(-4 1200 1090)">To Nobody,</text><text x={1200} y={1142} fontSize={40} fontWeight={800} textAnchor="middle" fill={INK} fontFamily="Montserrat" transform="rotate(-4 1200 1142)">Orchard Lane</text></>) };
    if (c.t < deliv) {
      const p = ease(c.t, tucked, tucked + 0.9);
      return { cam: lerpCam({ x: 1400, y: G - 200, z: 1.5 }, { x: 1250, y: G - 160, z: 2.0 }, ease(c.t, tucked, deliv)), set: lane(c, cold), actors: (<>{finch(c, 1480 - 140 * p, { mood: "happy" })}<Envelope x={1360 - 150 * p} y={G - 250 + 130 * p} rot={-20 + p * 20} s={1.1} /></>), warm: true };
    }
    const st = ease(c.t, deliv + 0.05, deliv + 0.2);
    return { cam: { x: 1200, y: 960, z: 1.0 }, set: <rect x={-400} y={-400} width={3400} height={2800} fill="#2d3a6b" />, actors: (<><Envelope x={1200} y={1000} rot={-4} s={6.5} /><Stamp p={st} /></>), warm: true };
  },
  // "So I don't care how messy it gets..." (loops to the first line)
  end: (c) => ({
    cam: lerpCam({ x: 900, y: G - 360, z: 1.7 }, { x: PX, y: G - 300, z: 3.2 }, ease(c.t, 0.6, end(c) + 0.4)),
    set: lane(c, { wind: 1.7 }),
    actors: pip(c, 760, { mood: "smug", talk: c.t < 1.8 }, true),
    fx: <Swirl frame={c.frame} cx={PX} cy={G - 330} n={34} />,
  }),
};

export const film: Film = {
  shots,
  beats: [
    { scene: "bag", word: "address", sound: "tick", volume: 0.4 },
    { scene: "hat", word: "wind", sound: "whoosh", volume: 0.4 },
    { scene: "hat", word: "swish", sound: "swish", volume: 0.7 },
    { scene: "hush", word: "dropped", sound: "thud", volume: 0.4 },
    { scene: "slept", word: "frost", sound: "riser", volume: 0.2 },
    { scene: "slept", word: "gone", sound: "slideDown", volume: 0.3 },
    { scene: "new", word: "curled", sound: "pop", volume: 0.3 },
    { scene: "rake", word: "wind", sound: "whoosh", volume: 0.5 },
    { scene: "rake", word: "rang", sound: "ding", volume: 0.5 },
    { scene: "rake", word: "four", sound: "ding", volume: 0.5 },
    { scene: "half", word: "past", sound: "tick", volume: 0.4 },
    { scene: "tuck", word: "pulled", sound: "swish", volume: 0.5 },
    { scene: "delivered", word: "delivered", sound: "thud", volume: 0.8 },
  ],
};
