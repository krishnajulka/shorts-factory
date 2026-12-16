import React from "react";
import { interpolate, random } from "remotion";
import { Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND, LampPost, Sky } from "../sets";

// Places and props for "The Seven Minutes of Yapton": the tower square, the tower works,
// the pier with the last ferry, Hill Road and the far shore.
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const TX = 1200; // the tower stands here
const FACE_Y = G - 1160; // the clock face centre
const FACE_R = 230;
const SLOW = 43; // minutes past four on the slow clock; the true time is seven later
const BOARD_Y = G - 900;

// ------------------------------------------------------------------ props

// A clock face. m = minutes past four o'clock (60 = five o'clock). ghost = a red dashed hand showing the true time.
const Face: React.FC<{ cx: number; cy: number; r: number; m: number; frame: number; ghost?: number; back?: boolean; jig?: number }> = ({ cx, cy, r, m, frame, ghost, back, jig = 0 }) => {
  const mAng = (m % 60) * 6 + (jig ? Math.sin(frame * 2.4) * jig : 0);
  const hAng = (240 + m) * 0.5;
  const sec = ((frame / 30) % 60) * 6;
  const gh = ghost !== undefined && ghost > m + 0.2;
  return (
    <g transform={`translate(${cx} ${cy}) ${back ? "scale(-1 1)" : ""}`}>
      <circle r={r + 22} fill="#5a3a2a" stroke={INK} strokeWidth={10} />
      <circle r={r} fill={back ? "#ffe6a8" : "#fff8e7"} stroke={INK} strokeWidth={12} />
      {Array.from({ length: 60 }).map((_, i) => (
        <line key={i} x1={0} y1={-r * 0.9} x2={0} y2={-r * (i % 5 ? 0.84 : 0.76)} stroke={INK} strokeWidth={i % 5 ? 3 : 9} transform={`rotate(${i * 6})`} />
      ))}
      {!back
        ? [
            ["12", 0, -r * 0.6],
            ["3", r * 0.6, r * 0.07],
            ["6", 0, r * 0.67],
            ["9", -r * 0.6, r * 0.07],
          ].map(([t, x, y]) => (
            <text key={t as string} x={x as number} y={y as number} fontSize={r * 0.2} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">
              {t as string}
            </text>
          ))
        : null}
      {gh ? (
        <g>
          <path d={`M${Math.sin((m * 6 * Math.PI) / 180) * r * 0.62},${-Math.cos((m * 6 * Math.PI) / 180) * r * 0.62} A${r * 0.62},${r * 0.62} 0 0 1 ${Math.sin(((ghost as number) * 6 * Math.PI) / 180) * r * 0.62},${-Math.cos(((ghost as number) * 6 * Math.PI) / 180) * r * 0.62}`} fill="none" stroke="#e63946" strokeWidth={12} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={-r * 0.84} stroke="#e63946" strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" transform={`rotate(${(ghost as number) * 6})`} />
        </g>
      ) : null}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={r * 0.09} strokeLinecap="round" transform={`rotate(${hAng})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.82} stroke={INK} strokeWidth={r * 0.06} strokeLinecap="round" transform={`rotate(${mAng})`} />
      <line x1={0} y1={r * 0.14} x2={0} y2={-r * 0.86} stroke="#c0392b" strokeWidth={4} transform={`rotate(${sec})`} />
      <circle r={r * 0.07} fill={INK} />
    </g>
  );
};

const Bell: React.FC<{ swing: number }> = ({ swing }) => (
  <g transform={`translate(${TX} ${G - 1470}) rotate(${swing})`}>
    <rect x={-8} y={-50} width={16} height={50} fill="#4a3a2a" />
    <path d="M-60,70 C-60,10 -34,0 0,0 C34,0 60,10 60,70 L78,86 L-78,86 Z" fill="#e0a82e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={98} r={14} fill="#7a5a1a" stroke={INK} strokeWidth={4} />
  </g>
);

type TowerProps = { frame: number; m: number; ghost?: number; strike?: number; wind?: number; jig?: number };
const Tower: React.FC<TowerProps> = ({ frame, m, ghost, strike = 0, wind = 1, jig }) => (
  <g>
    <rect x={TX - 130} y={G - 1560} width={260} height={1560} fill="#b9654a" stroke={INK} strokeWidth={9} />
    {Array.from({ length: 26 }).map((_, i) => (
      <path key={i} d={`M${TX - 130},${G - 60 * i - 60} h260`} stroke="#8c4a35" strokeWidth={4} />
    ))}
    <polygon points={`${TX - 170},${G - 1560} ${TX},${G - 1830} ${TX + 170},${G - 1560}`} fill="#3a4a6a" stroke={INK} strokeWidth={9} />
    <rect x={TX - 80} y={G - 1520} width={160} height={150} rx={60} fill="#2a1d1a" stroke={INK} strokeWidth={7} />
    <Bell swing={Math.sin(frame * 0.9) * 22 * strike} />
    <Face cx={TX} cy={FACE_Y} r={FACE_R} m={m} frame={frame} ghost={ghost} jig={jig} />
    <rect x={TX - 170} y={G - 900 - 60} width={340} height={26} fill="#6a4a38" stroke={INK} strokeWidth={7} />
    {[-130, 130].map((o) => (
      <line key={o} x1={TX + o} y1={G - 934} x2={TX + o * 0.9} y2={BOARD_Y - 10 + Math.sin(frame / 20) * wind * 4} stroke={INK} strokeWidth={6} />
    ))}
    <g transform={`translate(${TX} ${BOARD_Y - 10}) rotate(${Math.sin(frame / 20) * 4 * wind})`}>
      <rect x={-150} y={0} width={300} height={170} rx={14} fill="#fbeec1" stroke={INK} strokeWidth={7} />
      <text x={0} y={70} fontSize={54} fontWeight={900} textAnchor="middle" fill="#7a1f1f" fontFamily="Montserrat">
        DO NOT SET
      </text>
      <text x={0} y={134} fontSize={54} fontWeight={900} textAnchor="middle" fill="#7a1f1f" fontFamily="Montserrat">
        RIGHT
      </text>
    </g>
    <rect x={TX - 62} y={G - 250} width={124} height={250} rx={50} fill="#3b2a24" stroke={INK} strokeWidth={8} />
  </g>
);

// The shop with the closing door. door 1 = open, 0 = shut.
const SHOP_X = 570;
const Bakery: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <rect x={100} y={G - 760} width={940} height={760} fill="#f3d9b1" stroke={INK} strokeWidth={8} />
    <rect x={140} y={G - 740} width={860} height={120} rx={16} fill="#7a3e2b" stroke={INK} strokeWidth={6} />
    <text x={570} y={G - 650} fontSize={88} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
      BAKERY
    </text>
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M${130 + i * 108},${G - 600} h108 v80 q-54,36 -108,0 Z`} fill={i % 2 ? "#ffffff" : "#e63946"} stroke={INK} strokeWidth={5} />
    ))}
    <rect x={150} y={G - 440} width={200} height={260} rx={10} fill="#bfe3f2" stroke={INK} strokeWidth={7} />
    <rect x={800} y={G - 440} width={200} height={260} rx={10} fill="#bfe3f2" stroke={INK} strokeWidth={7} />
    <rect x={SHOP_X - 150} y={G - 470} width={300} height={470} rx={14} fill="#2a1d1a" stroke={INK} strokeWidth={8} />
    {[0, 1, 2].map((i) => {
      const p = ((frame + i * 25) % 75) / 75;
      return <circle key={i} cx={930 + p * 40} cy={G - 800 - p * 220} r={26 + p * 40} fill="#fff" opacity={0.55 * (1 - p)} />;
    })}
  </g>
);
const ShopDoor: React.FC<{ open: number }> = ({ open }) => (
  <g>
    <rect x={SHOP_X - 150} y={G - 470} width={300 * (1 - open) + 30} height={470} rx={14} fill="#8a4b2f" stroke={INK} strokeWidth={8} />
    <circle cx={SHOP_X - 150 + 300 * (1 - open) + 6} cy={G - 230} r={13} fill="#ffd23f" stroke={INK} strokeWidth={3} />
  </g>
);

type SquareProps = { frame: number; eve?: boolean; m: number; ghost?: number; strike?: number; wind?: number; jig?: number };
const Square: React.FC<SquareProps> = ({ frame, eve, m, ghost, strike, wind, jig }) => (
  <>
    <Sky mood={eve ? "dusk" : "day"} frame={frame} />
    <Cobbles mood={eve ? "dusk" : "day"} />
    {[0, 1, 2].map((k) => {
      const x = 1480 + k * 330;
      const h = 700 + (k % 2) * 120;
      return (
        <g key={k}>
          <polygon points={`${x - 12},${G - h} ${x + 150},${G - h - 150} ${x + 312},${G - h}`} fill="#b5483a" stroke={INK} strokeWidth={8} />
          <rect x={x} y={G - h} width={300} height={h} fill={["#ffcf9c", "#a9dcd0", "#f7b7c5"][k]} stroke={INK} strokeWidth={8} />
          {[0, 1].map((r) => <rect key={r} x={x + 50 + r * 110} y={G - h + 90} width={80} height={110} rx={6} fill="#e2f4fb" stroke={INK} strokeWidth={6} />)}
          <rect x={x + 100} y={G - 300} width={100} height={300} rx={40} fill="#3a7bd5" stroke={INK} strokeWidth={7} />
        </g>
      );
    })}
    <Bakery frame={frame} />
    <Tower frame={frame} m={m} ghost={ghost} strike={strike} wind={wind} jig={jig} />
    <LampPost x={1000} mood={eve ? "dusk" : "day"} frame={frame} />
    {eve ? <rect x={-400} y={-400} width={3200} height={2700} fill="#6a2f6a" opacity={0.18} /> : null}
  </>
);

// ---- the tower works: gears, the dial seen from behind, the crank
const gearPoints = (r: number, teeth: number, d: number) =>
  Array.from({ length: teeth * 4 })
    .map((_, i) => {
      const a = (i / (teeth * 4)) * Math.PI * 2;
      const rr = i % 4 === 1 || i % 4 === 2 ? r + d : r;
      return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
    })
    .join(" ");
const Gear: React.FC<{ x: number; y: number; r: number; teeth: number; rot: number; color?: string }> = ({ x, y, r, teeth, rot, color = "#b98a3e" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <polygon points={gearPoints(r, teeth, r * 0.14)} fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <circle r={r * 0.55} fill="none" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={0} y1={0} x2={0} y2={-r * 0.55} stroke={INK} strokeWidth={9} transform={`rotate(${i * 90})`} />)}
    <circle r={r * 0.12} fill={INK} />
  </g>
);
const CRANK = { x: 1580, y: G - 330, r: 120 };
const Works: React.FC<{ frame: number; m: number; crank: number; jam?: number; eve?: boolean }> = ({ frame, m, crank, jam = 0, eve }) => (
  <>
    <rect x={-400} y={-400} width={3200} height={G + 400} fill={eve ? "#33252a" : "#3a2c28"} />
    {Array.from({ length: 16 }).map((_, i) => <line key={i} x1={i * 170 - 200} y1={-400} x2={i * 170 - 200} y2={G} stroke="#2a1d1a" strokeWidth={6} />)}
    <rect x={-400} y={G - 30} width={3200} height={900} fill="#6a4a38" />
    <line x1={-400} y1={G - 30} x2={2800} y2={G - 30} stroke={INK} strokeWidth={8} />
    <Gear x={330} y={G - 1000} r={250} teeth={14} rot={frame * 0.6 * (1 - jam)} />
    <Gear x={640} y={G - 1300} r={140} teeth={9} rot={-frame * 1.0 * (1 - jam) + 10} color="#d1a24d" />
    <Gear x={1750} y={G - 1250} r={190} teeth={11} rot={frame * 0.8 * (1 - jam)} color="#a8782e" />
    <Face cx={1000} cy={G - 800} r={300} m={m} frame={frame} back jig={jam * 3} />
    <g transform={`translate(1960 -120) rotate(${Math.sin(frame / 13) * 9 * (1 - jam)})`}>
      <line x1={0} y1={0} x2={0} y2={1100} stroke={INK} strokeWidth={14} />
      <circle cx={0} cy={1140} r={110} fill="#c98a4b" stroke={INK} strokeWidth={9} />
    </g>
    <g transform={`translate(${CRANK.x} ${CRANK.y})`}>
      <rect x={-18} y={0} width={36} height={330} fill="#6a6a78" stroke={INK} strokeWidth={6} />
      <g transform={`rotate(${crank + (jam ? Math.sin(frame * 2.6) * 5 : 0)})`}>
        <circle r={CRANK.r} fill="none" stroke={INK} strokeWidth={22} />
        <circle r={CRANK.r} fill="none" stroke="#9aa0ad" strokeWidth={11} />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={0} y1={0} x2={0} y2={-CRANK.r} stroke={INK} strokeWidth={14} transform={`rotate(${i * 90})`} />)}
        <circle cx={0} cy={-CRANK.r} r={20} fill="#e63946" stroke={INK} strokeWidth={6} />
        <circle r={22} fill={INK} />
      </g>
    </g>
  </>
);
// The place on the crank the hand grips at a given crank angle.
const grip = (crank: number) => {
  const a = ((crank - 90) * Math.PI) / 180;
  return { x: CRANK.x + Math.cos(a) * CRANK.r, y: CRANK.y + Math.sin(a) * CRANK.r };
};
const Arm: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string }> = ({ x1, y1, x2, y2, color }) => (
  <g strokeLinecap="round" fill="none">
    <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${Math.max(y1, y2) + 20} ${x2},${y2}`} stroke={INK} strokeWidth={34} />
    <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${Math.max(y1, y2) + 20} ${x2},${y2}`} stroke={color} strokeWidth={22} />
    <circle cx={x2} cy={y2} r={19} fill={color} stroke={INK} strokeWidth={7} />
  </g>
);
const Ladder: React.FC<{ x: number }> = ({ x }) => {
  const d = `M${x - 85},${G} L${x - 65},${G - 1100} M${x + 85},${G} L${x + 65},${G - 1100} ${Array.from({ length: 14 }).map((_, i) => `M${x - 82 + i * 1.5},${G - 70 - i * 75} L${x + 82 - i * 1.5},${G - 70 - i * 75}`).join(" ")}`;
  return (
    <g strokeLinecap="round" fill="none">
      <path d={d} stroke={INK} strokeWidth={20} />
      <path d={d} stroke="#c98a4b" strokeWidth={10} />
    </g>
  );
};

// ---- the pier and the ferry
const PIER_END = 1500;
const Ferry: React.FC<{ frame: number; fx: number; smoke?: number }> = ({ frame, fx, smoke = 0.4 }) => (
  <g transform={`translate(${fx} ${Math.sin(frame / 22) * 5})`}>
    <path d={`M${PIER_END + 10},${G - 90} L2420,${G - 90} Q2380,${G + 130} 2160,${G + 150} L${PIER_END + 120},${G + 150} Q${PIER_END + 20},${G + 80} ${PIER_END + 10},${G - 90} Z`} fill="#f4f4f0" stroke={INK} strokeWidth={9} />
    <path d={`M${PIER_END + 40},${G - 20} L2400,${G - 20} L2390,${G + 20} L${PIER_END + 50},${G + 20} Z`} fill="#e63946" />
    <rect x={PIER_END + 190} y={G - 400} width={460} height={310} rx={26} fill="#4d8fd1" stroke={INK} strokeWidth={9} />
    {[0, 1, 2].map((i) => <rect key={i} x={PIER_END + 230 + i * 135} y={G - 350} width={95} height={120} rx={14} fill="#ffe9a8" stroke={INK} strokeWidth={6} />)}
    <rect x={PIER_END + 330} y={G - 600} width={110} height={200} fill="#e0a82e" stroke={INK} strokeWidth={8} />
    {[0, 1, 2].map((i) => {
      const p = ((frame * (1 + smoke) + i * 22) % 66) / 66;
      return <circle key={i} cx={PIER_END + 385 + p * 80} cy={G - 640 - p * 260} r={28 + p * 60} fill="#fff" opacity={(0.5 + smoke * 0.4) * (1 - p)} />;
    })}
    {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={PIER_END + 40 + i * 98} y1={G - 90} x2={PIER_END + 40 + i * 98} y2={G - 190} stroke={INK} strokeWidth={6} />)}
    <line x1={PIER_END + 40} y1={G - 190} x2={PIER_END + 40 + 8 * 98} y2={G - 190} stroke={INK} strokeWidth={8} />
    <circle cx={PIER_END + 120} cy={G - 40} r={34} fill="#fff" stroke="#e63946" strokeWidth={12} />
    <rect x={PIER_END + 60} y={G - 112} width={34} height={24} rx={6} fill="#6a6a78" stroke={INK} strokeWidth={5} />
  </g>
);
const Sea: React.FC<{ frame: number; eve?: boolean }> = ({ frame, eve }) => (
  <>
    <rect x={-400} y={G - 250} width={3200} height={1200} fill={eve ? "#3a4f8a" : "#3d8fb8"} />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M${(i % 6) * 520 - 300 + ((frame * (1 + (i % 3))) % 520)},${G - 200 + Math.floor(i / 6) * 160 + (i % 4) * 30} q40,-22 80,0 q40,22 80,0`} fill="none" stroke="#bfe6ff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
    ))}
  </>
);
// The shore across the water, with the concert hall.
const FarShore: React.FC<{ eve?: boolean; lit?: number }> = ({ eve, lit = 1 }) => (
  <g>
    <rect x={-400} y={G - 520} width={3200} height={280} fill={eve ? "#4a3a78" : "#8fa8c8"} />
    {Array.from({ length: 22 }).map((_, i) => {
      const h = 90 + random(`fs${i}`) * 220;
      return <rect key={i} x={i * 120 - 200} y={G - 250 - h} width={100} height={h + 10} fill={eve ? "#5b4a8a" : "#9bb4d4"} stroke={INK} strokeWidth={4} />;
    })}
    <g transform={`translate(1000 ${G - 250})`}>
      <rect x={-240} y={-330} width={480} height={330} fill="#e8d9c0" stroke={INK} strokeWidth={8} />
      <path d="M-240,-330 Q0,-560 240,-330 Z" fill="#9b6a4a" stroke={INK} strokeWidth={8} />
      {[-160, -50, 60, 170].map((x) => <rect key={x} x={x - 22} y={-250} width={44} height={150} rx={22} fill={lit > 0 ? "#ffe08a" : "#aab"} stroke={INK} strokeWidth={5} />)}
      <rect x={-130} y={-60} width={260} height={46} rx={8} fill="#7a1f1f" stroke={INK} strokeWidth={5} />
      <text x={0} y={-24} fontSize={32} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
        CONCERT HALL
      </text>
    </g>
  </g>
);
const Pier: React.FC<{ frame: number; eve?: boolean; fx?: number; smoke?: number; ropeUp?: boolean }> = ({ frame, eve, fx = 0, smoke, ropeUp = true }) => (
  <>
    <Sky mood={eve ? "dusk" : "day"} frame={frame} />
    <Sea frame={frame} eve={eve} />
    <FarShore eve={eve} />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={i * 190 - 40} y={G + 100} width={36} height={420} fill="#4a3a2a" stroke={INK} strokeWidth={5} />)}
    <rect x={-400} y={G - 30} width={PIER_END + 430} height={140} fill="#9a7650" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 22 }).map((_, i) => <line key={i} x1={i * 100 - 300} y1={G - 30} x2={i * 100 - 300} y2={G + 110} stroke="#6a4a30" strokeWidth={5} />)}
    <rect x={-400} y={G - 40} width={PIER_END + 430} height={16} fill="#b58d5d" />
    <Ferry frame={frame} fx={fx} smoke={smoke} />
    <g transform={`translate(1250 ${G - 30})`}>
      <rect x={-8} y={-340} width={16} height={340} fill="#4a3a2a" stroke={INK} strokeWidth={4} />
      <rect x={-160} y={-440} width={320} height={130} rx={12} fill="#fff6d9" stroke="#c0392b" strokeWidth={8} />
      <text x={0} y={-390} fontSize={36} fontWeight={900} textAnchor="middle" fill="#c0392b" fontFamily="Montserrat">
        LAST FERRY
      </text>
      <text x={0} y={-340} fontSize={44} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">
        5:00
      </text>
    </g>
    {ropeUp ? (
      <g>
        <path d={`M1390,${G - 150} Q1450,${G - 40} ${PIER_END + 80 + fx},${G - 86}`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M1390,${G - 150} Q1450,${G - 40} ${PIER_END + 80 + fx},${G - 86}`} fill="none" stroke="#d9b36a" strokeWidth={7} strokeLinecap="round" />
      </g>
    ) : null}
    {eve ? <rect x={-400} y={-400} width={3200} height={2700} fill="#6a2f6a" opacity={0.16} /> : null}
  </>
);

// ---- Hill Road
const Hill: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Sky mood="dusk" frame={frame} />
    <path d={`M-400,${G - 300} Q300,${G - 900} 900,${G - 520} T2000,${G - 640} T2900,${G - 380} V${G} H-400 Z`} fill="#6a9a6e" />
    <path d={`M-400,${G - 160} Q500,${G - 520} 1300,${G - 300} T2900,${G - 260} V${G} H-400 Z`} fill="#89b57a" />
    {Array.from({ length: 7 }).map((_, i) => {
      const x = i * 400 - 100;
      return (
        <g key={i}>
          <rect x={x} y={G - 380 - (i % 3) * 40} width={240} height={380 + (i % 3) * 40} fill={["#ffcf9c", "#a9dcd0", "#f7b7c5"][i % 3]} stroke={INK} strokeWidth={7} />
          <polygon points={`${x - 12},${G - 380 - (i % 3) * 40} ${x + 120},${G - 500 - (i % 3) * 40} ${x + 252},${G - 380 - (i % 3) * 40}`} fill="#b5483a" stroke={INK} strokeWidth={7} />
          <rect x={x + 30} y={G - 300} width={64} height={80} fill="#ffe08a" stroke={INK} strokeWidth={5} />
          <rect x={x + 140} y={G - 260} width={70} height={260} rx={30} fill="#8a4b2f" stroke={INK} strokeWidth={6} />
        </g>
      );
    })}
    <Cobbles mood="dusk" />
    {[0, 1, 2, 3].map((k) => <LampPost key={k} x={260 + k * 760} mood="dusk" frame={frame} />)}
    <g transform={`translate(1500 ${G})`}>
      <rect x={-8} y={-420} width={16} height={420} fill="#4a3a2a" stroke={INK} strokeWidth={4} />
      <rect x={-130} y={-480} width={260} height={90} rx={10} fill="#fff6d9" stroke={INK} strokeWidth={6} />
      <text x={0} y={-418} fontSize={40} fontWeight={900} textAnchor="middle" fill="#1d4a61" fontFamily="Montserrat">
        HILL ROAD
      </text>
    </g>
    <rect x={-400} y={-400} width={3200} height={2700} fill="#6a2f6a" opacity={0.14} />
  </>
);

const Suitcase: React.FC<{ x: number; y: number; rot?: number; k?: number }> = ({ x, y, rot = 0, k = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <path d="M-28,-150 v-26 q0,-12 12,-12 h32 q12,0 12,12 v26" fill="none" stroke={INK} strokeWidth={11} />
    <rect x={-92} y={-150} width={184} height={146} rx={16} fill="#a8683a" stroke={INK} strokeWidth={8} />
    <path d="M-52,-150 v146 M52,-150 v146" stroke="#6e3f20" strokeWidth={13} />
  </g>
);
const Sack: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M-70,0 Q-90,-110 -52,-140 L52,-140 Q90,-110 70,0 Z" fill="#d9c49a" stroke={INK} strokeWidth={7} />
    <text x={0} y={-60} fontSize={34} fontWeight={900} textAnchor="middle" fill="#7a3e2b" fontFamily="Montserrat">
      FLOUR
    </text>
  </g>
);

// Small drawn pictures for Pip's chatter: a cat, a boot, a bowl of soup.
const Chat: React.FC<{ kind: "cat" | "boot" | "soup"; x: number; y: number; p: number }> = ({ kind, x, y, p }) => {
  if (p <= 0 || p >= 1.4) return null;
  const s = Math.min(1, p * 4) * (p > 1 ? Math.max(0, 1 - (p - 1) * 2.5) : 1);
  return (
    <g transform={`translate(${x} ${y - p * 40}) scale(${s * 1.7})`}>
      <circle r={74} fill="#fff" stroke={INK} strokeWidth={6} />
      {kind === "cat" ? (
        <g>
          <polygon points="-44,-20 -40,-62 -10,-38" fill="#f2a65a" stroke={INK} strokeWidth={5} />
          <polygon points="44,-20 40,-62 10,-38" fill="#f2a65a" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={0} rx={48} ry={40} fill="#f2a65a" stroke={INK} strokeWidth={5} />
          <circle cx={-16} cy={-6} r={6} fill={INK} />
          <circle cx={16} cy={-6} r={6} fill={INK} />
          <path d="M-12,12 q12,10 24,0" fill="none" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {kind === "boot" ? <path d="M-24,-46 L12,-46 L14,4 L44,12 Q52,34 40,40 L-34,40 Q-40,40 -38,30 Z" fill="#8d6e63" stroke={INK} strokeWidth={6} strokeLinejoin="round" /> : null}
      {kind === "soup" ? (
        <g>
          <path d="M-52,-6 Q0,60 52,-6 Z" fill="#c0392b" stroke={INK} strokeWidth={6} />
          <ellipse cx={0} cy={-6} rx={52} ry={12} fill="#ffb347" stroke={INK} strokeWidth={5} />
          <path d="M-18,-26 q-8,-14 0,-24 M12,-26 q-8,-14 0,-24" fill="none" stroke="#9aa" strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const brack = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "brack", x, { hat: "🎩", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });
const wren = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "wren", x, { hat: "👒", hold: "🎻", ...o });
const boy = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "boy", x, { s: 0.9, ...o });

// ------------------------------------------------------------------ the shots

const faceShot = (c: Ctx, m: number, z = 2.3, o: Partial<SquareProps> = {}, eve = false) => ({
  cam: { x: TX, y: FACE_Y + 70, z },
  set: <Square frame={c.frame} eve={eve} m={m} {...o} />,
  actors: null,
});

const shots: Film["shots"] = {
  // "Nobody here may ever set the tower clock right. Yesterday, I set it right."
  rule: (c) => {
    const yes = c.at("yesterday", 2.9);
    if (c.t < yes)
      return {
        cam: lerpCam({ x: TX, y: BOARD_Y - 20, z: 2.4 }, { x: TX, y: 800, z: 0.95 }, ease(c.t, 0.8, yes - 0.1)),
        set: <Square frame={c.frame} m={SLOW} wind={2} />,
        actors: pip(c, 800, { mood: "happy", hold: "✉️" }),
      };
    return {
      cam: lerpCam({ x: 900, y: pipFace(c), z: 2.5 }, { x: 900, y: pipFace(c), z: 3.0 }, ease(c.t, yes, end(c))),
      set: <Square frame={c.frame} m={SLOW} />,
      actors: pip(c, 900, { mood: "sad", talk: c.t < c.dur }),
    };
  },
  // "Yapton's tower clock is seven minutes slow."
  tower: (c) => {
    const seven = c.at("seven", 1.6);
    if (c.t < seven - 0.2)
      return {
        cam: lerpCam({ x: TX, y: G - 300, z: 1.2 }, { x: TX, y: FACE_Y + 300, z: 1.5 }, ease(c.t, 0, seven - 0.2)),
        set: <Square frame={c.frame} m={SLOW} />,
        actors: null,
      };
    const g = ease(c.t, seven - 0.1, seven + 0.7);
    return {
      cam: lerpCam({ x: TX, y: FACE_Y + 70, z: 2.0 }, { x: TX, y: FACE_Y + 70, z: 2.25 }, ease(c.t, seven - 0.2, end(c))),
      set: <Square frame={c.frame} m={SLOW} ghost={SLOW + 7 * g} />,
      actors: null,
    };
  },
  // "I'm Pip, the mailman. I asked Captain Brack why. I yapped for an hour. He never once interrupted. Then he said, "Ask the baker."" + Yap! Yap! YAP!
  pip: (c) => {
    const asked = c.at("asked", 1.7) - 0.15;
    const yapped = c.at("yapped", 3.3) - 0.15;
    const never = c.at("never", 5.2) - 0.1;
    const then = c.at("then", 6.6) - 0.1;
    const pier = (extra: React.ReactNode, fx = 0) => <Pier frame={c.frame} fx={fx} />;
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 900, y: pipFace(c), z: 3 }, { x: 900, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <Pier frame={c.frame} />,
        actors: pip(c, 900, { mood: "happy", talk: true }),
        shake: 5,
      };
    if (c.t < asked)
      return { cam: lerpCam({ x: 900, y: pipFace(c), z: 2.3 }, { x: 900, y: pipFace(c), z: 2.6 }, ease(c.t, 0, asked)), set: pier(null), actors: pip(c, 900, { mood: "smug", hold: "✉️", talk: true }) };
    if (c.t < yapped)
      return {
        cam: lerpCam({ x: 1050, y: G - 330, z: 1.4 }, { x: 1080, y: G - 330, z: 1.6 }, ease(c.t, asked, yapped)),
        set: pier(null),
        actors: (
          <>
            {brack(c, 1330, { flip: true, mood: "happy" })}
            {pip(c, 880, { mood: "happy", talk: c.t > c.at("why", 2.8) - 0.1 })}
          </>
        ),
      };
    if (c.t < never)
      return {
        cam: lerpCam({ x: 880, y: pipFace(c), z: 2.2 }, { x: 900, y: pipFace(c), z: 2.5 }, ease(c.t, yapped, never)),
        set: pier(null),
        actors: pip(c, 880, { mood: "happy", talk: true }),
        fx: [0, 1, 2].map((i) => {
          const p = ((c.t - yapped + i * 0.35) % 1.05) / 1.05;
          return <text key={i} x={1060 + p * 150} y={pipFace(c) - 120 - i * 70 - p * 50} fontSize={70} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={5} opacity={1 - p} fontFamily="Montserrat">
            …
          </text>;
        }),
      };
    if (c.t < then)
      return {
        cam: lerpCam({ x: 1290, y: pipFace(c) + 30, z: 2.5 }, { x: 1290, y: pipFace(c) + 30, z: 2.9 }, ease(c.t, never, then)),
        set: pier(null),
        actors: brack(c, 1330, { flip: true, mood: "happy", rot: Math.sin(c.frame / 14) * 2.5 }),
      };
    const pt = ease(c.t, then, then + 0.5);
    return {
      cam: lerpCam({ x: 1100, y: G - 330, z: 1.7 }, { x: 1050, y: G - 330, z: 1.9 }, ease(c.t, then, c.dur)),
      set: pier(null),
      actors: (
        <>
          {pip(c, 880, { mood: "shock" })}
          {brack(c, 1330, { flip: true, mood: "smug", talk: c.t < c.dur - 0.5 })}
          <Arm x1={1330 - 95} y1={G - 190} x2={1330 - 95 - 190 * pt} y2={G - 215 - 20 * pt} color="#4d8fd1" />
        </>
      ),
    };
  },
  // "The baker said, "Pip, you'd tell the gulls," and shut his door."
  baker: (c) => {
    const shut = c.at("shut", 3.6);
    const open = 1 - ease(c.t, shut - 0.1, shut + 0.35);
    return {
      cam: lerpCam({ x: 450, y: G - 340, z: 1.45 }, { x: 480, y: G - 330, z: 1.8 }, ease(c.t, 0, end(c))),
      set: <Square frame={c.frame} m={SLOW} />,
      actors: (
        <>
          {baker(c, SHOP_X, { s: 1.2, flip: true, mood: c.t < shut ? "smug" : "happy", talk: c.t > c.at("pip", 1.0) - 0.1 && c.t < shut - 0.4 })}
          {pip(c, 250, { mood: "shock" })}
        </>
      ),
      fx: <ShopDoor open={open} />,
    };
  },
  // "Then the clock made me late for lunch. So I climbed up, and set it right. Tick."
  lunch: (c) => {
    const late = c.at("late", 1.6);
    const climbed = c.at("climbed", 2.5);
    const set = c.at("set", 3.8);
    const tick = c.at("tick", 5.2);
    if (c.t < climbed - 0.2)
      return {
        cam: lerpCam({ x: 1080, y: 930, z: 1.5 }, { x: 1040, y: 1000, z: 1.7 }, ease(c.t, 0, climbed)),
        set: <Square frame={c.frame} m={SLOW} />,
        actors: pip(c, 900, { mood: c.t > late - 0.3 ? "angry" : "happy", hold: "🥪", talk: c.t < late }),
      };
    if (c.t < set - 0.3) {
      const y = G - 760 * ease(c.t, climbed - 0.1, set - 0.4);
      return {
        cam: { x: 760, y: y - 150, z: 1.3 },
        set: <Works frame={c.frame} m={SLOW} crank={0} />,
        actors: (
          <>
            <Ladder x={640} />
            {pip(c, 640, { s: 1.2, y, mood: "shock", step: c.frame / 5 })}
          </>
        ),
      };
    }
    if (c.t < tick - 0.1) {
      const q = ease(c.t, set, tick - 0.3);
      const crank = q * 720;
      const m = SLOW + 7 * q;
      const h = grip(crank);
      return {
        cam: lerpCam({ x: 1330, y: G - 520, z: 1.3 }, { x: 1330, y: G - 480, z: 1.55 }, ease(c.t, set - 0.3, tick)),
        set: <Works frame={c.frame} m={m} crank={crank} />,
        actors: (
          <>
            {pip(c, 1330, { mood: "angry", step: undefined })}
            <Arm x1={1330 + 75} y1={G - 170} x2={h.x} y2={h.y} color="#69db7c" />
          </>
        ),
      };
    }
    const pop = 1 + 0.12 * Math.exp(-(c.t - tick) * 9) * Math.cos((c.t - tick) * 30);
    return { ...faceShot(c, SLOW + 7 * ease(c.t, tick - 0.1, tick + 0.12), 2.3 * pop), shake: c.t < tick + 0.3 ? 7 : 0 };
  },
  // "The whole square looked up. The baker went white."
  quiet: (c) => {
    const white = c.at("baker", 2.1) - 0.3;
    if (c.t < white)
      return {
        cam: lerpCam({ x: 1100, y: 760, z: 1.0 }, { x: 1100, y: 900, z: 1.25 }, ease(c.t, 0, white)),
        grey: true,
        set: <Square frame={c.frame} m={SLOW + 7} wind={0} />,
        actors: (
          <>
            {who(c, "a", 760, { mood: "shock", s: 1.3 })}
            {who(c, "b", 1020, { mood: "shock", s: 1.3, flip: true })}
            {who(c, "b", 1700, { mood: "shock", s: 1.3, flip: true })}
          </>
        ),
      };
    const p = ease(c.t, white + 0.4, white + 1.1);
    return {
      cam: lerpCam({ x: 560, y: G - 330, z: 1.9 }, { x: 560, y: G - 320, z: 2.2 }, ease(c.t, white, end(c))),
      grey: true,
      set: <Square frame={c.frame} m={SLOW + 7} wind={0} />,
      actors: (
        <>
          {baker(c, SHOP_X + 40, { s: 1.2, mood: "shock" })}
          <Sack x={SHOP_X + 140 + 40 * p} y={G - 200 + 200 * p * p} rot={p * 70} />
        </>
      ),
      fx: p > 0.95 ? (
        <g opacity={0.9 - 0.4 * ease(c.t, white + 1.1, end(c))}>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * 6.283;
            const r = 80 + (c.t - white - 1.1) * 140;
            return <circle key={i} cx={SHOP_X + 40 + Math.cos(a) * r * 0.8} cy={G - 160 + Math.sin(a) * r * 0.9} r={80} fill="#fff" />;
          })}
        </g>
      ) : undefined,
    };
  },
  // ""Ten to five," I said. "The ferry leaves at five," he whispered. And he ran."
  five: (c) => {
    const ferry = c.at("ferry", 2.0) - 0.25;
    const ran = c.at("and", 4.4);
    if (c.t < ferry)
      return { ...faceShot(c, SLOW + 7, 2.2, {}, true), cam: lerpCam({ x: TX, y: FACE_Y + 80, z: 2.0 }, { x: TX, y: FACE_Y + 80, z: 2.4 }, ease(c.t, 0, ferry)) };
    if (c.t < ran)
      return {
        cam: lerpCam({ x: SHOP_X, y: G - 330, z: 2.3 }, { x: SHOP_X, y: G - 320, z: 2.7 }, ease(c.t, ferry, ran)),
        set: <Square frame={c.frame} eve m={SLOW + 7} />,
        actors: baker(c, SHOP_X, { s: 1.3, mood: "shock", talk: c.t > ferry + 0.3 && c.t < ran - 0.3 }),
      };
    const x = interpolate(c.t, [ran, end(c)], [SHOP_X, 40], clamp);
    return {
      cam: { x: x + 100, y: G - 350, z: 1.5 },
      set: <Square frame={c.frame} eve m={SLOW + 7} />,
      actors: baker(c, x, { s: 1.2, flip: true, mood: "shock", step: c.frame / 5, rot: -8, y: G - Math.abs(Math.sin(c.frame / 3.5)) * 22 }),
      fx: [0, 1, 2].map((i) => {
        const p = ((c.frame + i * 5) % 15) / 15;
        return <circle key={i} cx={x + 110 + p * 90} cy={G - 20 - p * 30} r={18 + p * 24} fill="#fff" opacity={0.5 * (1 - p)} />;
      }),
    };
  },
  // "Thirty years ago, a boy ran down this pier with a suitcase."
  boy: (c) => {
    const ago = c.at("ago", 1.6);
    const x = interpolate(c.t, [ago - 0.3, end(c)], [100, 1180], clamp);
    return {
      cam: c.t < ago - 0.3 ? lerpCam({ x: 900, y: G - 380, z: 1.0 }, { x: 800, y: G - 340, z: 1.2 }, ease(c.t, 0, ago)) : { x: x + 260, y: G - 330, z: 1.35 },
      sepia: true,
      set: <Pier frame={c.frame} />,
      actors: c.t < ago - 0.3 ? null : (
        <>
          {boy(c, x, { mood: "shock", step: c.frame / 5, rot: 6, y: G - Math.abs(Math.sin(c.frame / 3)) * 16 })}
          <Suitcase x={x + 125} y={G - 6 - Math.abs(Math.sin(c.frame / 3)) * 16} rot={-14} k={0.55} />
        </>
      ),
    };
  },
  // "The ferry left on the dot. He was one minute late."
  dot: (c) => {
    const dot = c.at("dot", 1.7);
    const one = c.at("one", 2.4) - 0.1;
    const left = Math.max(0, c.t - 0.2);
    if (c.t >= dot && c.t < one)
      return { ...faceShot(c, 60 + 0 * c.t, 2.2), sepia: true, set: <Square frame={c.frame} m={60} strike={1} />, shake: 4 };
    const x = interpolate(c.t, [0, 0.9], [1180, 1440], clamp);
    const fx = ease(c.t, 0.5, 3.2) * 520 + left * 0;
    return {
      cam: { x: 1560, y: G - 360, z: 1.05 },
      sepia: true,
      set: <Pier frame={c.frame} fx={fx} ropeUp={false} smoke={2} />,
      actors: (
        <>
          {boy(c, x, { mood: c.t > 0.9 ? "sad" : "shock", step: c.t < 0.9 ? c.frame / 5 : undefined, flip: false })}
          <Suitcase x={x + 125} y={G - 2 - (c.t > 0.9 ? 0 : 16)} rot={c.t > 0.9 ? 80 : -14} k={0.55} />
        </>
      ),
    };
  },
  // "Next morning, Brack climbed the tower, and turned the hands back seven minutes."
  back: (c) => {
    const seven = c.at("seven", 4.3);
    if (c.t < seven - 0.2) {
      const q = ease(c.t, 1.8, seven - 0.3);
      const crank = -q * 720;
      const h = grip(crank);
      return {
        cam: lerpCam({ x: 1330, y: G - 520, z: 1.25 }, { x: 1330, y: G - 480, z: 1.5 }, ease(c.t, 0, seven)),
        sepia: true,
        set: <Works frame={c.frame} m={60 - 7 * q} crank={crank} />,
        actors: (
          <>
            {brack(c, 1330, { mood: "sad" })}
            <Arm x1={1330 + 75} y1={G - 170} x2={h.x} y2={h.y} color="#4d8fd1" />
          </>
        ),
      };
    }
    return { ...faceShot(c, 60 - 7 * ease(c.t, seven - 0.2, seven + 0.5), 2.3), sepia: true, shake: c.t < seven + 0.3 ? 5 : 0 };
  },
  // "Wren strolled down Hill Road with her violin. Her audition was tomorrow, across the water. This was the last ferry."
  wren: (c) => {
    const audition = c.at("audition", 3.2) - 0.1;
    const last = c.at("last", 6.6) - 0.1;
    if (c.t >= last)
      return {
        cam: lerpCam({ x: 1250, y: G - 330, z: 2.0 }, { x: 1250, y: G - 330, z: 2.4 }, ease(c.t, last, end(c))),
        set: <Pier frame={c.frame} eve />,
        actors: null,
        warm: true,
      };
    if (c.t >= audition)
      return {
        cam: lerpCam({ x: 1000, y: G - 400, z: 1.5 }, { x: 1000, y: G - 400, z: 1.75 }, ease(c.t, audition, last)),
        set: (
          <>
            <Sky mood="dusk" frame={c.frame} />
            <Sea frame={c.frame} eve />
            <FarShore eve />
          </>
        ),
        actors: null,
      };
    const x = interpolate(c.t, [0, audition], [300, 1250], clamp);
    return {
      cam: { x: x + 120, y: G - 330, z: 1.6 },
      set: <Hill frame={c.frame} />,
      actors: wren(c, x, { mood: "happy", step: c.frame / 10 }),
    };
  },
  // "I climbed back. The hands wouldn't go back. The ferry horn blew."
  stuck: (c) => {
    const hands = c.at("hands", 1.4);
    const horn = c.at("horn", 4.0) - 0.3;
    if (c.t >= horn)
      return {
        cam: lerpCam({ x: PIER_END + 380, y: G - 450, z: 1.1 }, { x: PIER_END + 380, y: G - 480, z: 1.35 }, ease(c.t, horn, end(c))),
        set: <Pier frame={c.frame} eve smoke={3} />,
        actors: null,
        shake: 7,
      };
    if (c.t < hands - 0.2) {
      const y = G - 760 * ease(c.t, 0, hands - 0.3);
      return {
        cam: { x: 760, y: y - 150, z: 1.3 },
        set: <Works frame={c.frame} m={SLOW + 9} crank={0} eve />,
        actors: (
          <>
            <Ladder x={640} />
            {pip(c, 640, { s: 1.2, y, mood: "shock", step: c.frame / 4 })}
          </>
        ),
      };
    }
    const q = ease(c.t, hands - 0.2, hands + 0.5);
    const crank = 720 - q * 90;
    const jam = ease(c.t, hands + 0.4, hands + 0.8);
    const h = grip(crank);
    return {
      cam: lerpCam({ x: 1300, y: G - 560, z: 1.25 }, { x: 1330, y: G - 500, z: 1.55 }, ease(c.t, hands - 0.2, horn)),
      set: <Works frame={c.frame} m={SLOW + 9} crank={crank} jam={jam} eve />,
      actors: (
        <>
          {pip(c, 1330, { mood: jam > 0.5 ? "shock" : "angry", rot: jam * Math.sin(c.frame * 2.2) * 3 })}
          <Arm x1={1330 + 75} y1={G - 170} x2={h.x} y2={h.y} color="#69db7c" />
        </>
      ),
      shake: jam > 0.5 ? 4 : 0,
    };
  },
  // "I ran to the pier. Brack held the rope. Two minutes left."
  pier: (c) => {
    const brackAt = c.at("brack", 1.6) - 0.1;
    const two = c.at("two", 3.3) - 0.15;
    if (c.t >= two)
      return { ...faceShot(c, 58 + ease(c.t, two, end(c)), 2.3, {}, true), shake: 2 };
    const x = interpolate(c.t, [0, brackAt], [250, 1000], clamp);
    return {
      cam: c.t < brackAt ? { x: x + 150, y: G - 330, z: 1.4 } : lerpCam({ x: 1170, y: G - 330, z: 1.5 }, { x: 1230, y: G - 340, z: 1.7 }, ease(c.t, brackAt, two)),
      set: <Pier frame={c.frame} eve />,
      actors: (
        <>
          {brack(c, 1330, { flip: true, mood: "happy" })}
          {pip(c, x, { mood: "shock", step: c.t < brackAt ? c.frame / 5 : undefined, rot: c.t < brackAt ? 8 : 0 })}
        </>
      ),
    };
  },
  // ""Captain," I said. "About my cat.""
  cat: (c) => {
    const about = c.at("about", 1.7);
    return {
      cam: lerpCam({ x: 1190, y: G - 330, z: 1.6 }, { x: 1190, y: G - 330, z: 1.85 }, ease(c.t, 0, end(c))),
      set: <Pier frame={c.frame} eve />,
      actors: (
        <>
          {brack(c, 1370, { flip: true, mood: "happy" })}
          {pip(c, 1010, { mood: "happy", talk: c.t < about + 1.0 })}
        </>
      ),
    };
  },
  // "I told him about my cat. My boots. Last Tuesday's soup."
  yap: (c) => {
    const cat = c.at("cat", 1.3);
    const boots = c.at("boots", 2.3);
    const soup = c.at("soup", 3.4);
    const kind = c.t < boots - 0.1 ? "cat" : c.t < soup - 0.1 ? "boot" : "soup";
    const t0 = kind === "cat" ? cat : kind === "boot" ? boots : soup;
    return {
      cam: lerpCam({ x: 1200, y: G - 330, z: 1.7 }, { x: 1200, y: G - 330, z: 2.0 }, ease(c.t, 0, end(c))),
      set: <Pier frame={c.frame} eve />,
      actors: (
        <>
          {brack(c, 1390, { flip: true, mood: "happy", rot: Math.sin(c.frame / 14) * 2 })}
          {pip(c, 1030, { mood: "happy", talk: true })}
        </>
      ),
      fx: c.t > cat - 0.2 ? <Chat kind={kind} x={1210} y={G - 560} p={(c.t - t0 + 0.15) / 0.8} /> : undefined,
    };
  },
  // "The tower struck five. Brack held the rope, and listened. He never once interrupted."
  struck: (c) => {
    const held = c.at("brack", 2.2) - 0.2;
    const never = c.at("never", 4.9) - 0.1;
    if (c.t < held)
      return { ...faceShot(c, 60, 2.2, { strike: 1 }, true), shake: c.t < 1.2 ? 6 : 0 };
    if (c.t < never)
      return {
        cam: lerpCam({ x: 1190, y: G - 330, z: 1.6 }, { x: 1250, y: G - 330, z: 1.9 }, ease(c.t, held, never)),
        set: <Pier frame={c.frame} eve />,
        actors: (
          <>
            {brack(c, 1390, { flip: true, mood: "happy" })}
            {pip(c, 1030, { mood: "happy", talk: true })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1390, y: pipFace(c) + 30, z: 2.5 }, { x: 1390, y: pipFace(c) + 30, z: 3.0 }, ease(c.t, never, end(c))),
      set: <Pier frame={c.frame} eve />,
      actors: brack(c, 1390, { flip: true, mood: "happy", rot: Math.sin(c.frame / 14) * 2.5 }),
      warm: true,
    };
  },
  // "At seven past, Wren ran down the pier, and jumped aboard."
  seven: (c) => {
    const past = c.at("past", 1.3);
    const jumped = c.at("jumped", 3.4);
    if (c.t < past)
      return { ...faceShot(c, 60 + 7 * ease(c.t, 0.2, past), 2.2, {}, true) };
    const x = interpolate(c.t, [past, jumped - 0.1], [150, 1440], clamp);
    const j = ease(c.t, jumped - 0.25, jumped + 0.35);
    const wx = c.t < jumped - 0.25 ? x : 1440 + 240 * j;
    const wy = G - 90 * j - Math.sin(j * Math.PI) * 170;
    const run = c.t < jumped - 0.25;
    return {
      cam: { x: Math.min(wx + 200, 1560), y: G - 330, z: c.t > jumped - 0.2 ? 1.25 : 1.4 },
      set: <Pier frame={c.frame} eve />,
      actors: (
        <>
          {pip(c, 1030, { mood: "shock", talk: true })}
          {brack(c, 1390, { flip: true, mood: "shock" })}
          {baker(c, Math.max(60, x - 330), { s: 1.2, mood: "shock", hold: "🥐", step: run ? c.frame / 5 : undefined, rot: run ? 8 : 0 })}
          {wren(c, wx, { mood: run ? "shock" : "happy", step: run ? c.frame / 4 : undefined, rot: run ? 10 : 0, y: run ? G - Math.abs(Math.sin(c.frame / 3)) * 18 : wy })}
        </>
      ),
    };
  },
  // "Brack cast off. "You were saying, Pip?""
  saying: (c) => {
    const cast = c.at("cast", 0.4);
    const saying = c.at("saying", 1.9) - 0.2;
    const fx = 380 * ease(c.t, cast + 0.2, end(c) + 1.5);
    if (c.t < saying) {
      const bx = interpolate(c.t, [cast, cast + 0.7], [1390, 1620], clamp);
      return {
        cam: lerpCam({ x: 1400, y: G - 330, z: 1.35 }, { x: 1500, y: G - 330, z: 1.3 }, ease(c.t, 0, saying)),
        set: <Pier frame={c.frame} eve fx={fx} ropeUp={c.t < cast} />,
        actors: (
          <>
            {pip(c, 1030, { mood: "happy", talk: true })}
            {brack(c, bx + fx * (c.t > cast + 0.7 ? 1 : 0), { flip: c.t < cast + 0.1, mood: "smug", y: G - 90 * ease(c.t, cast + 0.4, cast + 0.7) })}
            {wren(c, 1900 + fx, { y: G - 90, mood: "happy", flip: true })}
          </>
        ),
      };
    }
    return {
      cam: lerpCam({ x: 1700 + fx, y: pipFace(c) - 70, z: 2.2 }, { x: 1700 + fx, y: pipFace(c) - 70, z: 2.6 }, ease(c.t, saying, end(c))),
      set: <Pier frame={c.frame} eve fx={fx} ropeUp={false} />,
      actors: (
        <>
          {wren(c, 1900 + fx, { y: G - 90, mood: "happy", flip: true })}
          {brack(c, 1640 + fx, { y: G - 90, mood: "smug", talk: c.t < c.dur })}
        </>
      ),
      warm: true,
    };
  },
  // "So I don't care what my watch says..." (loops to the first line)
  end: (c) => ({
    cam: lerpCam({ x: 900, y: pipFace(c), z: 2.3 }, { x: TX, y: BOARD_Y - 20, z: 2.4 }, ease(c.t, 0.9, end(c) + 0.7)),
    set: <Square frame={c.frame} m={SLOW} wind={2} />,
    actors: pip(c, 900, { mood: "smug", hold: "⌚", talk: c.t < 1.9 }),
  }),
};

export const film: Film = {
  shots,
  beats: [
    { scene: "rule", word: "yesterday", sound: "tick", volume: 0.4 },
    { scene: "tower", word: "seven", sound: "pop", volume: 0.3 },
    { scene: "baker", word: "shut", sound: "thud", volume: 0.5 },
    { scene: "lunch", word: "climbed", sound: "swish", volume: 0.3 },
    { scene: "lunch", word: "tick", sound: "tick", volume: 0.8 },
    { scene: "quiet", word: "white", sound: "pop", volume: 0.4 },
    { scene: "five", word: "and", sound: "swish", volume: 0.3 },
    { scene: "dot", word: "dot", sound: "ding", volume: 0.5 },
    { scene: "dot", word: "left", sound: "trainWhistle", volume: 0.2 },
    { scene: "back", word: "seven", sound: "mouseClick", volume: 0.7 },
    { scene: "stuck", word: "wouldnt", sound: "thud", volume: 0.5 },
    { scene: "stuck", word: "horn", sound: "trainWhistle", volume: 0.4 },
    { scene: "pier", word: "ran", sound: "swish", volume: 0.3 },
    { scene: "yap", word: "cat", sound: "pop", volume: 0.4 },
    { scene: "yap", word: "boots", sound: "pop", volume: 0.4 },
    { scene: "yap", word: "soup", sound: "pop", volume: 0.4 },
    { scene: "struck", word: "struck", sound: "ding", volume: 0.7 },
    { scene: "seven", word: "jumped", sound: "whoosh", volume: 0.4 },
    { scene: "saying", word: "cast", sound: "swish", volume: 0.4 },
  ],
};
