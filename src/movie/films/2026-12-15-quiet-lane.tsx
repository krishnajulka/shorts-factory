import React from "react";
import { interpolate, random } from "remotion";
import { CharacterView, characterHeight } from "../../engine/characters";
import { Cam, Ctx, Film, TAIL, WhoOptions, Bubble, ease, lerpCam, pipFace } from "../kit";
import { Cobbles, GROUND, Sky } from "../sets";

// "The Lane of Wool Socks": Pip pulls the sock off his kettle, the whistle sends the sheepdog and
// sixty sheep away from the market, and he has to be the loudest thing in Yapton to bring them back.
const INK = "#15121c";
const G = GROUND;
const CREAM = "#fff6e6";
const WOOL = "#d94f5c";
const end = (c: Ctx) => c.dur + TAIL;
const sat = (v: number) => Math.min(1, Math.max(0, v));
const prog = (t: number, a: number, b: number) => sat((t - a) / (b - a));

// ---------------------------------------------------------------- props

// The kettle sits on (x, y), its spout points right. sock = wool sock on the spout.
const KettleSpout = { x: 128, y: -150 };
const Kettle: React.FC<{ x: number; y: number; s?: number; frame: number; sock?: boolean; steam?: number; scream?: number; flip?: boolean }> = ({ x, y, s = 1, frame, sock = true, steam = 0, scream = 0, flip }) => {
  const rattle = steam > 0 ? Math.sin(frame * 1.7) * 2.2 * steam : 0;
  return (
    <g transform={`translate(${x + rattle} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={0} rx={96} ry={12} fill="#000" opacity={0.18} />
      <path d="M-70,-20 C-96,-70 -80,-130 -34,-150 L34,-150 C80,-130 96,-70 70,-20 Z" fill="#c8d2dc" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-58,-52 C-74,-86 -62,-120 -30,-136" fill="none" stroke="#fff" strokeWidth={9} opacity={0.6} strokeLinecap="round" />
      <path d="M66,-110 C100,-118 118,-132 126,-150 L146,-158 L136,-118 C120,-84 96,-70 70,-62 Z" fill="#c8d2dc" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-78,-110 C-146,-130 -146,-40 -74,-52" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M-78,-110 C-134,-124 -134,-46 -74,-56" fill="none" stroke="#8a4b2f" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={0} cy={-152} rx={44} ry={12} fill="#aab6c2" stroke={INK} strokeWidth={7} />
      <circle cx={0} cy={-172} r={13} fill="#8a4b2f" stroke={INK} strokeWidth={6} />
      {sock ? (
        <g transform={`translate(${KettleSpout.x - 6} ${KettleSpout.y + 6}) rotate(-24)`}>
          <rect x={-34} y={-24} width={74} height={48} rx={14} fill={WOOL} stroke={INK} strokeWidth={6} />
          {[-16, 2, 20].map((o) => <rect key={o} x={o} y={-23} width={9} height={46} fill="#fff" opacity={0.85} />)}
        </g>
      ) : null}
      {steam > 0
        ? [0, 1, 2, 3].map((i) => {
            const p = ((frame + i * 9) % 36) / 36;
            return <circle key={i} cx={(i % 2 ? 30 : -30) + Math.sin(frame / 5 + i) * 10} cy={-176 - p * 120} r={16 + p * 30} fill="#fff" opacity={0.75 * steam * (1 - p)} />;
          })
        : null}
      {scream > 0
        ? [0, 1, 2, 3].map((k) => {
            const r = 40 + ((frame * 7 + k * 40) % 160);
            return <path key={k} d={`M${KettleSpout.x + 10 + r * 0.4},${KettleSpout.y - r * 0.8} A${r},${r} 0 0 1 ${KettleSpout.x + 10 + r * 0.4},${KettleSpout.y + r * 0.8}`} fill="none" stroke="#fff" strokeWidth={14} opacity={scream * (1 - (r - 40) / 170)} strokeLinecap="round" />;
          })
        : null}
    </g>
  );
};

// A sheep facing right, feet at (x, y).
const Sheep: React.FC<{ x: number; y: number; s?: number; flip?: boolean; frame: number; seed?: number; walk?: number }> = ({ x, y, s = 1, flip, frame, seed = 0, walk = 1 }) => {
  const sw = Math.sin(frame / 3 + seed) * 12 * walk;
  const bob = Math.abs(Math.sin(frame / 3 + seed)) * 7 * walk;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -s : s} ${s})`}>
      {[[-52, sw], [-24, -sw], [30, sw], [58, -sw]].map(([lx, o], i) => (
        <path key={i} d={`M${lx},-60 L${(lx as number) + (o as number)},0`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      ))}
      <g fill={CREAM} stroke={INK} strokeWidth={6}>
        <circle cx={-56} cy={-112} r={42} />
        <circle cx={56} cy={-112} r={42} />
        <circle cx={-18} cy={-142} r={50} />
        <circle cx={30} cy={-138} r={48} />
        <circle cx={-14} cy={-92} r={50} />
        <circle cx={34} cy={-92} r={46} />
      </g>
      <ellipse cx={104} cy={-116} rx={34} ry={30} fill="#43394a" stroke={INK} strokeWidth={6} />
      <ellipse cx={80} cy={-138} rx={20} ry={11} fill="#43394a" stroke={INK} strokeWidth={5} transform="rotate(-24 80 -138)" />
      <circle cx={112} cy={-124} r={8} fill="#fff" />
      <circle cx={114} cy={-124} r={4} fill={INK} />
    </g>
  );
};

// Moss the sheepdog, facing right. ears 0..1 pricks them up.
const Moss: React.FC<{ x: number; y: number; s?: number; flip?: boolean; frame: number; ears?: number; run?: number; color?: string }> = ({ x, y, s = 1, flip, frame, ears = 0, run = 0, color = "#2a2630" }) => {
  const sw = Math.sin(frame / 2.5) * 20 * run;
  const bob = Math.abs(Math.sin(frame / 2.5)) * 8 * run;
  const wag = Math.sin(frame / 3) * (run ? 10 : 24);
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M-88,-92 C-124,-100 -138,${-130 + wag * 0.4} -146,${-150 + wag * 0.6}`} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d={`M-88,-92 C-124,-100 -138,${-130 + wag * 0.4} -146,${-150 + wag * 0.6}`} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" />
      {[[-62, sw], [-30, -sw], [40, -sw], [70, sw]].map(([lx, o], i) => (
        <g key={i}>
          <path d={`M${lx},-70 L${(lx as number) + (o as number)},-4`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
          <path d={`M${lx},-70 L${(lx as number) + (o as number)},-4`} stroke={color} strokeWidth={11} strokeLinecap="round" />
          <circle cx={(lx as number) + (o as number)} cy={-8} r={13} fill="#fff" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <ellipse cx={0} cy={-92} rx={92} ry={40} fill={color} stroke={INK} strokeWidth={7} />
      <ellipse cx={56} cy={-82} rx={30} ry={26} fill="#fff" />
      <path d="M62,-130 C84,-170 120,-168 138,-136 L140,-96 C112,-74 80,-84 62,-100 Z" fill={color} stroke={INK} strokeWidth={7} />
      <path d="M118,-150 C124,-130 126,-114 124,-96" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      <ellipse cx={150} cy={-112} rx={28} ry={19} fill="#fff" stroke={INK} strokeWidth={6} />
      <ellipse cx={170} cy={-118} rx={9} ry={7} fill={INK} />
      <path d={`M82,-148 L${70 - ears * 6},${-176 - ears * 40} L${106},-152 Z`} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" transform={ears < 0.3 ? "rotate(28 90 -150)" : ""} />
      <circle cx={122} cy={-130} r={11} fill="#fff" />
      <circle cx={125} cy={-130} r={6} fill={INK} />
    </g>
  );
};

const Crook: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1.5, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill="none" strokeLinecap="round">
    <path d="M0,0 L-6,-250 q-4,-46 -48,-40 q-34,6 -26,40" stroke={INK} strokeWidth={17} />
    <path d="M0,0 L-6,-250 q-4,-46 -48,-40 q-34,6 -26,40" stroke="#8a5a2f" strokeWidth={8} />
  </g>
);

const WoolSock: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-26,-60 L26,-60 L26,10 Q60,14 66,40 Q70,64 40,64 Q-8,62 -26,30 Z" fill={WOOL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[-30, -8, 14].map((o) => <rect key={o} x={-26} y={o} width={52} height={9} fill="#fff" opacity={0.85} />)}
  </g>
);

const WhistleNote: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) =>
  p <= 0 || p >= 1 ? null : (
    <text x={x + p * 60} y={y - p * 140} fontSize={90} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - p} textAnchor="middle">
      ♪
    </text>
  );

// ---------------------------------------------------------------- places

// 1. LAMB LANE: cottages, a kettle with a wool sock on every sill.
const WALLS = ["#f5d7a1", "#cfe8d5", "#f4c7c3", "#cfd9f2", "#f7e3a1", "#e6cfe8"];
const HOUSE_X = (k: number) => -80 + k * 470;
const SILL_Y = G - 490;
const KX = (k: number) => HOUSE_X(k) + 105; // kettle on the left window of house k
const LaneSet: React.FC<{ frame: number; mood?: "day" | "dusk"; socks?: number; screaming?: number }> = ({ frame, mood = "day", socks = 1, screaming = 0 }) => (
  <>
    <Sky mood={mood} frame={frame} />
    <path d={`M-400,${G - 380} Q300,${G - 760} 900,${G - 470} T2100,${G - 520} T2800,${G - 400} V${G} H-400 Z`} fill={mood === "day" ? "#8cc084" : "#4d5d6e"} />
    <Cobbles mood={mood} />
    {WALLS.map((w, k) => {
      const x = HOUSE_X(k);
      const h = 780 + (k % 3) * 60;
      return (
        <g key={k}>
          <polygon points={`${x - 16},${G - h} ${x + 220},${G - h - 150} ${x + 456},${G - h}`} fill="#b5483a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <rect x={x} y={G - h} width={440} height={h - 18} fill={w} stroke={INK} strokeWidth={8} />
          {[40, 270].map((o, m) => (
            <g key={o}>
              <rect x={x + o} y={G - 640} width={130} height={150} rx={8} fill="#e2f4fb" stroke={INK} strokeWidth={7} />
              <path d={`M${x + o + 65},${G - 640} v150 M${x + o},${G - 565} h130`} stroke={INK} strokeWidth={5} />
              <rect x={x + o - 12} y={G - 492} width={154} height={22} rx={5} fill="#8a4b2f" stroke={INK} strokeWidth={5} />
              {m === 0 ? <Kettle x={x + 105} y={SILL_Y} s={0.42} frame={frame + k * 5} sock={socks > 0} steam={socks > 0 ? 0.6 : 0} scream={k === 2 ? screaming : 0} /> : null}
            </g>
          ))}
          <rect x={x + 175} y={G - 330} width={92} height={312} rx={42} fill={["#3a7bd5", "#8a4b2f", "#2f8f6b"][k % 3]} stroke={INK} strokeWidth={8} />
          <circle cx={x + 250} cy={G - 170} r={8} fill="#ffd23f" />
          <rect x={x + 330} y={G - 770 - (k % 2) * 40} width={46} height={150} fill="#9a5b44" stroke={INK} strokeWidth={6} />
        </g>
      );
    })}
    {/* the NO WHISTLING post */}
    <g transform={`translate(690 ${G})`}>
      <rect x={-8} y={-420} width={16} height={420} fill="#8a4b2f" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-470} r={74} fill="#fff" stroke="#e63946" strokeWidth={14} />
      <circle cx={-10} cy={-466} r={20} fill="none" stroke={INK} strokeWidth={9} />
      <rect x={4} y={-488} width={44} height={16} rx={6} fill={INK} />
      <line x1={-52} y1={-522} x2={52} y2={-418} stroke="#e63946" strokeWidth={14} strokeLinecap="round" />
    </g>
  </>
);

// 2. PIP'S KITCHEN (stove at SX).
const SX = 1150;
const KitchenSet: React.FC<{ frame: number; sock?: boolean; steam?: number; scream?: number; kettle?: boolean; out?: number }> = ({ frame, sock = true, steam = 0, scream = 0, kettle = true, out = 0 }) => (
  <>
    <rect x={-400} y={-400} width={3200} height={G + 440} fill="#f2d6a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={-300 + i * 150} y={-400} width={70} height={G + 400} fill="#e9c88f" opacity={0.55} />)}
    <rect x={-400} y={G - 330} width={3200} height={36} fill="#b8743c" stroke={INK} strokeWidth={5} />
    <rect x={-400} y={G - 296} width={3200} height={300} fill="#c98a4b" />
    <rect x={-400} y={G - 20} width={3200} height={900} fill="#8a5a38" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={-400} y1={G + 40 + i * 90} x2={2800} y2={G + 40 + i * 90} stroke={INK} strokeWidth={3} opacity={0.3} />)}
    {/* window */}
    <g transform={`translate(1780 ${G - 880})`}>
      <rect x={-130} y={0} width={260} height={320} fill="#9fd8ff" stroke={INK} strokeWidth={9} />
      <path d="M-130,250 Q-40,170 40,230 T130,200 V320 H-130 Z" fill="#8cc084" />
      {out > 0 ? [0, 1, 2, 3, 4, 5].map((i) => { const u = out * 0.9 + i * 0.07; return <ellipse key={i} cx={110 - u * 160 - (i % 3) * 14} cy={228 - u * 20 + (i % 2) * 8} rx={13} ry={9} fill={CREAM} stroke={INK} strokeWidth={3} />; }) : null}
      <path d="M0,0 V320 M-130,160 H130" stroke={INK} strokeWidth={7} />
      <path d="M-170,-10 Q-150,160 -120,330 L-60,330 Q-100,160 -90,-10 Z" fill="#e8657a" stroke={INK} strokeWidth={6} />
      <path d="M170,-10 Q150,160 120,330 L60,330 Q100,160 90,-10 Z" fill="#e8657a" stroke={INK} strokeWidth={6} />
    </g>
    {/* shelf of socks and mugs */}
    <rect x={260} y={G - 740} width={430} height={22} fill="#8a4b2f" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <WoolSock key={i} x={330 + i * 120} y={G - 760} s={0.7} rot={i * 6 - 6} />)}
    {/* stove */}
    <g transform={`translate(${SX} ${G})`}>
      <rect x={-34} y={-1080} width={68} height={760} fill="#4a4752" stroke={INK} strokeWidth={7} />
      <rect x={-170} y={-360} width={340} height={350} rx={14} fill="#3a3742" stroke={INK} strokeWidth={9} />
      <rect x={-190} y={-380} width={380} height={34} rx={8} fill="#55515d" stroke={INK} strokeWidth={7} />
      <rect x={-110} y={-290} width={220} height={150} rx={18} fill="#ff9a3c" opacity={0.9} stroke={INK} strokeWidth={7} />
      {[-60, 0, 60].map((o) => <path key={o} d={`M${o - 14},-150 q14,-60 28,0 q-14,-24 -28,0`} fill="#ffd23f" />)}
    </g>
    {kettle ? <Kettle x={SX} y={G - 380} s={1} frame={frame} sock={sock} steam={steam} scream={scream} /> : null}
    {/* table and cup */}
    <rect x={340} y={G - 270} width={420} height={30} rx={8} fill="#8a4b2f" stroke={INK} strokeWidth={7} />
    <rect x={380} y={G - 240} width={26} height={236} fill="#8a4b2f" stroke={INK} strokeWidth={6} />
    <rect x={694} y={G - 240} width={26} height={236} fill="#8a4b2f" stroke={INK} strokeWidth={6} />
  </>
);

// 3. THE HILL up to Pip's cottage: the surface y at x.
const HY = (x: number) => G - Math.max(0, 1900 - x) * 0.3;
const HillSet: React.FC<{ frame: number; mood?: "day" | "dusk"; sold?: boolean; smoke?: boolean }> = ({ frame, mood = "day", sold }) => {
  const pts = Array.from({ length: 30 }).map((_, i) => `${-400 + i * 110},${HY(-400 + i * 110)}`).join(" L");
  return (
    <>
      <Sky mood={mood} frame={frame} />
      <path d={`M-400,${G - 700} Q400,${G - 1000} 1200,${G - 760} T2800,${G - 820} V${G} H-400 Z`} fill="#a8cf9a" />
      <path d={`M-400,${HY(-400)} L${pts} L2800,${G} V${G + 700} H-400 Z`} fill="#7cbf6a" stroke={INK} strokeWidth={8} />
      <path d={`M-400,${HY(-400) + 30} L${Array.from({ length: 30 }).map((_, i) => `${-400 + i * 110},${HY(-400 + i * 110) + 30}`).join(" L")} L2800,${G + 30} V${G + 140} H-400 Z`} fill="#c9a66a" opacity={0.65} />
      {Array.from({ length: 11 }).map((_, i) => {
        const x = 380 + i * 150;
        return <g key={i}><rect x={x - 8} y={HY(x) - 130} width={16} height={130} fill="#8a4b2f" stroke={INK} strokeWidth={5} /></g>;
      })}
      <path d={`M380,${HY(380) - 100} L1880,${HY(1880) - 100} M380,${HY(380) - 60} L1880,${HY(1880) - 60}`} stroke="#8a4b2f" strokeWidth={9} fill="none" />
      {/* Pip's cottage at the top */}
      <g transform={`translate(150 ${HY(150)})`}>
        <rect x={-190} y={-380} width={380} height={380} fill="#f4c7c3" stroke={INK} strokeWidth={8} />
        <polygon points="-220,-380 0,-540 220,-380" fill="#b5483a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <rect x={-150} y={-300} width={110} height={120} rx={8} fill="#ffe8a0" stroke={INK} strokeWidth={7} />
        <rect x={60} y={-250} width={80} height={250} rx={36} fill="#3a7bd5" stroke={INK} strokeWidth={7} />
        <rect x={110} y={-560} width={44} height={110} fill="#9a5b44" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((i) => {
          const p = ((frame + i * 12) % 36) / 36;
          return <circle key={i} cx={132 + p * 40} cy={-580 - p * 130} r={18 + p * 30} fill="#fff" opacity={0.7 * (1 - p)} />;
        })}
      </g>
      {sold ? (
        <g transform={`translate(1060 ${HY(1060)})`}>
          <rect x={-8} y={-230} width={16} height={230} fill="#8a4b2f" stroke={INK} strokeWidth={5} />
          <rect x={-120} y={-330} width={240} height={110} rx={10} fill="#fff" stroke={INK} strokeWidth={7} />
          <text x={0} y={-250} fontSize={72} fontWeight={900} textAnchor="middle" fill="#e63946" fontFamily="Montserrat">SOLD</text>
        </g>
      ) : null}
    </>
  );
};

// 4. THE BRIDGE and the market gate; the wall is 170 high; the far hill is on the left.
const WALL_TOP = G - 170;
const GATE_X = 1900;
const TOWER_X = 2300;
const Tower: React.FC<{ frame: number; h: number; m: number; bell?: number }> = ({ frame, h, m, bell = 0 }) => (
  <g transform={`translate(${TOWER_X} ${G})`}>
    <rect x={-110} y={-1050} width={220} height={1050} fill="#e8d6b8" stroke={INK} strokeWidth={9} />
    <polygon points="-130,-1050 0,-1200 130,-1050" fill="#8a4b4b" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-50} y={-1160} width={100} height={110} fill="#fdf1cf" stroke={INK} strokeWidth={6} />
    <g transform={`translate(0 ${-1100}) rotate(${Math.sin(frame * 1.4) * 22 * bell})`}>
      <path d="M-34,0 Q-34,-44 0,-44 Q34,-44 34,0 L44,10 H-44 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} />
    </g>
    <circle cx={0} cy={-900} r={86} fill="#fff8e7" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-70} x2={0} y2={i % 3 ? -62 : -52} stroke={INK} strokeWidth={i % 3 ? 4 : 7} transform={`translate(0 -900) rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`translate(0 -900) rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-68} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`translate(0 -900) rotate(${m * 6})`} />
    <circle cx={0} cy={-900} r={7} fill={INK} />
    <rect x={-90} y={-600} width={180} height={50} fill="#fff" stroke={INK} strokeWidth={5} />
    <text x={0} y={-562} fontSize={34} fontWeight={900} textAnchor="middle" fill="#8a4b4b" fontFamily="Montserrat">MARKET</text>
  </g>
);
const BridgeSet: React.FC<{ frame: number; gate?: number; h?: number; m?: number; bell?: number; flock?: number; mood?: "day" | "dusk"; pen?: boolean }> = ({ frame, gate = 1, h = 4, m = 45, bell = 0, flock = 0, mood = "day", pen }) => {
  const lw = 8 + (1 - gate) * 112;
  const hillX = (u: number) => 80 + u * 520; // along the far hill (left)
  const hillY = (u: number) => G - 160 - u * 520;
  return (
    <>
      <Sky mood={mood} frame={frame} />
      <path d={`M-400,${G - 160} L-400,${G - 200} Q100,${G - 760} 700,${G - 420} L900,${G - 170} Z`} fill="#7cbf6a" stroke={INK} strokeWidth={7} />
      {/* the flock far up the hill */}
      {Array.from({ length: 12 }).map((_, i) => {
        const u = Math.min(1, flock * (0.55 + (i % 4) * 0.12) + 0.06 * (i % 3));
        const dx = ((i * 41) % 90) - 30;
        return <ellipse key={i} cx={hillX(u) + dx} cy={hillY(u) - 18 - (i % 3) * 8} rx={20} ry={14} fill={CREAM} stroke={INK} strokeWidth={4} />;
      })}
      <rect x={-400} y={G - 40} width={3200} height={1000} fill="#4aa3de" />
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${i * 300 - 200},${G + 340 + (i % 3) * 90} q40,-24 80,0 t80,0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} />)}
      <rect x={-400} y={G - 40} width={2300} height={190} fill="#cfc2a8" stroke={INK} strokeWidth={8} />
      <path d={`M300,${G + 150} Q300,${G + 20} 560,${G + 20} Q820,${G + 20} 820,${G + 150} Z M1000,${G + 150} Q1000,${G + 20} 1260,${G + 20} Q1520,${G + 20} 1520,${G + 150} Z`} fill="#4aa3de" stroke={INK} strokeWidth={7} />
      <rect x={-300} y={G - 170} width={2200} height={142} fill="#e3d6bd" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${-300 + i * 190},${G - 170} v142`} stroke={INK} strokeWidth={4} opacity={0.4} />)}
      {/* market gate */}
      <g transform={`translate(${GATE_X} ${G})`}>
        <rect x={-300} y={-110} width={600} height={110} fill="#e3d6bd" />
        {pen ? <rect x={-120} y={-240} width={240} height={240} fill="#c9a66a" stroke={INK} strokeWidth={7} /> : null}
        <rect x={-170} y={-520} width={80} height={520} fill="#c9b99a" stroke={INK} strokeWidth={8} />
        <rect x={90} y={-520} width={80} height={520} fill="#c9b99a" stroke={INK} strokeWidth={8} />
        <path d="M-190,-520 Q0,-640 190,-520 L190,-560 Q0,-690 -190,-560 Z" fill="#b8a780" stroke={INK} strokeWidth={8} />
        <rect x={-90} y={-440} width={lw} height={440} fill="#a8683a" stroke={INK} strokeWidth={7} />
        <rect x={90 - lw} y={-440} width={lw} height={440} fill="#a8683a" stroke={INK} strokeWidth={7} />
        {gate < 0.4 ? <><rect x={-70} y={-340} width={140} height={64} rx={6} fill="#fff" stroke={INK} strokeWidth={5} /><text x={0} y={-296} fontSize={30} fontWeight={900} textAnchor="middle" fill="#e63946" fontFamily="Montserrat">CLOSED</text></> : null}
        <path d="M-60,-520 L-60,-640 M60,-520 L60,-640" stroke={INK} strokeWidth={6} />
        <rect x={-110} y={-740} width={220} height={74} rx={10} fill="#fff8e7" stroke={INK} strokeWidth={7} />
        <text x={0} y={-686} fontSize={42} fontWeight={900} textAnchor="middle" fill="#8a4b4b" fontFamily="Montserrat">MARKET</text>
      </g>
      <Tower frame={frame} h={h} m={m} bell={bell} />
    </>
  );
};

// 5. A close-up of the tower clock.
const CLOCK = { x: TOWER_X, y: G - 900 };

// 6. THE BARN with the bank's notice.
const BarnSet: React.FC<{ frame: number; mood?: "day" | "dusk" }> = ({ frame, mood = "day" }) => (
  <>
    <Sky mood={mood} frame={frame} />
    <path d={`M-400,${G - 300} Q500,${G - 700} 1300,${G - 420} T2800,${G - 360} V${G} H-400 Z`} fill="#8cc084" />
    <rect x={-400} y={G - 40} width={3200} height={900} fill="#7cbf6a" stroke={INK} strokeWidth={8} />
    <g transform={`translate(1100 ${G})`}>
      <rect x={-330} y={-560} width={660} height={540} fill="#b5483a" stroke={INK} strokeWidth={9} />
      <polygon points="-370,-560 0,-820 370,-560" fill="#8a2f2a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <rect x={-130} y={-420} width={260} height={400} fill="#8a2f2a" stroke="#fff" strokeWidth={12} />
      <path d="M-130,-420 L130,-20 M130,-420 L-130,-20" stroke="#fff" strokeWidth={12} />
      <circle cx={0} cy={-640} r={34} fill="#fff" stroke={INK} strokeWidth={7} />
      <g transform="translate(-250 -330) rotate(-6)">
        <rect x={-70} y={-80} width={150} height={190} fill="#fff" stroke={INK} strokeWidth={6} />
        <text x={5} y={-30} fontSize={34} fontWeight={900} textAnchor="middle" fill="#e63946" fontFamily="Montserrat">BANK</text>
        <text x={5} y={20} fontSize={26} fontWeight={800} textAnchor="middle" fill={INK} fontFamily="Montserrat">PAY BY</text>
        <text x={5} y={62} fontSize={42} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">5:00</text>
      </g>
    </g>
  </>
);

// ---------------------------------------------------------------- people

const person = (c: Ctx, id: string, x: number, y: number, o: WhoOptions = {}) => {
  const s = o.s ?? 1.5;
  return (
    <CharacterView
      key={id}
      character={c.cast[id]}
      x={x}
      y={y}
      groundY={y}
      s={s}
      flip={o.flip}
      mood={o.mood}
      hat={o.hat}
      hold={o.hold}
      step={o.step}
      rot={o.rot}
      talk={o.talk ? 0.35 + 0.35 * Math.abs(Math.sin(c.frame / 3)) : 0}
    />
  );
};
const pip = (c: Ctx, x: number, o: WhoOptions = {}) => person(c, "pip", x, o.y ?? G, { hat: "🧢", ...o });
const tam = (c: Ctx, x: number, o: WhoOptions = {}) => person(c, "tam", x, o.y ?? G, { hat: "👒", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => person(c, "baker", x, o.y ?? G, { hat: "chefhat", ...o });

// A flock walking in the lane. lead = x of the first sheep; dir +1 walks right.
const FLOCK = Array.from({ length: 16 }).map((_, i) => ({ off: (i * 131) % 1500, dy: ((i * 37) % 5) * 22 - 20, seed: i * 1.7 }));
const LaneFlock: React.FC<{ lead: number; dir: 1 | -1; frame: number; walk?: number; s?: number; max?: number }> = ({ lead, dir, frame, walk = 1, s = 0.95, max = 16 }) => (
  <>
    {[...FLOCK.slice(0, max)].sort((a, b) => a.dy - b.dy).map((f, i) => (
      <Sheep key={i} x={lead - dir * f.off} y={G + f.dy} s={s} flip={dir < 0} frame={frame} seed={f.seed} walk={walk} />
    ))}
  </>
);
// A flock climbing the hill (to the left) at u 0..1 of the way; pos(x) follows the slope.
const HillFlock: React.FC<{ lead: number; frame: number; dir?: 1 | -1; s?: number; walk?: number; max?: number }> = ({ lead, frame, dir = -1, s = 0.85, walk = 1, max = 16 }) => (
  <>
    {[...FLOCK.slice(0, max)].sort((a, b) => a.dy - b.dy).map((f, i) => {
      const x = lead - dir * f.off * 0.8;
      return <Sheep key={i} x={x} y={HY(x) + f.dy} s={s} flip={dir < 0 ? false : true} frame={frame} seed={f.seed} walk={walk} />;
    })}
  </>
);

// ---------------------------------------------------------------- the shots

const KC = { x: KX(2), y: SILL_Y - 40 }; // the kettle on the sill of house 2
const kettleClose = (z: number): Cam => ({ x: KC.x + 20, y: KC.y, z });

const shots: Film["shots"] = {
  // "Nobody here may whistle. Yesterday, my kettle did."
  rule: (c) => {
    const yes = c.at("yesterday", 2.0);
    if (c.t < yes)
      return {
        cam: lerpCam(kettleClose(5.2), { x: HOUSE_X(2) + 220, y: G - 560, z: 1.25 }, ease(c.t, 0.3, yes - 0.1)),
        set: <LaneSet frame={c.frame} />,
        actors: null,
      };
    const ket = c.at("kettle", yes + 1.2);
    if (c.t < ket)
      return {
        cam: lerpCam({ x: 760, y: pipFace(c), z: 2.4 }, { x: 760, y: pipFace(c), z: 2.9 }, ease(c.t, yes, ket)),
        set: <KitchenSet frame={c.frame} kettle={false} />,
        actors: pip(c, 760, { mood: "sad", hold: "🧦", talk: true }),
      };
    return {
      cam: lerpCam({ x: SX + 70, y: G - 480, z: 2.6 }, { x: SX + 70, y: G - 500, z: 3.1 }, ease(c.t, ket, end(c))),
      set: <KitchenSet frame={c.frame} sock={false} steam={1} />,
      actors: pip(c, 760, { mood: "sad" }),
    };
  },
  // "Every kettle on Lamb Lane wears a wool sock. Every Friday, sixty sheep walk past. In silence."
  lane: (c) => {
    const sheep = c.at("sheep", 3.4) - 0.15;
    const sil = c.at("silence", 5.4) - 0.1;
    if (c.t < sheep)
      return {
        cam: lerpCam({ x: KX(0) - 40, y: SILL_Y - 40, z: 3.1 }, { x: KX(4) + 30, y: SILL_Y - 40, z: 3.1 }, ease(c.t, 0, sheep + 0.2)),
        set: <LaneSet frame={c.frame} />,
        actors: null,
      };
    if (c.t < sil)
      return {
        cam: lerpCam({ x: 700 + (c.t - sheep) * 80, y: G - 330, z: 1.2 }, { x: 800 + (c.t - sheep) * 80, y: G - 320, z: 1.4 }, ease(c.t, sheep, sil)),
        set: <LaneSet frame={c.frame} />,
        actors: (
          <>
            {who2(c, "a", 220, { flip: false, mood: "happy", s: 1.3 })}
            <LaneFlock lead={620 + (c.t - sheep) * 150} dir={1} frame={c.frame} />
            <Moss x={-80 + (c.t - sheep) * 150 + 520} y={G + 40} s={0.9} frame={c.frame} run={0.6} />
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1000, y: G - 350, z: 2.2 }, { x: 1000, y: G - 350, z: 2.5 }, ease(c.t, sil, end(c))),
      set: <LaneSet frame={c.frame} />,
      actors: (
        <>
          <LaneFlock lead={1500 + (c.t - sil) * 150} dir={1} frame={c.frame} s={0.8} max={10} />
          {baker(c, 1000, { mood: "smug", hold: "🤫" })}
        </>
      ),
      fx: <Bubble x={1130} y={G - 640} p={ease(c.t, sil + 0.2, sil + 0.5)} text="SHH" />,
    };
  },
  // "I'm Pip, the mailman. I asked Tam the shepherd why. She said, "Pip, you're the loudest thing in Yapton," and handed me a sock." + catchphrase
  pip: (c) => {
    const ask = c.at("asked", 2.2) - 0.2;
    const she = c.at("she", 4.0);
    const loud = c.at("loudest", 5.2) - 0.1;
    const hand = c.at("handed", 6.8) - 0.1;
    const sockT = c.at("sock", 7.8);
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 1300, y: pipFace(c), z: 3 }, { x: 1300, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <LaneSet frame={c.frame} />,
        actors: pip(c, 1300, { mood: "happy", talk: true, hold: "🧦" }),
        shake: 5,
      };
    if (c.t < ask)
      return {
        cam: lerpCam({ x: 1300, y: G - 330, z: 2 }, { x: 1300, y: G - 330, z: 2.3 }, ease(c.t, 0, ask)),
        set: <LaneSet frame={c.frame} />,
        actors: pip(c, 1300, { mood: "smug", hold: "✉️", talk: true }),
      };
    const p = ease(c.t, hand, sockT);
    const sockLeft = tamX - 130;
    const sockRight = 1190 + 150;
    const sockEl = p > 0 && p < 1 ? <text x={sockLeft + (sockRight - sockLeft) * p} y={G - 300 + 30 * Math.sin(p * Math.PI) * -1} fontSize={110} textAnchor="middle">🧦</text> : null;
    const people = (
      <>
        {pip(c, 1190, { mood: c.t > loud ? "sad" : "happy", hold: c.t > sockT ? "🧦" : undefined, talk: c.t < she })}
        {tam(c, tamX, { flip: true, mood: c.t > she ? "angry" : "happy", hold: c.t < hand ? "🧦" : undefined, talk: c.t > she && c.t < hand })}
        <Crook x={tamX + 190} y={G} s={1.3} flip />
        {sockEl}
      </>
    );
    if (c.t < she)
      return { cam: lerpCam({ x: 1330, y: G - 330, z: 1.5 }, { x: 1330, y: G - 330, z: 1.7 }, ease(c.t, ask, she)), set: <LaneSet frame={c.frame} />, actors: people };
    if (c.t < loud)
      return { cam: lerpCam({ x: tamX - 40, y: pipFace(c) + 30, z: 2.6 }, { x: tamX - 40, y: pipFace(c) + 30, z: 3.0 }, ease(c.t, she, loud)), set: <LaneSet frame={c.frame} />, actors: people };
    return { cam: lerpCam({ x: 1330, y: G - 330, z: 1.9 }, { x: 1330, y: G - 340, z: 2.1 }, ease(c.t, loud, c.dur)), set: <LaneSet frame={c.frame} />, actors: people };
  },
  // "Then my kettle boiled over. So I pulled the sock. Wheeee."
  boil: (c) => {
    const so = c.at("so", 1.8) - 0.1;
    const pulled = c.at("pulled", 2.5);
    const whee = Math.max(c.at("wheeee", pulled + 0.5), pulled + 0.35);
    if (c.t < so)
      return {
        cam: lerpCam({ x: SX + 60, y: G - 520, z: 2.4 }, { x: SX + 60, y: G - 520, z: 2.9 }, ease(c.t, 0, so)),
        set: <KitchenSet frame={c.frame} steam={1} />,
        actors: null,
        shake: 2,
      };
    if (c.t < whee) {
      const q = ease(c.t, pulled, whee + 0.25);
      return {
        cam: lerpCam({ x: 1000, y: G - 440, z: 1.7 }, { x: 1020, y: G - 450, z: 1.9 }, ease(c.t, so, whee)),
        set: <KitchenSet frame={c.frame} sock={c.t < pulled} steam={1} />,
        actors: (
          <>
            {pip(c, 880, { mood: "angry" })}
            {c.t >= pulled && q < 1 ? <WoolSock x={SX + 180 - 260 * q} y={G - 560 - Math.sin(q * Math.PI) * 220} rot={q * 520} s={0.8} /> : null}
          </>
        ),
      };
    }
    const k = ease(c.t, whee, whee + 0.3);
    return {
      cam: lerpCam({ x: 1080, y: G - 470, z: 1.65 }, { x: 1110, y: G - 480, z: 1.8 }, ease(c.t, whee, end(c))),
      set: <KitchenSet frame={c.frame} sock={false} steam={1} scream={k} />,
      actors: pip(c, 880, { mood: "shock" }),
      shake: 5 * k,
    };
  },
  // "Moss, her sheepdog, spun. Sixty sheep turned after him."
  spin: (c) => {
    const spun = c.at("spun", 1.7);
    const sixty = c.at("sixty", 2.8) - 0.1;
    const flipP = ease(c.t, spun - 0.1, spun + 0.25);
    const waves = [0, 1, 2].map((k) => (c.t - 0.05 - k * 0.22) / 0.9).filter((p) => p > 0 && p < 1);
    if (c.t < sixty)
      return {
        cam: lerpCam({ x: 760, y: G - 130, z: 2.5 }, { x: 760, y: G - 130, z: 2.9 }, ease(c.t, 0, sixty)),
        set: <LaneSet frame={c.frame} />,
        actors: (
          <>
            <LaneFlock lead={620} dir={1} frame={c.frame} walk={0.25} s={0.85} max={5} />
            <g transform={`translate(760 0)`}>
              <g transform={`scale(${1 - 2 * flipP} 1)`}>
                <Moss x={0} y={G + 40} s={1.15} frame={c.frame} ears={ease(c.t, 0.2, 0.5)} run={c.t > spun ? 0.5 : 0} />
              </g>
            </g>
          </>
        ),
        fx: waves.map((p, i) => <path key={i} d={`M${420 - p * 260},${G - 260} a${60 + p * 120},${60 + p * 120} 0 0 0 0,${200}`} fill="none" stroke="#fff" strokeWidth={10} opacity={1 - p} strokeLinecap="round" />),
      };
    const sp = (c.t - sixty) * 150;
    return {
      cam: lerpCam({ x: 1100, y: G - 330, z: 1.2 }, { x: 900, y: G - 330, z: 1.35 }, ease(c.t, sixty, end(c))),
      set: <LaneSet frame={c.frame} />,
      actors: (
        <>
          <LaneFlock lead={1500 - sp * ease(c.t, sixty, sixty + 1.2)} dir={c.t < sixty + 0.5 ? 1 : -1} frame={c.frame} />
          <Moss x={1500 - sp - 130} y={G + 40} s={1} flip frame={c.frame} ears={1} run={1} />
        </>
      ),
    };
  },
  // "The market shuts at five," she whispered. "The bank takes my barn." And she ran.
  clock: (c) => {
    const five = c.at("five", 1.8) - 0.1;
    const barn = c.at("barn", 4.0) - 0.15;
    const ran = c.at("ran", 5.0) - 0.1;
    if (c.t < five)
      return {
        cam: lerpCam({ x: 1000, y: pipFace(c) + 20, z: 2.5 }, { x: 1000, y: pipFace(c) + 20, z: 3.0 }, ease(c.t, 0, five)),
        set: <LaneSet frame={c.frame} />,
        actors: (
          <>
            {tam(c, 1000, { mood: "shock", talk: true, flip: true })}
            <Crook x={1190} y={G} s={1.3} flip />
          </>
        ),
        grey: true,
      };
    if (c.t < barn)
      return {
        cam: lerpCam({ x: CLOCK.x, y: CLOCK.y, z: 3.2 }, { x: CLOCK.x, y: CLOCK.y, z: 4.0 }, ease(c.t, five, barn)),
        set: <BridgeSet frame={c.frame} h={4} m={19 + ease(c.t, five, barn) * 1.2} />,
        actors: null,
        grey: true,
      };
    if (c.t < ran)
      return {
        cam: lerpCam({ x: 1000, y: G - 380, z: 1.5 }, { x: 960, y: G - 380, z: 1.8 }, ease(c.t, barn, ran)),
        set: <BarnSet frame={c.frame} />,
        actors: null,
        grey: true,
      };
    const rp = ease(c.t, ran, end(c));
    return {
      cam: { x: 1080 - 50 * rp, y: G - 330, z: 1.5 },
      set: <LaneSet frame={c.frame} />,
      actors: (
        <>
          {tam(c, 1000 - rp * 700, { flip: false, step: c.frame / 6, mood: "shock" })}
          {pip(c, 1250, { mood: "shock", flip: true })}
        </>
      ),
    };
  },
  // "Ten years ago, a boy whistled for his puppy. Moss follows the loudest thing in the lane. Sixty sheep follow Moss."
  boy: (c) => {
    const whis = c.at("whistled", 2.4);
    const moss = c.at("moss", 4.4) - 0.1;
    const sixty = c.at("sixty", 7.0) - 0.1;
    if (c.t < moss)
      return {
        cam: lerpCam({ x: 900, y: G - 260, z: 1.8 }, { x: 960, y: G - 240, z: 2.2 }, ease(c.t, 0, moss)),
        set: <LaneSet frame={c.frame} socks={0} />,
        actors: (
          <>
            {who2(c, "b", 1020, { s: 1.0, mood: "happy", flip: true, talk: c.t > whis - 0.2 && c.t < whis + 1.2 })}
            <Moss x={640 + (c.t > whis ? Math.min(c.t - whis, 1.3) * 160 : 0)} y={G + 20} s={0.5} frame={c.frame} run={c.t > whis ? 1 : 0} ears={0} color="#d9a25f" />
          </>
        ),
        fx: <WhistleNote x={940} y={G - 360} p={prog(c.t, whis, whis + 1.1)} />,
        sepia: true,
      };
    if (c.t < sixty)
      return {
        cam: lerpCam({ x: 1100, y: G - 190, z: 2.7 }, { x: 1100, y: G - 190, z: 3.1 }, ease(c.t, moss, sixty)),
        set: <LaneSet frame={c.frame} socks={0} />,
        actors: <Moss x={1000} y={G + 40} s={1.05} frame={c.frame} ears={1} />,
        fx: <WhistleNote x={1500} y={G - 340} p={prog((c.t * 1.3) % 1.4, 0, 1.2)} />,
        sepia: true,
      };
    return {
      cam: lerpCam({ x: 1200, y: G - 330, z: 1.2 }, { x: 1450, y: G - 330, z: 1.3 }, ease(c.t, sixty, end(c))),
      set: <LaneSet frame={c.frame} socks={0} />,
      actors: (
        <>
          <LaneFlock lead={1000 + (c.t - sixty) * 260} dir={1} frame={c.frame} />
          <Moss x={900 + (c.t - sixty) * 260 + 300} y={G + 60} s={1} frame={c.frame} run={1} ears={1} />
        </>
      ),
      sepia: true,
    };
  },
  // "They went up the hill, and over it. Tam found them at dawn. The market had closed."
  hill: (c) => {
    const found = c.at("found", 3.0) - 0.2;
    const market = c.at("market", 5.3) - 0.1;
    if (c.t < found)
      return {
        cam: { x: 1700 - c.t * 260 + 200, y: HY(1500 - c.t * 260) - 240, z: 1.15 },
        set: <HillSet frame={c.frame} mood="dusk" />,
        actors: (
          <>
            <HillFlock lead={1900 - c.t * 260} frame={c.frame} />
            <Moss x={1960 - c.t * 260 + 60} y={HY(1960 - c.t * 260) + 30} s={0.9} frame={c.frame} run={1} ears={1} />
          </>
        ),
        sepia: true,
      };
    if (c.t < market)
      return {
        cam: lerpCam({ x: 640, y: HY(640) - 230, z: 1.45 }, { x: 640, y: HY(640) - 230, z: 1.7 }, ease(c.t, found, market)),
        set: <HillSet frame={c.frame} />,
        actors: (
          <>
            {[0, 1, 2, 3, 4].map((i) => <Sheep key={i} x={290 + i * 95} y={HY(290 + i * 95) + 12 * (i % 2)} s={0.8} frame={c.frame} seed={i} walk={0} flip={i % 2 === 1} />)}
            {tam(c, 800, { y: HY(800), flip: true, mood: "sad" })}
          </>
        ),
        warm: true,
        sepia: true,
      };
    return {
      cam: lerpCam({ x: GATE_X, y: G - 330, z: 1.5 }, { x: GATE_X, y: G - 330, z: 1.75 }, ease(c.t, market, end(c))),
      set: <BridgeSet frame={c.frame} gate={0} h={5} m={2} />,
      actors: null,
      sepia: true,
    };
  },
  // "She lost her best field. The lane went quiet, and stayed quiet."
  field: (c) => {
    const lane = c.at("lane", 2.4) - 0.1;
    if (c.t < lane)
      return {
        cam: lerpCam({ x: 960, y: HY(960) - 250, z: 1.35 }, { x: 960, y: HY(960) - 230, z: 1.6 }, ease(c.t, 0, lane)),
        set: <HillSet frame={c.frame} sold />,
        actors: tam(c, 740, { y: HY(740), mood: "sad", flip: false }),
        sepia: true,
      };
    const q = ease(c.t, lane, lane + 1.6);
    return {
      cam: lerpCam({ x: KX(0) + 30, y: SILL_Y - 40, z: 2.6 }, { x: KX(4) + 30, y: SILL_Y - 40, z: 2.6 }, q),
      set: <LaneSet frame={c.frame} socks={1} />,
      actors: null,
      sepia: true,
    };
  },
  // "I jammed the sock back on. Too late. They were climbing the hill, toward my kitchen."
  sock: (c) => {
    const late = c.at("late", 2.0) - 0.1;
    const hill = c.at("hill", 3.8) - 0.15;
    if (c.t < late) {
      const p = ease(c.t, 0.4, late - 0.3);
      return {
        cam: lerpCam({ x: 1000, y: G - 440, z: 1.7 }, { x: 1020, y: G - 450, z: 1.9 }, ease(c.t, 0, late)),
        set: <KitchenSet frame={c.frame} sock={p >= 1} steam={1} scream={1 - p} />,
        actors: (
          <>
            {pip(c, 880, { mood: "angry" })}
            {p < 1 ? <WoolSock x={SX - 220 + 300 * p} y={G - 560 - Math.sin(p * Math.PI) * 120} rot={-p * 200} s={0.8} /> : null}
          </>
        ),
        shake: 4 * (1 - p),
      };
    }
    if (c.t < hill)
      return {
        cam: lerpCam({ x: 1700, y: G - 420, z: 1.5 }, { x: 1700, y: G - 430, z: 1.65 }, ease(c.t, late, hill)),
        set: <KitchenSet frame={c.frame} sock steam={0.4} out={ease(c.t, late, hill + 0.5)} />,
        actors: pip(c, 1620, { mood: "shock", flip: false }),
      };
    return {
      cam: { x: 820 - (c.t - hill) * 70, y: HY(560) - 170, z: 1.0 },
      set: <HillSet frame={c.frame} />,
      actors: (
        <>
          <HillFlock lead={600 - (c.t - hill) * 70} frame={c.frame} />
          <Moss x={460 - (c.t - hill) * 70} y={HY(460 - (c.t - hill) * 70) + 30} s={0.9} frame={c.frame} run={1} ears={1} flip />
        </>
      ),
    };
  },
  // "The clock struck a quarter to five."
  quarter: (c) => {
    const struck = c.at("struck", 1.1);
    const m = 44 + ease(c.t, struck - 0.3, struck + 0.1);
    const bell = prog(c.t, struck, struck + 1.4);
    return {
      cam: lerpCam({ x: CLOCK.x - 70, y: CLOCK.y + 40, z: 2.7 }, { x: CLOCK.x - 70, y: CLOCK.y - 60, z: 2.1 }, ease(c.t, 0.2, end(c))),
      set: <BridgeSet frame={c.frame} h={4} m={m} bell={bell * (1 - bell)} />,
      actors: null,
      shake: c.t > struck ? 3 : 0,
      fx: <Bubble x={TOWER_X - 170} y={G - 1080} p={ease(c.t, struck, struck + 0.25)} text="DONG" />,
    };
  },
  // "I ran, waving my arms. They flowed round me like water round a stone."
  run: (c) => {
    const flowed = c.at("flowed", 2.6) - 0.2;
    const lead = 1200 - c.t * 190;
    const px = 1380 - Math.min(c.t, flowed) * 60;
    return {
      cam: lerpCam({ x: px - 40, y: HY(px) - 230, z: 1.45 }, { x: px - 50, y: HY(px) - 240, z: 1.7 }, ease(c.t, 0, end(c))),
      set: <HillSet frame={c.frame} />,
      actors: (
        <>
          <HillFlock lead={lead + 340} frame={c.frame} max={8} />
          {pip(c, px, { y: HY(px), mood: "shock", step: c.t < flowed ? c.frame / 6 : undefined, hold: "✉️", rot: Math.sin(c.frame * 0.9) * 6 })}
          <HillFlock lead={lead + 150} frame={c.frame} max={16} s={0.68} />
        </>
      ),
    };
  },
  // "So I climbed the bridge wall, and took the biggest breath of my life."
  wall: (c) => {
    const clim = c.at("climbed", 1.3);
    const breath = c.at("breath", 3.6) - 0.5;
    const up = ease(c.t, clim - 0.2, clim + 0.6);
    const py = G - 170 * up - Math.sin(up * Math.PI) * 60;
    const swell = ease(c.t, breath, breath + 1.4);
    if (c.t < breath)
      return {
        cam: lerpCam({ x: 1000, y: G - 300, z: 1.5 }, { x: 960, y: G - 380, z: 1.9 }, ease(c.t, 0, breath)),
        set: <BridgeSet frame={c.frame} flock={0.5} />,
        actors: pip(c, 1000, { y: py, flip: true, mood: "shock", step: c.t < clim - 0.2 ? c.frame / 6 : undefined }),
      };
    return {
      cam: lerpCam({ x: 980, y: WALL_TOP - 230, z: 2.4 }, { x: 980, y: WALL_TOP - 280, z: 2.7 }, ease(c.t, breath, end(c))),
      set: <BridgeSet frame={c.frame} flock={0.5} />,
      actors: pip(c, 1000, { y: WALL_TOP, flip: true, mood: "angry", s: 1.5 + 0.35 * swell }),
    };
  },
  // "MOSS!" I yelled.
  yell: (c) => {
    const moss = c.at("moss", 0.4);
    const p = ease(c.t, moss - 0.1, moss + 0.2);
    const rings = [0, 1, 2, 3].map((k) => (c.t - moss - k * 0.16) / 0.9).filter((v) => v > 0 && v < 1);
    return {
      cam: lerpCam({ x: 930, y: WALL_TOP - 230, z: 2.3 }, { x: 910, y: WALL_TOP - 240, z: 2.5 }, ease(c.t, 0, end(c))),
      set: <BridgeSet frame={c.frame} flock={0.55} />,
      actors: pip(c, 1040, { y: WALL_TOP, flip: true, mood: "angry", s: 1.8, talk: c.t > moss - 0.1 }),
      fx: (
        <>
          {rings.map((v, i) => <path key={i} d={`M${940 - v * 280},${WALL_TOP - 270 - v * 90} A${90 + v * 120},${90 + v * 120} 0 0 0 ${940 - v * 280},${WALL_TOP - 270 + v * 90 + 90}`} fill="none" stroke="#fff" strokeWidth={12} opacity={1 - v} strokeLinecap="round" />)}
          {p > 0 ? <text x={835} y={WALL_TOP - 470} fontSize={72 * Math.min(1, p * 1.3)} fontWeight={900} fill="#ffd23f" stroke={INK} strokeWidth={8} paintOrder="stroke" textAnchor="middle" fontFamily="Luckiest Guy" transform={`rotate(-8 835 ${WALL_TOP - 470})`}>MOSS!</text> : null}
        </>
      ),
      shake: c.t > moss ? 6 : 0,
    };
  },
  // "He stopped. He turned to the loudest thing in Yapton. Me."
  turn: (c) => {
    const turned = c.at("turned", 1.2);
    const me = c.at("me", 3.6) - 0.1;
    const fl = ease(c.t, turned - 0.1, turned + 0.25);
    if (c.t < me)
      return {
        cam: lerpCam({ x: 800, y: HY(800) - 180, z: 2.4 }, { x: 800, y: HY(800) - 180, z: 2.9 }, ease(c.t, 0, me)),
        set: <HillSet frame={c.frame} />,
        actors: (
          <g transform="translate(800 0)">
            <g transform={`scale(${-1 + 2 * fl} 1)`}>
              <Moss x={0} y={HY(800) + 20} s={1.1} frame={c.frame} ears={ease(c.t, 0.5, 1.0)} />
            </g>
          </g>
        ),
        fx: [0, 1, 2].map((k) => {
          const p = (c.t - 0.5 - k * 0.2) / 0.8;
          return p > 0 && p < 1 ? <path key={k} d={`M${1300 - p * 380},${HY(800) - 330} a${50 + p * 90},${90 + p * 100} 0 0 0 0,${140}`} fill="none" stroke="#fff" strokeWidth={9} opacity={1 - p} strokeLinecap="round" /> : null;
        }),
      };
    return {
      cam: lerpCam({ x: 1000, y: pipFace(c) - 170, z: 2.8 }, { x: 1000, y: pipFace(c) - 170, z: 3.1 }, ease(c.t, me, end(c))),
      set: <BridgeSet frame={c.frame} flock={0.55} />,
      actors: pip(c, 1000, { y: WALL_TOP, flip: true, mood: "happy", s: 1.5 }),
    };
  },
  // "They poured over the bridge, through the gate, as the bell struck five."
  gate: (c) => {
    const five = c.at("five", 4.0) - 0.1;
    if (c.t < five) {
      const lead = 250 + c.t * 760;
      return {
        cam: { x: Math.min(1650, lead - 150), y: G - 300, z: 1.05 },
        set: <BridgeSet frame={c.frame} h={4} m={57} />,
        actors: (
          <>
            <LaneFlock lead={lead} dir={1} frame={c.frame} s={0.9} />
            <Moss x={lead + 170} y={G + 30} s={0.95} frame={c.frame} run={1} ears={1} />
          </>
        ),
      };
    }
    const bell = prog(c.t, five, five + 1.4);
    return {
      cam: lerpCam({ x: CLOCK.x - 60, y: CLOCK.y - 40, z: 2.4 }, { x: CLOCK.x - 60, y: CLOCK.y - 100, z: 2.0 }, ease(c.t, five, end(c))),
      set: <BridgeSet frame={c.frame} h={5} m={0} bell={bell * (1 - bell)} />,
      actors: null,
      shake: 3,
      fx: <Bubble x={TOWER_X - 170} y={G - 1080} p={ease(c.t, five, five + 0.2)} text="DONG" />,
    };
  },
  // "Tam shut the gate. "Not a word, Pip," she said."
  shut: (c) => {
    const not = c.at("not", 1.7) - 0.1;
    const said = c.at("said", 3.2) - 0.1;
    const gp = ease(c.t, 0.2, 1.3);
    if (c.t < not)
      return {
        cam: lerpCam({ x: GATE_X - 40, y: G - 330, z: 1.5 }, { x: GATE_X - 40, y: G - 330, z: 1.8 }, ease(c.t, 0, not)),
        set: <BridgeSet frame={c.frame} gate={1 - gp} h={5} m={0} />,
        actors: tam(c, GATE_X - 330 + gp * 130, { mood: "angry", step: c.t < 1.4 ? c.frame / 8 : undefined }),
      };
    if (c.t < said)
      return {
        cam: lerpCam({ x: GATE_X - 200, y: pipFace(c) + 20, z: 2.5 }, { x: GATE_X - 200, y: pipFace(c) + 20, z: 2.9 }, ease(c.t, not, said)),
        set: <BridgeSet frame={c.frame} gate={0} h={5} m={0} />,
        actors: tam(c, GATE_X - 200, { mood: "angry", talk: true, flip: true, hold: "🤫" }),
      };
    return {
      cam: lerpCam({ x: 1000, y: WALL_TOP - 230, z: 2.5 }, { x: 1000, y: WALL_TOP - 230, z: 2.9 }, ease(c.t, said, end(c))),
      set: <BridgeSet frame={c.frame} gate={0} h={5} m={0} />,
      actors: pip(c, 1000, { y: WALL_TOP, mood: "sad", hold: "🧦" }),
    };
  },
  // "So now I drink my tea cold, because..." (loops to the first line)
  end: (c) => {
    const bec = c.at("because", 2.6) - 0.1;
    if (c.t < bec)
      return {
        cam: lerpCam({ x: 1000, y: pipFace(c) + 20, z: 1.7 }, { x: 1010, y: pipFace(c) + 20, z: 2.0 }, ease(c.t, 0, bec)),
        set: <KitchenSet frame={c.frame} sock steam={0.5} />,
        actors: pip(c, 880, { mood: "smug", hold: "🧋", talk: true }),
      };
    return {
      cam: lerpCam({ x: KC.x + 20, y: KC.y, z: 3.4 }, kettleClose(5.2), ease(c.t, bec, end(c))),
      set: <LaneSet frame={c.frame} />,
      actors: null,
    };
  },
};

const tamX = 1520;
// People that are not Pip or Tam, with the standard options.
function who2(c: Ctx, id: string, x: number, o: WhoOptions = {}) {
  return person(c, id, x, o.y ?? G, o);
}

export const film: Film = {
  shots,
  beats: [
    { scene: "rule", word: "kettle", sound: "pop", volume: 0.3 },
    { scene: "pip", word: "sock", sound: "pop", volume: 0.35 },
    { scene: "boil", word: "pulled", sound: "pop", volume: 0.6 },
    { scene: "boil", word: "wheeee", sound: "trainWhistle", volume: 0.3 },
    { scene: "spin", word: "spun", sound: "swish", volume: 0.5 },
    { scene: "clock", word: "ran", sound: "swish", volume: 0.4 },
    { scene: "clock", word: "five", sound: "tick", volume: 0.5 },
    { scene: "boy", word: "whistled", sound: "swish", volume: 0.3 },
    { scene: "hill", word: "closed", sound: "thud", volume: 0.5 },
    { scene: "sock", word: "late", sound: "thud", volume: 0.4 },
    { scene: "quarter", word: "struck", sound: "ding", volume: 0.7 },
    { scene: "wall", word: "climbed", sound: "thud", volume: 0.4 },
    { scene: "yell", word: "moss", sound: "vineBoom", volume: 0.3 },
    { scene: "turn", word: "turned", sound: "swish", volume: 0.4 },
    { scene: "gate", word: "poured", sound: "whoosh", volume: 0.4 },
    { scene: "gate", word: "five", sound: "ding", volume: 0.8 },
    { scene: "shut", word: "shut", sound: "thud", volume: 0.6 },
  ],
};

void interpolate;
void random;
void characterHeight;
