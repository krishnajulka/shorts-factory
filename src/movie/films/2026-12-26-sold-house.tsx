import React from "react";
import { CharacterView } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { Cobbles, GROUND, Sky, Skyline } from "../sets";

// 2026-12-26: Sold. Pip's bathroom, the street of houses number six and number nine, the night door.
const INK = "#15121c";
const G = GROUND;
const RED = "#d8263c";
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FONT = "Montserrat";

type PO = WhoOptions & { sq?: number; mouth?: number; key?: string };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} ch={c.cast.pip} x={x} y={y} o={{ hat: "🧢", ...o }} />;
const gus = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="gus" c={c} ch={c.cast.gus} x={x} y={y} o={o} />;
const dad = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="dad" c={c} ch={c.cast.dad} x={x} y={y} o={o} />;
const girl = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="girl" c={c} ch={c.cast.girl} x={x} y={y} o={{ s: 1.6, ...o }} />;

// ---------- props ----------
const Duck: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={50} fill="#ffd23f" {...st} />
    <path d="M-60,-10 Q-100,-40 -80,-70 Q-60,-30 -30,-20 Z" fill="#ffd23f" {...st} strokeWidth={5} />
    <circle cx={40} cy={-62} r={38} fill="#ffd23f" {...st} />
    <path d="M70,-62 L112,-52 L72,-40 Z" fill="#ff8a1f" {...st} strokeWidth={5} />
    <circle cx={50} cy={-74} r={7} fill={INK} />
  </g>
);
const Suitcase: React.FC<{ x: number; y: number; s?: number; color?: string; rot?: number }> = ({ x, y, s = 1, color = "#c2523f", rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-30,-190 v-34 h60 v34" fill="none" {...st} strokeWidth={10} />
    <rect x={-110} y={-190} width={220} height={190} rx={16} fill={color} {...st} />
    <rect x={-110} y={-120} width={220} height={16} fill="#00000033" />
    <rect x={-22} y={-132} width={44} height={30} rx={6} fill="#ffd23f" {...st} strokeWidth={5} />
    <path d="M-70,-190 v190 M70,-190 v190" stroke={INK} strokeWidth={6} />
  </g>
);
const Brush: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-12} y={-20} width={24} height={200} rx={10} fill="#c98a4b" {...st} strokeWidth={6} />
    <rect x={-44} y={-90} width={88} height={80} rx={14} fill="#ff7eb6" {...st} strokeWidth={6} />
    {[-30, -15, 0, 15, 30].map((a) => <path key={a} d={`M${a},-90 v-30`} stroke="#f6e7d0" strokeWidth={8} strokeLinecap="round" />)}
  </g>
);
const Note: React.FC<{ x: number; y: number; s?: number; rot?: number; col?: string }> = ({ x, y, s = 1, rot = 0, col = "#7a3ff2" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={26} ry={19} fill={col} {...st} strokeWidth={5} />
    <path d="M24,-4 V-100 q40,10 40,50" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
  </g>
);
const Notes: React.FC<{ x: number; y: number; frame: number; n?: number; spread?: number; speed?: number; s?: number }> = ({ x, y, frame, n = 5, spread = 520, speed = 5, s = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((frame * speed + i * (300 / n) * 3) % 300) / 300;
      return <Note key={i} x={x + (i - n / 2) * (spread / n) + Math.sin(frame / 6 + i) * 30} y={y - p * 420} s={(0.7 + 0.3 * Math.sin(i)) * s} rot={Math.sin(frame / 8 + i) * 20} col={["#7a3ff2", "#ff4d6d", "#1c9bd8", "#f08a00"][i % 4]} />;
    })}
  </g>
);
const SoldSign: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-14} y={0} width={28} height={300} fill="#8a4b2f" {...st} strokeWidth={6} />
    <rect x={-190} y={-130} width={380} height={190} rx={18} fill={RED} {...st} />
    <rect x={-170} y={-112} width={340} height={154} rx={10} fill="none" stroke="#fff" strokeWidth={6} />
    <text x={0} y={-16} fontSize={104} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily={FONT}>SOLD</text>
  </g>
);
const Pillow: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-95} y={-60} width={190} height={120} rx={44} fill="#fffaf0" {...st} />
    <path d="M-70,-20 q70,-30 140,0" fill="none" stroke="#8fd0ff" strokeWidth={8} />
  </g>
);
const Chair: React.FC = () => (
  <g>
    <rect x={-90} y={-40} width={180} height={90} rx={22} fill="#9775fa" {...st} />
    <rect x={-100} y={-170} width={200} height={140} rx={30} fill="#845ef7" {...st} />
    <rect x={-120} y={-80} width={44} height={130} rx={18} fill="#9775fa" {...st} />
    <rect x={76} y={-80} width={44} height={130} rx={18} fill="#9775fa" {...st} />
  </g>
);
const Lamp: React.FC = () => (
  <g>
    <path d="M-60,-10 L-34,-110 H34 L60,-10 Z" fill="#ffd23f" {...st} />
    <rect x={-8} y={-10} width={16} height={90} fill="#8a4b2f" {...st} strokeWidth={5} />
    <ellipse cx={0} cy={86} rx={50} ry={14} fill="#8a4b2f" {...st} strokeWidth={5} />
  </g>
);
const Toaster: React.FC = () => (
  <g>
    <rect x={-80} y={-60} width={160} height={110} rx={26} fill="#ced4da" {...st} />
    <rect x={-50} y={-70} width={100} height={18} rx={8} fill={INK} />
    <path d="M-30,-72 l-6,-40 h40 l-4,40 Z" fill="#e6b873" {...st} strokeWidth={5} />
  </g>
);
const Boot: React.FC = () => (
  <g>
    <path d="M-50,-110 H10 V-30 H70 Q90,-30 90,0 H-50 Z" fill="#8a4b2f" {...st} />
  </g>
);
const Papers: React.FC<{ x: number; y: number; s?: number; rot?: number; num?: number; lines?: boolean }> = ({ x, y, s = 1, rot = 0, num = 0, lines = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-150} y={-190} width={300} height={380} rx={8} fill="#e6dcc3" {...st} strokeWidth={5} transform="rotate(-6)" />
    <rect x={-150} y={-190} width={300} height={380} rx={8} fill="#fffaf0" {...st} strokeWidth={6} />
    {lines ? [-130, -96, -62].map((a) => <path key={a} d={`M-110,${a} H${a === -130 ? 40 : 110}`} stroke={INK} strokeWidth={9} opacity={0.55} />) : null}
    {num > 0 ? (
      <g transform={`scale(${0.6 + num * 0.4}) translate(0 40)`}>
        <text x={0} y={90} fontSize={190} fontWeight={900} textAnchor="middle" fill={RED} fontFamily={FONT} stroke={INK} strokeWidth={5}>9</text>
        <ellipse cx={0} cy={30} rx={120} ry={110} fill="none" stroke={RED} strokeWidth={9} opacity={num} />
      </g>
    ) : (
      <>
        {[10, 44, 78, 112, 146].map((a) => <path key={a} d={`M-110,${a} H${a % 2 ? 100 : 60}`} stroke={INK} strokeWidth={8} opacity={0.5} />)}
        <circle cx={80} cy={150} r={26} fill={RED} {...st} strokeWidth={4} />
      </>
    )}
  </g>
);
const Bed: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-250} y={-200} width={40} height={200} rx={8} fill="#8a4b2f" {...st} />
    <rect x={210} y={-120} width={36} height={120} rx={8} fill="#8a4b2f" {...st} />
    <rect x={-250} y={-90} width={496} height={46} rx={10} fill="#a8682f" {...st} />
    <rect x={-215} y={-150} width={440} height={64} rx={20} fill="#4dabf7" {...st} />
    <rect x={-210} y={-190} width={120} height={50} rx={22} fill="#fffaf0" {...st} />
    <path d="M-60,-140 q60,-30 120,0 q60,30 120,0" fill="none" stroke="#fff" strokeWidth={10} opacity={0.7} />
    <path d="M-220,-44 v44 M230,-44 v44" {...st} strokeWidth={14} />
  </g>
);
const Tub: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g transform={`translate(${x} ${y})`}>
    {[-210, 210].map((a) => <path key={a} d={`M${a - 24},-30 q-4,34 12,34 q16,0 12,-34 Z`} fill="#e8b84a" {...st} strokeWidth={5} />)}
    <path d="M-290,-270 H290 Q280,-40 200,-20 H-200 Q-280,-40 -290,-270 Z" fill="#fdfdff" {...st} />
    <path d="M-282,-170 Q0,-140 282,-170 L278,-130 Q0,-100 -278,-130 Z" fill="#4dabf7" {...st} strokeWidth={5} />
    <path d="M-220,-230 V-190" stroke="#cfe3f5" strokeWidth={14} strokeLinecap="round" />
    <rect x={-310} y={-290} width={620} height={42} rx={21} fill="#e9f4ff" {...st} />
    {[-250, -190, -120, -50, 30, 100, 170, 240].map((a, i) => <circle key={a} cx={a + Math.sin(frame / 9 + i) * 3} cy={-312 - (i % 3) * 18} r={34 + (i % 3) * 12} fill="#fff" {...st} strokeWidth={5} />)}
    {[[-120, -366], [40, -378], [190, -360]].map(([a, b], i) => <circle key={i} cx={a} cy={b + Math.sin(frame / 8 + i) * 4} r={26} fill="#fff" {...st} strokeWidth={5} />)}
  </g>
);
const Bubbles: React.FC<{ x: number; y: number; frame: number; n?: number }> = ({ x, y, frame, n = 7 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((frame * 2.2 + i * 41) % 260) / 260;
      return <circle key={i} cx={x + Math.sin(i * 2.3 + frame / 14) * 200} cy={y - p * 560} r={14 + (i % 3) * 8} fill="#ffffffaa" stroke="#7fb6e8" strokeWidth={4} opacity={1 - p * 0.6} />;
    })}
  </g>
);
const sweat = (c: Ctx, x: number, y: number) => (
  <g>
    {[0, 1, 2].map((k) => {
      const p = ((c.frame + k * 9) % 27) / 27;
      return <path key={k} d="M0,-18 C9,-4 13,3 13,9 A13,13 0 1 1 -13,9 C-13,3 -9,-4 0,-18 Z" fill="#7fd3ff" stroke={INK} strokeWidth={3} transform={`translate(${x + (k - 1) * 70} ${y + p * 90})`} opacity={1 - p * 0.7} />;
    })}
  </g>
);
// Pip in the bath: Pip, then the tub in front of his legs, foam, bubbles, the scrubbing brush for a microphone.
const tubPip = (c: Ctx, x: number, lift = 0, o: PO & { brush?: number; hatOn?: boolean } = {}) => {
  const { brush = 1, hatOn = true, ...rest } = o;
  return (
    <g key="tubpip">
      {pip(c, x, G - 150 - lift, { s: 1.9, mood: "happy", ...rest, hat: hatOn ? "🧢" : undefined })}
      <Tub x={x} y={G - lift} frame={c.frame} />
      {brush > 0 ? <Brush x={x + 150} y={G - lift - 330} rot={14 + Math.sin(c.frame / 5) * 5} s={1.15} /> : null}
      <Bubbles x={x} y={G - lift - 330} frame={c.frame} />
    </g>
  );
};

// ---------- sets ----------
const Bathroom: React.FC<{ frame: number; hour?: number; min?: number; ring?: boolean; crack?: number }> = ({ frame, hour = 11, min = 55, ring, crack = 0 }) => (
  <>
    <rect x={-600} y={-1000} width={3600} height={G + 1000} fill="#bfe8e0" />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={-600 + i * 260} y={-1000} width={130} height={G + 1000} fill="#b3e0d8" />)}
    <rect x={-600} y={G - 560} width={3600} height={580} fill="#e9faf6" />
    {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${-600 + i * 130},${G - 560} V${G}`} stroke="#a9d8cf" strokeWidth={5} />)}
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M-600,${G - 560 + i * 140} H3000`} stroke="#a9d8cf" strokeWidth={5} />)}
    <rect x={-600} y={G - 570} width={3600} height={24} fill="#4dabf7" {...st} strokeWidth={5} />
    <rect x={-600} y={G - 20} width={3600} height={900} fill="#d9c8a0" />
    {Array.from({ length: 36 }).map((_, i) => <rect key={i} x={-600 + (i % 18) * 200 + (Math.floor(i / 18) % 2) * 100} y={G + 30 + Math.floor(i / 18) * 130} width={200} height={130} fill={(i + Math.floor(i / 18)) % 2 ? "#b8a478" : "#eadbb2"} />)}
    {/* window with the sun */}
    <g transform="translate(650 300)">
      <rect x={-210} y={-260} width={420} height={560} rx={16} fill="#8fd0ff" {...st} strokeWidth={10} />
      <circle cx={80} cy={-120} r={70} fill="#fff4c2" />
      <path d="M-210,20 H210 M0,-260 V300" {...st} strokeWidth={8} />
      <path d="M-250,-290 Q-160,-180 -230,280 H-130 Q-100,-100 -80,-290 Z" fill="#ff8fab" {...st} strokeWidth={6} />
      <path d="M250,-290 Q160,-180 230,280 H130 Q100,-100 80,-290 Z" fill="#ff8fab" {...st} strokeWidth={6} />
    </g>
    {/* shelf of rubber ducks */}
    <g transform={`translate(1060 ${G - 880})`}>
      <rect x={-230} y={0} width={460} height={26} rx={8} fill="#8a4b2f" {...st} />
      {[-150, -20, 110].map((a, i) => <Duck key={a} x={a} y={-44} s={0.5 + i * 0.05} />)}
      <rect x={170} y={-90} width={60} height={90} rx={8} fill="#ff7eb6" {...st} strokeWidth={5} />
    </g>
    {/* wall clock */}
    <g transform={`translate(1500 ${G - 1180}) rotate(${ring ? Math.sin(frame * 2.4) * 6 : 0})`}>
      <circle r={150} fill="#fffaf0" {...st} strokeWidth={12} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d="M0,-122 v22" {...st} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <path d="M0,0 V-110" {...st} strokeWidth={8} transform={`rotate(${min * 6})`} />
      <path d="M0,0 V-72" {...st} strokeWidth={13} stroke={RED} transform={`rotate(${(hour % 12) * 30 + min * 0.5})`} />
      <circle r={11} fill={INK} />
    </g>
    {/* mirror */}
    <g transform={`translate(1800 ${G - 880})`}>
      <ellipse rx={150} ry={190} fill="#dff6ff" {...st} strokeWidth={12} />
      {crack > 0 ? <path d={`M0,-190 L${-30 * crack},-60 L${50 * crack},10 L${-20 * crack},110 L${30 * crack},190 M${-30 * crack},-60 L${-120 * crack},-30 M${50 * crack},10 L${130 * crack},50`} fill="none" stroke={INK} strokeWidth={6} /> : null}
    </g>
    {/* towel rail */}
    <g transform={`translate(380 ${G - 700})`}>
      <path d="M-100,0 H100" {...st} strokeWidth={10} />
      <path d="M-70,0 V220 H-10 V0 Z" fill="#ffd166" {...st} strokeWidth={5} />
      <path d="M10,0 V260 H80 V0 Z" fill="#ff7eb6" {...st} strokeWidth={5} />
    </g>
    {/* the doorway to the hall */}
    <rect x={2000} y={G - 760} width={420} height={760} fill="#4a3a52" {...st} strokeWidth={10} />
    <rect x={2000} y={G - 760} width={420} height={60} fill="#fffaf0" opacity={0.25} />
    <rect x={2400} y={G - 760} width={160} height={760} fill="#8a4b2f" {...st} strokeWidth={8} />
  </>
);

const Plaque: React.FC<{ x: number; y: number; n: number; pulse?: number; col: string }> = ({ x, y, n, pulse = 0, col }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + pulse * 0.25})`}>
    <circle r={112} fill="#fffaf0" {...st} strokeWidth={10} />
    <circle r={92} fill="none" stroke={col} strokeWidth={10} />
    <text x={0} y={62} fontSize={170} fontWeight={900} textAnchor="middle" fill={col} fontFamily={FONT} stroke={INK} strokeWidth={4}>{n}</text>
  </g>
);

const House: React.FC<{ x: number; n: number; wall: string; roof: string; door: string; open?: number; lit?: boolean; peek?: number; frame: number; col: string; pulse?: number; plaqueOn?: boolean }> = ({ x, n, wall, roof, door, open = 0, lit, peek = 0, frame, col, pulse = 0, plaqueOn = true }) => (
  <g>
    <rect x={x} y={G - 980} width={720} height={980} fill={wall} {...st} strokeWidth={9} />
    <path d={`M${x - 50},${G - 980} L${x + 360},${G - 1260} L${x + 770},${G - 980} Z`} fill={roof} {...st} strokeWidth={9} />
    <rect x={x + 560} y={G - 1340} width={80} height={170} fill="#b5483a" {...st} strokeWidth={7} />
    {[0, 1].map((k) => {
      const wx = x + (k ? 470 : 70);
      return (
        <g key={k}>
          <rect x={wx} y={G - 800} width={180} height={190} rx={8} fill={lit ? "#ffd27a" : "#bfe6f7"} {...st} strokeWidth={7} />
          {peek > 0 && k === 0 ? (
            <g transform={`translate(${wx + 90} ${G - 640 - peek * 70})`}>
              <ellipse rx={60} ry={70} fill="#9775fa" {...st} strokeWidth={5} /><circle cx={-20} cy={-8} r={9} fill={INK} /><circle cx={20} cy={-8} r={9} fill={INK} /><path d="M-24,28 q24,-22 48,0" fill="none" stroke={INK} strokeWidth={6} />
              <path d="M-40,-52 L-4,-36 M40,-52 L4,-36" stroke={INK} strokeWidth={7} />
            </g>
          ) : null}
          <path d={`M${wx + 90},${G - 800} V${G - 610} M${wx},${G - 705} H${wx + 180}`} {...st} strokeWidth={5} />
          <rect x={wx - 14} y={G - 610} width={208} height={26} rx={6} fill="#8a4b2f" {...st} strokeWidth={5} />
          {[0, 1, 2].map((f) => <circle key={f} cx={wx + 30 + f * 60} cy={G - 624 - Math.sin(frame / 12 + f) * 2} r={14} fill={["#ff7eb6", "#ffd166", "#ff6b6b"][f]} stroke={INK} strokeWidth={3} />)}
        </g>
      );
    })}
    {plaqueOn ? <Plaque x={x + 360} y={G - 1090} n={n} col={col} pulse={pulse} /> : null}
    {/* door */}
    <rect x={x + 250} y={G - 560} width={220} height={560} fill={open > 0 ? "#ffcf73" : "#3b2a24"} {...st} strokeWidth={8} />
    <rect x={x + 250} y={G - 560} width={220 * (1 - open * 0.85)} height={560} rx={10} fill={door} {...st} strokeWidth={8} />
    {open < 0.3 ? <circle cx={x + 250 + 220 * (1 - open * 0.85) - 30} cy={G - 280} r={14} fill="#ffd23f" {...st} strokeWidth={4} /> : null}
    <rect x={x + 220} y={G - 40} width={280} height={40} fill="#c9c2b8" {...st} strokeWidth={6} />
    <rect x={x + 190} y={G - 4} width={340} height={34} fill="#b8b1a6" {...st} strokeWidth={6} />
  </g>
);

const Street: React.FC<{ frame: number; night?: boolean; open6?: number; open9?: number; lit?: boolean; peek?: number; pulse6?: number; pulse9?: number; sign?: boolean; ring9?: number }> = ({ frame, night, open6 = 0, open9 = 0, lit, peek = 0, pulse6 = 0, pulse9 = 0, sign, ring9 = 0 }) => (
  <>
    <Sky mood={night ? "dusk" : "day"} frame={frame} />
    <Skyline mood={night ? "dusk" : "day"} />
    <Cobbles mood={night ? "dusk" : "day"} />
    <House x={400} n={6} wall="#b8e3a8" roof="#c2523f" door="#2b8a3e" open={open6} lit={lit} frame={frame} col="#2b8a3e" pulse={pulse6} />
    <House x={1340} n={9} wall="#ffc9a0" roof="#7a3e2b" door="#c92a2a" open={open9} lit={lit} peek={peek} frame={frame} col="#c92a2a" pulse={pulse9} />
    {ring9 > 0 ? <ellipse cx={1700} cy={G - 1090} rx={170 * (1.3 - ring9 * 0.3)} ry={160 * (1.3 - ring9 * 0.3)} fill="none" stroke={RED} strokeWidth={14} opacity={ring9} /> : null}
    {/* fences and a lamp between the houses */}
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${1135 + i * 34},${G} v-130 l14,-24 l14,24 v130 Z`} fill="#fffaf0" {...st} strokeWidth={4} />)}
    <rect x={1260} y={G - 700} width={22} height={700} fill="#2d2a3a" {...st} strokeWidth={5} />
    <rect x={1226} y={G - 780} width={90} height={92} rx={12} fill={night ? "#ffe39a" : "#dfe8ef"} {...st} strokeWidth={6} />
    {night ? <circle cx={1271} cy={G - 735} r={200} fill="#ffd27a" opacity={0.22} /> : null}
    {sign ? <SoldSign x={560} y={G - 220} s={0.8} rot={-4} /> : null}
    {night ? <rect x={-400} y={-600} width={3200} height={G + 700} fill="#0b1030" opacity={0.25} /> : null}
  </>
);

const shots: Record<string, (c: Ctx) => Shot> = {
  // First frame: Pip singing in the bath, a family with suitcases staring. The neighbour comes in with SOLD.
  sold: (c) => {
    const ts = c.at("sold", 1.8);
    const tn = c.at("neighbour", 0.5);
    const walk = ease(c.t, tn - 0.3, tn + 0.9);
    const slam = ease(c.t, ts - 0.15, ts + 0.12);
    return {
      cam: lerpCam({ x: 1450, y: G - 470, z: 1.28 }, { x: 1600, y: G - 520, z: 1.0 }, ease(c.t, 0.1, 2.8)),
      shake: slam > 0 && slam < 1 ? 7 : 0,
      set: <Bathroom frame={c.frame} />,
      actors: (
        <>
          {tubPip(c, 1180, 0, { talk: true, rot: Math.sin(c.frame / 5) * 3 })}
          <Suitcase x={1530} y={G + 30} s={1.3} color="#c2523f" />
          {dad(c, 1640, G, { s: 1.9, mood: "shock", flip: true })}
          <Suitcase x={1860} y={G + 20} s={0.9} color="#2b8a3e" />
          {girl(c, 1800, G, { s: 1.7, mood: "shock", flip: true })}
          {gus(c, 2380 - walk * 400, G, { s: 1.9, mood: "smug", flip: true, step: walk > 0 && walk < 1 ? c.frame / 5 : undefined })}
          <SoldSign x={2380 - walk * 400 - 150} y={G - 520 - (1 - slam) * 90} s={0.8 + slam * 0.1} rot={-14 + slam * 14} />
          <Notes x={1180} y={G - 620} frame={c.frame} n={4} spread={360} speed={4} s={0.8} />
        </>
      ),
    };
  },
  // The family walks in on a man in the bath.
  bath: (c) => {
    const tw = c.at("walked", 2.6);
    const enter = ease(c.t, tw - 0.9, tw + 0.9);
    const drop = ease(c.t, tw + 0.5, tw + 0.8);
    return {
      cam: lerpCam({ x: 1250, y: G - 430, z: 1.75 }, { x: 1450, y: G - 460, z: 1.05 }, ease(c.t, 0.3, tw + 0.8)),
      shake: drop > 0 && drop < 1 ? 6 : 0,
      set: <Bathroom frame={c.frame} />,
      actors: (
        <>
          {tubPip(c, 1180, 0, { mood: "shock", brush: 0, rot: Math.sin(c.frame / 4) * 2 })}
          {dad(c, 2350 - enter * 760, G, { s: 1.9, mood: "angry", flip: true, step: enter > 0 && enter < 1 ? c.frame / 5 : undefined })}
          <Suitcase x={2200 - enter * 760 - 130} y={G + 20 + drop * 0} s={1.1} color="#c2523f" rot={enter < 1 ? -10 : 0} />
          {girl(c, 2560 - enter * 770, G, { s: 1.7, mood: "happy", flip: true, step: enter > 0 && enter < 1 ? c.frame / 5 : undefined })}
          {/* foreground: a duck and a suitcase big near the lens */}
          <Duck x={760} y={G + 120} s={1.7} rot={-8} />
          {sweat(c, 1180, G - 760)}
        </>
      ),
    };
  },
  // "Out by noon. You sing too loud."
  noon: (c) => {
    const tn = c.at("noon", 1.3);
    const tl = c.at("loud", 3.0);
    const jump = ease(c.t, tn - 0.05, tn + 0.15);
    const crack = ease(c.t, tl - 0.05, tl + 0.3);
    return {
      cam: lerpCam({ x: 1450, y: G - 500, z: 1.15 }, { x: 1420, y: G - 560, z: 1.4 }, ease(c.t, 0, 3.4)),
      shake: crack > 0 && crack < 1 ? 8 : 0,
      set: <Bathroom frame={c.frame} hour={c.t < tn ? 11 : 12} min={c.t < tn ? 55 + c.t * 2 : 0} ring={jump > 0} crack={crack} />,
      actors: (
        <>
          {tubPip(c, 1050, 0, { mood: c.t > c.at("sing", 2.3) ? "happy" : "sad", talk: c.t > c.at("sing", 2.3) && c.t < tl + 0.6, brush: 1 })}
          {gus(c, 1800, G, { s: 2.2, flip: true, mood: crack > 0 ? "angry" : "smug", mouth: c.t < tn + 1.4 ? 0.5 : 0.3, rot: crack > 0 ? Math.sin(c.frame * 1.6) * 5 : 0 })}
          {c.t > c.at("sing", 2.3) ? <Notes x={1250} y={G - 650} frame={c.frame} n={5} spread={500} speed={7} /> : null}
          {crack > 0 ? <g transform={`translate(1800 ${G - 760})`}>{[-1, 1].map((d) => <path key={d} d={`M${d * 150},0 l${d * 60},-30 M${d * 150},40 l${d * 70},10`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}</g> : null}
        </>
      ),
    };
  },
  // They carry the bed out, then the bath with Pip in it, onto the street.
  carry: (c) => {
    const tBed = c.at("bed", 0.8);
    const tBath = c.at("bath", 2.2);
    const tStill = c.at("still", 3.9);
    if (c.t < tStill - 0.05) {
      const bedEnd = Math.max(tBed + 0.5, Math.min(tBed + 1.0, tBath - 0.6));
      const bedGo = ease(c.t, tBed - 0.2, bedEnd);
      const back = ease(c.t, tBath - 0.55, tBath - 0.05);
      const lift = ease(c.t, tBath - 0.05, tBath + 0.4);
      const out = ease(c.t, tBath + 0.4, tStill - 0.1);
      const bedPhase = c.t < tBath - 0.55;
      const bedX = 450 + bedGo * 1950;
      const cx = bedPhase ? bedX : 2500 - back * 1300 + out * 1100;
      const tubX = c.t < tBath + 0.4 ? 1200 : 1200 + out * 1100;
      const moving = bedPhase ? bedGo > 0 && bedGo < 1 : back < 1 || out > 0;
      const faceLeft = !bedPhase && back < 1;
      return {
        cam: lerpCam({ x: 1100, y: G - 500, z: 1.0 }, { x: 1450, y: G - 500, z: 1.1 }, ease(c.t, 0, tStill)),
        shake: lift > 0 && lift < 1 ? 5 : 0,
        set: <Bathroom frame={c.frame} hour={11} min={59} />,
        actors: (
          <>
            {dad(c, cx - (bedPhase ? 270 : 330), G, { s: 1.9, mood: "angry", flip: faceLeft, step: moving ? c.frame / 4 : undefined })}
            {bedPhase ? <Bed x={bedX} y={G - 190} /> : null}
            {girl(c, cx + (bedPhase ? 280 : 330), G, { s: 1.7, mood: "happy", flip: faceLeft, step: moving ? c.frame / 4 : undefined })}
            {tubPip(c, tubX, lift * 90, { mood: "shock", brush: 1, rot: Math.sin(c.frame / 3) * 4 })}
            {c.t > tBath ? <Duck x={tubX} y={G - 660 - lift * 90} s={0.5} rot={6} /> : null}
            <Suitcase x={500} y={G + 40} s={1.5} color="#2b8a3e" />
          </>
        ),
      };
    }
    const t = c.t - (tStill - 0.05);
    const land = ease(t, 0, 0.4);
    return {
      cam: lerpCam({ x: 1000, y: G - 480, z: 1.05 }, { x: 1000, y: G - 500, z: 1.2 }, ease(t, 0, 2.4)),
      shake: land > 0.9 ? 6 : 0,
      set: <Street frame={c.frame} sign />,
      actors: (
        <>
          <Bed x={470} y={G + 20} />
          {tubPip(c, 1000, (1 - land) * 160, { mood: "shock", brush: 1, rot: Math.sin(c.frame / 3) * 3 })}
          <Duck x={1000} y={G - 660 - (1 - land) * 160} s={0.5} rot={6} />
          {dad(c, 1450, G, { s: 1.9, mood: "angry", flip: true })}
          {girl(c, 1600, G, { s: 1.7, mood: "happy", flip: true })}
          {gus(c, 1850, G, { s: 1.9, mood: "smug", flip: true })}
          <Suitcase x={1300} y={G + 30} s={1.1} color="#c2523f" />
        </>
      ),
    };
  },
  // The little girl pulls out the papers and reads them.
  papers: (c) => {
    const tp = c.at("papers", 2.1);
    const up = ease(c.t, 0.5, 1.4);
    return {
      cam: lerpCam({ x: 1200, y: G - 560, z: 0.95 }, { x: 1230, y: G - 520, z: 1.35 }, ease(c.t, 0, 3.0)),
      set: <Street frame={c.frame} sign />,
      actors: (
        <>
          {tubPip(c, 700, 0, { mood: "sad", brush: 0 })}
          <Duck x={700} y={G - 650} s={0.5} rot={8} />
          {dad(c, 1450, G, { s: 1.8, mood: "angry", flip: true })}
          <Suitcase x={1180} y={G + 20} s={1.2} color="#2b8a3e" />
          {girl(c, 1060, G, { s: 2.0, mood: "shock", mouth: c.t > tp - 0.3 ? 0.5 : 0, rot: Math.sin(c.frame / 8) * 2 })}
          <Papers x={1160} y={G - 190 - up * 190} s={0.5 + up * 0.35} rot={-8} />
          {gus(c, 1950, G, { s: 2.0, mood: c.t > tp ? "shock" : "smug", flip: true })}
          {c.t > tp ? sweat(c, 1960, G - 540) : null}
        </>
      ),
    };
  },
  // "This says number nine." The camera snaps to the nine.
  nine: (c) => {
    const tn = c.at("nine", 1.4);
    const snap = ease(c.t, tn - 0.35, tn + 0.15);
    const pulse = ease(c.t, tn, tn + 0.25);
    return {
      cam: lerpCam({ x: 1170, y: G - 480, z: 1.7 }, { x: 1700, y: G - 700, z: 1.25 }, snap),
      shake: pulse > 0 && pulse < 1 ? 8 : 0,
      set: <Street frame={c.frame} sign pulse9={pulse} ring9={pulse} />,
      actors: (
        <>
          {girl(c, 1060, G, { s: 2.3, mood: "happy", mouth: c.t < tn ? 0.55 : 0 })}
          <Papers x={1140} y={G - 270} s={0.78} rot={-4} num={ease(c.t, tn - 0.1, tn + 0.3)} lines={false} />
          {gus(c, 1700, G, { s: 2.0, mood: "shock", flip: true })}
          {sweat(c, 1700, G - 560)}
        </>
      ),
    };
  },
  // "I live at number six."
  six: (c) => {
    const ts = c.at("six", 1.2);
    const pulse = ease(c.t, ts - 0.1, ts + 0.3);
    const drop = ease(c.t, ts, ts + 0.3);
    return {
      cam: lerpCam({ x: 900, y: G - 650, z: 1.15 }, { x: 880, y: G - 600, z: 1.4 }, ease(c.t, 0, 2.0)),
      shake: pulse > 0 && pulse < 1 ? 6 : 0,
      set: <Street frame={c.frame} sign pulse6={pulse} />,
      actors: (
        <>
          {tubPip(c, 760, 0, { mood: "smug", talk: c.t < ts + 0.4, brush: 0, rot: 2 })}
          <Duck x={760} y={G - 650} s={0.5} rot={8} />
          {dad(c, 1160, G, { s: 1.9, mood: "shock", flip: true })}
          {girl(c, 1330, G, { s: 1.7, mood: "shock", flip: true })}
          <Suitcase x={1000} y={G + 20 + drop * 0} s={1.2} color="#c2523f" rot={drop * 70} />
        </>
      ),
    };
  },
  // "He lives at number nine." Dad opens it; the neighbour's furniture flies out.
  him: (c) => {
    const tl = c.at("lives", 0.7);
    const tn = c.at("nine", 1.6);
    const go = ease(c.t, 0.1, tl + 0.4);
    const open = ease(c.t, tn - 0.2, tn + 0.2);
    const fly = ease(c.t, tn, tn + 1.0);
    return {
      cam: lerpCam({ x: 1100, y: G - 520, z: 0.95 }, { x: 1550, y: G - 500, z: 1.0 }, ease(c.t, 0, 2.2)),
      shake: open > 0 && open < 1 ? 7 : 0,
      set: <Street frame={c.frame} sign open9={open} ring9={fly > 0 ? 0.5 : 0} pulse9={pulse9(c.t, tn)} />,
      actors: (
        <>
          {tubPip(c, 440, 0, { mood: "happy", brush: 0, rot: Math.sin(c.frame / 5) * 3 })}
          <Duck x={440} y={G - 650} s={0.5} rot={8} />
          {dad(c, 1000 + go * 560, G, { s: 1.9, mood: "angry", step: go > 0 && go < 1 ? c.frame / 5 : undefined })}
          {girl(c, 1180 + go * 560, G, { s: 1.7, mood: "happy" })}
          {gus(c, 1720 + fly * 120, G, { s: 1.9, mood: "shock", rot: fly * 12 })}
          {open > 0 ? [0, 1, 2, 3].map((i) => {
            const px = 1560 + fly * (300 - i * 40) + i * 40;
            const py = G - 200 - Math.sin(Math.min(1, fly * 1.1) * Math.PI) * (260 + i * 70) + fly * 200 * 0;
            return <g key={i} transform={`translate(${px} ${py}) rotate(${fly * (i % 2 ? -420 : 420)})`}>{i === 0 ? <Chair /> : i === 1 ? <Lamp /> : i === 2 ? <Toaster /> : <Boot />}</g>;
          }) : null}
        </>
      ),
    };
  },
  // Night. Knock, knock, knock on the green door; then the neighbour on the step.
  knock: (c) => {
    const tk = c.at("knocked", 1.9);
    const tc = c.at("sleep", 3.1);
    if (c.t < tc - 0.45) {
      const k = Math.max(0, c.t - (tk - 0.35));
      const hit = k > 0 && k < 1.2 ? Math.abs(Math.sin(k * 9)) : 0;
      return {
        cam: lerpCam({ x: 780, y: G - 560, z: 1.2 }, { x: 780, y: G - 480, z: 1.55 }, ease(c.t, 0, 2.4)),
        shake: hit > 0.6 ? 5 : 0,
        set: <Street frame={c.frame} night lit />,
        actors: (
          <>
            {hit > 0 ? <text x={1010} y={G - 560} fontSize={110} fontWeight={900} fill="#ffd23f" stroke={INK} strokeWidth={8} fontFamily={FONT} transform={`rotate(${-8 + hit * 8} 1010 ${G - 560}) scale(${1 + hit * 0.2})`}>KNOCK!</text> : null}
            {gus(c, 480, G, { s: 1.9, mood: "sad", flip: false, rot: hit * 3 })}
          </>
        ),
      };
    }
    const t = c.t - (tc - 0.45);
    return {
      cam: lerpCam({ x: 820, y: G - 480, z: 1.5 }, { x: 800, y: G - 470, z: 1.8 }, ease(t, 0, 2.0)),
      set: <Street frame={c.frame} night lit open6={1} />,
      actors: (
        <>
          {pip(c, 780, G - 40, { s: 1.9, mood: "shock", mouth: 0 })}
          <Nightcap x={780} y={G - 40} s={1.9} />
          {gus(c, 1090, G, { s: 1.9, mood: "sad", flip: true, mouth: t < 1.5 ? 0.5 : 0 })}
          <Pillow x={990} y={G - 200} />
          <Suitcase x={1260} y={G + 20} s={0.9} color="#868e96" />
        </>
      ),
    };
  },
  // "Only if you like singing." Pip lets rip; the whole street wakes.
  sing: (c) => {
    const ts = c.at("singing", 2.0);
    const blast = ease(c.t, ts - 0.15, ts + 0.35);
    const pull = ease(c.t, ts, ts + 1.6);
    return {
      cam: lerpCam(lerpCam({ x: 900, y: G - 500, z: 1.7 }, { x: 900, y: G - 520, z: 1.9 }, ease(c.t, 0, ts)), { x: 1050, y: G - 640, z: 0.95 }, pull),
      shake: blast > 0 && blast < 1 ? 8 : pull > 0 && pull < 1 ? 3 : 0,
      set: <Street frame={c.frame} night lit open6={1} peek={ease(c.t, ts + 0.3, ts + 0.9)} />,
      actors: (
        <>
          {pip(c, 780, G - 40, { s: 2.0, mood: blast > 0 ? "happy" : "smug", mouth: blast > 0 ? 1 : c.t < ts - 0.2 ? 0.4 : 0 })}
          <Nightcap x={780} y={G - 40} s={2.0} />
          <Brush x={940} y={G - 400} rot={30} s={1.1} />
          {gus(c, 1090 + blast * 80, G, { s: 1.9, mood: blast > 0 ? "shock" : "sad", flip: true, rot: blast * 14 })}
          {blast <= 0 ? <Pillow x={1000 + blast * 80} y={G - 200} /> : <g transform={`translate(${1060 + blast * 500} ${G - 300 - blast * 200}) rotate(${blast * 500})`}><Pillow x={0} y={0} /></g>}
          {blast > 0 ? <Notes x={900} y={G - 520} frame={c.frame} n={7} spread={900} speed={9} s={1.3} /> : null}
          {blast > 0 ? <path d={`M1000,${G - 420} q60,-20 120,-60 M1000,${G - 360} q90,0 170,-10`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.6} /> : null}
        </>
      ),
    };
  },
};

function pulse9(t: number, tn: number) {
  return ease(t, tn, tn + 0.25);
}

const Nightcap: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y - 232 * s}) scale(${s})`}>
    <path d="M-60,10 Q-40,-80 40,-70 Q120,-50 150,40 Q100,-10 60,10 Z" fill="#4dabf7" {...st} strokeWidth={6} />
    <circle cx={150} cy={44} r={20} fill="#fff" {...st} strokeWidth={5} />
    <path d="M-66,12 H66" {...st} strokeWidth={14} stroke="#fff" />
  </g>
);

export const film: Film = {
  shots,
  beats: [
    { scene: "sold", word: "sold", sound: "thud", volume: 0.8 },
    { scene: "bath", word: "walked", sound: "swish", volume: 0.5 },
    { scene: "noon", word: "noon", sound: "ding", volume: 0.6 },
    { scene: "noon", word: "loud", sound: "vineBoom", volume: 0.5 },
    { scene: "carry", word: "bed", sound: "whoosh", volume: 0.5 },
    { scene: "carry", word: "bath", sound: "boing", volume: 0.6 },
    { scene: "carry", word: "still", sound: "thud", volume: 0.8 },
    { scene: "papers", word: "papers", sound: "swish", volume: 0.5 },
    { scene: "nine", word: "nine", sound: "dramaticBoomer", volume: 0.4 },
    { scene: "six", word: "six", sound: "pop", volume: 0.6 },
    { scene: "him", word: "nine", sound: "thud", volume: 0.8 },
    { scene: "knock", word: "knocked", sound: "thud", volume: 0.8 },
    { scene: "sing", word: "singing", sound: "yippee", volume: 0.5 },
  ],
};
