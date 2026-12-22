import React from "react";
import { interpolate, random } from "remotion";
import { CharacterView } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { GROUND, Sky, Skyline } from "../sets";

// The wedding cake sneezes: the groom is hiding inside it because he ate it. So did the bride.
const INK = "#15121c";
const G = GROUND;
const RED = "#d8263c";
const GOLD = "#ffd23f";
const CREAM = "#fffaf0";
const PINK = "#ff8fbd";
const COL = ["#ff7eb6", "#9b8cff", "#ffa94d", "#4fd1a5", "#ff8a7a", "#7ea6ff", "#c3e06b", "#e59bff"];
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type PO = WhoOptions & { sq?: number; mouth?: number; tears?: boolean; plain?: boolean };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} tears={o.tears} plain={o.plain} talk={o.mouth ?? 0} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} ch={c.cast.pip} x={x} y={y} o={{ hat: "🧢", ...o }} />;
const chat = (c: Ctx, k = 3) => 0.2 + 0.6 * Math.abs(Math.sin(c.frame / k));

// An arm drawn over a body: from shoulder to hand.
const Arm: React.FC<{ d: string; color: string; w?: number }> = ({ d, color, w = 24 }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={w + 13} />
    <path d={d} stroke={color} strokeWidth={w} />
  </g>
);

// ---- the cake ----
const Tier: React.FC<{ y: number; w: number; h: number }> = ({ y, w, h }) => {
  const n = Math.max(3, Math.round(w / 52));
  const d = (w + 20) / n;
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={16} fill={CREAM} {...st} strokeWidth={8} />
      <rect x={-w / 2 + 5} y={-h * 0.34} width={w - 10} height={h * 0.13} fill="#ffd0e2" />
      <path d={`M${-w / 2 - 10},${-h - 6} H${w / 2 + 10} V${-h + 22} ${Array.from({ length: n }).map((_, i) => `q${-d / 2},${i % 2 ? 62 : 36} ${-d},0`).join(" ")} Z`} fill={PINK} {...st} />
      {Array.from({ length: n + 1 }).map((_, i) => <circle key={i} cx={-w / 2 + (w * i) / n} cy={-6} r={15} fill="#fff" {...st} strokeWidth={5} />)}
    </g>
  );
};
const Cherry: React.FC<{ x?: number; y: number; s?: number }> = ({ x = 0, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,-22 q6,-44 40,-56" fill="none" {...st} strokeWidth={6} />
    <circle r={28} fill={RED} {...st} />
    <circle cx={-9} cy={-9} r={7} fill="#fff" opacity={0.8} />
  </g>
);
const Upper: React.FC = () => (
  <g>
    <Tier y={0} w={250} h={140} />
    <Tier y={-140} w={150} h={104} />
    <Cherry y={-276} />
  </g>
);
const Hollow: React.FC<{ w: number; y: number }> = ({ w, y }) => <ellipse cx={0} cy={y} rx={w / 2 - 6} ry={30} fill="#8a4b2f" {...st} />;
const Trolley: React.FC<{ x: number; frame?: number; roll?: number; children?: React.ReactNode }> = ({ x, roll = 0, children }) => (
  <g transform={`translate(${x} ${G})`}>
    {children}
    <path d="M-270,-230 H270 L250,-120 q-42,40 -83,0 q-42,40 -83,0 q-42,40 -84,0 q-42,40 -84,0 q-42,40 -83,0 q-42,40 -83,0 Z" fill="#fff" {...st} strokeWidth={8} />
    <rect x={-285} y={-250} width={570} height={34} rx={12} fill={GOLD} {...st} strokeWidth={8} />
    <path d="M-220,-104 V-44 M220,-104 V-44 M-220,-60 H220" {...st} strokeWidth={16} />
    {[-220, 220].map((w) => (
      <g key={w} transform={`translate(${w} -26) rotate(${roll})`}>
        <circle r={36} fill="#6b57b8" {...st} strokeWidth={9} />
        <path d="M-24,0 H24 M0,-24 V24" stroke="#fff" strokeWidth={6} />
      </g>
    ))}
  </g>
);
// Cream smeared round a mouth, in the bean's own units.
const Smear: React.FC = () => (
  <g fill="#fff">
    {[9, 0].map((o) => <g key={o} fill={PINK} stroke={o ? INK : PINK} strokeWidth={o}>{[[-42, -124, 19], [-55, -108, 11], [-27, -106, 13], [45, -140, 16], [56, -124, 10], [7, -93, 14], [25, -90, 8], [2, -150, 9], [-36, -214, 12], [-23, -222, 8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>)}
    {[[-46, -130], [48, -146], [3, -98], [-37, -218]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} fill="#fff" />)}
  </g>
);
// Groom bean with bow tie; feet at 0,0.
const Groom: React.FC<{ c: Ctx; x: number; y: number; s: number; mood?: PO["mood"]; mouth?: number; rot?: number; sq?: number; smear?: boolean }> = ({ c, x, y, s, mood = "sad", mouth = 0, rot = 0, sq = 0, smear = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <P c={c} ch={c.cast.groom} x={0} y={0} o={{ s: 1, mood, mouth, sq, hat: "🎩" }} />
    <path d="M0,-74 L-34,-94 V-54 Z M0,-74 L34,-94 V-54 Z" fill={RED} {...st} strokeWidth={5} />
    <circle cy={-74} r={9} fill={RED} {...st} strokeWidth={5} />
    {smear ? <Smear /> : null}
  </g>
);
// The groom as the cake. Feet at 0,0 (or the cake's base when legs is off).
const CakeMan: React.FC<{ c: Ctx; x: number; y: number; s?: number; mood?: PO["mood"]; mouth?: number; legs?: boolean; step?: number; rot?: number; sq?: number; l?: [number, number]; r?: [number, number]; cherry?: boolean; tears?: boolean; scream?: boolean }> = ({ c, x, y, s = 1.4, mood = "happy", mouth = 0, legs, step = 0, rot = 0, sq = 0, l = [-190, -170], r = [190, -170], cherry = true, tears, scream }) => {
  const g = c.cast.groom;
  const color = ("color" in g && g.color) || "#5cc8e8";
  const sw = Math.sin(step) * 60;
  return (
    <g transform={`translate(${x} ${y + (legs ? 0 : 50 * s)}) scale(${s * (1 - sq * 0.15)} ${s * (1 + sq * 0.2)}) rotate(${rot})`}>
      {legs ? <path d={`M-60,-60 L${-60 + sw},-4 h34 M60,-60 L${60 - sw},-4 h34`} fill="none" {...st} strokeWidth={20} /> : null}
      <Arm d={`M-108,-236 Q-160,-230 ${l[0]},${l[1]}`} color={color} />
      <Arm d={`M108,-236 Q160,-230 ${r[0]},${r[1]}`} color={color} />
      <Tier y={-50} w={330} h={120} />
      <Tier y={-170} w={236} h={160} />
      <Tier y={-330} w={140} h={84} />
      {cherry ? <Cherry y={-440} /> : null}
      <clipPath id="cakeface"><ellipse cx={2} cy={-242} rx={82} ry={74} /></clipPath>
      <ellipse cx={2} cy={-242} rx={86} ry={78} fill={color} {...st} strokeWidth={8} />
      <g clipPath="url(#cakeface)">
        <P c={c} ch={g} x={0} y={-90} o={{ s: 1, mood, mouth, plain: true, tears }} />
        {scream ? <g><ellipse cx={2} cy={-203} rx={31} ry={30 + Math.sin(c.frame) * 4} fill="#3a0d12" stroke={INK} strokeWidth={5} /><ellipse cx={2} cy={-186} rx={18} ry={9} fill="#ff6f86" /></g> : null}
      </g>
      {Array.from({ length: 13 }).map((_, i) => { const a = (i / 13) * Math.PI * 2; return <circle key={i} cx={2 + Math.cos(a) * 88} cy={-242 + Math.sin(a) * 80} r={17} fill="#fff" {...st} strokeWidth={4.5} />; })}
    </g>
  );
};

// ---- the bride ----
const Knife: React.FC<{ x: number; y: number; rot: number; s?: number; glint?: number }> = ({ x, y, rot, s = 1, glint = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-20,-20 V-250 Q-14,-300 28,-318 V-20 Z" fill="#e8f1f7" {...st} strokeWidth={5} />
    <path d="M10,-40 V-270" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
    <rect x={-32} y={-26} width={70} height={18} rx={7} fill={GOLD} {...st} strokeWidth={5} />
    <rect x={-14} y={-10} width={34} height={74} rx={12} fill="#8a4b2f" {...st} strokeWidth={5} />
    <path d="M0,0 q-56,-26 -52,14 q4,26 52,-10 q56,-30 54,10 q-4,28 -54,-6" fill={PINK} {...st} strokeWidth={4} />
    {glint > 0 ? <path d="M0,-62 L12,-12 L62,0 L12,12 L0,62 L-12,12 L-62,0 L-12,-12 Z" transform={`translate(14 -250) scale(${glint}) rotate(${glint * 40})`} fill="#fff" stroke={GOLD} strokeWidth={6} /> : null}
  </g>
);
const Flowers: React.FC = () => (
  <g>{[-62, -32, 0, 32, 62].map((x, i) => <g key={x} transform={`translate(${x} ${-232 - (2 - Math.abs(i - 2)) * 13})`}><circle r={19} fill={COL[(i * 2) % 8]} {...st} strokeWidth={4.5} /><circle r={7} fill={GOLD} /></g>)}</g>
);
const VeilFront: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <path d={`M-84,-216 Q0,-276 84,-216 Q112,-150 ${98 + Math.sin(frame / 6) * 6},-78 q-24,20 -48,0 q-24,20 -49,0 q-24,20 -49,0 q-24,20 -49,0 Q-108,-150 -84,-216 Z`} fill="#fff" opacity={0.97} {...st} strokeWidth={5} />
    {Array.from({ length: 11 }).map((_, i) => <circle key={i} cx={-66 + (i % 4) * 44 + (i > 3 && i < 8 ? 20 : 0)} cy={-192 + Math.floor(i / 4) * 42} r={5} fill="#f3b6d0" />)}
  </g>
);
const Bride: React.FC<{ c: Ctx; x: number; y: number; s?: number; flip?: boolean; veil?: boolean; mood?: PO["mood"]; mouth?: number; rot?: number; step?: number; smear?: boolean; hand?: [number, number]; children?: React.ReactNode }> = ({ c, x, y, s = 2, flip, veil = true, mood = "happy", mouth = 0, rot = 0, step, smear, hand, children }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`}>
    {veil ? <path d={`M-70,-226 Q-150,-120 ${-190 + Math.sin(c.frame / 6) * 12},-10 Q-90,10 0,-20 Z`} fill="#f4eefc" {...st} strokeWidth={5} /> : null}
    <P c={c} ch={c.cast.bride} x={0} y={0} o={{ s: 1, mood, mouth, step }} />
    <path d="M-79,-104 Q0,-80 79,-104 L138,-14 q-23,22 -46,0 q-23,22 -46,0 q-23,22 -46,0 q-23,22 -46,0 q-23,22 -46,0 q-23,22 -46,0 Z" fill="#fff" {...st} strokeWidth={5} />
    <path d="M-86,-90 Q0,-66 86,-90" fill="none" stroke={PINK} strokeWidth={13} />
    {smear ? <Smear /> : null}
    {veil ? <VeilFront frame={c.frame} /> : null}
    <Flowers />
    {children}
    {hand ? <Arm d={`M66,-104 Q104,-96 ${hand[0]},${hand[1]}`} color="#ffd166" w={20} /> : null}
  </g>
);

// ---- places ----
const Kitchen: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <rect x={-400} y={-400} width={3200} height={G + 400} fill="#59b8b0" />
    {Array.from({ length: 9 }).map((_, r) => Array.from({ length: 16 }).map((_, i) => ((r + i) % 2 ? <rect key={`${r}${i}`} x={200 + i * 130} y={-20 + r * 130} width={122} height={122} rx={10} fill="#6cc9c0" /> : null)))}
    <rect x={-400} y={G - 60} width={3200} height={900} fill="#f1d9ae" />
    {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 18 }).map((_, i) => ((r + i) % 2 ? <rect key={`f${r}${i}`} x={-100 + i * 150} y={G - 60 + r * 100} width={150} height={100} fill="#d9a86a" /> : null)))}
    {[560, 800].map((y, r) => (
      <g key={y}>
        <rect x={560} y={y - 200} width={1280} height={26} rx={8} fill="#8a4b2f" {...st} />
        {Array.from({ length: 9 }).map((_, i) => {
          const x = 640 + i * 142;
          return (i + r) % 3 === 0 ? (
            <g key={i} transform={`translate(${x} ${y - 202})`}><rect x={-46} y={-60} width={92} height={60} rx={8} fill={COL[(i + r) % 8]} {...st} strokeWidth={6} /><path d="M-54,-60 q14,-44 54,-44 q40,0 54,44 Z" fill="#fff" {...st} strokeWidth={6} /><circle cy={-108} r={13} fill={RED} {...st} strokeWidth={5} /></g>
          ) : (i + r) % 3 === 1 ? (
            <g key={i} transform={`translate(${x} ${y - 202})`}><ellipse cy={-34} rx={62} ry={34} fill="#d9902f" {...st} strokeWidth={6} /><path d="M-30,-46 l14,-16 M0,-50 l14,-16 M28,-44 l12,-14" stroke="#f6d38a" strokeWidth={7} strokeLinecap="round" /></g>
          ) : (
            <g key={i} transform={`translate(${x} ${y - 202})`}><rect x={-34} y={-94} width={68} height={94} rx={12} fill="#dff3ff" {...st} strokeWidth={6} /><rect x={-38} y={-108} width={76} height={22} rx={6} fill={GOLD} {...st} strokeWidth={5} /><rect x={-22} y={-60} width={44} height={34} fill="#fff" {...st} strokeWidth={4} /></g>
          );
        })}
      </g>
    ))}
    {[700, 860, 1540, 1700].map((x, i) => <g key={x} transform={`translate(${x} 60) rotate(${Math.sin(frame / 16 + i) * 5})`}><path d="M0,-200 V40" {...st} /><path d="M0,30 V110" {...st} strokeWidth={14} /><circle cy={156} r={52} fill={i % 2 ? "#e08a4c" : "#8a93a8"} {...st} /></g>)}
    <g transform="translate(700 0)">
      <rect x={-190} y={G - 560} width={330} height={510} rx={16} fill="#4a4660" {...st} strokeWidth={9} />
      <rect x={-150} y={G - 400} width={250} height={210} rx={14} fill="#ff9a3c" {...st} strokeWidth={9} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-124 + i * 56},${G - 196} q-20,${-70 - Math.sin(frame / 4 + i) * 26} 24,-120 q34,60 20,120 Z`} fill={GOLD} />)}
      {[-120, -40, 40].map((x) => <circle key={x} cx={x + 14} cy={G - 480} r={20} fill="#fff" {...st} strokeWidth={5} />)}
    </g>
    <g transform={`translate(1720 ${G - 60})`}>
      <rect x={-130} y={-640} width={280} height={640} fill="#bfe8ff" {...st} strokeWidth={10} />
      <rect x={-130} y={-190} width={280} height={190} fill="#8cc084" />
      <path d="M-130,-640 L-10,-590 V40 L-130,0 Z" fill="#e8604c" {...st} strokeWidth={10} />
      <circle cx={-34} cy={-280} r={14} fill={GOLD} {...st} strokeWidth={5} />
      {/* a torn piece of the veil, left on the door handle */}
      <path d={`M-34,-272 q-34,40 -16,92 l20,-22 l14,28 l16,-30 q-4,-44 -34,-68`} fill="#fff" {...st} strokeWidth={5} />
    </g>
  </>
);
// Pink crumbs leading out of the door.
const Trail: React.FC = () => <g>{Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={1440 + i * 24 + (i % 2) * 14} cy={G + 26 - i * 6 + (i % 3) * 9} rx={15} ry={9} fill={i % 2 ? PINK : "#fff"} {...st} strokeWidth={4} />)}</g>;

const guests: Character[] = COL.map((color) => ({ species: "bean", color }));
const HATS = ["🎩", undefined, "👒", undefined, "crown", "👒", undefined, "🎩"];
const Guests: React.FC<{ c: Ctx; jump?: number; mood?: PO["mood"]; mouth?: number; skip?: [number, number]; clap?: boolean }> = ({ c, jump = 0.2, mood = "happy", mouth = 0, clap }) => (
  <g>
    {Array.from({ length: 13 }).map((_, i) => {
      const x = 250 + i * 160;
      const y = G - 150 - Math.abs(Math.sin(c.frame / 4 + i * 1.7)) * 70 * jump;
      const a = clap ? Math.abs(Math.sin(c.frame / 2.4 + i)) * 34 : 0;
      return (
        <g key={i}>
          <P c={c} ch={guests[(i * 3) % 8]} x={x} y={y} o={{ s: 1.35, mood, mouth, plain: true, hat: HATS[i % 8], flip: x > 1200 }} />
          {clap ? <g stroke={INK} strokeWidth={5} fill={COL[(i * 3) % 8]}><circle cx={x - 12 - a} cy={y - 118} r={24} /><circle cx={x + 12 + a} cy={y - 118} r={24} /></g> : null}
        </g>
      );
    })}
  </g>
);
// Backs of heads close to the lens, under the captions.
const Backs: React.FC<{ frame: number; jump?: number }> = ({ frame, jump = 0.2 }) => (
  <g>
    {Array.from({ length: 10 }).map((_, i) => (
      <g key={i} transform={`translate(${270 + i * 215} ${G + 420 - Math.abs(Math.sin(frame / 5 + i * 1.3)) * 60 * jump})`}>
        <rect x={-88} y={-210} width={176} height={500} rx={88} fill={COL[(i * 5 + 1) % 8]} {...st} strokeWidth={9} />
        {i % 3 === 1 ? <path d="M-124,-150 Q0,-196 124,-150 L74,-172 Q66,-268 0,-268 Q-66,-268 -74,-172 Z" fill="#e9c46a" {...st} /> : null}
      </g>
    ))}
  </g>
);
const Garden: React.FC<{ frame: number; hand?: number }> = ({ frame, hand = 0 }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    {/* church with the clock */}
    <g transform="translate(1200 0)">
      <rect x={-210} y={220} width={420} height={1110} fill="#f4e3ff" {...st} strokeWidth={9} />
      <polygon points="-250,220 0,-120 250,220" fill="#6b57b8" {...st} strokeWidth={9} />
      <path d="M0,-120 V-230 M-40,-190 H40" {...st} strokeWidth={14} />
      <g transform="translate(0 395)">
        <circle r={132} fill={CREAM} {...st} strokeWidth={13} />
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d="M0,-110 v18" {...st} transform={`rotate(${i * 30})`} />)}
        <path d="M0,0 L0,-116 A116,116 0 0 0 -24,-113 Z" fill={RED} opacity={0.85} />
        <path d="M0,0 V-92" {...st} strokeWidth={13} transform={`rotate(${-12 + hand * 6})`} />
        <path d="M0,0 V-60" {...st} strokeWidth={18} transform="rotate(-1)" />
        <circle r={12} fill={INK} />
      </g>
    </g>
    <rect x={-400} y={G - 210} width={3200} height={1200} fill="#8fce7f" />
    {Array.from({ length: 60 }).map((_, i) => <path key={i} d={`M${random(`gx${i}`) * 2700 - 150},${G - 170 + random(`gy${i}`) * 560} q6,-26 0,-34 m0,34 q16,-18 22,-24`} stroke="#5fa554" strokeWidth={6} fill="none" strokeLinecap="round" />)}
    <path d={`M-400,${G - 40} H2800 V${G + 90} H-400 Z`} fill="#ff9dbf" stroke={INK} strokeWidth={6} />
    {/* bunting and flower arch */}
    {[[150, 1180], [1220, 2250]].map(([a, b], k) => (
      <g key={k}>
        <path d={`M${a},700 Q${(a + b) / 2},900 ${b},700`} fill="none" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 9 }).map((_, i) => { const p = (i + 0.5) / 9; return <polygon key={i} transform={`translate(${a + (b - a) * p} ${700 + 400 * p * (1 - p)}) rotate(${Math.sin(frame / 8 + i) * 10})`} points="-34,0 34,0 0,70" fill={COL[(i + k) % 8]} {...st} strokeWidth={5} />; })}
      </g>
    ))}
    <path d={`M790,${G - 100} V900 a410,330 0 0 1 820,0 V${G - 100}`} fill="none" stroke={INK} strokeWidth={50} />
    <path d={`M790,${G - 100} V900 a410,330 0 0 1 820,0 V${G - 100}`} fill="none" stroke="#fff" strokeWidth={34} />
    {Array.from({ length: 27 }).map((_, i) => {
      const a = Math.PI - ((i - 5) / 16) * Math.PI;
      const [x, y] = i < 5 ? [790, G - 160 - i * 90] : i > 21 ? [1610, 900 + (i - 21) * 80] : [1200 + Math.cos(a) * 410, 900 - Math.sin(a) * 330];
      return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(frame / 12 + i) * 9})`}><ellipse cx={30} cy={22} rx={34} ry={16} fill="#5fa554" {...st} strokeWidth={5} />{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={Math.cos((r * Math.PI) / 180) * 24} cy={Math.sin((r * Math.PI) / 180) * 24} r={20} fill={COL[i % 8]} {...st} strokeWidth={4} />)}<circle r={15} fill={GOLD} {...st} strokeWidth={4} /></g>;
    })}
  </>
);

// ---- effects ----
const Splat: React.FC<{ x: number; y: number; t: number; n?: number; dir?: number; power?: number }> = ({ x, y, t, n = 22, dir = 0, power = 1 }) =>
  t < 0 || t > 1.4 ? null : (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = random(`sa${i}`) * Math.PI * 2;
        const v = (260 + random(`sv${i}`) * 620) * power;
        return <circle key={i} cx={x + (Math.cos(a) + dir) * v * t} cy={y + Math.sin(a) * v * t - 260 * t + 900 * t * t} r={(12 + random(`sr${i}`) * 22) * Math.max(0, 1 - t / 1.5)} fill={i % 3 ? "#fff" : PINK} {...st} strokeWidth={5} />;
      })}
    </g>
  );
const Shout: React.FC<{ x: number; y: number; t: number; text: string; size?: number; rot?: number; color?: string }> = ({ x, y, t, text, size = 150, rot = -8, color = GOLD }) =>
  t < 0 ? null : (
    <text fontSize={size} fontFamily="Luckiest Guy" textAnchor="middle" fill={color} stroke={INK} strokeWidth={size / 7} strokeLinejoin="round" paintOrder="stroke" transform={`translate(${x} ${y}) rotate(${rot}) scale(${interpolate(t, [0, 0.12, 0.2], [0.2, 1.2, 1], { extrapolateRight: "clamp" })})`}>{text}</text>
  );
const Confetti: React.FC<{ frame: number; n?: number }> = ({ frame, n = 80 }) => (
  <g>{Array.from({ length: n }).map((_, i) => <rect key={i} x={-9} y={-13} width={18} height={26} rx={4} fill={COL[i % 8]} transform={`translate(${500 + random(`cx${i}`) * 1500 + Math.sin(frame / 9 + i) * 26} ${((random(`cy${i}`) * 1500 + frame * (7 + (i % 5))) % 1500) - 60}) rotate(${frame * 9 + i * 40})`} />)}</g>
);
const Heart: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <path d="M0,30 C-70,-20 -44,-72 0,-36 C44,-72 70,-20 0,30 Z" transform={`translate(${x} ${y}) scale(${s})`} fill={RED} {...st} />;

const CX = 1290; // the cake in the kitchen
const K = 1.35; // its size
const TOP = G - 250; // trolley top

const shots: Record<string, (c: Ctx) => Shot> = {
  // It trembles, breathes in, and sneezes all over Pip.
  sneeze: (c) => {
    const w = c.at("sneezed", 1.2);
    const t = c.t - w;
    const on = t > 0;
    const suck = ease(c.t, w - 0.55, w);
    const hop = on ? Math.max(0, Math.sin(Math.min(1, t / 0.5) * Math.PI)) : 0;
    const tremble = Math.sin(c.frame * 1.9) * (on ? 2 : 6 + suck * 8);
    const sy = on ? 1 - 0.2 * Math.max(0, 1 - t / 0.35) : 1 + suck * 0.13;
    return {
      cam: lerpCam({ x: CX - 30, y: G - 560, z: 1.55 }, { x: CX - 170, y: G - 530, z: 1.12 }, ease(c.t, w - 0.7, w + 0.1)),
      shake: on && t < 0.5 ? 14 : 0,
      set: <Kitchen frame={c.frame} />,
      actors: (
        <>
          <Trolley x={CX}>
            <g transform={`translate(${tremble} -250) scale(${K * (2 - sy)} ${K * sy})`}>
              <Hollow w={360} y={-150} />
              {on ? null : <g><rect x={-104} y={-232} width={208} height={90} rx={20} fill="#2b1a2e" {...st} />{[-38, 38].map((x) => <g key={x}><ellipse cx={x} cy={-190} rx={27} ry={27 - 20 * suck} fill="#fff" /><circle cx={x + Math.sin(c.frame / 7) * 10 - 4} cy={-188} r={13 - 6 * suck} fill={INK} /></g>)}</g>}
              <Tier y={0} w={360} h={150} />
              <g transform={`translate(0 ${-150 - hop * 130 - (on ? 0 : 62 + Math.abs(Math.sin(c.frame / 3)) * 10)}) rotate(${hop * 12})`}><Upper /></g>
            </g>
          </Trolley>
          {pip(c, 905 - (on ? ease(t, 0, 0.25) * 60 : 0), G, { s: 2.4, mood: on ? "shock" : "smug", rot: on ? -16 * ease(t, 0, 0.2) : 7 * suck })}
          {on ? <g transform={`translate(${845} ${G}) rotate(${-16 * ease(t, 0, 0.2)}) scale(2.4)`}><Smear /></g> : null}
        </>
      ),
      fx: <><Splat x={CX - 120} y={G - 560} t={t} n={34} dir={-0.6} /><Shout x={CX - 130} y={G - 1010} t={t} text="ACHOO!" size={200} /></>,
    };
  },
  // Off comes the top half; up comes the groom.
  lift: (c) => {
    const p = ease(c.t, 0.1, 0.75);
    const g = c.at("groom", 1.5) - 0.2;
    const up = ease(c.t, g, g + 0.28);
    return {
      cam: lerpCam({ x: 1130, y: G - 590, z: 1.05 }, { x: 1170, y: G - 560, z: 1.22 }, ease(c.t, g - 0.1, g + 0.5)),
      set: <Kitchen frame={c.frame} />,
      actors: (
        <>
          <g transform={`translate(${CX} ${TOP}) scale(${K})`}><Hollow w={360} y={-150} /></g>
          <clipPath id="pop"><rect x={0} y={-400} width={2400} height={TOP - 100 + 400} /></clipPath>
          <g clipPath="url(#pop)"><Groom c={c} x={CX} y={TOP - 95 + (1 - up) * 420} s={1.75} mood="shock" sq={up < 1 ? up * 0.5 : Math.sin(c.frame / 4) * 0.05} /></g>
          <Trolley x={CX}><g transform={`translate(0 -250) scale(${K})`}><Tier y={0} w={360} h={150} /></g></Trolley>
          {p > 0.55 ? <Arm d={`M720,${G - 300} Q640,${G - 480} ${CX - p * 410 - 150},${TOP - 200 - p * 215 - Math.sin(p * Math.PI) * 170}`} color="#69db7c" w={46} /> : null}
          {pip(c, 880, G, { s: 2.4, mood: up > 0 ? "shock" : "smug", rot: up > 0 ? -5 : 0 })}
          <g transform={`translate(${CX - p * 410} ${TOP - 150 * K - Math.sin(p * Math.PI) * 170 - p * 215}) rotate(${-p * 6 + Math.sin(c.frame / 3) * p}) scale(${K})`}><Upper /></g>
          <Arm d={`M1050,${G - 290} Q1110,${G - 460} ${CX - p * 410 + 150},${TOP - 200 - p * 215 - Math.sin(p * Math.PI) * 170}`} color="#69db7c" w={46} />
        </>
      ),
      fx: <Splat x={CX} y={TOP - 260} t={c.t - g} n={16} power={0.7} />,
    };
  },
  // The whispered confession, then the empty shell in Pip's hands.
  ate: (c) => {
    const cut = c.at("ate", 2) - 0.25;
    if (c.t < cut)
      return {
        cam: lerpCam({ x: CX, y: TOP - 290, z: 1.8 }, { x: CX, y: TOP - 290, z: 2.15 }, ease(c.t, 0, cut)),
        set: <Kitchen frame={c.frame} />,
        actors: (
          <>
            <Groom c={c} x={CX} y={TOP - 95} s={1.75} mood="sad" mouth={chat(c, 3.5) * 0.7} rot={Math.sin(c.frame / 9) * 4} />
            <Trolley x={CX}><g transform={`translate(0 -250) scale(${K})`}><Tier y={0} w={360} h={150} /></g></Trolley>
          </>
        ),
      };
    const t = c.t - cut;
    const turn = ease(t, 0, 0.4);
    return {
      cam: lerpCam({ x: 1100, y: G - 570, z: 1.12 }, { x: 1090, y: G - 580, z: 1.2 }, ease(t, 0, 1.4)),
      set: <Kitchen frame={c.frame} />,
      actors: (
        <>
          <Groom c={c} x={CX + 40} y={TOP - 95} s={1.7} mood="smug" mouth={chat(c)} rot={4} sq={Math.sin(c.frame / 5) * 0.12} />
          <Trolley x={CX + 40}><g transform={`translate(0 -250) scale(${K})`}><Tier y={0} w={360} h={150} /></g></Trolley>
          {pip(c, 860, G, { s: 2.4, mood: "shock", rot: 3 })}
          <g transform={`translate(900 ${G - 860}) rotate(${-turn * 128}) scale(1.15)`}><Upper /><Hollow w={250} y={2} /><ellipse cy={2} rx={84} ry={17} fill="#5a2f1c" /></g>
          <Arm d={`M700,${G - 300} Q610,${G - 520} 760,${G - 800}`} color="#69db7c" w={46} />
          {[0, 1, 2, 3, 4, 5].map((i) => { const q = (t * 1.3 + i / 6) % 1; return <circle key={i} cx={930 + i * 26} cy={G - 850 + q * q * 800} r={11} fill={i % 2 ? "#c98a4b" : "#fff"} {...st} strokeWidth={4} />; })}
        </>
      ),
    };
  },
  // The bottom half is a shell too. It falls open.
  half: (c) => {
    const w = c.at("bottom", 0.9) - 0.15;
    const p = ease(c.t, w, w + 0.4);
    const fall = p * p;
    return {
      cam: lerpCam({ x: 1130, y: G - 480, z: 1.2 }, { x: 1230, y: G - 480, z: 1.12 }, ease(c.t, w, w + 0.7)),
      shake: c.t > w + 0.3 && c.t < w + 0.55 ? 8 : 0,
      set: <><Kitchen frame={c.frame} /><Trail /></>,
      actors: (
        <>
          <Trolley x={CX} />
          <Groom c={c} x={CX} y={TOP - 95 * (1 - fall)} s={1.6} mood={p > 0.5 ? "shock" : "sad"} rot={p > 0.5 ? Math.sin(c.frame / 3) * 3 : 0} />
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${CX + d * fall * 260} ${TOP + fall * 235}) rotate(${d * fall * 84})`}>
              <clipPath id={`h${d}`}><rect x={d < 0 ? -300 : 0} y={-320} width={300} height={400} /></clipPath>
              <g clipPath={`url(#h${d})`}><g transform={`scale(${K})`}><Tier y={0} w={360} h={150} /></g></g>
            </g>
          ))}
          {pip(c, 880, G, { s: 2.4, mood: "shock", rot: p * 6 })}
          {p > 0.6 ? <><Shout x={880} y={G - 760} t={c.t - w - 0.3} text="?" size={190} rot={-12} color="#fff" /><Shout x={CX + 40} y={G - 880} t={c.t - w - 0.42} text="?" size={190} rot={12} color="#fff" /></> : null}
        </>
      ),
      fx: <Splat x={CX} y={TOP + 60} t={c.t - w - 0.2} n={18} power={0.6} />,
    };
  },
  // Clock, then the whole town and a very still bride.
  late: (c) => {
    const p = ease(c.t, 0.45, 1.5);
    return {
      cam: lerpCam({ x: 1200, y: 470, z: 1.9 }, { x: 1200, y: G - 540, z: 1.02 }, p),
      set: <Garden frame={c.frame} hand={c.t / 2} />,
      actors: (
        <>
          <Guests c={c} jump={0.5} />
          <Bride c={c} x={1200} y={G + 10} s={2.1} rot={Math.sin(c.frame / 8) * 3} hand={[92, -70]}>
            <g transform="translate(96 -92)">{[[-20, -10], [16, -18], [0, -40], [30, 6], [-8, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={21} fill={COL[i + 2]} {...st} strokeWidth={4} />)}</g>
          </Bride>
          <P c={c} ch={c.cast.baker} x={790} y={G + 10} o={{ s: 1.9, mood: "happy", hat: "chefhat" }} />
          <P c={c} ch={guests[1]} x={1590} y={G + 10} o={{ s: 1.9, mood: "happy", hat: "👒", flip: true }} />
          <Backs frame={c.frame} jump={0.3} />
        </>
      ),
    };
  },
  // Cream, cream, cream. Then out of the door at full speed.
  cream: (c) => {
    const cut = c.at("wheeled", 1.7) - 0.15;
    if (c.t < cut) {
      const done = c.t > cut - 0.5;
      const q = ease(c.t, 0.1, cut - 0.5);
      return {
        cam: lerpCam({ x: 1100, y: G - 520, z: 1.12 }, { x: 1150, y: G - 540, z: 1.3 }, ease(c.t, 0, cut)),
        shake: 3,
        set: <Kitchen frame={c.frame} />,
        actors: (
          <>
            <Trolley x={CX}>
              {done ? <CakeMan c={c} x={0} y={-250} s={1.5} mood="shock" sq={0.4 * Math.max(0, 1 - (c.t - cut + 0.5) / 0.3)} /> : <Groom c={c} x={0} y={-250} s={1.75} mood="shock" rot={Math.sin(c.frame / 2) * 5} />}
            </Trolley>
            {!done ? Array.from({ length: 34 }).map((_, i) => (i / 34 < q ? <circle key={i} cx={CX - 210 + random(`kx${i}`) * 420} cy={TOP - 20 - (i / 34) * 330 + random(`ky${i}`) * 40} r={52 + random(`kr${i}`) * 26} fill={i % 4 ? "#fff" : PINK} {...st} /> : null)) : null}
            {pip(c, 830, G, { s: 2.4, mood: done ? "happy" : "angry", rot: 6 + Math.sin(c.frame / 2) * 3 })}
            <g transform={`translate(${1040} ${G - 215}) rotate(${-14 + Math.sin(c.frame / 2) * 4})`}>
              <path d="M-150,-90 Q-190,0 -150,90 L70,26 V-26 Z" fill="#fff" {...st} strokeWidth={9} />
              <path d="M-120,-70 V74 M-60,-54 V58" stroke={PINK} strokeWidth={14} />
              <path d="M66,-28 L112,-13 V13 L66,28 Z" fill={GOLD} {...st} />
            </g>
            {!done ? Array.from({ length: 6 }).map((_, i) => { const u = ((c.frame / 7 + i / 6) % 1); return <circle key={`j${i}`} cx={1150 + u * 120} cy={G - 245 - u * 190 + Math.sin(u * 9) * 12} r={24} fill="#fff" {...st} strokeWidth={5} />; }) : null}
          </>
        ),
      };
    }
    const t = c.t - cut;
    const x = 480 + ease(t, 0, 1.3) * 780;
    return {
      cam: lerpCam({ x: 780, y: G - 500, z: 1.08 }, { x: 1110, y: G - 500, z: 1.08 }, ease(t, 0, 1.2)),
      set: <Garden frame={c.frame} hand={1.2} />,
      actors: (
        <>
          <Guests c={c} jump={0.6} />
          {pip(c, x - 420, G + 10, { s: 2.2, mood: "happy", rot: 14, step: c.frame / 7 })}
          <Arm d={`M${x - 270},${G - 260} L${x - 250},${G - 235}`} color="#69db7c" w={42} />
          <Trolley x={x} roll={x}><CakeMan c={c} x={0} y={-250} s={1.45} mood="shock" rot={Math.sin(c.frame / 2) * 3 - 4} /></Trolley>
          {[0, 1, 2].map((i) => { const q = ((c.frame + i * 6) % 18) / 18; return <circle key={i} cx={x - 330 - q * 260} cy={G - 20 - q * 60} r={30 + q * 34} fill="#fff" opacity={0.8 * (1 - q)} />; })}
        </>
      ),
    };
  },
  // Applause. The cake is polite.
  clap: (c) => {
    const w = c.at("waved", 2.2) - 0.35;
    const on = c.t > w;
    const wave = on ? Math.sin((c.t - w) * 15) * 46 : 0;
    return {
      cam: on ? lerpCam({ x: 1150, y: G - 560, z: 1.18 }, { x: 1110, y: G - 570, z: 1.28 }, ease(c.t, w, w + 0.8)) : lerpCam({ x: 1200, y: G - 540, z: 0.98 }, { x: 1200, y: G - 540, z: 1.1 }, ease(c.t, 0, w)),
      set: <Garden frame={c.frame} hand={2} />,
      actors: (
        <>
          <Guests c={c} jump={on ? 0.05 : 0.8} clap={!on} mood={on ? "shock" : "happy"} mouth={on ? 0 : 0.6} />
          <Trolley x={1200}><CakeMan c={c} x={0} y={-250} s={1.5} mood="happy" mouth={on ? 0.45 : 0} r={on ? [186 + wave * 0.6, -370] : [190, -170]} rot={on ? wave * 0.06 : 0} /></Trolley>
          {pip(c, 830, G + 10, { s: 2.1, mood: on ? "shock" : "happy", mouth: on ? 0 : 0.7, sq: on ? 0.2 : 0 })}
          {on ? null : <Backs frame={c.frame} jump={0.9} />}
        </>
      ),
      fx: on ? null : <Confetti frame={c.frame} />,
    };
  },
  // The bride, and a very big knife.
  cut: (c) => {
    const w = c.at("cut", 1.2) - 0.1;
    const p = ease(c.t, 0, 0.8);
    const up = ease(c.t, w - 0.3, w + 0.05);
    return {
      cam: lerpCam({ x: 1060, y: G - 540, z: 1.08 }, { x: 1075, y: G - 570, z: 1.2 }, ease(c.t, w - 0.3, w + 0.8)),
      set: <Garden frame={c.frame} hand={2} />,
      actors: (
        <>
          <Guests c={c} jump={0.1} />
          <Trolley x={1290}><CakeMan c={c} x={0} y={-250} s={1.5} mood="shock" rot={up * 5 + Math.sin(c.frame * 1.8) * 2 * up} l={[-150, -150]} r={[150, -150]} tears={up > 0.9} /></Trolley>
          <Bride c={c} x={560 + p * 270} y={G + 20} s={2.25} rot={4 * p} step={c.t < 0.8 ? c.frame / 8 : undefined} hand={[106, -96 - up * 96]} />
          <Knife x={560 + p * 270 + 245} y={G - 190 - up * 220} rot={24 - up * 16} s={1.25} glint={Math.sin(Math.min(1, Math.max(0, (c.t - w) / 0.5)) * Math.PI)} />
        </>
      ),
    };
  },
  // The scream, then legs.
  run: (c) => {
    const r = c.at("ran", 1.2) - 0.2;
    if (c.t < r)
      return {
        cam: lerpCam({ x: 1290, y: G - 620, z: 1.5 }, { x: 1290, y: G - 650, z: 1.95 }, ease(c.t, 0, 0.5)),
        shake: 12,
        set: <Garden frame={c.frame} hand={2} />,
        actors: (
          <>
            <Guests c={c} jump={0} mood="shock" />
            <Trolley x={1290}><CakeMan c={c} x={0} y={-250} s={1.5} mood="shock" scream l={[-190, -370]} r={[190, -370]} sq={0.35} /></Trolley>
          </>
        ),
        fx: <Shout x={1290} y={G - 935} t={c.t - 0.15} text="AAAAH!" size={100} />,
      };
    const t = c.t - r;
    const jump = Math.min(1, t / 0.32);
    const x = 1150 + t * 520;
    return {
      cam: { x: 1200 + t * 330, y: G - 520, z: 1.05 },
      shake: 5,
      set: <Garden frame={c.frame} hand={2} />,
      actors: (
        <>
          <Guests c={c} jump={0.3} mood="shock" />
          <Trolley x={1130 - t * 160} roll={-t * 300} />
          <P c={c} ch={c.cast.baker} x={1660} y={G + 10} o={{ s: 1.9, mood: "shock", hat: "chefhat", flip: true, rot: 14 * ease(t, 0.2, 0.6) }} />
          <CakeMan c={c} x={x} y={G + 30 - (1 - jump) * 250 - Math.sin(jump * Math.PI) * 120 - (jump === 1 ? Math.abs(Math.sin(c.frame / 2.2)) * 34 : 0)} s={1.6} legs step={c.frame / 1.8} mood="shock" scream rot={8} l={[-200, -330]} r={[200, -330]} />
        </>
      ),
      fx: <Splat x={1200} y={G - 330} t={t} n={16} power={0.7} />,
    };
  },
  // The chase; the veil goes.
  veil: (c) => {
    const w = c.at("flew", 2) - 0.1;
    const t = c.t - w;
    const off = t > 0;
    const x = 640 + c.t * 330;
    const bob = Math.abs(Math.sin(c.frame / 2.4)) * 34;
    const bx = x - 60;
    return {
      cam: lerpCam({ x: x + 170, y: G - 520, z: 1.03 }, { x: bx + 40, y: G - 560, z: 1.3 }, ease(c.t, w - 0.35, w + 0.3)),
      shake: 4,
      set: <Garden frame={c.frame} hand={2} />,
      actors: (
        <>
          <Guests c={c} jump={0.5} mood="shock" />
          <CakeMan c={c} x={x + 440} y={G + 10 - Math.abs(Math.sin(c.frame / 2.2)) * 34} s={1.4} legs step={c.frame / 1.8} mood="shock" scream rot={9} l={[-200, -330]} r={[200, -330]} />
          <Bride c={c} x={bx} y={G + 20 - bob} s={2.1} rot={9} step={c.frame / 6} veil={!off} smear={off} mood="shock" hand={[150, -150]} />
          {off ? (
            <g transform={`translate(${bx - t * 620} ${G + 20 - 60 - t * 760}) rotate(${-t * 150}) scale(2.1)`}><VeilFront frame={c.frame} /></g>
          ) : null}
          {pip(c, bx - 520, G + 10 - bob, { s: 1.9, mood: "shock", rot: 12, step: c.frame / 6 })}
        </>
      ),
      fx: <g stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.8}>{Array.from({ length: 9 }).map((_, i) => { const q = (random(`v${i}`) + c.frame / 9) % 1; return <path key={i} d={`M${x + 800 - q * 1500},${G - 1050 + i * 118} h150`} />; })}</g>,
    };
  },
  // Caught, cream and all. Two of a kind.
  face: (c) => {
    const cut = c.at("ate", 2.6) - 0.35;
    if (c.t < cut)
      return {
        cam: lerpCam({ x: 1200, y: G - 440, z: 1.75 }, { x: 1200, y: G - 440, z: 2.25 }, ease(c.t, 0.2, 1.1)),
        shake: c.t < 0.2 ? 8 : 0,
        set: <Garden frame={c.frame} hand={2} />,
        actors: (
          <>
            <Guests c={c} jump={0} mood="shock" />
            <Bride c={c} x={1200} y={G + 20} s={2.7} veil={false} smear mood="shock" rot={Math.sin(c.frame / 2) * 1.2} />
          </>
        ),
      };
    const t = c.t - cut;
    const say = c.t < c.dur;
    const pick = ease(c.t, c.dur - 0.1, c.dur + 0.3); // she takes his cherry
    const eat = c.t > c.dur + 0.42;
    const cx = 960 + pick * 260;
    const cy = G - 750 - Math.sin(pick * Math.PI) * 130 + pick * 400;
    return {
      cam: lerpCam({ x: 1200, y: G - 520, z: 1.15 }, { x: 1180, y: G - 510, z: 1.28 }, ease(t, 0, 1.6)),
      set: <Garden frame={c.frame} hand={2} />,
      actors: (
        <>
          <Guests c={c} jump={eat ? 0.9 : 0.05} mood={eat ? "happy" : "shock"} mouth={eat ? 0.7 : 0} />
          <CakeMan c={c} x={960} y={G + 20} s={1.68} legs mood={say ? "shock" : "happy"} mouth={eat ? 0.6 : 0} cherry={pick <= 0} l={[-170, -170]} r={[170, -170]} rot={say ? 0 : Math.sin(c.frame / 4) * 3} />
          <Bride c={c} x={1390} y={G + 20} s={2.15} flip veil={false} smear mood="happy" mouth={say ? chat(c) : pick < 1 ? 0.9 : chat(c, 2)} rot={-3 + Math.sin(c.frame / 5) * 2} hand={say ? [100, -70] : [118, -160]} />
          {pick > 0 && !eat ? <Cherry x={cx} y={cy} s={1.68} /> : null}
          {eat ? [0, 1, 2].map((i) => { const u = c.t - c.dur - 0.42 - i * 0.12; return u > 0 ? <Heart key={i} x={1180 + (i - 1) * 90} y={G - 720 - u * 200} s={1.5 * Math.min(1, u * 6)} /> : null; }) : null}
        </>
      ),
      fx: eat ? <Confetti frame={c.frame} n={60} /> : null,
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "sneeze", word: "sneezed", sound: "whip", volume: 0.6 },
    { scene: "lift", word: "groom", sound: "pop", volume: 0.7 },
    { scene: "ate", word: "ate", sound: "slideDown", volume: 0.35 },
    { scene: "half", word: "bottom", sound: "thud", volume: 0.6 },
    { scene: "late", word: "wedding", sound: "tick", volume: 0.6 },
    { scene: "cream", word: "covered", sound: "swish", volume: 0.5 },
    { scene: "clap", word: "whole", sound: "yippee", volume: 0.3 },
    { scene: "clap", word: "waved", sound: "boing", volume: 0.45 },
    { scene: "cut", word: "cut", sound: "ding", volume: 0.6 },
    { scene: "run", word: "screamed", sound: "wilhelmScream", volume: 0.4 },
    { scene: "veil", word: "flew", sound: "whip", volume: 0.6 },
    { scene: "face", word: "cream", sound: "recordScratch", volume: 0.35 },
  ],
};
