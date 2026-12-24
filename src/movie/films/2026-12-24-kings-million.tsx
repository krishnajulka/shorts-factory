import React from "react";
import { random } from "remotion";
import { CharacterView, characterHeight } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { Cobbles, GROUND, Sky, Skyline } from "../sets";

// 2026-12-24: the king's million. Bank front, harbour, market, the counting room.
const INK = "#15121c";
const G = GROUND;
const GOLD = "#ffd23f";
const RED = "#d8263c";
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type PO = WhoOptions & { sq?: number; mouth?: number; key?: string };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} ch={c.cast.pip} x={x} y={y} o={o} />;
const king = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="king" c={c} ch={c.cast.king} x={x} y={y} o={{ hat: "crown", ...o }} />;
const guard = (c: Ctx, x: number, y: number, o: PO = {}) => <P key={o.key ?? "guard"} c={c} ch={c.cast.guard} x={x} y={y} o={o} />;
const topOf = (c: Ctx, s: number) => G - characterHeight(c.cast.pip) * s;

const Coin: React.FC<{ x: number; y: number; r?: number; spin?: number }> = ({ x, y, r = 36, spin = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.15, Math.abs(Math.cos(spin)))} 1)`}>
    <circle r={r} fill={GOLD} {...st} strokeWidth={5} />
    <circle r={r * 0.62} fill="none" stroke="#c98a14" strokeWidth={4} />
    <path d={`M0,${-r * 0.3} V${r * 0.3}`} stroke="#c98a14" strokeWidth={5} />
  </g>
);
const Stack: React.FC<{ x: number; y: number; n: number; w?: number }> = ({ x, y, n, w = 90 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <ellipse key={i} cx={x + (i % 2) * 3} cy={y - i * 16} rx={w / 2} ry={11} fill={i % 2 ? GOLD : "#ffe27a"} {...st} strokeWidth={4} />
    ))}
  </g>
);
const Pile: React.FC<{ x: number; y: number; w: number; h: number; seed?: string }> = ({ x, y, w, h, seed = "p" }) => (
  <g>
    <path d={`M${x - w / 2},${y} Q${x - w / 4},${y - h * 1.1} ${x},${y - h} Q${x + w / 4},${y - h * 1.1} ${x + w / 2},${y} Z`} fill={GOLD} {...st} />
    {Array.from({ length: 26 }).map((_, i) => {
      const a = random(`${seed}a${i}`);
      const b = random(`${seed}b${i}`);
      return <Coin key={i} x={x + (a - 0.5) * w * 0.8} y={y - 14 - b * h * (1 - Math.abs(a - 0.5) * 1.4)} r={26 + b * 8} spin={i * 1.3} />;
    })}
  </g>
);
const Bag: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-110,0 L-90,-170 Q0,-210 90,-170 L110,0 Z" fill="#a8682f" {...st} />
    <path d="M-100,-80 Q0,-30 100,-80 L106,-30 Q0,20 -106,-30 Z" fill="#c98a4b" {...st} strokeWidth={5} />
    <path d="M-60,-170 Q0,-300 60,-170" fill="none" stroke="#6b4226" strokeWidth={16} strokeLinecap="round" />
    <rect x={-22} y={-110} width={44} height={36} rx={6} fill={GOLD} {...st} strokeWidth={4} />
  </g>
);
const Clock: React.FC<{ x: number; y: number; r?: number; hour: number; min?: number; ring?: boolean; frame?: number }> = ({ x, y, r = 110, hour, min = 0, ring, frame = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ring ? Math.sin(frame * 2.2) * 5 : 0})`}>
    <circle r={r} fill="#fffaf0" {...st} strokeWidth={10} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M0,${-r * 0.82} v${r * 0.14}`} {...st} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
    <path d={`M0,0 V${-r * 0.75}`} {...st} strokeWidth={7} transform={`rotate(${min * 6})`} />
    <path d={`M0,0 V${-r * 0.5}`} {...st} strokeWidth={11} stroke={RED} transform={`rotate(${(hour % 12) * 30 + min * 0.5})`} />
    <circle r={8} fill={INK} />
  </g>
);

// The donkey's absurd hat: a wide straw brim, a red band, flowers, a feather, a bell.
const Hat: React.FC<{ x: number; y: number; s?: number; rot?: number; frame?: number }> = ({ x, y, s = 1, rot = 0, frame = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={150} ry={30} fill="#f2c96b" {...st} />
    <path d="M-62,-4 Q-66,-96 0,-104 Q66,-96 62,-4 Z" fill="#f7d98a" {...st} />
    <path d="M-64,-30 Q0,-14 64,-30 L62,-6 Q0,10 -62,-6 Z" fill={RED} {...st} strokeWidth={5} />
    {[[-40, -22, "#ff7eb6"], [0, -14, "#5cc8e8"], [38, -22, "#ffffff"]].map(([a, b, col], i) => (
      <g key={i} transform={`translate(${a} ${b})`}>
        {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-13} rx={8} ry={13} fill={col as string} stroke={INK} strokeWidth={3} transform={`rotate(${r})`} />)}
        <circle r={6} fill={GOLD} stroke={INK} strokeWidth={2} />
      </g>
    ))}
    <path d={`M20,-96 Q${70 + Math.sin(frame / 5) * 8},-190 30,-250 Q${-10 + Math.sin(frame / 5) * 8},-190 20,-96 Z`} fill="#ff4d6d" {...st} strokeWidth={5} />
    <circle cx={0} cy={-110} r={16} fill={GOLD} {...st} strokeWidth={5} />
    <path d="M-150,0 V26 M150,0 V26" {...st} strokeWidth={5} />
    {[-110, -70, 70, 110].map((a) => <circle key={a} cx={a} cy={30} r={9} fill={GOLD} stroke={INK} strokeWidth={3} />)}
  </g>
);

// A donkey facing right; head centre at local (205,-330). `hat` puts the hat on between its ears.
const Donkey: React.FC<{ x: number; y: number; s?: number; flip?: boolean; frame: number; walk?: number; hat?: boolean; hatLift?: number; mouth?: number }> = ({ x, y, s = 1, flip, frame, walk = 0, hat, hatLift = 0, mouth = 0 }) => {
  const w = Math.sin(frame / 3) * walk;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M-120,-170 Q-190,-160 -190,-70 Q-170,-110 -140,-120 Z`} fill="#6c7078" {...st} strokeWidth={5} />
      {[[-90, 1], [110, 1], [-50, -1], [150, -1]].map(([lx, d], i) => (
        <g key={i}>
          <path d={`M${lx},-150 L${(lx as number) + (d as number) * w * 22},-18`} {...st} strokeWidth={28} stroke="#8d939c" />
          <path d={`M${(lx as number) + (d as number) * w * 22 - 18},-18 h42`} {...st} strokeWidth={14} stroke={INK} />
        </g>
      ))}
      <ellipse cx={20} cy={-190} rx={175} ry={95} fill="#9aa0a6" {...st} />
      <ellipse cx={30} cy={-150} rx={120} ry={46} fill="#d9dde2" opacity={0.7} />
      <path d="M110,-230 L170,-340 L250,-320 L250,-250 Z" fill="#9aa0a6" {...st} />
      <ellipse cx={215} cy={-330 + w * 3} rx={78} ry={58} fill="#9aa0a6" {...st} />
      <ellipse cx={265} cy={-308 + w * 3} rx={50} ry={38} fill="#e9d5b7" {...st} strokeWidth={5} />
      <circle cx={285} cy={-318} r={7} fill={INK} />
      <circle cx={190} cy={-346 + w * 3} r={11} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={194} cy={-346 + w * 3} r={5} fill={INK} />
      <path d={`M252,${-286 + w * 3} q${14},${6 + mouth * 24} ${28},0`} fill="none" stroke={INK} strokeWidth={5} />
      {hat ? <Hat x={205} y={-384 + w * 3 - hatLift} s={0.9} frame={frame} /> : null}
      <path d="M170,-380 L140,-500 L205,-398 Z" fill="#8d939c" {...st} strokeWidth={5} />
      <path d="M230,-382 L262,-500 L205,-396 Z" fill="#8d939c" {...st} strokeWidth={5} />
    </g>
  );
};

const Boat: React.FC<{ x: number; y: number; s?: number; frame: number; rot?: number }> = ({ x, y, s = 1, frame, rot }) => (
  <g transform={`translate(${x} ${y + Math.sin(frame / 12) * 8}) rotate(${rot ?? Math.sin(frame / 14) * 2}) scale(${s})`}>
    <path d="M-30,-160 V-560" {...st} strokeWidth={14} />
    <path d="M-20,-540 Q250,-430 220,-190 L-20,-190 Z" fill="#fffaf0" {...st} />
    <path d="M-20,-440 Q160,-400 205,-330 M-20,-340 Q140,-310 215,-260" fill="none" stroke={RED} strokeWidth={14} />
    <path d="M-30,-560 L-120,-540 L-30,-520 Z" fill="#ff4d6d" {...st} strokeWidth={5} />
    <path d="M-290,-170 H280 Q230,-20 130,-8 H-180 Q-260,-30 -290,-170 Z" fill="#c2523f" {...st} />
    <path d="M-270,-110 H250" stroke="#fff" strokeWidth={12} />
    {[-160, -40, 80].map((a) => <circle key={a} cx={a} cy={-100} r={16} fill="#bfe6f7" {...st} strokeWidth={5} />)}
  </g>
);

const Sea: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <rect x={-300} y={G - 170} width={3000} height={900} fill="#3fa7d6" />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M-300,${G - 120 + i * 70} q150,-30 300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0`} fill="none" stroke="#bfe6f7" strokeWidth={6} transform={`translate(${((frame * (1 + (i % 3) * 0.4)) % 300) - 300} 0)`} opacity={0.6} />
    ))}
  </g>
);
const Harbour: React.FC<{ frame: number; boat?: boolean; boatX?: number }> = ({ frame, boat = true, boatX = 1550 }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Sea frame={frame} />
    {boat ? <Boat x={boatX} y={G - 60} s={0.95} frame={frame} /> : null}
    <rect x={-300} y={G - 30} width={1500} height={900} fill="#b07a4a" {...st} strokeWidth={8} />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M-300,${G + 20 + i * 90} H1200`} stroke="#8c5c34" strokeWidth={6} />)}
    {[40, 560, 1080].map((x) => <g key={x}><rect x={x - 26} y={G - 120} width={52} height={96} rx={10} fill="#4a3a28" {...st} strokeWidth={6} /><ellipse cx={x} cy={G - 120} rx={36} ry={14} fill="#6b5338" {...st} strokeWidth={5} /></g>)}
    {/* bunting */}
    <path d="M-100,250 Q500,420 1100,250 T2300,250" fill="none" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 14 }).map((_, i) => <polygon key={i} points="0,0 56,0 28,70" transform={`translate(${60 + i * 170} ${300 + Math.sin(i * 0.9) * 40})`} fill={["#ff7eb6", "#ffd166", "#5cc8e8", "#9b8cff"][i % 4]} stroke={INK} strokeWidth={4} />)}
    {[1900, 2150].map((x, i) => <g key={x} transform={`translate(${x} ${G - 170})`}><path d="M0,0 V-420 M-70,-380 H70" {...st} strokeWidth={14} /><path d="M-70,-380 Q0,-300 70,-380" fill="#ff4d6d" {...st} /></g>)}
  </>
);

const Market: React.FC<{ frame: number; hour?: number; min?: number; ring?: boolean }> = ({ frame, hour = 1, min = 10, ring }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Cobbles mood="day" />
    {/* the big clock tower in the sky */}
    <g transform="translate(1850 380)">
      <rect x={-100} y={-120} width={200} height={900} fill="#e8b48a" {...st} />
      <polygon points="-130,-120 0,-260 130,-120" fill="#b5483a" {...st} />
      <Clock x={0} y={60} r={130} hour={hour} min={min} ring={ring} frame={frame} />
    </g>
    {[250, 820, 1420].map((x, i) => (
      <g key={x} transform={`translate(${x} ${G - 480})`}>
        <path d="M-210,0 L210,0 L180,-130 L-180,-130 Z" fill={["#ff7eb6", "#5cc8e8", "#ffd166"][i]} {...st} />
        {[-150, -50, 50, 150].map((a) => <path key={a} d={`M${a - 24},0 q24,40 48,0`} fill="#fff" stroke={INK} strokeWidth={4} />)}
        <rect x={-190} y={0} width={20} height={480} fill="#6b3f22" {...st} strokeWidth={5} /><rect x={170} y={0} width={20} height={480} fill="#6b3f22" {...st} strokeWidth={5} />
        <rect x={-210} y={330} width={420} height={110} fill="#8a4b2f" {...st} />
        {[-130, -50, 40, 120].map((a, k) => <circle key={a} cx={a} cy={310 - (k % 2) * 10} r={34} fill={["#ff6b6b", "#ffd166", "#69db7c", "#ff9d2e"][k]} {...st} strokeWidth={5} />)}
      </g>
    ))}
    <path d="M-100,200 Q600,340 1300,200 T2500,200" fill="none" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 12 }).map((_, i) => <polygon key={i} points="0,0 56,0 28,70" transform={`translate(${40 + i * 200} ${240 + Math.sin(i) * 20}) rotate(${Math.sin(frame / 12 + i) * 6})`} fill={["#ff7eb6", "#ffd166", "#5cc8e8", "#9b8cff"][i % 4]} stroke={INK} strokeWidth={4} />)}
  </>
);

const BankFront: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Cobbles mood="day" />
    <g>
      <rect x={560} y={G - 1150} width={1000} height={1150} fill="#e9dcc3" {...st} strokeWidth={9} />
      <path d={`M520,${G - 1150} L1060,${G - 1400} L1600,${G - 1150} Z`} fill="#c2523f" {...st} strokeWidth={9} />
      <rect x={800} y={G - 1260} width={520} height={110} rx={10} fill={GOLD} {...st} />
      <text x={1060} y={G - 1175} fontSize={92} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">BANK</text>
      {[640, 800, 1320, 1480].map((x) => <rect key={x} x={x - 30} y={G - 1050} width={60} height={1000} fill="#f7efe0" {...st} strokeWidth={6} />)}
      <rect x={900} y={G - 800} width={320} height={800} rx={20} fill="#6b3f22" {...st} strokeWidth={9} />
      {/* the window chute that pours coins */}
      <rect x={950} y={G - 1090} width={220} height={190} fill="#bfe6f7" {...st} />
      <path d={`M1100,${G - 1010} L1250,${G - 980} L1250,${G - 900} L1120,${G - 920} Z`} fill="#7e848c" {...st} strokeWidth={6} />
    </g>
  </>
);

const Room: React.FC<{ frame: number; hour?: number; min?: number; ring?: boolean }> = ({ frame, hour = 4, min = 58, ring }) => (
  <>
    <rect x={-400} y={-900} width={3200} height={G + 900} fill="#7a3a5c" />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-200 + i * 330} y={-900} width={110} height={G + 600} fill="#6a2f4e" />)}
    <rect x={-400} y={G - 20} width={3200} height={900} fill="#d9c8a0" />
    {Array.from({ length: 24 }).map((_, i) => <rect key={i} x={-400 + (i % 12) * 270 + (Math.floor(i / 12) % 2) * 135} y={G + 40 + Math.floor(i / 12) * 120} width={135} height={120} fill={(i + Math.floor(i / 12)) % 2 ? "#a9946a" : "#e6d6ae"} />)}
    {/* window with the sun going low */}
    <g transform="translate(300 220)">
      <path d="M-170,560 V120 Q-170,-90 0,-90 Q170,-90 170,120 V560 Z" fill="#ffb86b" {...st} strokeWidth={10} />
      <circle cx={0} cy={330} r={80} fill="#fff1c1" />
      <path d="M0,-90 V560 M-170,200 H170" {...st} strokeWidth={8} />
    </g>
    {[820, 1560, 2000].map((x, i) => (
      <g key={x} transform={`translate(${x} ${G - 900})`}>
        <rect x={-95} y={-120} width={190} height={240} fill="#c98a14" {...st} strokeWidth={8} />
        <rect x={-72} y={-98} width={144} height={196} fill={["#9ad0f5", "#f5b98a", "#b9e6a0"][i]} stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={0} rx={44} ry={56} fill={["#9775fa", "#69db7c", "#ffa94d"][i]} stroke={INK} strokeWidth={5} />
        <path d="M-40,-52 l16,-34 l24,24 l24,-24 l16,34 Z" fill={GOLD} stroke={INK} strokeWidth={4} />
        <circle cx={-16} cy={-8} r={7} fill={INK} /><circle cx={16} cy={-8} r={7} fill={INK} />
      </g>
    ))}
    {[1000, 1400, 1850].map((x) => <g key={x} transform={`translate(${x} ${G - 760})`}><rect x={-14} y={0} width={28} height={80} fill={GOLD} {...st} strokeWidth={5} /><path d="M0,-4 q-20,-34 0,-64 q20,30 0,64" fill="#ff9d2e" stroke={INK} strokeWidth={4} /></g>)}
    <Clock x={1200} y={G - 1080} r={150} hour={hour} min={min} ring={ring} frame={frame} />
    {/* royal banners and a swinging chandelier */}
    {[760, 1640, 2080].map((x) => <g key={x} transform={`translate(${x} ${G - 1300})`}><path d="M-60,0 H60 V380 L0,320 L-60,380 Z" fill="#9775fa" {...st} /><path d="M-18,120 L0,80 L18,120 L0,160 Z" fill={GOLD} stroke={INK} strokeWidth={4} /></g>)}
    <g transform={`translate(1700 ${G - 1480}) rotate(${Math.sin(frame / 14) * 4})`}><path d="M0,0 V220" {...st} strokeWidth={8} /><path d="M-130,260 Q0,320 130,260 L100,230 H-100 Z" fill={GOLD} {...st} />{[-100, 0, 100].map((a) => <path key={a} d={`M${a},230 q-14,-34 0,-60 q14,26 0,60`} fill="#ff9d2e" stroke={INK} strokeWidth={4} />)}</g>
    {/* the long table */}
    <rect x={500} y={G - 340} width={1800} height={50} rx={10} fill="#8a4b2f" {...st} />
    <rect x={540} y={G - 290} width={1720} height={290} fill="#6b3f22" {...st} strokeWidth={9} />
  </>
);
const Rows: React.FC<{ missing?: number; shine?: number; x0?: number; y0?: number }> = ({ missing = -1, shine = 0, x0 = 600, y0 = G - 350 }) => (
  <g>
    {Array.from({ length: 17 }).map((_, i) => (i === missing ? (
      <g key={i}>
        <ellipse cx={x0 + i * 100} cy={y0} rx={46} ry={13} fill="#4a2a18" opacity={0.75} />
        {shine > 0 ? <ellipse cx={x0 + i * 100} cy={y0} rx={52 + shine * 10} ry={16 + shine * 4} fill="none" stroke={RED} strokeWidth={7} /> : null}
      </g>
    ) : (
      <Stack key={i} x={x0 + i * 100} y={y0} n={3 + Math.floor(random(`rw${i}`) * 5)} w={88} />
    )))}
  </g>
);

const sweat = (c: Ctx, x: number, y: number, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((k) => {
      const p = ((c.frame + k * 9) % 27) / 27;
      return <path key={k} d="M0,-18 C9,-4 13,3 13,9 A13,13 0 1 1 -13,9 C-13,3 -9,-4 0,-18 Z" fill="#7fd3ff" stroke={INK} strokeWidth={3} transform={`translate(${(k - 1) * 70} ${p * 90})`} opacity={1 - p * 0.7} />;
    })}
  </g>
);
const Jail: React.FC<{ p: number }> = ({ p }) =>
  p <= 0 ? null : (
    <g>
      {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={-100 + i * 190 - 20} y={-1200 + (p - 1) * 700} width={40} height={2800} fill="#3a3f47" stroke={INK} strokeWidth={6} opacity={0.92} />)}
    </g>
  );

const shots: Record<string, (c: Ctx) => Shot> = {
  // First frame: Pip chest-deep in gold, still pouring from the bank window.
  coins: (c) => {
    const grow = ease(c.t, 0, 2.6);
    return {
      cam: lerpCam({ x: 1150, y: G - 560, z: 1.35 }, { x: 1150, y: G - 520, z: 1.2 }, ease(c.t, 0, 2.8)),
      set: <BankFront frame={c.frame} />,
      actors: (
        <>
          {pip(c, 1150, G, { s: 2.3, mood: "shock", mouth: 0.3, rot: Math.sin(c.frame / 3) * 2 })}
          <Bag x={1010} y={G - 40} s={1.5} rot={-8} />
          <Pile x={1150} y={G + 20} w={560 + grow * 160} h={190 + grow * 120} seed="b" />
          {Array.from({ length: 16 }).map((_, i) => <Coin key={i} x={1190 + Math.sin(i * 2.1) * 36 + ((i * 11) % 30)} y={G - 960 + ((c.frame * 15 + i * 82) % 1230)} r={30} spin={c.frame / 3 + i} />)}
        </>
      ),
    };
  },
  // The bag swells and the number appears.
  million: (c) => {
    const m = c.at("million", 0.7);
    const b = ease(c.t, m - 0.1, m + 0.3);
    return {
      cam: lerpCam({ x: 1100, y: G - 520, z: 1.5 }, { x: 1100, y: G - 560, z: 1.9 }, ease(c.t, 0, 2.2)),
      shake: b > 0 && b < 1 ? 6 : 0,
      set: <BankFront frame={c.frame} />,
      actors: (
        <>
          {pip(c, 1250, G, { s: 2.4, mood: "shock", mouth: 0.4 })}
          <Bag x={1010} y={G - 10} s={2.0 + b * 0.5} rot={-6} />
          {Array.from({ length: 12 }).map((_, i) => <Coin key={i} x={1010 + (i - 6) * 40 + b * (i - 6) * 36} y={G - 400 - b * (180 + (i % 4) * 90) + b * b * 300} r={30} spin={c.frame / 3 + i} />)}
          {b > 0 ? <g transform={`translate(1130 ${G - 820}) scale(${0.5 + b * 0.35})`}><rect x={-330} y={-80} width={660} height={150} rx={30} fill={GOLD} {...st} /><text y={36} fontSize={110} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">1,000,000</text></g> : null}
        </>
      ),
    };
  },
  // By lunch: boat, donkey, hat.
  lunch: (c) => {
    const tb = c.at("boat", 1.4);
    const td = c.at("donkey", 2.6);
    const th = c.at("hat", 4.4);
    const boatP = ease(c.t, tb - 0.3, tb + 0.2);
    const donkeyP = ease(c.t, td - 0.5, td + 0.4);
    const hatP = ease(c.t, th - 0.4, th + 0.1);
    const dx = 900 + (1 - donkeyP) * 700;
    const hx = 450 + (dx + 205 * 1.1 - 450) * hatP;
    const hy = G - 900 + (G - 384 * 1.1 - 12 - (G - 900)) * hatP - Math.sin(hatP * Math.PI) * 400;
    return {
      cam: c.t < th - 0.4 ? lerpCam({ x: 1000, y: G - 500, z: 0.88 }, { x: 1000, y: G - 480, z: 0.95 }, ease(c.t, 0, th - 0.4)) : lerpCam({ x: 1000, y: G - 480, z: 0.95 }, { x: 1060, y: G - 420, z: 1.7 }, ease(c.t, th - 0.4, th + 0.6)),
      set: <Harbour frame={c.frame} boat={boatP > 0} boatX={1650 + (1 - boatP) * 700} />,
      actors: (
        <>
          {pip(c, 450, G, { s: 2.1, mood: "happy", rot: Math.sin(c.frame / 4) * 4, mouth: 0.5 })}
          {Array.from({ length: 6 }).map((_, i) => <Coin key={i} x={450 + (i - 3) * 50} y={G - 560 - Math.abs(Math.sin(c.frame / 5 + i)) * 160} r={26} spin={c.frame / 3 + i} />)}
          {donkeyP > 0 ? <Donkey x={dx} y={G} s={1.1} frame={c.frame} walk={donkeyP < 1 ? 1 : 0.1} hat={hatP >= 1} /> : null}
          {hatP > 0 && hatP < 1 ? <Hat x={hx} y={hy} s={0.9} rot={hatP * 720} frame={c.frame} /> : null}
          {hatP <= 0 && donkeyP >= 1 ? <Hat x={560} y={G - 1000} s={0.7} frame={c.frame} /> : null}
        </>
      ),
    };
  },
  // The letter, then the five o'clock deadline and the jail bars.
  letter: (c) => {
    const l = c.at("letter", 0.6);
    const five = c.at("five", 3.2);
    const j = c.at("jail", 4.2);
    const roll = ease(c.t, l - 0.1, l + 0.7);
    const bars = ease(c.t, j - 0.2, j + 0.25);
    return {
      cam: lerpCam({ x: 1000, y: G - 500, z: 1.05 }, { x: 1080, y: G - 540, z: 1.3 }, ease(c.t, 0, 4.4)),
      shake: bars > 0 && bars < 1 ? 8 : 0,
      set: <Market frame={c.frame} hour={1 + ease(c.t, five - 0.3, five + 0.3) * 4} min={ease(c.t, five - 0.3, five + 0.3) > 0 ? 0 : 10} ring={c.t > five} />,
      actors: (
        <>
          <Donkey x={560} y={G} s={1.1} frame={c.frame} hat walk={0} mouth={0.3} />
          {pip(c, 1100, G, { s: 2.3, mood: c.t > five ? "shock" : "happy", mouth: 0.3, hold: "💰" })}
          {guard(c, 1620 - ease(c.t, 0, l) * 200, G, { s: 2.3, flip: true, mood: "angry" })}
          <g transform={`translate(1380 ${G - 560}) rotate(${-10 + roll * 8})`}>
            <rect x={-130} y={-30} width={260} height={roll * 330} fill="#fffaf0" {...st} strokeWidth={6} />
            <rect x={-150} y={-44} width={300} height={30} rx={14} fill="#c98a4b" {...st} strokeWidth={5} />
            {roll > 0.7 ? <circle cx={0} cy={roll * 330 - 60} r={34} fill={RED} {...st} strokeWidth={5} /> : null}
            {roll > 0.5 ? [60, 120, 180].map((y) => <path key={y} d={`M-90,${y} H90`} stroke={INK} strokeWidth={6} opacity={0.5} />) : null}
          </g>
          {sweat(c, 1090, G - 640)}
          <g transform="translate(0 0)"><Jail p={bars} /></g>
        </>
      ),
    };
  },
  // He sells everything, the hat stays on his own head.
  sell: (c) => {
    const tb = c.at("boat", 0.8);
    const td = c.at("donkey", 2.0);
    if (c.t < td - 0.05) {
      const go = ease(c.t, tb - 0.2, tb + 1.0);
      return {
        cam: lerpCam({ x: 1000, y: G - 480, z: 0.95 }, { x: 1050, y: G - 480, z: 1.05 }, ease(c.t, 0, td)),
        set: <Harbour frame={c.frame} boatX={1250 + go * 1200} />,
        actors: (
          <>
            {pip(c, 800, G, { s: 2.1, mood: "sad", mouth: 0.3 })}
            <Hat x={800} y={topOf(c, 2.1) + 26} s={0.55} rot={-4} frame={c.frame} />
            {Array.from({ length: 7 }).map((_, i) => <Coin key={i} x={860 + go * (360 + i * 40) + (i - 3) * 20} y={G - 480 - Math.sin(go * Math.PI) * 300 + go * go * 420 + (i % 3) * 20} r={26} spin={c.frame / 3 + i} />)}
            <Donkey x={380} y={G} s={1.1} frame={c.frame} hat walk={0} />
          </>
        ),
      };
    }
    const t = c.t - (td - 0.05);
    const go = ease(t, 0.2, 1.2);
    const pop = ease(t, 0.35, 0.9);
    return {
      cam: lerpCam({ x: 850, y: G - 460, z: 1.0 }, { x: 760, y: G - 500, z: 1.4 }, ease(t, 0, 1.6)),
      set: <Harbour frame={c.frame} boat={false} />,
      actors: (
        <>
          {pip(c, 640, G, { s: 2.2, mood: "sad", mouth: 0.2 })}
          <Hat x={640} y={topOf(c, 2.2) + 26} s={0.6} rot={-4} frame={c.frame} />
          <Donkey x={420 + go * 900} y={G} s={1.3} frame={c.frame} walk={1} hat={pop < 0.5} />
          {pop > 0 && pop < 1 ? <Hat x={420 + go * 900 + 205 * 1.3 + (640 - 420 - go * 900 - 205 * 1.3) * pop} y={G - 384 * 1.3 + (topOf(c, 2.2) + 26 - (G - 384 * 1.3)) * pop - Math.sin(pop * Math.PI) * 300} s={0.9 - pop * 0.3} rot={pop * 360} frame={c.frame} /> : null}
        </>
      ),
    };
  },
  // The king counts: a long table of stacks, the king moves down it.
  count: (c) => {
    const k = ease(c.t, 0, 2.2);
    return {
      cam: lerpCam({ x: 800, y: G - 560, z: 1.25 }, { x: 1700, y: G - 520, z: 1.25 }, k),
      set: <Room frame={c.frame} hour={4} min={55} />,
      actors: (
        <>
          <Rows />
          {king(c, 700 + k * 900, G, { s: 2.4, mood: "smug", mouth: 0.2, hold: "🔍", rot: Math.sin(c.frame / 5) * 3 })}
          {pip(c, 400, G, { s: 2.0, mood: "shock" })}
          <Hat x={400} y={topOf(c, 2.0) + 24} s={0.55} rot={-4} frame={c.frame} />
          {guard(c, 230, G, { s: 2.1, mood: "happy", key: "g1" })}
          {Array.from({ length: 5 }).map((_, i) => <Coin key={i} x={760 + k * 900 + (i - 2) * 50} y={G - 700 - Math.abs(Math.sin(c.frame / 4 + i)) * 60} r={24} spin={c.frame / 3 + i} />)}
          {sweat(c, 410, G - 470)}
        </>
      ),
    };
  },
  // One was missing: the gap, the king's eye over it.
  missing: (c) => {
    const m = c.at("missing", 1.0);
    const s = ease(c.t, m - 0.2, m + 0.4);
    return {
      cam: lerpCam({ x: 1150, y: G - 560, z: 1.15 }, { x: 1350, y: G - 470, z: 1.9 }, ease(c.t, 0, 1.6)),
      shake: s > 0 && s < 1 ? 7 : 0,
      set: <Room frame={c.frame} hour={4} min={58} />,
      actors: (
        <>
          <Rows missing={7} shine={s} />
          {king(c, 1750, G, { s: 2.4, mood: s > 0.3 ? "angry" : "smug", mouth: 0.3, hold: "🔍", flip: true, rot: s * 5 })}
          {pip(c, 800, G, { s: 2.0, mood: "shock" })}
          {sweat(c, 810, G - 450)}
        </>
      ),
    };
  },
  // The guards grab his arms and lift him; the hat is on his head.
  grab: (c) => {
    const g = c.at("grabbed", 1.0);
    const p = ease(c.t, g - 0.35, g + 0.25);
    const lift = ease(c.t, g, g + 0.6);
    return {
      cam: lerpCam({ x: 1100, y: G - 560, z: 1.25 }, { x: 1100, y: G - 620, z: 1.55 }, ease(c.t, 0, 2.0)),
      shake: p > 0 && p < 1 ? 6 : 0,
      set: <Room frame={c.frame} hour={4} min={59} ring />,
      actors: (
        <>
          <Rows missing={7} shine={1} />
          {king(c, 1560, G, { s: 2.3, mood: "angry", flip: true, mouth: 0.4, rot: -3 })}
          {guard(c, 700 + (1 - p) * -500, G, { s: 2.4, mood: "angry", key: "g1" })}
          {guard(c, 1260 + (1 - p) * 500, G, { s: 2.4, mood: "angry", flip: true, key: "g2" })}
          {pip(c, 980, G - lift * 140, { s: 2.2, mood: "shock", mouth: 0.5, step: lift > 0 ? c.frame / 5 : undefined, rot: Math.sin(c.frame / 2) * 3 * lift })}
          <Hat x={980} y={topOf(c, 2.2) + 26 - lift * 140} s={0.6} rot={Math.sin(c.frame / 2) * 8 * lift} frame={c.frame} />
        </>
      ),
    };
  },
  // The king sees the hat and tries it on.
  hat: (c) => {
    const sw = c.at("saw", 0.9);
    const tr = c.at("tried", 2.2);
    const on = c.at("on", 3.0);
    const reach = ease(c.t, sw, tr);
    const put = ease(c.t, tr, on);
    const hx = 980 + (1480 - 980) * put;
    const hy = topOf(c, 2.2) + 26 - 140 + (G - 2.4 * 175 - 120 - (topOf(c, 2.2) + 26 - 140)) * put - Math.sin(put * Math.PI) * 120;
    return {
      cam: lerpCam({ x: 1080, y: G - 560, z: 1.5 }, { x: 1300, y: G - 620, z: 1.9 }, ease(c.t, 0, on + 0.2)),
      set: <Room frame={c.frame} hour={4} min={59} />,
      actors: (
        <>
          {guard(c, 700, G, { s: 2.4, mood: "angry", key: "g1" })}
          {guard(c, 1260, G, { s: 2.4, mood: "angry", flip: true, key: "g2" })}
          {pip(c, 980, G - 140, { s: 2.2, mood: "shock", step: c.frame / 5 })}
          {king(c, 1560 - reach * 40, G, { s: 2.4, mood: put >= 1 ? "happy" : "shock", flip: true, mouth: 0.3, rot: reach * -8 })}
          <Hat x={hx} y={hy} s={0.6 + put * 0.1} rot={put * 360 > 0 && put < 1 ? put * 360 : 0} frame={c.frame} />
        </>
      ),
    };
  },
  // How much? The king admires himself.
  much: (c) => {
    return {
      cam: lerpCam({ x: 1500, y: G - 470, z: 2.2 }, { x: 1420, y: G - 520, z: 2.9 }, ease(c.t, 0, 1.6)),
      set: <Room frame={c.frame} hour={4} min={59} />,
      actors: (
        <>
          {king(c, 1500, G, { s: 2.7, mood: "happy", flip: true, mouth: 0.3 + 0.2 * Math.sin(c.frame / 3), hold: "🪞", rot: Math.sin(c.frame / 6) * 4 })}
          <Hat x={1500} y={topOf(c, 2.7) * 0 + G - 2.7 * 175 - 70} s={0.95} rot={Math.sin(c.frame / 6) * 4} frame={c.frame} />
          {guard(c, 800, G, { s: 2.3, mood: "shock", key: "g1" })}
          {pip(c, 1000, G - 140, { s: 2.2, mood: "happy", step: c.frame / 6 })}
          {guard(c, 1200, G, { s: 2.3, mood: "shock", flip: true, key: "g2" })}
        </>
      ),
    };
  },
  // One coin: the coin flies back; Pip grins; five strikes.
  one: (c) => {
    const w = c.at("coin", 0.8);
    const f = ease(c.t, w - 0.1, w + 0.6);
    return {
      cam: lerpCam({ x: 1300, y: G - 560, z: 1.5 }, { x: 1180, y: G - 520, z: 1.35 }, ease(c.t, 0, 1.6)),
      set: <Room frame={c.frame} hour={5} min={0} ring={c.t > 0.3} />,
      actors: (
        <>
          {guard(c, 760, G, { s: 2.3, mood: "shock", key: "g1" })}
          {king(c, 1600, G, { s: 2.4, mood: "happy", flip: true, mouth: 0.4 })}
          <Hat x={1600} y={G - 2.4 * 175 - 70} s={0.9} frame={c.frame} />
          {pip(c, 1050, G - 140 * (1 - ease(c.t, 0.4, 0.9)), { s: 2.2, mood: f > 0.8 ? "smug" : "shock", mouth: 0.3 })}
          {f > 0 && f < 1 ? <Coin x={1560 + (1170 - 1560) * f} y={G - 520 + (G - 300 - (G - 520)) * f - Math.sin(f * Math.PI) * 340} r={34} spin={f * 18} /> : null}
          {f >= 1 ? <Coin x={1170} y={G - 300} r={34} spin={0} /> : null}
        </>
      ),
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "coins", word: "mistake", sound: "pop", volume: 0.5 },
    { scene: "million", word: "million", sound: "vineBoom", volume: 0.5 },
    { scene: "lunch", word: "boat", sound: "boing", volume: 0.5 },
    { scene: "lunch", word: "donkey", sound: "whoosh", volume: 0.4 },
    { scene: "lunch", word: "hat", sound: "ding", volume: 0.5 },
    { scene: "letter", word: "letter", sound: "swish", volume: 0.5 },
    { scene: "letter", word: "jail", sound: "thud", volume: 0.8 },
    { scene: "sell", word: "donkey", sound: "swish", volume: 0.5 },
    { scene: "missing", word: "missing", sound: "dramaticBoomer", volume: 0.4 },
    { scene: "grab", word: "grabbed", sound: "thud", volume: 0.7 },
    { scene: "hat", word: "tried", sound: "ding", volume: 0.5 },
    { scene: "one", word: "coin", sound: "sparkle", volume: 0.6 },
  ],
};
