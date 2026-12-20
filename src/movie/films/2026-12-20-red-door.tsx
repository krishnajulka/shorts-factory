import React from "react";
import { interpolate, random } from "remotion";
import { Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND, Sky } from "../sets";

// Places and props for "The Red Door at School".
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const lin = (t: number, a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], clamp);

const DX = 1200; // the red door (outside), centre
const DW = 260;
const DH = 440;
const GWX = 860; // the one window that glows
const RDX = 2060; // the red door seen from inside
const NX = 1180; // the nest on the table
const LAMP_Y = G - 760;
const SCARF = ["#e63946", "#f4a261", "#ffd23f", "#2a9d8f", "#4ea8de", "#9b5de5", "#f15bb5", "#8ac926", "#ff7f50", "#5e60ce", "#06d6a0", "#ef476f"];

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const lund = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "lund", x, { hat: "👒", ...o });

// ------------------------------------------------------------ outside: the school front

const Snowfall: React.FC<{ frame: number; amount?: number }> = ({ frame, amount = 1 }) => (
  <g fill="#fff" opacity={0.85 * amount}>
    {Array.from({ length: 90 }).map((_, i) => (
      <circle key={i} cx={random(`sf${i}`) * 3000 - 300 + Math.sin(frame / 22 + i) * 26} cy={((random(`sg${i}`) * 1800 + frame * (3 + (i % 4))) % 1800) - 120} r={5 + (i % 4) * 2.5} />
    ))}
  </g>
);

const WINDOWS = [520, GWX, 1560, 1880];
type SchoolProps = { frame: number; glow?: number; door?: number; pulse?: number; count?: number };
const School: React.FC<SchoolProps> = ({ frame, glow = 1, door = 0, pulse = 1, count }) => {
  const flick = glow * (0.85 + 0.15 * Math.sin(frame / 5)) * pulse;
  const w = DW * Math.cos(door * 1.05);
  return (
    <>
      <Sky mood="day" frame={frame} />
      <rect x={-400} y={-400} width={3200} height={2800} fill="#dce8f5" opacity={0.42} />
      <Cobbles mood="day" />
      <rect x={-400} y={G - 36} width={3200} height={900} fill="#f4f8ff" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <ellipse key={i} cx={i * 420 - 80} cy={G + 60 + (i % 3) * 110} rx={220} ry={34} fill="#dfe9f7" />)}
      {/* the school */}
      <polygon points={`150,${G - 1090} 1200,${G - 1420} 2250,${G - 1090}`} fill="#8b5a3c" stroke={INK} strokeWidth={9} />
      <path d={`M240,${G - 1100} Q1200,${G - 1360} 2160,${G - 1100} L2160,${G - 1060} Q1200,${G - 1310} 240,${G - 1060} Z`} fill="#f4f8ff" />
      <rect x={200} y={G - 1090} width={2000} height={1070} fill="#d9a066" stroke={INK} strokeWidth={9} />
      {Array.from({ length: 9 }).map((_, r) => Array.from({ length: 20 }).map((__, k) => <rect key={`${r}-${k}`} x={210 + k * 100 + (r % 2) * 50} y={G - 1070 + r * 118} width={92} height={42} rx={4} fill={(r + k) % 3 ? "#c98d52" : "#d9a066"} opacity={0.5} />))}
      <rect x={1000} y={G - 1250} width={400} height={110} rx={10} fill="#fff8e7" stroke={INK} strokeWidth={8} />
      <text x={1200} y={G - 1170} fontSize={72} fontWeight={900} textAnchor="middle" fill="#7a3e2b" fontFamily="Montserrat">
        SCHOOL
      </text>
      {/* windows: frosted, except the glowing one */}
      {WINDOWS.map((x) => {
        const lit = x === GWX;
        return (
          <g key={x}>
            <rect x={x - 105} y={G - 700} width={210} height={250} rx={10} fill={lit ? "#ff9a7a" : "#cfe3f2"} stroke={INK} strokeWidth={9} />
            {lit ? <rect x={x - 105} y={G - 700} width={210} height={250} rx={10} fill="#ff5a3c" opacity={0.55 * flick} /> : null}
            <path d={`M${x},${G - 700} v250 M${x - 105},${G - 575} h210`} stroke={INK} strokeWidth={7} />
            {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${x - 95 + i * 36},${G - 456} l${6 + (i % 3) * 8},-${34 + (i % 4) * 14} l8,${20}`} fill="none" stroke={lit ? "#ffe0c8" : "#fff"} strokeWidth={5} opacity={lit ? 0.45 : 0.9} />)}
            <rect x={x - 120} y={G - 452} width={240} height={26} rx={6} fill="#8a4b2f" stroke={INK} strokeWidth={6} />
            <rect x={x - 118} y={G - 470} width={236} height={22} rx={10} fill="#fff" />
          </g>
        );
      })}
      {glow > 0 ? <ellipse cx={GWX} cy={G - 520} rx={330} ry={300} fill="#ff6a3c" opacity={0.15 * flick} /> : null}
      {/* the notice: how many days */}
      <g transform={`translate(1450 ${G - 640})`}>
        <rect x={-95} y={-90} width={190} height={180} rx={8} fill="#fffbe8" stroke={INK} strokeWidth={7} transform="rotate(-2)" />
        <text x={0} y={-30} fontSize={44} fontWeight={900} textAnchor="middle" fill="#c0392b" fontFamily="Montserrat">
          DAY
        </text>
        <text x={0} y={52} fontSize={92} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">
          {count ?? 21}
        </text>
      </g>
      {/* steps and the red door */}
      <rect x={DX - 210} y={G - 40} width={420} height={44} fill="#e9eef6" stroke={INK} strokeWidth={7} />
      <rect x={DX - DW / 2 - 24} y={G - DH - 28} width={DW + 48} height={DH + 28} rx={22} fill="#7a4a2d" stroke={INK} strokeWidth={9} />
      <rect x={DX - DW / 2} y={G - DH} width={DW} height={DH - 40} fill="#3b1620" />
      {door > 0 ? <rect x={DX - DW / 2} y={G - DH} width={DW} height={DH - 40} fill="#ff6a3c" opacity={0.55 * door} /> : null}
      <g>
        <rect x={DX - DW / 2} y={G - DH} width={w} height={DH - 40} fill="#d62839" stroke={INK} strokeWidth={9} />
        <rect x={DX - DW / 2 + w * 0.15} y={G - DH + 40} width={w * 0.7} height={130} rx={8} fill="#b81f2e" stroke={INK} strokeWidth={5} />
        <rect x={DX - DW / 2 + w * 0.15} y={G - DH + 200} width={w * 0.7} height={150} rx={8} fill="#b81f2e" stroke={INK} strokeWidth={5} />
        <circle cx={DX - DW / 2 + w - 32 * Math.cos(door * 1.05)} cy={G - 215} r={14} fill="#ffd23f" stroke={INK} strokeWidth={5} />
      </g>
      {/* red light spilling under the door */}
      {glow > 0 ? <ellipse cx={DX} cy={G + 8} rx={230} ry={46} fill="#ff4a2a" opacity={0.5 * flick} /> : null}
      {glow > 0 ? <rect x={DX - DW / 2 + 6} y={G - 14} width={DW - 12} height={10} fill="#ff8a5c" opacity={flick} /> : null}
      <path d={`M${DX - 100},${G + 20} q100,60 200,0`} fill="none" stroke="#ff7a4a" strokeWidth={9} opacity={0.35 * flick} />
    </>
  );
};

// ------------------------------------------------------------ inside: the incubator room

type RoomProps = {
  frame: number;
  lamp?: number; // 0 off .. 1 on
  fall?: number; // 0 hanging .. 1 on the floor
  swing?: number; // degrees
  temp?: number; // 0..1 thermometer
  wrap?: (i: number) => number; // 0..1 scarf on egg i
  door?: number; // 0 shut .. 1 wide
  cold?: number; // 0..1 blue wash
  hideEggs?: boolean;
  count?: number;
};

const Egg: React.FC<{ x: number; y: number; s?: number; wrap?: number; color?: string; crack?: number; chill?: number }> = ({ x, y, s = 1, wrap = 0, color = "#fbefd5", crack = 0, chill = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx={35} ry={46} fill={chill > 0 ? "#dcebf7" : color} stroke={INK} strokeWidth={5} />
    {[[-12, -18], [10, -26], [-4, 6], [14, 0], [-16, 20], [6, 24], [2, -6]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={3.2} fill="#8a5a3c" />)}
    {crack > 0 ? <path d="M-24,-26 l10,12 l8,-14 l10,14 l8,-12 l8,10" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
    {wrap > 0 ? (
      <g transform={`scale(${0.4 + 0.75 * wrap})`} opacity={Math.min(1, wrap * 2)}>
        <ellipse rx={50} ry={60} fill={SCARF[Math.floor(x) % 12]} stroke={INK} strokeWidth={5} />
        <path d="M-46,-22 q46,26 92,0 M-50,10 q50,28 100,0" fill="none" stroke="#fff" strokeWidth={7} opacity={0.6} />
      </g>
    ) : null}
  </g>
);

const eggPos = (i: number) => (i < 6 ? { x: NX + (i - 2.5) * 80, y: G - 392 } : { x: NX + (i - 8.5) * 80 + 40 - 40 + 0, y: G - 346 });

const Hen: React.FC = () => (
  <g transform={`translate(740 ${G - 860})`}>
    <rect x={-100} y={-120} width={200} height={240} fill="#6e4426" stroke={INK} strokeWidth={8} />
    <rect x={-80} y={-100} width={160} height={200} fill="#f6e7c4" />
    <ellipse cx={0} cy={22} rx={58} ry={46} fill="#9a6a3c" stroke={INK} strokeWidth={4} />
    <circle cx={42} cy={-34} r={24} fill="#9a6a3c" stroke={INK} strokeWidth={4} />
    <path d="M30,-56 q10,-26 20,-8 q10,-22 18,2" fill="#d62839" stroke={INK} strokeWidth={4} />
    <polygon points="64,-34 86,-28 64,-22" fill="#ffd23f" stroke={INK} strokeWidth={3} />
    <circle cx={46} cy={-38} r={4} fill={INK} />
    {[[-24, 8], [-6, 28], [14, 4], [-30, 34], [26, 26], [0, 0], [-14, -6]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#f6e7c4" />)}
    <path d="M-20,66 v22 M10,66 v22" stroke={INK} strokeWidth={6} />
  </g>
);

const Thermo: React.FC<{ temp: number; frame: number }> = ({ temp, frame }) => {
  const H = 640;
  const top = G - 1120;
  const level = H * (0.1 + 0.82 * temp);
  const danger = temp < 0.5;
  return (
    <g transform={`translate(400 ${top})`}>
      <rect x={-52} y={-30} width={104} height={H + 120} rx={30} fill="#fff8e7" stroke={INK} strokeWidth={8} />
      <rect x={-18} y={0} width={36} height={H} rx={18} fill="#e9e9ef" stroke={INK} strokeWidth={5} />
      <rect x={-18} y={H * 0.62} width={36} height={H * 0.38} rx={14} fill="#bcd7ff" opacity={0.8} />
      <rect x={-12} y={H - level} width={24} height={level} rx={10} fill={danger ? "#e63946" : "#ff7a3c"} />
      <circle cx={0} cy={H + 30} r={48} fill={danger ? "#e63946" : "#ff7a3c"} stroke={INK} strokeWidth={7} />
      {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={20} y1={i * (H / 9)} x2={i % 2 ? 36 : 44} y2={i * (H / 9)} stroke={INK} strokeWidth={4} />)}
      <line x1={-56} y1={H * 0.62} x2={56} y2={H * 0.62} stroke="#3a7bd5" strokeWidth={7} strokeDasharray="14 8" />
      <text x={0} y={H + 130} fontSize={40} fontWeight={900} textAnchor="middle" fill="#3a7bd5" fontFamily="Montserrat" opacity={danger ? 0.7 + 0.3 * Math.sin(frame / 3) : 0.8}>
        COLD
      </text>
    </g>
  );
};

const LampShape: React.FC<{ on: number; frame: number }> = ({ on, frame }) => (
  <g>
    {on > 0 ? <circle cx={0} cy={140} r={420} fill="#ff5a3c" opacity={0.16 * on + 0.03 * Math.sin(frame / 6)} /> : null}
    {on > 0 ? <circle cx={0} cy={140} r={230} fill="#ff7a4a" opacity={0.2 * on} /> : null}
    <path d="M-78,40 L78,40 L42,-34 L-42,-34 Z" fill="#cfd5dc" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-14} y={-60} width={28} height={30} fill="#7d8791" stroke={INK} strokeWidth={5} />
    <path d="M-18,40 q-14,40 18,52 q32,-12 18,-52 Z" fill={on > 0 ? "#ff8a5c" : "#b9a79c"} stroke={INK} strokeWidth={6} />
    {on > 0 ? <circle cx={0} cy={72} r={20} fill="#ffe0a8" opacity={on} /> : null}
  </g>
);

const Room: React.FC<RoomProps> = ({ frame, lamp = 1, fall = 0, swing = 0, temp = 0.85, wrap = () => 0, door = 0, cold = 0, hideEggs, count }) => {
  const LX = NX + 450 * fall;
  const LY = LAMP_Y + (G - 120 - LAMP_Y) * fall * fall;
  const dw = 260 * Math.cos(door * 1.2);
  return (
    <>
      <rect x={-400} y={-400} width={3200} height={G + 400} fill="#f3e2c4" />
      {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={-300 + i * 190} y={-400} width={8} height={G + 400} fill="#e6d1aa" />)}
      <rect x={-400} y={G - 330} width={3200} height={330} fill="#c99a6a" stroke={INK} strokeWidth={6} />
      <rect x={-400} y={G} width={3200} height={900} fill="#8a5a3a" />
      {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={-400} y1={G + 30 + i * 90} x2={3000} y2={G + 30 + i * 90} stroke={INK} strokeWidth={4} opacity={0.2} />)}
      <Hen />
      <Thermo temp={temp} frame={frame} />
      {/* a paper tally on the wall */}
      <g transform={`translate(1700 ${G - 900})`}>
        <rect x={-90} y={-70} width={180} height={140} rx={6} fill="#fffbe8" stroke={INK} strokeWidth={6} />
        <text x={0} y={-14} fontSize={36} fontWeight={900} textAnchor="middle" fill="#c0392b" fontFamily="Montserrat">DAY</text>
        <text x={0} y={50} fontSize={64} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">{count ?? 21}</text>
      </g>
      {/* the red door from inside */}
      <g>
        <rect x={RDX - 150} y={G - 480} width={300} height={480} fill="#7a4a2d" stroke={INK} strokeWidth={9} />
        <rect x={RDX - 130} y={G - 460} width={260} height={460} fill="#dfeeff" />
        {door > 0 ? <rect x={RDX - 130} y={G - 460} width={260} height={460} fill="#fff" opacity={0.55 * door} /> : null}
        <rect x={RDX + 130 - dw} y={G - 460} width={dw} height={460} fill="#d62839" stroke={INK} strokeWidth={9} />
        <rect x={RDX + 130 - dw + dw * 0.18} y={G - 400} width={dw * 0.64} height={150} rx={8} fill="#b81f2e" stroke={INK} strokeWidth={5} />
      </g>
      {/* the table and the nest */}
      <g>
        <rect x={820} y={G - 300} width={720} height={44} rx={8} fill="#a8683a" stroke={INK} strokeWidth={8} />
        {[860, 1480].map((x) => <rect key={x} x={x - 20} y={G - 258} width={40} height={258} fill="#8a4b2f" stroke={INK} strokeWidth={7} />)}
        <rect x={840} y={G - 258} width={680} height={36} fill="#8a4b2f" stroke={INK} strokeWidth={5} />
        <ellipse cx={NX} cy={G - 322} rx={330} ry={56} fill="#e9c46a" stroke={INK} strokeWidth={6} />
        {!hideEggs ? Array.from({ length: 12 }).map((_, i) => { const p = eggPos(i); return <Egg key={i} x={p.x} y={p.y} wrap={wrap(i)} chill={cold} />; }) : null}
        <path d={`M${NX - 320},${G - 318} q40,30 80,0 q40,30 80,0 q40,30 80,0 q40,30 80,0 q40,30 80,0 q40,30 80,0 q40,30 80,0 q40,30 80,0`} fill="none" stroke="#d9a93c" strokeWidth={9} strokeLinecap="round" />
      </g>
      {/* the lamp on its cord */}
      <g>
        <path d={`M${NX},-400 L${LX},${LY - 70}`} stroke={INK} strokeWidth={6} fill="none" />
        <g transform={`translate(${LX} ${LY}) rotate(${swing + fall * 70})`}>
          <LampShape on={lamp} frame={frame} />
        </g>
      </g>
      {lamp < 1 ? <rect x={-400} y={-400} width={3200} height={2600} fill="#120a28" opacity={0.5 * (1 - lamp)} /> : null}
      {cold > 0 ? <rect x={-400} y={-400} width={3200} height={2600} fill="#a9c8ff" opacity={0.32 * cold} /> : null}
    </>
  );
};

// ------------------------------------------------------------ props

const Bag: React.FC<{ open?: number; n?: number; frame?: number; flap?: number }> = ({ open = 0, n = 0, frame = 0, flap = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const a = ((i - (n - 1) / 2) / 6) * 0.55;
      return (
        <g key={i} transform={`translate(${Math.sin(a) * 110 * open} ${-30 - Math.cos(a) * 80 * open}) rotate(${a * 57 + Math.sin(frame / 8 + i) * 3})`}>
          <rect x={-22} y={-110} width={44} height={150} rx={14} fill={SCARF[i]} stroke={INK} strokeWidth={5} />
          <path d="M-22,-70 h44 M-22,-30 h44" stroke="#fff" strokeWidth={6} opacity={0.6} />
          <path d="M-14,-110 l-4,-26 M0,-110 l0,-30 M14,-110 l4,-26" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    })}
    <rect x={-120} y={-40} width={240} height={190} rx={26} fill="#9a5b30" stroke={INK} strokeWidth={8} />
    <path d={`M-120,${-40 + flap * 20} Q0,${40 + flap * 36} 120,${-40 + flap * 20}`} fill="#8a4b2f" stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={50} r={14} fill="#ffd23f" stroke={INK} strokeWidth={5} />
  </g>
);

const Sign: React.FC = () => (
  <g transform={`translate(1500 ${G})`}>
    <rect x={-14} y={-560} width={28} height={560} fill="#7a4a2d" stroke={INK} strokeWidth={6} />
    <polygon points="-250,-560 140,-560 230,-490 140,-420 -250,-420" fill="#fff8e7" stroke={INK} strokeWidth={8} />
    <text x={-20} y={-478} fontSize={64} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">
      MARLOW 40
    </text>
  </g>
);

const Bicycle: React.FC<{ x: number; y?: number; rot?: number }> = ({ x, y = G, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {[-90, 90].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={-72} r={72} fill="none" stroke={INK} strokeWidth={12} />
        <circle cx={wx} cy={-72} r={6} fill={INK} />
      </g>
    ))}
    <path d="M-90,-72 L-20,-150 L60,-150 L90,-72 M-20,-150 L10,-72 L-90,-72 M60,-150 L50,-196 L80,-200" fill="none" stroke="#3a7bd5" strokeWidth={11} strokeLinejoin="round" />
    <rect x={-40} y={-170} width={64} height={18} rx={8} fill={INK} />
  </g>
);

// a fence post with a drift of snow, for the road
const Road: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Sky mood="day" frame={frame} />
    <rect x={-400} y={-400} width={3200} height={2800} fill="#dce8f5" opacity={0.42} />
    <rect x={-400} y={G - 300} width={3200} height={1400} fill="#f1f6ff" />
    <path d={`M-400,${G - 300} Q500,${G - 420} 1300,${G - 330} T2900,${G - 360}`} fill="none" stroke="#c9d6ea" strokeWidth={10} />
    <rect x={-400} y={G - 30} width={3200} height={240} fill="#d9d2c4" stroke="#bdb5a4" strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={i * 400 - 150} y={G - 150} width={22} height={150} fill="#7a4a2d" stroke={INK} strokeWidth={5} />)}
    <Snowfall frame={frame} amount={0.8} />
  </>
);

const Wisps: React.FC<{ frame: number; amount: number; x0?: number }> = ({ frame, amount, x0 = 2000 }) => (
  <g>
    {Array.from({ length: 9 }).map((_, i) => {
      const p = ((frame * (0.016 + (i % 3) * 0.004) + i * 0.13) % 1) * amount;
      return <ellipse key={i} cx={x0 - p * 1100} cy={G - 120 - (i % 4) * 60 + Math.sin(frame / 12 + i) * 16} rx={120 + p * 60} ry={36} fill="#e8f2ff" opacity={0.7 * (1 - p) * Math.min(1, amount * 2)} />;
    })}
  </g>
);

// ------------------------------------------------------------ the shots

const winClose = (z: number, dy = 0): Cam => ({ x: GWX, y: G - 520 + dy, z });
const glowFlash = (c: Ctx) => 0.9 + 0.1 * Math.sin(c.frame / 4);

const shots: Film["shots"] = {
  // "Nobody here may open the red door at school. Yesterday, I opened it."
  rule: (c) => {
    const yes = c.at("yesterday", 2.9);
    if (c.t < yes)
      return {
        cam: lerpCam(winClose(3.6), { x: 1180, y: G - 640, z: 0.98 }, ease(c.t, 0.4, yes - 0.1)),
        set: <School frame={c.frame} pulse={glowFlash(c)} />,
        actors: pip(c, 1680, { mood: "happy", hold: "✉️" }),
        fx: <Snowfall frame={c.frame} />,
      };
    return {
      cam: lerpCam({ x: 1410, y: pipFace(c), z: 2.5 }, { x: 1410, y: pipFace(c), z: 3.1 }, ease(c.t, yes, end(c))),
      set: <School frame={c.frame} />,
      actors: pip(c, 1500, { mood: "sad", talk: c.t < c.dur }),
      fx: <Snowfall frame={c.frame} />,
    };
  },
  // "A lamp glows behind it. Twenty-one days."
  lamp: (c) => {
    const tw = c.at("twenty-one", 1.9) - 0.1;
    if (c.t < tw)
      return {
        cam: lerpCam({ x: DX, y: G - 60, z: 2.5 }, { x: DX, y: G - 130, z: 2.9 }, ease(c.t, 0, tw)),
        set: <School frame={c.frame} pulse={glowFlash(c)} />,
        actors: null,
        fx: <Snowfall frame={c.frame} />,
      };
    const n = Math.max(1, Math.min(21, Math.ceil(lin(c.t, tw, end(c) - 0.1, 1, 21))));
    return {
      cam: lerpCam({ x: 1450, y: G - 640, z: 2.6 }, { x: 1450, y: G - 640, z: 3.1 }, ease(c.t, tw, end(c))),
      set: <School frame={c.frame} count={n} />,
      actors: null,
      fx: <Snowfall frame={c.frame} />,
    };
  },
  // "I'm Pip, the mailman. I asked Mrs. Lund why. "Deliver your twelve scarves," she said." + Yap! Yap! YAP!
  pip: (c) => {
    const ask = c.at("asked", 1.4);
    const she = c.at("deliver", 2.8) - 0.2;
    const twelve = c.at("twelve", 3.7) - 0.1;
    const bag = (x: number) => (
      <g transform={`translate(${x} ${G - 150}) scale(0.75)`}>
        <Bag open={1} n={12} frame={c.frame} />
      </g>
    );
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 900, y: pipFace(c), z: 3 }, { x: 900, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <School frame={c.frame} />,
        actors: pip(c, 900, { mood: "happy", talk: true }),
        shake: 5,
        fx: <Snowfall frame={c.frame} />,
      };
    if (c.t < ask)
      return {
        cam: lerpCam({ x: 900, y: G - 310, z: 1.9 }, { x: 900, y: G - 310, z: 2.2 }, ease(c.t, 0, ask)),
        set: <School frame={c.frame} />,
        actors: (
          <>
            {bag(780)}
            {pip(c, 900, { mood: "smug", talk: true })}
          </>
        ),
        fx: <Snowfall frame={c.frame} />,
      };
    if (c.t < she)
      return {
        cam: lerpCam({ x: 1060, y: G - 300, z: 1.5 }, { x: 1060, y: G - 300, z: 1.7 }, ease(c.t, ask, she)),
        set: <School frame={c.frame} />,
        actors: (
          <>
            {bag(780)}
            {pip(c, 900, { mood: "happy" })}
            {lund(c, 1260, { flip: true, mood: "angry" })}
          </>
        ),
        fx: <Snowfall frame={c.frame} />,
      };
    if (c.t < twelve)
      return {
        cam: lerpCam({ x: 1260, y: pipFace(c), z: 2.5 }, { x: 1260, y: pipFace(c), z: 2.9 }, ease(c.t, she, twelve)),
        set: <School frame={c.frame} />,
        actors: lund(c, 1260, { flip: true, mood: "smug", talk: true }),
        fx: <Snowfall frame={c.frame} />,
      };
    return {
      cam: lerpCam({ x: 790, y: G - 190, z: 2.4 }, { x: 790, y: G - 200, z: 2.9 }, ease(c.t, twelve, end(c))),
      set: <School frame={c.frame} />,
      actors: (
        <>
          <g transform={`translate(790 ${G - 150}) scale(1.1)`}>
            <Bag open={ease(c.t, twelve, twelve + 0.5)} n={12} frame={c.frame} />
          </g>
          {pip(c, 520, { mood: "sad" })}
        </>
      ),
      fx: <Snowfall frame={c.frame} />,
    };
  },
  // "So I peeked. One peek. My mailbag hit the lamp. Crash."
  peek: (c) => {
    const my = c.at("my", 2.3) - 0.1;
    const hit = c.at("hit", 3.1);
    const crash = c.at("crash", 3.7);
    if (c.t < my) {
      const open = lin(c.t, 0.5, 1.1, 0, 0.5);
      return {
        cam: lerpCam({ x: DX + 120, y: G - 300, z: 1.9 }, { x: DX + 60, y: G - 270, z: 2.5 }, ease(c.t, 0, my)),
        set: <School frame={c.frame} door={open} />,
        actors: pip(c, DX + 300, { flip: true, mood: c.t > 1.2 ? "happy" : "smug" }),
        fx: <Snowfall frame={c.frame} />,
      };
    }
    const u = ease(c.t, my + 0.3, hit);
    const bx = 1440 + (1250 - 1440) * u;
    const by = G - 250 + (G - 735 - (G - 250)) * u;
    const f = ease(c.t, crash - 0.15, crash + 0.7);
    const sw = c.t > hit ? Math.sin((c.t - hit) * 11) * 22 * Math.exp(-(c.t - hit) * 1.2) : 0;
    const flying = c.t < crash + 0.25;
    return {
      cam: lerpCam({ x: 1380, y: G - 520, z: 1.45 }, { x: 1330, y: G - 540, z: 1.6 }, ease(c.t, my, end(c))),
      set: <Room frame={c.frame} lamp={c.t < crash ? 1 : 0.15} fall={f} swing={sw} temp={c.t < crash ? 0.85 : lin(c.t, crash, end(c), 0.85, 0.8)} />,
      actors: (
        <>
          {flying ? <line x1={1480} y1={G - 340} x2={bx} y2={by - 20} stroke={INK} strokeWidth={8} strokeLinecap="round" /> : null}
          {flying ? (
            <g transform={`translate(${bx} ${by}) rotate(${-30 + 90 * u}) scale(0.8)`}>
              <Bag />
            </g>
          ) : null}
          {pip(c, 1560, { flip: true, mood: c.t > hit ? "shock" : "happy" })}
        </>
      ),
      shake: c.t > crash && c.t < crash + 0.35 ? 9 : 0,
    };
  },
  // "Mrs. Lund grabbed her bicycle. "A bulb from Marlow. Forty minutes.""
  bike: (c) => {
    const bulb = c.at("bulb", 2.2) - 0.15;
    const forty = c.at("forty", 3.4) - 0.1;
    if (c.t < bulb) {
      const x = lin(c.t, 0.2, 0.9, 1100, 1560);
      return {
        cam: lerpCam({ x: 1350, y: G - 330, z: 1.35 }, { x: 1520, y: G - 330, z: 1.7 }, ease(c.t, 0, bulb)),
        set: <School frame={c.frame} door={0.4} pulse={0.3} glow={0.3} />,
        actors: (
          <>
            <Bicycle x={1680} rot={c.t > 0.9 ? Math.sin(c.frame / 2) * 2 : 0} />
            {lund(c, x, { mood: "shock", step: c.t < 0.9 ? c.frame / 6 : undefined })}
          </>
        ),
        fx: <Snowfall frame={c.frame} />,
      };
    }
    if (c.t < forty)
      return {
        cam: lerpCam({ x: 1500, y: G - 420, z: 1.6 }, { x: 1500, y: G - 440, z: 1.9 }, ease(c.t, bulb, forty)),
        set: <Road frame={c.frame} />,
        actors: <Sign />,
      };
    return {
      cam: lerpCam({ x: 1500, y: G - 470, z: 1.9 }, { x: 1500, y: G - 480, z: 2.5 }, ease(c.t, forty, end(c))),
      set: <Road frame={c.frame} />,
      actors: <Sign />,
      shake: c.t < forty + 0.2 ? 4 : 0,
    };
  },
  // "She looked at the eggs. "They've got twenty.""
  twenty: (c) => {
    const tw = c.at("twenty", 2.1) - 0.15;
    const left = c.at("twenty", 2.1) + 0.5;
    if (c.t < tw)
      return {
        cam: lerpCam({ x: 1350, y: G - 420, z: 1.5 }, { x: 1250, y: G - 400, z: 2.1 }, ease(c.t, 0, tw)),
        set: <Room frame={c.frame} lamp={0.15} fall={1} temp={lin(c.t, 0, tw, 0.8, 0.7)} />,
        actors: (
          <>
            {lund(c, 1620, { flip: true, mood: "shock" })}
            {pip(c, 1840, { flip: true, mood: "sad" })}
          </>
        ),
      };
    const mins = Math.max(0, Math.round(lin(c.t, tw, end(c), 20, 18)));
    return {
      cam: lerpCam({ x: 600, y: G - 880, z: 1.5 }, { x: 560, y: G - 860, z: 1.9 }, ease(c.t, tw, end(c))),
      set: <Room frame={c.frame} lamp={0.15} fall={1} temp={lin(c.t, tw, end(c), 0.7, 0.62)} />,
      actors: (
        <text x={620} y={G - 1200} fontSize={150} fontWeight={900} fill="#e63946" stroke={INK} strokeWidth={6} paintOrder="stroke" fontFamily="Montserrat" transform={`translate(${left > 0 ? 0 : 0} 0)`}>
          {mins}
        </text>
      ),
    };
  },
  // "Last spring, a boy opened that door for his friend."
  spring: (c) => {
    const opened = c.at("opened", 1.8);
    const d = ease(c.t, opened - 0.1, opened + 0.5);
    return {
      cam: lerpCam({ x: 1620, y: G - 420, z: 1.3 }, { x: 1760, y: G - 400, z: 1.7 }, ease(c.t, 0, end(c))),
      sepia: true,
      set: <Room frame={c.frame} door={d} temp={0.85} />,
      actors: (
        <>
          {who(c, "pal", 1480, { s: 1.15, mood: "happy" })}
          {who(c, "boy", 1740, { s: 1.15, mood: c.t > opened ? "happy" : "smug", talk: c.t < opened })}
        </>
      ),
      fx: d > 0.2 ? <Wisps frame={c.frame} amount={d} x0={2100} /> : undefined,
    };
  },
  // "The cold came in. Twelve eggs. Not one hatched."
  cold: (c) => {
    const twelve = c.at("twelve", 1.6) - 0.1;
    const not = c.at("not", 2.7);
    if (c.t < twelve)
      return {
        cam: lerpCam({ x: 1700, y: G - 280, z: 1.5 }, { x: 1500, y: G - 240, z: 1.7 }, ease(c.t, 0, twelve)),
        sepia: true,
        set: <Room frame={c.frame} door={1} lamp={0.8 + 0.2 * Math.sin(c.frame / 2)} cold={ease(c.t, 0, twelve)} temp={lin(c.t, 0, twelve, 0.85, 0.6)} />,
        actors: null,
        fx: <Wisps frame={c.frame} amount={1} x0={2200} />,
      };
    return {
      cam: lerpCam({ x: NX, y: G - 380, z: 2.0 }, { x: NX, y: G - 370, z: 2.4 }, ease(c.t, twelve, end(c))),
      sepia: true,
      set: <Room frame={c.frame} lamp={c.t < not ? 0.5 : 0.1} cold={1} temp={lin(c.t, twelve, end(c), 0.55, 0.2)} />,
      actors: null,
      grey: c.t > not,
    };
  },
  // "These are the last Speckled eggs there'll ever be."
  last: (c) => {
    const eggs = c.at("eggs", 2.2) - 0.2;
    if (c.t < eggs)
      return {
        cam: lerpCam({ x: 740, y: G - 860, z: 2.0 }, { x: 740, y: G - 850, z: 2.6 }, ease(c.t, 0, eggs)),
        set: <Room frame={c.frame} lamp={0.15} fall={1} temp={0.62} />,
        actors: null,
      };
    return {
      cam: lerpCam({ x: NX, y: G - 390, z: 2.0 }, { x: NX, y: G - 385, z: 2.5 }, ease(c.t, eggs, end(c))),
      set: <Room frame={c.frame} lamp={0.15} fall={1} temp={0.6} />,
      actors: null,
    };
  },
  // "I shut the door. I stuffed my cap in the crack. Still falling."
  try: (c) => {
    const cap = c.at("cap", 2.3);
    const still = c.at("still", 3.3) - 0.15;
    if (c.t < still) {
      const shut = 0.55 * (1 - ease(c.t, 0.3, 1.2));
      const capGo = ease(c.t, cap - 0.2, cap + 0.5);
      return {
        cam: lerpCam({ x: 1900, y: G - 360, z: 1.5 }, { x: 1980, y: G - 250, z: 2.0 }, ease(c.t, 0, still)),
        set: <Room frame={c.frame} lamp={0.15} fall={1} door={shut} temp={lin(c.t, 0, still, 0.6, 0.5)} />,
        actors: (
          <>
            {pip(c, 1740, { mood: c.t > cap ? "sad" : "shock", hat: c.t > cap - 0.2 ? undefined : "🧢" })}
            {c.t > cap - 0.2 ? (
              <text x={1860 + 190 * capGo} y={G - 400 + 330 * capGo} fontSize={96} textAnchor="middle">
                🧢
              </text>
            ) : null}
          </>
        ),
      };
    }
    return {
      cam: lerpCam({ x: 560, y: G - 880, z: 1.8 }, { x: 540, y: G - 800, z: 2.2 }, ease(c.t, still, end(c))),
      set: <Room frame={c.frame} lamp={0.15} fall={1} temp={lin(c.t, still, end(c), 0.5, 0.4)} />,
      actors: null,
      shake: 3,
    };
  },
  // "Twelve scarves."
  scarves: (c) => {
    const n = Math.min(12, Math.floor(lin(c.t, 0.1, 0.95, 0, 12.99)));
    return {
      cam: lerpCam({ x: NX, y: G - 420, z: 2.0 }, { x: NX, y: G - 440, z: 2.5 }, ease(c.t, 0, end(c))),
      set: <Room frame={c.frame} lamp={0.15} fall={1} temp={0.4} hideEggs />,
      actors: (
        <g transform={`translate(${NX} ${G - 250}) scale(1.35)`}>
          <Bag open={ease(c.t, 0, 0.8)} n={n} frame={c.frame} flap={0} />
        </g>
      ),
      warm: true,
    };
  },
  // "I wrapped every egg, and sat tight."
  wrap: (c) => {
    const w0 = c.at("wrapped", 0.4);
    const sat = c.at("sat", 2.2) - 0.1;
    const wrapAt = (i: number) => ease(c.t, w0 + i * 0.1, w0 + 0.3 + i * 0.1);
    if (c.t < sat)
      return {
        cam: lerpCam({ x: NX, y: G - 400, z: 2.0 }, { x: NX, y: G - 400, z: 2.4 }, ease(c.t, 0, sat)),
        set: <Room frame={c.frame} lamp={0.15} fall={1} temp={0.4} wrap={wrapAt} />,
        actors: pip(c, 1800, { flip: true, mood: "happy" }),
        warm: true,
      };
    const sit = ease(c.t, sat, sat + 0.5);
    return {
      cam: lerpCam({ x: NX + 60, y: G - 420, z: 1.5 }, { x: NX + 40, y: G - 430, z: 1.75 }, ease(c.t, sat, end(c))),
      set: <Room frame={c.frame} lamp={0.15} fall={1} temp={0.4} wrap={() => 1} />,
      actors: pip(c, NX + 10 + 80 * (1 - sit), { y: G - 190 * sit + 30, mood: "shock", rot: 0 }),
      warm: true,
    };
  },
  // "Something went tap."
  tap: (c) => {
    const tap = c.at("tap", 1.0);
    if (c.t < tap - 0.15)
      return {
        cam: lerpCam({ x: NX + 20, y: G - 440, z: 2.2 }, { x: NX + 20, y: G - 440, z: 2.6 }, ease(c.t, 0, tap)),
        set: <Room frame={c.frame} lamp={0.15} fall={1} temp={0.4} wrap={() => 1} />,
        actors: pip(c, NX + 10, { y: G - 160, mood: "shock" }),
        warm: true,
      };
    const k = ease(c.t, tap - 0.1, tap + 0.5);
    return {
      cam: { x: NX + 130, y: G - 360, z: 3 + 0.3 * k },
      set: <Room frame={c.frame} lamp={0.15} fall={1} temp={0.4} wrap={() => 1} />,
      actors: (
        <g transform={`translate(${NX + 130} ${G - 330}) rotate(${Math.sin(c.frame * 1.7) * 6 * (1 - k)})`}>
          <Egg x={0} y={0} s={1.6} crack={k} />
          {k > 0.6 ? <polygon points="-8,-52 8,-52 0,-76" fill="#ffb02e" stroke={INK} strokeWidth={4} /> : null}
        </g>
      ),
      warm: true,
      shake: c.t < tap + 0.1 ? 5 : 0,
    };
  },
  // "Mrs. Lund returned, and lit the lamp. "Don't get up yet," she said."
  back: (c) => {
    const ret = c.at("returned", 0.8);
    const lit = c.at("lit", 2.0);
    const lampOn = ease(c.t, lit, lit + 0.3);
    const x = lin(c.t, ret - 0.4, lit - 0.1, 2000, 1610);
    return {
      cam: lerpCam({ x: 1600, y: G - 500, z: 1.2 }, { x: 1400, y: G - 460, z: 1.5 }, ease(c.t, 0, end(c))),
      set: <Room frame={c.frame} lamp={Math.max(0.15, lampOn)} fall={1 - ease(c.t, lit - 0.5, lit - 0.1)} door={lin(c.t, ret - 0.6, ret, 0, 0.8)} temp={lin(c.t, lit, end(c), 0.4, 0.82)} wrap={() => 1} />,
      actors: (
        <>
          {pip(c, NX + 10, { y: G - 160, mood: c.t > lit ? "happy" : "shock" })}
          {lund(c, x, { flip: true, mood: "happy", hold: c.t < lit ? "💡" : undefined, step: c.t < lit - 0.1 ? c.frame / 7 : undefined, talk: c.t > c.at("get", 3.1) - 0.2 && c.t < c.dur })}
        </>
      ),
      warm: c.t > lit,
    };
  },
  // "So don't ask me what's behind the red door..." (loops to the first line)
  end: (c) => ({
    cam: lerpCam({ x: 1400, y: G - 640, z: 1.05 }, winClose(3.6), ease(c.t, 0.9, end(c) + 0.8)),
    set: <School frame={c.frame} pulse={glowFlash(c)} />,
    actors: pip(c, 1680, { mood: "smug", hold: "✉️", talk: c.t < 1.8 }),
    fx: <Snowfall frame={c.frame} />,
  }),
};

export const film: Film = {
  shots,
  beats: [
    { scene: "lamp", word: "twenty-one", sound: "tick", volume: 0.4 },
    { scene: "pip", word: "twelve", sound: "pop", volume: 0.3 },
    { scene: "peek", word: "crash", sound: "thud", volume: 0.8 },
    { scene: "bike", word: "forty", sound: "tick", volume: 0.4 },
    { scene: "twenty", word: "twenty", sound: "tick", volume: 0.5 },
    { scene: "spring", word: "opened", sound: "swish", volume: 0.3 },
    { scene: "cold", word: "cold", sound: "whoosh", volume: 0.3 },
    { scene: "scarves", word: "twelve", sound: "pop", volume: 0.5 },
    { scene: "wrap", word: "sat", sound: "pop", volume: 0.3 },
    { scene: "tap", word: "tap", sound: "mouseClick", volume: 0.8 },
    { scene: "back", word: "lit", sound: "ding", volume: 0.5 },
  ],
};
