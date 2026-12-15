import React from "react";
import { interpolate, random } from "remotion";
import { CharacterView, characterHeight } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Cam, Ctx, Film, TAIL, WhoOptions, Bubble, ease, lerpCam, pipFace } from "../kit";
import { GROUND } from "../sets";

// "The Square of Borrowed Sun": a town in a mountain's shadow, one mirror on Needle Hill, one circle of
// sunlight on a lemon tree. Pip nudges the sun wheel, the circle slides away, and the only way to bring
// it back is four hundred steps up the hill with a forty-kilo mailbag.
const INK = "#15121c";
const G = GROUND;
const GOLD = "#ffd45c";
const end = (c: Ctx) => c.dur + TAIL;
const sat = (v: number) => Math.min(1, Math.max(0, v));
const prog = (t: number, a: number, b: number) => sat((t - a) / (b - a));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------------------------------------------------------------- the circle of sun

const TREE_X = 1180;
const WALL_X = 2080; // the church wall the circle climbs
type Spot = { cx: number; cy: number; rx: number; ry: number };
// u = 0: on the tree. 0 to 0.5 the circle slides along the cobbles to the church; 0.5 to 1 it climbs the wall and leaves.
const spotAt = (u: number): Spot => {
  if (u <= 0.5) {
    const k = u / 0.5;
    return { cx: mix(TREE_X, WALL_X, k), cy: G + 50, rx: mix(430, 250, k), ry: mix(130, 90, k) };
  }
  const k = (u - 0.5) / 0.5;
  return { cx: WALL_X, cy: mix(G, G - 1600, k), rx: mix(250, 190, k), ry: mix(90, 190, k) };
};
const litTree = (u: number) => u < 0.2;

// ---------------------------------------------------------------- props

const MIRROR_FAR = { x: 330, y: G - 1420 }; // the mirror as seen from the square, a glint on the hill

const Dust: React.FC<{ spot: Spot; frame: number; n?: number }> = ({ spot, frame, n = 18 }) => (
  <>
    <ellipse cx={spot.cx} cy={spot.cy - 170} rx={spot.rx * 0.95} ry={380} fill="url(#spot-fill)" opacity={0.16} />
    {Array.from({ length: n }).map((_, i) => {
      const p = ((frame * (0.6 + random(`dv${i}`) * 0.5) + i * 37) % 160) / 160;
      const x = spot.cx + (random(`dx${i}`) - 0.5) * spot.rx * 1.7 + Math.sin(frame / 20 + i) * 14;
      const y = G + 40 - p * 520;
      return <circle key={i} cx={x} cy={y} r={3 + random(`dr${i}`) * 4} fill="#fff6c8" opacity={0.75 * Math.sin(p * Math.PI)} />;
    })}
  </>
);

// The lemon tree in its pot at TREE_X. bud: 0 closed, 0..1 opening; lit swaps the leaf colours; frozen is ice.
const LemonTree: React.FC<{ lit: boolean; bloom?: number; bud?: boolean; frozen?: number; frame: number; sapling?: boolean; s?: number }> = ({ lit, bloom = 0, bud = true, frozen = 0, frame, sapling, s = 1 }) => {
  const leaf = lit ? "#7fd05a" : "#3f7a63";
  const leaf2 = lit ? "#a6e36b" : "#4f8f73";
  const sway = Math.sin(frame / 40) * 2;
  const k = sapling ? 0.5 : 1;
  return (
    <g transform={`translate(${TREE_X} ${G + 12}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={120} ry={16} fill="#000" opacity={0.2} />
      <g transform={`scale(${k})`}>
        <path d="M-70,-10 L-92,-150 L92,-150 L70,-10 Z" fill="#c8693f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <rect x={-104} y={-176} width={208} height={36} rx={8} fill="#d9794c" stroke={INK} strokeWidth={8} />
        <path d="M0,-176 C-6,-300 4,-380 -4,-470" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
        <path d="M0,-176 C-6,-300 4,-380 -4,-470" fill="none" stroke="#8a5a36" strokeWidth={14} strokeLinecap="round" />
        <path d="M-2,-300 C40,-330 80,-340 112,-330" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <path d="M-2,-300 C40,-330 80,-340 112,-330" fill="none" stroke="#8a5a36" strokeWidth={10} strokeLinecap="round" />
        <path d="M-2,-380 C-40,-410 -80,-420 -112,-410" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
        <path d="M-2,-380 C-40,-410 -80,-420 -112,-410" fill="none" stroke="#8a5a36" strokeWidth={8} strokeLinecap="round" />
        {[[-60, -440, 54], [40, -470, 60], [-110, -400, 40], [100, -420, 46], [0, -520, 48], [-30, -350, 40], [120, -340, 38]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${(x as number) + sway * (i % 2 ? 1 : -1)} ${y})`}>
            <ellipse cx={0} cy={0} rx={r as number} ry={(r as number) * 0.62} fill={i % 2 ? leaf : leaf2} stroke={INK} strokeWidth={5} transform={`rotate(${i * 25 - 40})`} />
          </g>
        ))}
        {frozen > 0 ? (
          <g opacity={frozen}>
            {[[-60, -440], [40, -470], [100, -420], [-110, -400], [112, -330]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`} stroke="#e3f6ff" strokeWidth={5} strokeLinecap="round">
                <path d="M0,-30 V30 M-26,-15 L26,15 M-26,15 L26,-15" />
                <circle r={9} fill="#bfe8ff" stroke={INK} strokeWidth={3} />
              </g>
            ))}
          </g>
        ) : null}
        {bud ? (
          <g transform="translate(112 -352)">
            {bloom <= 0 ? (
              <path d="M0,0 C-14,-14 -10,-38 0,-48 C10,-38 14,-14 0,0 Z" fill="#c8e66a" stroke={INK} strokeWidth={5} />
            ) : (
              <g transform={`scale(${0.7 + 0.3 * bloom})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cx={0} cy={-46 * bloom} rx={16 + 10 * bloom} ry={34 * bloom + 8} fill="#ffe66b" stroke={INK} strokeWidth={5} transform={`translate(0 -28) rotate(${a * bloom})`} />
                ))}
                <circle cx={0} cy={-28} r={13} fill="#ffb12a" stroke={INK} strokeWidth={4} />
              </g>
            )}
          </g>
        ) : null}
      </g>
    </g>
  );
};

const Postcard: React.FC<{ x: number; y: number; glare?: number; rot?: number }> = ({ x, y, glare = 0, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-78} y={-52} width={156} height={104} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={6} />
    <rect x={-66} y={-40} width={62} height={46} fill="#8fd0e8" stroke={INK} strokeWidth={3} />
    <path d="M-66,6 L-48,-18 L-34,-4 L-20,-26 L-4,6 Z" fill="#6aa05a" />
    <rect x={44} y={-42} width={24} height={28} fill="#f4a261" stroke={INK} strokeWidth={3} />
    {[0, 1, 2].map((i) => <line key={i} x1={4} y1={-4 + i * 14} x2={60} y2={-4 + i * 14} stroke={INK} strokeWidth={3} opacity={0.6} />)}
    {glare > 0 ? (
      <g opacity={glare}>
        <ellipse cx={0} cy={0} rx={120} ry={80} fill="#fffbe0" opacity={0.85} />
        {[0, 45, 90, 135].map((a) => <line key={a} x1={-170} y1={0} x2={170} y2={0} stroke="#fff" strokeWidth={8} opacity={0.8} transform={`rotate(${a})`} />)}
      </g>
    ) : null}
  </g>
);

// Pip's December mailbag, on his back (behind him, he faces right). hung: drawn alone at (x, y).
const Bag: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-100} y={-170} width={200} height={200} rx={30} fill="#9b6b3a" stroke={INK} strokeWidth={8} />
    <path d="M-100,-120 Q0,-70 100,-120" fill="none" stroke={INK} strokeWidth={6} />
    <rect x={-70} y={-232} width={80} height={72} fill="#e8c88a" stroke={INK} strokeWidth={6} />
    <path d="M-70,-196 H10 M-30,-232 V-160" stroke="#d9534f" strokeWidth={6} />
    <rect x={14} y={-214} width={64} height={56} fill="#d6e8f8" stroke={INK} strokeWidth={6} />
    <path d="M14,-186 H78 M46,-214 V-158" stroke="#d9534f" strokeWidth={6} />
    <circle cx={0} cy={-20} r={16} fill="#d9a441" stroke={INK} strokeWidth={5} />
  </g>
);

const Wheel: React.FC<{ x: number; rot: number; blur?: boolean }> = ({ x, rot, blur }) => (
  <g transform={`translate(${x} ${G})`}>
    <ellipse cx={0} cy={4} rx={80} ry={12} fill="#000" opacity={0.2} />
    <rect x={-14} y={-330} width={28} height={330} fill="#4b4f5e" stroke={INK} strokeWidth={7} />
    <rect x={-96} y={-470} width={192} height={96} rx={10} fill="#e9dfc4" stroke={INK} strokeWidth={7} />
    <text x={0} y={-404} fontSize={44} fontWeight={900} textAnchor="middle" fill="#8a4b2f" fontFamily="Montserrat">SUN</text>
    {Array.from({ length: 11 }).map((_, i) => <line key={i} x1={-80 + i * 16} y1={-382} x2={-80 + i * 16} y2={-(i % 5 === 0 ? 372 : 378)} stroke={INK} strokeWidth={3} />)}
    <g transform={`translate(0 -330) rotate(${rot})`}>
      <circle r={96} fill="none" stroke={INK} strokeWidth={22} />
      <circle r={96} fill="none" stroke="#d9a441" strokeWidth={11} />
      {[0, 45, 90, 135].map((a) => <line key={a} x1={-96} y1={0} x2={96} y2={0} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${a})`} />)}
      {[0, 45, 90, 135].map((a) => <line key={a} x1={-96} y1={0} x2={96} y2={0} stroke="#d9a441" strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />)}
      <circle r={20} fill="#d9a441" stroke={INK} strokeWidth={6} />
      {blur ? <circle r={110} fill="none" stroke="#fff" strokeWidth={8} opacity={0.4} strokeDasharray="30 40" /> : null}
    </g>
  </g>
);

// ---------------------------------------------------------------- the square (in the mountain's shadow)

const WALLS = ["#6c83b0", "#7a8cb4", "#8497ba", "#6f7fa8", "#7d93b8", "#697fa6"];
const CH = { x: WALL_X, w: 320 };

const Church: React.FC<{ h: number; m: number; bell?: number }> = ({ h, m, bell = 0 }) => (
  <g transform={`translate(${CH.x} ${G})`}>
    <rect x={-CH.w / 2} y={-1500} width={CH.w} height={1500} fill="#8a9bc2" stroke={INK} strokeWidth={9} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${-CH.w / 2},${-i * 120} H${CH.w / 2}`} stroke={INK} strokeWidth={3} opacity={0.2} />)}
    <polygon points={`${-CH.w / 2 - 22},-1500 0,-1720 ${CH.w / 2 + 22},-1500`} fill="#9b5a5a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <g transform={`translate(0 -1380) rotate(${Math.sin(bell * 40) * 18 * bell})`}>
      <path d="M-36,0 Q-36,-46 0,-46 Q36,-46 36,0 L46,10 H-46 Z" fill="#e0b03c" stroke={INK} strokeWidth={6} />
    </g>
    <circle cx={0} cy={-1060} r={104} fill="#fff8e7" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-84} x2={0} y2={i % 3 ? -76 : -64} stroke={INK} strokeWidth={i % 3 ? 4 : 8} transform={`translate(0 -1060) rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-52} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`translate(0 -1060) rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-80} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`translate(0 -1060) rotate(${m * 6})`} />
    <circle cx={0} cy={-1060} r={8} fill={INK} />
    <rect x={-60} y={-300} width={120} height={300} rx={60} fill="#5b4a7a" stroke={INK} strokeWidth={8} />
  </g>
);

const PostOffice: React.FC = () => (
  <g transform={`translate(80 ${G})`}>
    <rect x={0} y={-640} width={540} height={620} fill="#c78b78" stroke={INK} strokeWidth={9} />
    <polygon points="-24,-640 270,-800 564,-640" fill="#8a4b4b" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={150} y={-720} width={240} height={64} rx={8} fill="#fff8e7" stroke={INK} strokeWidth={6} />
    <text x={270} y={-672} fontSize={44} fontWeight={900} textAnchor="middle" fill="#8a4b4b" fontFamily="Montserrat">POST</text>
    <rect x={60} y={-500} width={150} height={150} rx={8} fill="#ffe8a0" stroke={INK} strokeWidth={7} />
    <rect x={330} y={-380} width={130} height={380} rx={50} fill="#3a5a8a" stroke={INK} strokeWidth={8} />
    <rect x={225} y={-190} width={64} height={140} rx={10} fill="#d9534f" stroke={INK} strokeWidth={7} />
    <rect x={238} y={-166} width={38} height={10} fill={INK} />
  </g>
);

const Houses: React.FC = () => (
  <>
    {Array.from({ length: 6 }).map((_, i) => {
      const x = 640 + i * 235;
      const h = 540 + (i % 3) * 90;
      return (
        <g key={i}>
          <rect x={x} y={G - h} width={215} height={h - 10} fill={WALLS[i]} stroke={INK} strokeWidth={8} />
          <polygon points={`${x - 14},${G - h} ${x + 107},${G - h - 120} ${x + 229},${G - h}`} fill="#7a5878" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          {[0, 1].map((r) => <rect key={r} x={x + 62} y={G - h + 60 + r * 150} width={90} height={100} rx={6} fill={(i + r) % 2 ? "#ffe39a" : "#cfe0f5"} stroke={INK} strokeWidth={6} />)}
        </g>
      );
    })}
  </>
);

type SqProps = { frame: number; u?: number; h?: number; m?: number; bell?: number; bloom?: number; bud?: boolean; frozen?: number; wheelRot?: number; wheelBlur?: boolean; sapling?: boolean; beam?: boolean; tally?: number };
const SquareSet: React.FC<SqProps> = ({ frame, u = 0, h = 12, m = 15, bell = 0, bloom = 0, bud = true, frozen = 0, wheelRot = 0, wheelBlur, sapling, beam = true, tally = 0 }) => {
  const sp = spotAt(u);
  const showSpot = u < 0.995;
  return (
    <>
      <defs>
        <linearGradient id="shadow-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#223157" />
          <stop offset="0.6" stopColor="#5a73a8" />
          <stop offset="1" stopColor="#a4b9de" />
        </linearGradient>
        <radialGradient id="spot-fill" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff2a8" stopOpacity={0.95} />
          <stop offset="0.75" stopColor={GOLD} stopOpacity={0.85} />
          <stop offset="1" stopColor={GOLD} stopOpacity={0.25} />
        </radialGradient>
        <linearGradient id="beam-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6c0" stopOpacity={0.5} />
          <stop offset="1" stopColor="#fff6c0" stopOpacity={0.1} />
        </linearGradient>
      </defs>
      <rect x={-900} y={-2200} width={4400} height={G + 2200} fill="url(#shadow-sky)" />
      {/* far peaks; the tips catch the sun */}
      <polygon points={`-400,${G - 200} 120,${G - 1180} 300,${G - 1320} 560,${G - 900} 1000,${G - 600} 1500,${G - 900} 1800,${G - 500} 2800,${G - 700} 2800,${G} -400,${G}`} fill="#2f4272" />
      <polygon points={`200,${G - 1180} 300,${G - 1340} 380,${G - 1190} 330,${G - 1200}`} fill={GOLD} opacity={0.9} />
      <g transform={`translate(${MIRROR_FAR.x} ${MIRROR_FAR.y}) rotate(-30)`}>
        <rect x={-120} y={-76} width={240} height={152} rx={8} fill="#fffbe0" stroke={INK} strokeWidth={8} />
        <path d="M-90,50 L-20,-60 M-30,56 L50,-60" stroke="#fff" strokeWidth={14} opacity={0.8} />
        <rect x={-14} y={76} width={28} height={90} fill="#4b4f5e" stroke={INK} strokeWidth={5} />
      </g>
      <rect x={-400} y={G - 30} width={3200} height={900} fill="#7488ad" />
      {Array.from({ length: 60 }).map((_, i) => {
        const row = Math.floor(i / 12);
        return <ellipse key={i} cx={(i % 12) * 230 + (row % 2) * 115 - 100} cy={G + 50 + row * 90} rx={80 + row * 8} ry={22 + row * 4} fill="#6679a1" />;
      })}
      <Houses />
      <PostOffice />
      <Church h={h} m={m} bell={bell} />
      {showSpot && beam ? (
        <polygon points={`${MIRROR_FAR.x},${MIRROR_FAR.y} ${sp.cx - sp.rx * 0.9},${sp.cy} ${sp.cx + sp.rx * 0.9},${sp.cy}`} fill="url(#beam-fill)" />
      ) : null}
      {showSpot ? <ellipse cx={sp.cx} cy={sp.cy} rx={sp.rx} ry={sp.ry} fill="url(#spot-fill)" /> : null}
      {tally > 0 ? (
        <g transform={`translate(1560 ${G})`}>
          <rect x={-8} y={-300} width={16} height={300} fill="#6b4226" stroke={INK} strokeWidth={5} />
          <rect x={-130} y={-440} width={260} height={150} rx={8} fill="#2e3448" stroke={INK} strokeWidth={7} />
          {Array.from({ length: Math.min(10, Math.floor(tally)) }).map((_, i) => (i < 5 ? <line key={i} x1={-96 + i * 24} y1={-410} x2={-96 + i * 24} y2={-340} stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <line key={i} x1={-96 + (i - 5) * 24} y1={-390} x2={-96 + (i - 5) * 24} y2={-322} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0} />))}
          {tally >= 5 ? <line x1={-110} y1={-370} x2={20} y2={-370} stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : null}
          {Array.from({ length: Math.max(0, Math.min(5, Math.floor(tally) - 5)) }).map((_, i) => <line key={i} x1={-96 + i * 24} y1={-318} x2={-96 + i * 24} y2={-300} stroke="#fff" strokeWidth={6} strokeLinecap="round" />)}
        </g>
      ) : null}
      <Wheel x={760} rot={wheelRot} blur={wheelBlur} />
      <LemonTree lit={litTree(u)} bloom={bloom} bud={bud} frozen={frozen} frame={frame} sapling={sapling} />
    </>
  );
};

// ---------------------------------------------------------------- Needle Hill: four hundred steps and the mirror

const stairY = (x: number) => G + 100 - (x - 200) * 0.72;
const TOP = { x: 2200, y: stairY(2000) };
const PIVOT = { x: TOP.x, y: TOP.y - 330 };
const corner = (tilt: number) => {
  const a = (tilt * Math.PI) / 180;
  const ox = -280, oy = 180;
  return { x: PIVOT.x + ox * Math.cos(a) - oy * Math.sin(a), y: PIVOT.y + ox * Math.sin(a) + oy * Math.cos(a) };
};
const HOOK = { x: 2008, y: TOP.y - 40 };

type HillProps = { frame: number; tilt?: number; bag?: number; sepia?: boolean; haul?: number; glare?: boolean; bagOn?: boolean };
const HillSet: React.FC<HillProps> = ({ frame, tilt = -8, bag = 0, haul = -1, glare, bagOn }) => {
  // bag: 0 rope dangling, 1 bag hung and rope on its hook
  const cn = corner(tilt);
  const free = { x: cn.x - 40, y: cn.y + 300 };
  const rope = { x: mix(free.x, HOOK.x, bag), y: mix(free.y, HOOK.y, bag) };
  const dirA = mix(0.35, 2.55, sat((-tilt - 8) / 22)); // beam angle, radians from straight up-left
  return (
    <>
      <defs>
        <linearGradient id="mirror-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9f6ff" />
          <stop offset="1" stopColor="#8fb8e8" />
        </linearGradient>
        <linearGradient id="hill-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3c6a" />
          <stop offset="1" stopColor="#9db6dc" />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-2400} width={5200} height={G + 4600} fill="url(#hill-sky)" />
      <polygon points={`-1200,${G + 600} -1200,${G - 300} 300,${G - 900} 900,${G - 500} 1500,${G - 1000} 2600,${G - 400} 2600,${G + 600}`} fill="#7088b8" />
      {/* the hill */}
      <polygon points={`-1200,${G + 2200} -1200,${stairY(-1200)} ${TOP.x - 200},${TOP.y} 3000,${TOP.y} 3000,${G + 2200}`} fill="#3d5384" stroke={INK} strokeWidth={8} />
      <polygon points={`2000,${TOP.y} 3000,${TOP.y} 3000,${TOP.y + 70} 2000,${TOP.y + 70}`} fill="#e8f0ff" opacity={0.9} />
      {/* the town, small, far below */}
      {Array.from({ length: 6 }).map((_, i) => <g key={i}><rect x={-280 + i * 90} y={G + 920 - (i % 2) * 30} width={64} height={70} fill="#8da0c6" stroke={INK} strokeWidth={4} /><polygon points={`${-290 + i * 90},${G + 920 - (i % 2) * 30} ${-248 + i * 90},${G + 880 - (i % 2) * 30} ${-206 + i * 90},${G + 920 - (i % 2) * 30}`} fill="#7a5878" stroke={INK} strokeWidth={4} /></g>)}
      {/* the steps */}
      {Array.from({ length: 80 }).map((_, i) => {
        const x = 200 + i * 22.5;
        const y = stairY(x);
        return <path key={i} d={`M${x},${y + 20} V${y} H${x + 22.5} V${y + 20}`} fill="#9aaed2" stroke={INK} strokeWidth={4} />;
      })}
      <path d={`M200,${stairY(200) + 20} L2000,${stairY(2000) + 20} L2000,${stairY(2000) + 80} L200,${stairY(200) + 80} Z`} fill="#7d93bd" opacity={0.0} />
      {[100, 200, 300, 400].map((n, i) => {
        const x = 200 + n * 4.5;
        const y = stairY(x);
        return (
          <g key={n} transform={`translate(${x} ${y - 6})`}>
            <rect x={-6} y={-96} width={12} height={96} fill="#6b4226" stroke={INK} strokeWidth={4} />
            <rect x={-56} y={-150} width={112} height={62} rx={8} fill="#fff8e7" stroke={INK} strokeWidth={5} />
            <text x={0} y={-104} fontSize={44} fontWeight={900} textAnchor="middle" fill={i === 3 ? "#d9534f" : "#3a4f82"} fontFamily="Montserrat">{n}</text>
          </g>
        );
      })}
      {haul >= 0 ? (
        <g>
          {(() => {
            const x = 260 + haul * 1400;
            const y = stairY(x);
            return (
              <g transform={`translate(${x} ${y - 20}) rotate(-35)`}>
                <rect x={-250} y={-170} width={500} height={180} rx={10} fill="#e8f2ff" stroke={INK} strokeWidth={9} />
                <path d="M-230,-150 L-60,-30 M-60,-150 L110,-30" stroke="#fff" strokeWidth={14} opacity={0.8} />
                <rect x={-260} y={8} width={520} height={26} fill="#6b4226" stroke={INK} strokeWidth={6} />
              </g>
            );
          })()}
        </g>
      ) : null}
      {/* the mirror */}
      <g>
        <rect x={PIVOT.x - 16} y={PIVOT.y} width={32} height={TOP.y - PIVOT.y} fill="#4b4f5e" stroke={INK} strokeWidth={7} />
        <rect x={HOOK.x - 10} y={HOOK.y} width={20} height={TOP.y - HOOK.y} fill="#6b4226" stroke={INK} strokeWidth={6} />
        <path d={`M${HOOK.x - 4},${HOOK.y} h26 v-18`} fill="none" stroke="#d9a441" strokeWidth={12} strokeLinecap="round" />
        <g transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${tilt})`}>
          <rect x={-300} y={-198} width={600} height={396} rx={18} fill="#8a6a3c" stroke={INK} strokeWidth={10} />
          <rect x={-280} y={-180} width={560} height={360} rx={10} fill={glare ? "#fffbe0" : "url(#mirror-fill)"} stroke={INK} strokeWidth={5} />
          <path d="M-250,150 L-60,-150 M-120,160 L90,-150" stroke="#fff" strokeWidth={22} opacity={0.7} />
          <circle r={18} fill="#d9a441" stroke={INK} strokeWidth={5} />
        </g>
        <path d={`M${cn.x},${cn.y} Q${(cn.x + rope.x) / 2 + Math.sin(frame / 12) * (1 - bag) * 10},${(cn.y + rope.y) / 2} ${rope.x},${rope.y}`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M${cn.x},${cn.y} Q${(cn.x + rope.x) / 2 + Math.sin(frame / 12) * (1 - bag) * 10},${(cn.y + rope.y) / 2} ${rope.x},${rope.y}`} fill="none" stroke="#e8d6a0" strokeWidth={6} strokeLinecap="round" />
        {(bagOn ?? bag > 0) ? <Bag x={rope.x} y={rope.y + 190} s={0.8} /> : null}
      </g>
      {/* the beam toward the town */}
      <g opacity={0.5} transform={`translate(${PIVOT.x} ${PIVOT.y})`}>
        <polygon points={`0,0 ${-Math.cos(dirA - 0.5) * 3200},${Math.sin(dirA - 0.5) * 3200} ${-Math.cos(dirA + 0.5) * 3200},${Math.sin(dirA + 0.5) * 3200}`} fill="url(#beam-fill)" />
      </g>
    </>
  );
};

// ---------------------------------------------------------------- a kitchen window, for the seed

const KitchenSet: React.FC<{ frame: number; seed?: number; sprout?: number }> = ({ seed = 0, sprout = 0 }) => (
  <>
    <rect x={-600} y={-600} width={3600} height={G + 700} fill="#e8c99a" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={-400 + i * 150} y={-600} width={64} height={G + 700} fill="#dcb888" opacity={0.6} />)}
    <rect x={-600} y={G - 10} width={3600} height={900} fill="#9a6a44" stroke={INK} strokeWidth={6} />
    <g transform={`translate(1100 ${G - 700})`}>
      <rect x={-210} y={-160} width={420} height={460} fill="#cfe9ff" stroke={INK} strokeWidth={10} />
      <path d="M0,-160 V300 M-210,70 H210" stroke={INK} strokeWidth={8} />
      <path d="M-210,200 Q-100,120 20,190 T210,170 V300 H-210 Z" fill="#9aa8c8" />
      <rect x={-250} y={296} width={500} height={34} fill="#8a5a36" stroke={INK} strokeWidth={8} />
      <path d="M-270,-180 Q-250,100 -230,310 L-170,310 Q-190,100 -176,-180 Z" fill="#d97b7b" stroke={INK} strokeWidth={6} />
      <path d="M270,-180 Q250,100 230,310 L170,310 Q190,100 176,-180 Z" fill="#d97b7b" stroke={INK} strokeWidth={6} />
      {/* the pot of earth on the sill */}
      <path d="M-70,296 L-84,200 L84,200 L70,296 Z" fill="#c8693f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={0} cy={202} rx={84} ry={14} fill="#5a3a24" stroke={INK} strokeWidth={5} />
      {sprout > 0 ? (
        <g transform={`translate(0 202) scale(${sprout})`}>
          <path d="M0,0 C-2,-40 6,-70 0,-96" fill="none" stroke="#5aa84a" strokeWidth={9} strokeLinecap="round" />
          <ellipse cx={-26} cy={-84} rx={28} ry={14} fill="#7fd05a" stroke={INK} strokeWidth={4} transform="rotate(-24 -26 -84)" />
          <ellipse cx={26} cy={-100} rx={28} ry={14} fill="#7fd05a" stroke={INK} strokeWidth={4} transform="rotate(24 26 -100)" />
        </g>
      ) : null}
      {seed > 0 && seed < 1 ? <ellipse cx={0} cy={-120 + seed * 322} rx={13} ry={9} fill="#e8d6a0" stroke={INK} strokeWidth={4} /> : null}
    </g>
  </>
);

// ---------------------------------------------------------------- people

const person = (c: Ctx, id: string, x: number, y: number, o: WhoOptions = {}) => (
  <CharacterView key={id} character={c.cast[id]} x={x} y={y} groundY={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} talk={o.talk ? 0.35 + 0.35 * Math.abs(Math.sin(c.frame / 3)) : 0} />
);
const pip = (c: Ctx, x: number, o: WhoOptions = {}) => person(c, "pip", x, o.y ?? G, { hat: "🧢", ...o });
const oro = (c: Ctx, x: number, o: WhoOptions = {}) => person(c, "oro", x, o.y ?? G, { hat: "🎩", ...o });
const king = (c: Ctx, x: number, o: WhoOptions = {}) => person(c, "king", x, o.y ?? G, { hat: "crown", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => person(c, "baker", x, o.y ?? G, { hat: "chefhat", ...o });

// Eyes shut: cover the two eyes with the body colour and draw a gentle curve.
const Shut: React.FC<{ x: number; y: number; s: number; color: string; flip?: boolean; one?: boolean }> = ({ x, y, s, color, flip, one }) => {
  const d = flip ? -1 : 1;
  return (
    <>
      {(one ? [30] : [-25, 30]).map((ex) => (
        <g key={ex} transform={`translate(${x + d * ex * s} ${y - 175 * s})`}>
          <circle r={25 * s} fill={color} />
          <path d={`M${-15 * s},${-2 * s} Q0,${10 * s} ${15 * s},${-2 * s}`} fill="none" stroke={INK} strokeWidth={5 * s} strokeLinecap="round" />
        </g>
      ))}
    </>
  );
};

const CROWD_COLORS = ["#c0a080", "#b79ad6", "#8fb996", "#e599a0", "#7aa2e8", "#d8b86a", "#9bc8c0", "#cf8fd0"];
type Folk = { x: number; dy: number; s: number; ci: number; flip?: boolean };
const FOLK: Folk[] = [
  { x: 700, dy: 40, s: 1.1, ci: 0 }, { x: 790, dy: 90, s: 1.15, ci: 1 }, { x: 880, dy: 35, s: 1.05, ci: 2 }, { x: 970, dy: 85, s: 1.15, ci: 3 },
  { x: 1360, dy: 85, s: 1.15, ci: 4, flip: true }, { x: 1450, dy: 35, s: 1.05, ci: 5, flip: true }, { x: 1540, dy: 90, s: 1.15, ci: 6, flip: true }, { x: 1630, dy: 40, s: 1.1, ci: 7, flip: true },
  { x: 1060, dy: 100, s: 1.15, ci: 2 }, { x: 1300, dy: 100, s: 1.15, ci: 1, flip: true },
];
const Crowd: React.FC<{ c: Ctx; shut: boolean; mood?: "happy" | "shock" | "sad"; lookingUp?: boolean }> = ({ c, shut, mood = "happy" }) => (
  <>
    {FOLK.map((f, i) => {
      const col = CROWD_COLORS[f.ci];
      const ch: Character = { species: "bean", color: col, name: "" };
      return (
        <g key={i}>
          <CharacterView character={ch} x={f.x} y={G + f.dy} groundY={G + f.dy} s={f.s} flip={f.flip} mood={mood} />
          {shut ? <Shut x={f.x} y={G + f.dy} s={f.s} color={col} flip={f.flip} /> : null}
        </g>
      );
    })}
  </>
);

// Pip's arm reaching the rim of the sun wheel (wheel centre x=760): shoulder at sx, grips the rim at angle a.
const WheelArm: React.FC<{ sx: number; rot: number }> = ({ sx, rot }) => {
  const a = ((200 + rot) * Math.PI) / 180;
  const hx = 760 + 96 * Math.cos(a);
  const hy = G - 330 + 96 * Math.sin(a);
  const ox = sx, oy = G - 215;
  return (
    <g strokeLinecap="round" fill="none">
      <path d={`M${ox},${oy} Q${(ox + hx) / 2},${oy + 20} ${hx},${hy}`} stroke={INK} strokeWidth={34} />
      <path d={`M${ox},${oy} Q${(ox + hx) / 2},${oy + 20} ${hx},${hy}`} stroke="#69db7c" strokeWidth={22} />
      <circle cx={hx} cy={hy} r={20} fill="#69db7c" stroke={INK} strokeWidth={7} />
    </g>
  );
};

const Spark: React.FC<{ x: number; y: number; p: number; r?: number }> = ({ x, y, p, r = 140 }) =>
  p <= 0 || p >= 1 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={1 - p}>
      {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.628) * (r * 0.4 + p * r)} y2={Math.sin(i * 0.628) * (r * 0.4 + p * r)} stroke="#fff6a8" strokeWidth={9} strokeLinecap="round" />)}
    </g>
  );

const Comic: React.FC<{ x: number; y: number; p: number; text: string; rot?: number; size?: number }> = ({ x, y, p, text, rot = -8, size = 78 }) =>
  p <= 0 ? null : (
    <text x={x} y={y} fontSize={size * Math.min(1, p * 1.4)} fontWeight={900} fill="#ffd23f" stroke={INK} strokeWidth={9} paintOrder="stroke" textAnchor="middle" fontFamily="Luckiest Guy" transform={`rotate(${rot} ${x} ${y})`}>
      {text}
    </text>
  );

// ---------------------------------------------------------------- the shots

const BUD = { x: TREE_X + 112, y: G - 352 };
const budClose = (z: number, dy = 0): Cam => ({ x: BUD.x - 20, y: BUD.y - 30 + dy, z });
const shots: Film["shots"] = {
  // "Nobody here may move the sun. Yesterday, I moved it."
  rule: (c) => {
    const moved = c.at("moved", 3.1);
    const slide = ease(c.t, moved, moved + 2.2);
    const u = 0.3 * slide;
    return {
      cam: lerpCam(lerpCam(budClose(3.6), { x: TREE_X + 60, y: G - 400, z: 1.7 }, ease(c.t, 0.3, moved + 0.2)), { x: TREE_X + 260, y: G - 330, z: 1.5 }, slide * 0.5),
      set: <SquareSet frame={c.frame} u={u} m={15} />,
      actors: <Crowd c={c} shut={true} />,
      fx: <Dust spot={spotAt(u)} frame={c.frame} />,
    };
  },
  // "A barn-sized mirror on Needle Hill drops one circle of sun on our square. Eighty people stand in it, eyes shut."
  square: (c) => {
    const drops = c.at("drops", 3.4) - 0.2;
    const eighty = c.at("eighty", 5.8) - 0.15;
    if (c.t < drops)
      return {
        cam: lerpCam({ x: 700, y: G - 1260, z: 1.25 }, { x: 560, y: G - 1000, z: 1.1 }, ease(c.t, 0, drops)),
        set: <SquareSet frame={c.frame} m={0} />,
        actors: null,
      };
    if (c.t < eighty)
      return {
        cam: lerpCam({ x: 760, y: G - 700, z: 0.95 }, { x: 1180, y: G - 280, z: 1.25 }, ease(c.t, drops, eighty)),
        set: <SquareSet frame={c.frame} m={0} />,
        actors: <Crowd c={c} shut={true} />,
        fx: <Dust spot={spotAt(0)} frame={c.frame} />,
      };
    return {
      cam: lerpCam({ x: 1080, y: G - 230, z: 1.9 }, { x: 1200, y: G - 230, z: 2.15 }, ease(c.t, eighty, end(c))),
      set: <SquareSet frame={c.frame} m={0} />,
      actors: <Crowd c={c} shut={true} />,
      fx: <Dust spot={spotAt(0)} frame={c.frame} />,
    };
  },
  // "I'm Pip, the mailman. I asked Mr. Oro why. "Ask me when it blooms," he said." + catchphrase
  pip: (c) => {
    const asked = c.at("asked", 2.4) - 0.2;
    const ask = c.at("ask", 4.4) - 0.1;
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 560, y: pipFace(c), z: 3 }, { x: 560, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <SquareSet frame={c.frame} m={5} />,
        actors: pip(c, 560, { mood: "happy", talk: true, hold: "✉️" }),
        shake: 5,
      };
    if (c.t < asked)
      return {
        cam: lerpCam({ x: 560, y: G - 340, z: 2.1 }, { x: 560, y: G - 340, z: 2.4 }, ease(c.t, 0, asked)),
        set: <SquareSet frame={c.frame} m={5} />,
        actors: pip(c, 560, { mood: "smug", hold: "✉️", talk: true }),
      };
    if (c.t < ask)
      return {
        cam: lerpCam({ x: 960, y: G - 330, z: 1.5 }, { x: 980, y: G - 330, z: 1.7 }, ease(c.t, asked, ask)),
        set: <SquareSet frame={c.frame} m={5} />,
        actors: (
          <>
            <Crowd c={c} shut={true} />
            {pip(c, 840 + 30 * ease(c.t, asked, asked + 0.6), { mood: "happy", talk: c.t < asked + 1.2, hold: "✉️" })}
            {oro(c, 1090, { flip: true, mood: "smug" })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1010, y: pipFace(c) + 20, z: 2.1 }, { x: 1030, y: pipFace(c) + 20, z: 2.4 }, ease(c.t, ask, end(c))),
      set: <SquareSet frame={c.frame} m={5} />,
      actors: <>{pip(c, 830, { mood: "happy", hold: "✉️" })}{oro(c, 1080, { flip: true, mood: "smug", talk: true })}</>,
    };
  },
  // "The mirror is four hundred steps up. I climb them daily, forty kilos on my back. I hate every one."
  steps: (c) => {
    const four = c.at("four", 1.4) - 0.1;
    const climb = c.at("climb", 3.0) - 0.1;
    const hate = c.at("hate", 5.4) - 0.2;
    if (c.t < four)
      return {
        cam: lerpCam({ x: 2000, y: TOP.y - 380, z: 1.5 }, { x: 1700, y: TOP.y + 80, z: 1.0 }, ease(c.t, 0, four)),
        set: <HillSet frame={c.frame} tilt={-30} bag={1} bagOn={false} glare={true} />,
        actors: null,
      };
    if (c.t < climb)
      return {
        cam: lerpCam({ x: 1500, y: TOP.y + 380, z: 0.95 }, { x: 600, y: stairY(600) - 100, z: 0.9 }, ease(c.t, four, climb)),
        set: <HillSet frame={c.frame} tilt={-30} bag={1} bagOn={false} glare={true} />,
        actors: null,
      };
    const px = 700 + 220 * ease(c.t, climb, hate);
    const py = stairY(px) - 4;
    if (c.t < hate)
      return {
        cam: lerpCam({ x: px + 120, y: py - 200, z: 1.9 }, { x: px + 120, y: py - 210, z: 2.3 }, ease(c.t, climb, hate)),
        set: <HillSet frame={c.frame} tilt={-30} bag={1} bagOn={false} />,
        actors: (
          <>
            <Bag x={px - 70} y={py - 70} s={0.9} rot={-24} />
            {pip(c, px, { y: py, mood: "angry", step: c.frame / 8, rot: -22 })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: px + 20, y: py - 170, z: 3.0 }, { x: px + 20, y: py - 175, z: 3.4 }, ease(c.t, hate, end(c))),
      set: <HillSet frame={c.frame} tilt={-30} bag={1} bagOn={false} />,
      actors: (
        <>
          <Bag x={px - 70} y={py - 70} s={0.9} rot={-24} />
          {pip(c, px, { y: py, mood: "angry", rot: -14, talk: true })}
        </>
      ),
    };
  },
  // "Then the glare hit my postcard. So I turned the brass wheel. Squeak."
  glare: (c) => {
    const glare = c.at("glare", 1.0) - 0.1;
    const so = c.at("so", 2.6) - 0.1;
    const turned = c.at("turned", 3.1);
    const sq = c.at("squeak", turned + 1.4);
    const g = ease(c.t, glare, glare + 0.25);
    if (c.t < so)
      return {
        cam: lerpCam({ x: 620, y: G - 300, z: 2.0 }, { x: 620, y: G - 300, z: 2.2 }, ease(c.t, 0, so)),
        set: <SquareSet frame={c.frame} m={15} beam={false} u={0} />,
        actors: (
          <>
            {pip(c, 470, { mood: g > 0.3 ? "shock" : "happy", hold: undefined })}
            <Postcard x={690} y={G - 170} glare={g} rot={-6} />
          </>
        ),
      };
    const rot = 30 * ease(c.t, turned - 0.2, turned + 0.6);
    return {
      cam: lerpCam({ x: 700, y: G - 330, z: 2.0 }, { x: 720, y: G - 340, z: 2.4 }, ease(c.t, so, end(c))),
      set: <SquareSet frame={c.frame} m={15} wheelRot={rot} beam={false} />,
      actors: <>{pip(c, 560, { mood: "happy", talk: false })}<WheelArm sx={630} rot={rot} /></>,
      fx: <Comic x={770} y={G - 640} p={prog(c.t, sq, sq + 0.2)} text="SQUEAK" />,
    };
  },
  // "The circle slid off the tree, up the church wall, and out."
  slide: (c) => {
    const slid = c.at("slid", 0.9) - 0.1;
    const wall = c.at("wall", 2.8);
    const out = c.at("out", 3.6);
    const u = 0.99 * ease(c.t, slid, out + 0.5);
    const sp = spotAt(u);
    return {
      cam: lerpCam({ x: 1180, y: G - 280, z: 1.25 }, { x: WALL_X - 100, y: Math.max(G - 1300, sp.cy - 200), z: 1.1 }, ease(c.t, slid + 0.2, out + 0.4)),
      set: <SquareSet frame={c.frame} u={u} m={16} />,
      actors: <Crowd c={c} shut={c.t < slid + 0.8} mood={c.t < slid + 0.8 ? "happy" : "shock"} />,
      fx: u < 0.2 ? <Dust spot={sp} frame={c.frame} /> : null,
      shake: 0 * wall,
    };
  },
  // "Eighty people opened their eyes. The king, one."
  eyes: (c) => {
    const opened = c.at("opened", 1.1);
    const kingW = c.at("king", 2.3) - 0.1;
    if (c.t < kingW)
      return {
        cam: lerpCam({ x: 1100, y: G - 230, z: 1.6 }, { x: 1180, y: G - 240, z: 1.9 }, ease(c.t, 0, kingW)),
        set: <SquareSet frame={c.frame} u={1} m={16} />,
        actors: (
          <>
            <Crowd c={c} shut={c.t < opened} mood={c.t < opened ? "happy" : "shock"} />
            {king(c, 1450, { s: 1.5, mood: c.t < opened ? "happy" : "shock" })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1450, y: pipFace(c) - 20, z: 2.9 }, { x: 1450, y: pipFace(c) - 20, z: 3.3 }, ease(c.t, kingW, end(c))),
      set: <SquareSet frame={c.frame} u={1} m={16} />,
      actors: (
        <>
          {king(c, 1450, { s: 1.5, mood: "shock" })}
          <Shut x={1450} y={G} s={1.5} color="#9775fa" one />
        </>
      ),
    };
  },
  // "Mr. Oro stared at the clock. "The bud opens at one. The sun leaves at one." And he ran."
  clock: (c) => {
    const clock = c.at("clock", 1.5) - 0.1;
    const bud = c.at("bud", 3.0) - 0.1;
    const sunW = c.at("sun", 4.8) - 0.1;
    const ran = c.at("ran", 6.2) - 0.1;
    if (c.t < clock)
      return {
        cam: lerpCam({ x: 1100, y: pipFace(c) - 10, z: 2.4 }, { x: 1100, y: pipFace(c) - 10, z: 2.8 }, ease(c.t, 0, clock)),
        set: <SquareSet frame={c.frame} u={1} m={20} />,
        actors: oro(c, 1100, { mood: "shock", talk: false }),
        grey: true,
      };
    if (c.t < bud)
      return {
        cam: lerpCam({ x: WALL_X, y: G - 1060, z: 3.0 }, { x: WALL_X, y: G - 1060, z: 3.5 }, ease(c.t, clock, bud)),
        set: <SquareSet frame={c.frame} u={1} m={20} />,
        actors: null,
        grey: true,
      };
    if (c.t < sunW)
      return {
        cam: lerpCam(budClose(3.4), budClose(4.2), ease(c.t, bud, sunW)),
        set: <SquareSet frame={c.frame} u={1} m={20} />,
        actors: null,
        grey: true,
      };
    if (c.t < ran)
      return {
        cam: lerpCam({ x: 600, y: G - 1200, z: 1.3 }, { x: 600, y: G - 1260, z: 1.6 }, ease(c.t, sunW, ran)),
        set: <SquareSet frame={c.frame} u={1} m={20} beam={false} />,
        actors: null,
        grey: true,
      };
    const rp = ease(c.t, ran, end(c));
    return {
      cam: { x: 1100 - 200 * rp, y: G - 330, z: 1.6 },
      set: <SquareSet frame={c.frame} u={1} m={20} />,
      actors: (
        <>
          {oro(c, 1180 - rp * 520, { flip: true, mood: "shock", step: c.frame / 6 })}
          <g transform="translate(0 0)" />
        </>
      ),
    };
  },
  // "Eleven winters ago, he planted his grandmother's seed. The shadow froze every bud."
  seed: (c) => {
    const planted = c.at("planted", 3.0);
    const shadow = c.at("shadow", 5.4) - 0.2;
    if (c.t < shadow) {
      const sd = prog(c.t, planted - 0.2, planted + 0.8);
      return {
        cam: lerpCam({ x: 1000, y: G - 400, z: 1.5 }, { x: 1040, y: G - 390, z: 1.8 }, ease(c.t, 0, shadow)),
        set: <KitchenSet frame={c.frame} seed={sd} sprout={prog(c.t, planted + 0.9, planted + 1.8)} />,
        actors: oro(c, 850, { mood: "happy", hold: c.t < planted - 0.2 ? "🌰" : undefined }),
        sepia: true,
        warm: true,
      };
    }
    const fr = ease(c.t, shadow + 0.5, end(c) - 0.3);
    return {
      cam: lerpCam({ x: TREE_X + 40, y: G - 220, z: 1.9 }, { x: TREE_X + 60, y: G - 240, z: 2.3 }, ease(c.t, shadow, end(c))),
      set: <SquareSet frame={c.frame} u={1} m={0} sapling frozen={fr} bud={false} beam={false} />,
      actors: null,
      fx: (
        <>
          {Array.from({ length: 24 }).map((_, i) => {
            const p = ((c.frame * (1 + (i % 3) * 0.4) + i * 31) % 120) / 120;
            return <circle key={i} cx={TREE_X - 500 + (i * 83) % 1000} cy={G - 800 + p * 900} r={5 + (i % 3) * 2} fill="#fff" opacity={0.85} />;
          })}
        </>
      ),
      sepia: true,
    };
  },
  // "So the town hauled a mirror up the hill. Ten winters, nothing. Now, one bud."
  haul: (c) => {
    const ten = c.at("ten", 3.2) - 0.1;
    const now = c.at("now", 6.2) - 0.1;
    if (c.t < ten) {
      const hp = ease(c.t, 0, ten);
      const x = 260 + hp * 1400;
      return {
        cam: lerpCam({ x: x + 100, y: stairY(x) - 150, z: 1.15 }, { x: x + 160, y: stairY(x) - 200, z: 1.25 }, ease(c.t, 0, ten)),
        set: <HillSet frame={c.frame} tilt={-8} haul={hp} />,
        actors: (
          <>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const bx = x + 330 + i * 120;
              return <g key={i}><path d={`M${x + 250},${stairY(x + 250) - 60} L${bx},${stairY(bx) - 190}`} stroke={INK} strokeWidth={8} fill="none" />{person(c, "a", bx, stairY(bx) - 4, { s: 1.0, mood: "angry", flip: false, step: c.frame / 9 + i * 0.2, rot: -26 })}</g>;
            })}
          </>
        ),
        sepia: true,
      };
    }
    if (c.t < now) {
      const tl = ((c.t - ten) / (now - ten)) * 10.5;
      return {
        cam: lerpCam({ x: 1400, y: G - 260, z: 1.55 }, { x: 1360, y: G - 260, z: 1.8 }, ease(c.t, ten, now)),
        set: <SquareSet frame={c.frame} u={0} m={0} bud={false} tally={tl} />,
        actors: null,
        fx: <Dust spot={spotAt(0)} frame={c.frame} n={10} />,
        sepia: true,
      };
    }
    const pop = ease(c.t, now, now + 0.5);
    return {
      cam: lerpCam(budClose(2.2), budClose(3.8), ease(c.t, now, end(c))),
      set: <SquareSet frame={c.frame} u={0} m={0} bud={pop > 0.2} />,
      actors: null,
      fx: <><Dust spot={spotAt(0)} frame={c.frame} n={10} /><Spark x={BUD.x} y={BUD.y - 30} p={prog(c.t, now + 0.15, now + 0.9)} r={110} /></>,
    };
  },
  // "I spun the wheel back."
  spin: (c) => {
    const spun = c.at("spun", 0.9) - 0.1;
    const rot = 30 - 30 * ease(c.t, spun, spun + 0.5);
    return {
      cam: lerpCam({ x: 700, y: G - 330, z: 2.1 }, { x: 720, y: G - 330, z: 2.5 }, ease(c.t, 0, end(c))),
      set: <SquareSet frame={c.frame} u={1} m={20} wheelRot={rot} beam={false} />,
      actors: <>{pip(c, 560, { mood: "angry" })}<WheelArm sx={630} rot={rot} /></>,
    };
  },
  // "It spun free. Nothing moved."
  free: (c) => {
    const free = c.at("free", 0.6) - 0.1;
    const nothing = c.at("nothing", 1.5) - 0.1;
    if (c.t < nothing)
      return {
        cam: lerpCam({ x: 720, y: G - 340, z: 2.5 }, { x: 720, y: G - 340, z: 2.9 }, ease(c.t, 0, nothing)),
        set: <SquareSet frame={c.frame} u={1} m={21} wheelRot={-c.frame * 36} wheelBlur beam={false} />,
        actors: <>{pip(c, 560, { mood: "shock" })}<WheelArm sx={630} rot={-c.frame * 36} /></>,
        shake: c.t > free ? 3 : 0,
      };
    return {
      cam: lerpCam({ x: 1150, y: G - 280, z: 1.3 }, { x: 1150, y: G - 280, z: 1.45 }, ease(c.t, nothing, end(c))),
      set: <SquareSet frame={c.frame} u={1} m={21} />,
      actors: (
        <>
          <Crowd c={c} shut={false} mood="shock" />
          {oro(c, 1060, { mood: "sad", flip: true })}
        </>
      ),
      grey: true,
    };
  },
  // "The clock struck half past twelve."
  half: (c) => {
    const struck = c.at("struck", 1.0);
    const m = 29 + ease(c.t, struck - 0.3, struck + 0.1);
    const bell = prog(c.t, struck, struck + 1.2);
    return {
      cam: lerpCam({ x: WALL_X - 40, y: G - 1060, z: 2.6 }, { x: WALL_X - 40, y: G - 1160, z: 2.0 }, ease(c.t, 0.2, end(c))),
      set: <SquareSet frame={c.frame} u={1} m={m} bell={bell * (1 - bell)} />,
      actors: null,
      shake: c.t > struck ? 3 : 0,
      fx: <Bubble x={WALL_X - 90} y={G - 1260} p={ease(c.t, struck, struck + 0.25)} text="DONG" />,
      grey: true,
    };
  },
  // "Four hundred steps. I took them three at a time."
  climb: (c) => {
    const three = c.at("three", 2.2) - 0.1;
    const p = ease(c.t, 0.1, end(c) - 0.1);
    const px = 260 + p * 1700;
    const py = stairY(px) - 4;
    return {
      cam: lerpCam({ x: px + 200, y: py - 240, z: 1.35 }, { x: px + 200, y: py - 240, z: 1.5 }, ease(c.t, 0, end(c))),
      set: <HillSet frame={c.frame} tilt={-8} />,
      actors: (
        <>
          <Bag x={px - 70} y={py - 70} s={0.9} rot={-24} />
          {pip(c, px, { y: py, mood: c.t > three ? "angry" : "shock", step: c.frame / 5, rot: -22 })}
        </>
      ),
      shake: c.t > three ? 2 : 0,
    };
  },
  // "At the top, the rope had slipped its hook. I heaved. Nothing."
  hook: (c) => {
    const heaved = c.at("heaved", 2.8) - 0.1;
    const nothing = c.at("nothing", 4.0) - 0.1;
    if (c.t < heaved)
      return {
        cam: lerpCam({ x: 2090, y: TOP.y - 160, z: 1.2 }, { x: 2060, y: TOP.y - 130, z: 1.4 }, ease(c.t, 0, heaved)),
        set: <HillSet frame={c.frame} tilt={-8} />,
        actors: (
          <>
            <Bag x={2150} y={TOP.y - 70} s={0.9} rot={24} />
            {pip(c, 2090, { y: TOP.y, mood: "shock", rot: -6, flip: true })}
          </>
        ),
      };
    const strain = Math.sin(c.frame * 1.6) * 3;
    return {
      cam: lerpCam({ x: 2050, y: TOP.y - 150, z: 1.8 }, { x: 2050, y: TOP.y - 150, z: 2.1 }, ease(c.t, heaved, end(c))),
      set: <HillSet frame={c.frame} tilt={-8 + (c.t < nothing ? strain * 0.1 : 0)} />,
      actors: (
        <>
          <Bag x={2150} y={TOP.y - 70} s={0.9} rot={24} />
          {pip(c, 2090, { y: TOP.y, mood: "angry", rot: c.t < nothing ? 10 : 0, flip: true })}
        </>
      ),
      shake: c.t < nothing ? 4 : 0,
    };
  },
  // "So I hung my mailbag on it. Forty kilos. Click."
  bag: (c) => {
    const hung = c.at("hung", 1.3);
    const click = c.at("click", 3.4);
    const p = ease(c.t, hung + 0.2, click - 0.1);
    const tilt = -8 - 22 * p;
    return {
      cam: lerpCam({ x: 2050, y: TOP.y - 160, z: 1.6 }, { x: 2070, y: TOP.y - 230, z: 1.3 }, ease(c.t, 0, end(c))),
      set: <HillSet frame={c.frame} tilt={tilt} bag={c.t < hung ? 0 : p} glare={p > 0.9} />,
      actors: (
        <>
          {c.t < hung ? <Bag x={2150} y={TOP.y - 70} s={0.9} rot={24} /> : null}
          {pip(c, 2090, { y: TOP.y, mood: c.t < click ? "angry" : "happy", rot: 6, flip: true })}
        </>
      ),
      fx: (
        <>
          <Spark x={HOOK.x + 20} y={HOOK.y - 20} p={prog(c.t, click, click + 0.5)} r={90} />
          <Comic x={1880} y={TOP.y - 330} p={prog(c.t, click, click + 0.15)} text="CLICK" rot={-10} />
        </>
      ),
      shake: p > 0.05 && p < 0.95 ? 2 : 0,
    };
  },
  // "The circle crept back across the cobbles, toward the tree."
  creep: (c) => {
    const cobbles = c.at("cobbles", 1.8) - 0.1;
    const u = 0.5 - 0.5 * ease(c.t, 0.9, end(c) - 0.1);
    const upper = 1 - ease(c.t, 0, cobbles) * 0.98;
    const uu = c.t < cobbles ? Math.max(0.5, upper * 0.5 + 0.5) : u;
    const sp = spotAt(uu);
    return {
      cam: lerpCam({ x: WALL_X - 60, y: G - 700, z: 1.2 }, { x: Math.max(TREE_X + 100, sp.cx - 300), y: G - 260, z: 1.35 }, ease(c.t, 0.4, end(c))),
      set: <SquareSet frame={c.frame} u={uu} m={59} />,
      actors: (
        <>
          <Crowd c={c} shut={false} mood="sad" />
          {oro(c, 1050, { flip: false, mood: "shock" })}
        </>
      ),
      fx: <Dust spot={sp} frame={c.frame} n={12} />,
    };
  },
  // "It touched the bud as the clock struck one. Yellow."
  one: (c) => {
    const clock = c.at("clock", 1.5) - 0.1;
    const yellow = c.at("yellow", 3.2) - 0.15;
    if (c.t < clock) {
      const u = 0.05 * (1 - ease(c.t, 0.2, 1.3));
      return {
        cam: budClose(3.8),
        set: <SquareSet frame={c.frame} u={Math.max(0.0, 0.3 * (1 - ease(c.t, 0.1, 1.3)))} m={59} />,
        actors: null,
        fx: <Dust spot={spotAt(u)} frame={c.frame} n={8} />,
      };
    }
    if (c.t < yellow) {
      const bell = prog(c.t, clock + 0.1, clock + 1.4);
      return {
        cam: lerpCam({ x: WALL_X - 40, y: G - 1060, z: 2.6 }, { x: WALL_X - 40, y: G - 1120, z: 2.2 }, ease(c.t, clock, yellow)),
        set: <SquareSet frame={c.frame} u={0} h={1} m={0} bell={bell * (1 - bell)} />,
        actors: null,
        shake: 3,
        fx: <Bubble x={WALL_X - 90} y={G - 1260} p={ease(c.t, clock + 0.1, clock + 0.35)} text="DONG" />,
      };
    }
    const b = ease(c.t, yellow, yellow + 0.9);
    return {
      cam: lerpCam(budClose(3.2), budClose(3.6), ease(c.t, yellow, end(c))),
      set: <SquareSet frame={c.frame} u={0} h={1} m={0} bloom={b} />,
      actors: null,
      fx: <><Dust spot={spotAt(0)} frame={c.frame} n={14} /><Spark x={BUD.x} y={BUD.y - 40} p={prog(c.t, yellow + 0.2, yellow + 1.2)} r={170} /></>,
      warm: true,
    };
  },
  // "Mr. Oro looked up the hill. "Ask me," he said. I didn't."
  ask: (c) => {
    const hill = c.at("hill", 1.6) - 0.1;
    const didnt = c.at("didn't", 3.6) - 0.1;
    if (c.t < hill)
      return {
        cam: lerpCam({ x: TREE_X + 60, y: pipFace(c) - 20, z: 2.3 }, { x: TREE_X + 40, y: pipFace(c) - 20, z: 2.7 }, ease(c.t, 0, hill)),
        set: <SquareSet frame={c.frame} u={0} h={1} m={0} bloom={1} />,
        actors: oro(c, 1000, { flip: false, mood: "happy" }),
        fx: <Dust spot={spotAt(0)} frame={c.frame} n={10} />,
        warm: true,
      };
    return {
      cam: lerpCam({ x: 2060, y: TOP.y - 210, z: 1.7 }, { x: 2070, y: TOP.y - 230, z: 2.0 }, ease(c.t, hill, end(c))),
      set: <HillSet frame={c.frame} tilt={-30} bag={1} glare />,
      actors: pip(c, 2100, { y: TOP.y, flip: true, mood: c.t > didnt ? "smug" : "happy", hold: c.t > didnt ? "🤫" : undefined }),
      warm: true,
    };
  },
  // "So when the glare hits your postcard, remember..." (loops to the first line)
  end: (c) => {
    const rem = c.at("remember", 2.6) - 0.1;
    if (c.t < rem)
      return {
        cam: lerpCam({ x: 620, y: G - 300, z: 2.0 }, { x: 630, y: G - 300, z: 2.3 }, ease(c.t, 0, rem)),
        set: <SquareSet frame={c.frame} u={0} h={1} m={5} bloom={1} beam={false} />,
        actors: (
          <>
            {pip(c, 470, { mood: "smug", talk: true })}
            <Postcard x={690} y={G - 170} glare={0.5 + 0.3 * Math.sin(c.frame / 6)} rot={-6} />
          </>
        ),
        warm: true,
      };
    return {
      cam: lerpCam({ x: 860, y: G - 360, z: 1.8 }, budClose(3.6), ease(c.t, rem, end(c))),
      set: <SquareSet frame={c.frame} u={0} h={1} m={5} bud={true} bloom={0} />,
      actors: <Crowd c={c} shut={true} />,
      fx: <Dust spot={spotAt(0)} frame={c.frame} />,
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "rule", word: "moved", sound: "swish", volume: 0.4 },
    { scene: "square", word: "drops", sound: "sparkle", volume: 0.3 },
    { scene: "pip", word: "blooms", sound: "pop", volume: 0.3 },
    { scene: "steps", word: "four", sound: "thud", volume: 0.4 },
    { scene: "glare", word: "glare", sound: "whip", volume: 0.3 },
    { scene: "glare", word: "squeak", sound: "boing", volume: 0.35 },
    { scene: "slide", word: "slid", sound: "swish", volume: 0.5 },
    { scene: "eyes", word: "opened", sound: "pop", volume: 0.3 },
    { scene: "clock", word: "clock", sound: "tick", volume: 0.5 },
    { scene: "seed", word: "planted", sound: "pop", volume: 0.3 },
    { scene: "seed", word: "froze", sound: "thud", volume: 0.4 },
    { scene: "haul", word: "bud", sound: "pop", volume: 0.5 },
    { scene: "spin", word: "spun", sound: "swish", volume: 0.4 },
    { scene: "free", word: "free", sound: "whoosh", volume: 0.4 },
    { scene: "half", word: "struck", sound: "ding", volume: 0.7 },
    { scene: "hook", word: "heaved", sound: "thud", volume: 0.4 },
    { scene: "bag", word: "click", sound: "mouseClick", volume: 0.7 },
    { scene: "creep", word: "crept", sound: "whoosh", volume: 0.3 },
    { scene: "one", word: "clock", sound: "ding", volume: 0.8 },
    { scene: "one", word: "yellow", sound: "sparkle", volume: 0.6 },
  ],
};

void interpolate;
void characterHeight;
void baker;
