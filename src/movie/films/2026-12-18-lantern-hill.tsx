import React from "react";
import { interpolate, random } from "remotion";
import { Bubble, Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { GROUND, Sky } from "../sets";

// Places and props for "The Hill Nobody Looks At".
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;

// The hill rises on the right. Everybody in the square stands with their back to it (they face LEFT).
const HILL_X0 = 1640;
const PEAK_X = 2150;
const PEAK_H = 560;
const hillH = (x: number) => {
  if (x <= HILL_X0) return 0;
  if (x >= PEAK_X) return PEAK_H - Math.min(120, (x - PEAK_X) * 0.5);
  const u = (x - HILL_X0) / (PEAK_X - HILL_X0);
  return PEAK_H * u * u * (3 - 2 * u);
};
const hillY = (x: number) => G - hillH(x);
const MARA_X = 2110;
const STAGE_X = 1420;

// ------------------------------------------------------------ the place

const Houses: React.FC<{ dusk: boolean; lit: number }> = ({ dusk, lit }) => (
  <g>
    {Array.from({ length: 11 }).map((_, i) => {
      const x = -120 + i * 165;
      const h = 250 + random(`hh${i}`) * 170;
      const wall = dusk ? ["#5b3f6e", "#6a4a78", "#4f3a66"][i % 3] : ["#e8b48a", "#d9a37a", "#f0c49c"][i % 3];
      return (
        <g key={i}>
          <rect x={x} y={G - 40 - h} width={155} height={h + 40} fill={wall} stroke={INK} strokeWidth={6} />
          <polygon points={`${x - 12},${G - 40 - h} ${x + 77},${G - 120 - h} ${x + 167},${G - 40 - h}`} fill={dusk ? "#8a3f46" : "#b5483a"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {[0, 1].map((r) => (
            <rect key={r} x={x + 38} y={G - 10 - h + r * 120} width={74} height={66} fill={dusk ? "#ffd27a" : "#fff6d9"} stroke={INK} strokeWidth={5} opacity={dusk ? 0.55 + 0.4 * (random(`w${i}${r}`) < 0.5 ? 1 : lit) : 1} />
          ))}
        </g>
      );
    })}
  </g>
);

const ClockFace: React.FC<{ r: number; h: number; m: number }> = ({ r, h, m }) => (
  <g>
    <circle r={r} fill="#fff8e7" stroke={INK} strokeWidth={r * 0.1} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-r * 0.86} x2={0} y2={-r * (i % 3 ? 0.76 : 0.66)} stroke={INK} strokeWidth={i % 3 ? r * 0.04 : r * 0.07} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={r * 0.1} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={INK} strokeWidth={r * 0.06} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={r * 0.07} fill={INK} />
  </g>
);

const Tower: React.FC<{ x: number; h: number; m: number; dusk: boolean }> = ({ x, h, m, dusk }) => (
  <g transform={`translate(${x} ${G})`}>
    <rect x={-80} y={-820} width={160} height={820} fill={dusk ? "#6a4a78" : "#d9a37a"} stroke={INK} strokeWidth={7} />
    <polygon points="-100,-820 0,-960 100,-820" fill={dusk ? "#8a3f46" : "#b5483a"} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-30,-790 q30,-60 60,0 z" fill="#e0b23e" stroke={INK} strokeWidth={5} />
    <g transform="translate(0 -660)">
      <ClockFace r={64} h={h} m={m} />
    </g>
    <rect x={-26} y={-190} width={52} height={190} fill="#4a2c1d" stroke={INK} strokeWidth={5} />
  </g>
);

const Bulbs: React.FC<{ x1: number; y1: number; x2: number; y2: number; sag: number; lit: number; frame: number; n?: number }> = ({ x1, y1, x2, y2, sag, lit, frame, n = 9 }) => {
  const pts = Array.from({ length: n + 1 }).map((_, i) => {
    const u = i / n;
    return { x: x1 + (x2 - x1) * u, y: y1 + (y2 - y1) * u + Math.sin(Math.PI * u) * sag };
  });
  return (
    <g>
      <path d={pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ")} fill="none" stroke={INK} strokeWidth={5} />
      {pts.slice(1, -1).map((p, i) => (
        <g key={i}>
          {lit > 0 ? <circle cx={p.x} cy={p.y + 18} r={34} fill="#ffe08a" opacity={0.35 * lit} /> : null}
          <circle cx={p.x} cy={p.y + 16} r={12} fill={lit > 0.3 ? ["#ffe08a", "#ffb3c7", "#9be7ff"][i % 3] : "#7b6a8a"} stroke={INK} strokeWidth={3} opacity={lit > 0.3 ? 0.85 + 0.15 * Math.sin(frame / 6 + i) : 1} />
        </g>
      ))}
    </g>
  );
};

const Bandstand: React.FC<{ lit: number; frame: number; dusk: boolean }> = ({ lit, frame, dusk }) => (
  <g>
    <Bulbs x1={STAGE_X - 150} y1={G - 400} x2={940} y2={G - 520} sag={70} lit={lit} frame={frame} />
    <Bulbs x1={STAGE_X + 150} y1={G - 400} x2={1720} y2={G - 470} sag={60} lit={lit} frame={frame} n={6} />
    <rect x={STAGE_X - 150} y={G - 70} width={300} height={70} fill="#9a6a38" stroke={INK} strokeWidth={7} />
    {[-130, 130].map((dx) => <rect key={dx} x={STAGE_X + dx - 12} y={G - 400} width={24} height={330} fill="#e8d6b0" stroke={INK} strokeWidth={5} />)}
    <polygon points={`${STAGE_X - 190},${G - 395} ${STAGE_X},${G - 510} ${STAGE_X + 190},${G - 395}`} fill={dusk ? "#8a3f46" : "#b5483a"} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={STAGE_X - 150} y={G - 20} width={300} height={20} fill="#7a4a2a" opacity={0} />
    {[0, 1, 2].map((i) => <rect key={i} x={STAGE_X - 215 + i * 0} y={G - 22 * (i + 1)} width={65 - i * 12} height={22} fill="#b58450" stroke={INK} strokeWidth={4} />)}
  </g>
);

const Hill: React.FC<{ dusk: boolean; frame: number; lantern?: boolean }> = ({ dusk, frame, lantern = true }) => {
  const pts: string[] = [];
  for (let x = HILL_X0 - 60; x <= 3000; x += 40) pts.push(`${x},${hillY(x)}`);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p}`).join(" ");
  const rim = Array.from({ length: 28 }).map((_, i) => HILL_X0 + 20 + i * 24).filter((x) => x < 2330);
  return (
    <g>
      <path d={`${path} V${G + 800} H${HILL_X0 - 60} Z`} fill={dusk ? "#3d5a55" : "#78b062"} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M${HILL_X0 + 120},${G + 6} Q${HILL_X0 + 280},${G - 140} ${HILL_X0 + 360},${hillY(HILL_X0 + 360) + 10} T${PEAK_X - 20},${hillY(PEAK_X - 20) + 6}`} fill="none" stroke={dusk ? "#8a7a68" : "#d9c79e"} strokeWidth={26} strokeLinecap="round" opacity={0.85} />
      {rim.map((x, i) => (
        <path key={i} d={`M${x},${hillY(x) + 3} q4,-22 10,0`} fill="none" stroke={dusk ? "#5e8a6e" : "#4f8a3f"} strokeWidth={6} strokeLinecap="round" />
      ))}
      {lantern ? (
        <g transform={`translate(2270 ${hillY(2270)})`}>
          <rect x={-8} y={-300} width={16} height={300} fill="#3a2a22" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={-330} r={90} fill="#ffe08a" opacity={0.28 + 0.06 * Math.sin(frame / 7)} />
          <rect x={-30} y={-370} width={60} height={70} rx={10} fill="#ffd45a" stroke={INK} strokeWidth={6} />
          <polygon points="-40,-370 0,-410 40,-370" fill="#3a2a22" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
    </g>
  );
};

// Pale notes drifting from the singer, left over the town.
const Notes: React.FC<{ frame: number; x0: number; y0: number; alpha?: number; colour?: boolean; reach?: number }> = ({ frame, x0, y0, alpha = 1, colour, reach = 1400 }) => {
  if (alpha <= 0) return null;
  const cols = colour ? ["#ff6b8b", "#ffd23f", "#4dc3ff", "#8fe388", "#c29bff"] : ["#ffe9a8", "#f6dcc0", "#ffe9a8", "#f6dcc0", "#ffe9a8"];
  return (
    <g>
      {Array.from({ length: 12 }).map((_, i) => {
        const p = (frame / 120 + i / 12) % 1;
        const x = x0 - p * reach;
        const y = y0 - 80 + Math.sin(p * 9 + i * 1.7) * 70 + p * 140;
        return (
          <text key={i} x={x} y={y} fontSize={74 + (i % 3) * 14} fontWeight={900} fill={cols[i % 5]} stroke={INK} strokeWidth={3} opacity={Math.min(1, p * 8, (1 - p) * 2.2) * alpha} transform={`rotate(${Math.sin(frame / 9 + i) * 14} ${x} ${y})`}>
            {i % 2 ? "♪" : "♫"}
          </text>
        );
      })}
    </g>
  );
};

type PlazaProps = { low?: boolean; frame: number; dusk?: boolean; lit?: number; time?: [number, number]; notes?: number; colour?: boolean; tray?: number; paper?: React.ReactNode; back?: React.ReactNode };
const Plaza: React.FC<PlazaProps> = ({ low, frame, dusk = true, lit = 0, time = [6, 40], notes = 1, colour, tray = -1, paper, back }) => (
  <>
    <Sky mood={dusk ? "dusk" : "day"} frame={frame} />
    <Houses dusk={dusk} lit={lit} />
    <Tower x={900} h={time[0]} m={time[1]} dusk={dusk} />
    <Hill dusk={dusk} frame={frame} />
    <rect x={-400} y={G - 30} width={3400} height={900} fill={dusk ? "#6d5a72" : "#c9b79c"} opacity={0} />
    <g>
      <rect x={-400} y={G - 30} width={3400} height={900} fill={dusk ? "#6d5a72" : "#c9b79c"} />
      {Array.from({ length: 42 }).map((_, i) => {
        const row = Math.floor(i / 14);
        return <ellipse key={i} cx={(i % 14) * 170 + (row % 2) * 85 - 60} cy={G + 40 + row * 90} rx={64 + row * 8} ry={20 + row * 4} fill={dusk ? "#5d4b63" : "#b8a487"} />;
      })}
    </g>
    <Bandstand lit={lit} frame={frame} dusk={dusk} />
    {tray >= 0 ? <Cart tray={tray} /> : <Cart tray={-1} />}
    {back}
    <Notes frame={frame} x0={MARA_X - 60} y0={hillY(MARA_X) - 360} alpha={notes} colour={colour} />
    {low ? <Notes frame={frame + 40} x0={1750} y0={G - 420} alpha={notes} reach={1800} /> : null}
    {paper}
  </>
);

// The baker's bread cart, and the tin tray that crashes off it.
const CART_X = 1110;
const Cart: React.FC<{ tray: number }> = ({ tray }) => {
  const p = Math.max(0, tray);
  const fall = Math.min(1, p / 0.45);
  const ty = G - 262 + fall * fall * 250 - (p > 0.45 ? Math.abs(Math.sin((p - 0.45) * 14)) * 40 * Math.max(0, 1 - (p - 0.45) * 1.6) : 0);
  const tx = CART_X + 20 + fall * 110 + Math.max(0, p - 0.45) * 40;
  const tilt = tray < 0 ? 0 : fall * 40 + (p > 0.45 ? Math.sin((p - 0.45) * 30) * 12 * Math.max(0, 1 - (p - 0.45) * 2) : 0);
  return (
    <g>
      <rect x={CART_X - 90} y={G - 190} width={190} height={110} rx={10} fill="#a8703a" stroke={INK} strokeWidth={6} />
      <rect x={CART_X - 100} y={G - 215} width={210} height={26} rx={8} fill="#c98f4f" stroke={INK} strokeWidth={6} />
      <circle cx={CART_X - 50} cy={G - 62} r={34} fill="#5a3a1c" stroke={INK} strokeWidth={6} />
      <circle cx={CART_X + 60} cy={G - 62} r={34} fill="#5a3a1c" stroke={INK} strokeWidth={6} />
      {tray < 0 || p < 0.02 ? (
        <>
          <ellipse cx={CART_X + 10} cy={G - 226} rx={78} ry={14} fill="#b9c4d0" stroke={INK} strokeWidth={5} />
          {[-40, 0, 40].map((dx) => <ellipse key={dx} cx={CART_X + 10 + dx} cy={G - 248} rx={26} ry={16} fill="#e2a45a" stroke={INK} strokeWidth={4} />)}
        </>
      ) : (
        <>
          {[-40, 0, 40].map((dx, i) => <ellipse key={dx} cx={CART_X + 10 + dx + fall * (i - 1) * 70} cy={Math.min(G - 18, G - 248 + fall * fall * (300 + i * 10))} rx={26} ry={16} fill="#e2a45a" stroke={INK} strokeWidth={4} />)}
          <g transform={`translate(${tx} ${ty}) rotate(${tilt})`}>
            <ellipse cx={0} cy={0} rx={78} ry={14} fill="#b9c4d0" stroke={INK} strokeWidth={5} />
          </g>
        </>
      )}
    </g>
  );
};

// A house front with the door of Mara's home, a packed trunk and a suitcase.
const Doorstep: React.FC<{ frame: number; leaf?: boolean; open?: number; light?: number }> = ({ frame, leaf = true, open = 0, light = 1 }) => {
  const DX = 1300;
  return (
    <>
      <Sky mood="dusk" frame={frame} />
      <rect x={-400} y={G - 980} width={3400} height={1000} fill="#6a4a78" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 8 }).map((_, r) => (
        <line key={r} x1={-400} y1={G - 940 + r * 120} x2={3000} y2={G - 940 + r * 120} stroke="#5b3f6e" strokeWidth={6} />
      ))}
      <rect x={560} y={G - 760} width={220} height={250} fill="#ffd27a" stroke={INK} strokeWidth={8} opacity={0.4 + 0.6 * light} />
      <path d={`M560,${G - 760} h220 M670,${G - 760} v250 M560,${G - 635} h220`} stroke={INK} strokeWidth={6} />
      <rect x={DX - 150} y={G - 470} width={300} height={470} fill="#3a2a22" stroke={INK} strokeWidth={8} />
      {open > 0 ? <rect x={DX - 120} y={G - 440} width={240} height={440} fill="#ffcf6b" /> : null}
      {leaf ? <DoorLeaf x={DX} open={open} /> : null}
      <rect x={DX - 190} y={G - 24} width={380} height={34} fill="#9a8a9e" stroke={INK} strokeWidth={6} />
      <g transform={`translate(${DX + 210} ${G - 560})`}>
        <line x1={0} y1={0} x2={0} y2={40} stroke={INK} strokeWidth={5} />
        <rect x={-24} y={40} width={48} height={64} rx={8} fill="#ffd45a" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={72} r={90} fill="#ffe08a" opacity={0.22 + 0.05 * Math.sin(frame / 8)} />
      </g>
      <Cobbles2 />
      <g>
        <rect x={700} y={G - 150} width={190} height={150} rx={12} fill="#9a6a38" stroke={INK} strokeWidth={7} />
        <path d={`M700,${G - 100} h190 M750,${G - 150} v150 M840,${G - 150} v150`} stroke={INK} strokeWidth={6} />
        <rect x={910} y={G - 100} width={100} height={100} rx={10} fill="#4a7ab8" stroke={INK} strokeWidth={7} />
        <path d={`M940,${G - 100} v-22 h40 v22`} fill="none" stroke={INK} strokeWidth={7} />
      </g>
    </>
  );
};

const Cobbles2: React.FC = () => (
  <g>
    <rect x={-400} y={G - 6} width={3400} height={900} fill="#6d5a72" />
    {Array.from({ length: 36 }).map((_, i) => {
      const row = Math.floor(i / 12);
      return <ellipse key={i} cx={(i % 12) * 250 + (row % 2) * 120 - 100} cy={G + 50 + row * 90} rx={80 + row * 8} ry={22 + row * 4} fill="#5d4b63" />;
    })}
  </g>
);

// The door itself. open 0 = shut; it swings towards the viewer's left as it opens.
const DoorLeaf: React.FC<{ x: number; open: number; latch?: number }> = ({ x, open, latch = 0 }) => {
  const w = 270 * (1 - open * 0.72);
  return (
    <g>
      <rect x={x - 135} y={G - 450} width={w} height={450} fill="#8a4f2a" stroke={INK} strokeWidth={8} />
      <rect x={x - 112} y={G - 420} width={Math.max(0, w - 46)} height={170} rx={6} fill="none" stroke="#6a3a1c" strokeWidth={6} />
      <rect x={x - 112} y={G - 230} width={Math.max(0, w - 46)} height={190} rx={6} fill="none" stroke="#6a3a1c" strokeWidth={6} />
      <g transform={`translate(${x - 135 + w - 36} ${G - 220})`}>
        <circle r={14} fill="#e0b23e" stroke={INK} strokeWidth={4} />
        <rect x={-6} y={-6} width={50} height={12} rx={5} fill="#444" stroke={INK} strokeWidth={4} transform={`rotate(${-latch * 40} 0 0)`} />
      </g>
    </g>
  );
};

// Big clock face that fills the screen.
const ClockClose: React.FC<{ frame: number; h: number; m: number; bell?: number }> = ({ frame, h, m, bell = 0 }) => (
  <>
    <rect x={-400} y={-400} width={3400} height={2800} fill="#3b2d55" />
    <rect x={-400} y={-400} width={3400} height={2800} fill="#8a4f8f" opacity={0.35} />
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={(i * 337) % 2400} cy={(i * 241) % 1800} r={4 + (i % 3) * 2} fill="#fff" opacity={0.55} />)}
    <g transform={`translate(1200 980) rotate(${Math.sin(frame * 2.2) * bell * 3})`}>
      <ClockFace r={420} h={h} m={m} />
    </g>
    <rect x={820} y={1480} width={760} height={40} fill="#3a2a22" opacity={0} />
  </>
);

// The top of the hill, close: lantern, grass, sky.
const HillTop: React.FC<{ frame: number; notes?: number }> = ({ frame, notes = 1 }) => (
  <>
    <Sky mood="dusk" frame={frame} />
    <g>
      <path d={`M-400,${G - 320} Q700,${G - 560} 1500,${G - 470} T3000,${G - 400} V${G + 900} H-400 Z`} fill="#3d5a55" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M${60 + i * 100},${G - 400 + Math.sin(i * 1.3) * 26} q6,-30 14,0`} fill="none" stroke="#5e8a6e" strokeWidth={7} strokeLinecap="round" />)}
      <g transform={`translate(1560 ${G - 450})`}>
        <rect x={-10} y={-380} width={20} height={380} fill="#3a2a22" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-420} r={120} fill="#ffe08a" opacity={0.3 + 0.06 * Math.sin(frame / 7)} />
        <rect x={-38} y={-470} width={76} height={90} rx={12} fill="#ffd45a" stroke={INK} strokeWidth={7} />
        <polygon points="-50,-470 0,-520 50,-470" fill="#3a2a22" stroke={INK} strokeWidth={6} />
      </g>
    </g>
    <Notes frame={frame} x0={1100} y0={G - 880} alpha={notes} reach={900} />
  </>
);

// A sheet of music falling and fluttering.
const Sheet: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-44} y={-58} width={88} height={116} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    {[-30, -12, 6, 24].map((yy) => <line key={yy} x1={-30} y1={yy} x2={30} y2={yy} stroke="#8a7a6a" strokeWidth={3} />)}
    <circle cx={-10} cy={-12} r={7} fill={INK} />
    <circle cx={14} cy={6} r={7} fill={INK} />
    <line x1={-3} y1={-12} x2={-3} y2={-40} stroke={INK} strokeWidth={4} />
    <line x1={21} y1={6} x2={21} y2={-22} stroke={INK} strokeWidth={4} />
  </g>
);

// ------------------------------------------------------------ the people

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });

type Person = { id: string; x: number; s?: number };
const CROWD: Person[] = [
  { id: "a", x: 130 }, { id: "b", x: 260 }, { id: "c", x: 385 }, { id: "d", x: 505 },
  { id: "a", x: 625, s: 1.3 }, { id: "c", x: 745, s: 1.7 }, { id: "d", x: 1050 }, { id: "b", x: 1175 }, { id: "a", x: 1285, s: 1.35 },
];
const DOG_X = 1005;

// Everybody stands with their back to the hill (facing left). When `turn` is a time, a wave of heads
// turns towards the hill from Pip's place outwards (and `back` turns it the other way).
type CrowdOpts = { turnAt?: number; backAt?: number; only?: (p: Person) => boolean; mood?: "happy" | "shock" | "sad" | "smug"; spread?: number; sway?: boolean };
const crowd = (c: Ctx, o: CrowdOpts = {}) =>
  CROWD.filter((p) => (o.only ? o.only(p) : true)).map((p, i) => {
    const d = Math.abs(p.x - 880) / (o.spread ?? 900);
    let flip = true;
    if (o.turnAt !== undefined && c.t >= o.turnAt + d) flip = false;
    if (o.backAt !== undefined && c.t >= o.backAt + d) flip = true;
    const mood = o.turnAt !== undefined && !flip ? "shock" : o.mood ?? "happy";
    return <g key={i}>{who(c, p.id, p.x, { s: p.s ?? 1.5, flip, mood })}</g>;
  });
const dog = (c: Ctx, x = DOG_X, flip = false) => who(c, "dog", x, { s: 1.0, flip });

const FACE0: Cam = { x: 330, y: G - 250, z: 2.4 };

// ------------------------------------------------------------ the shots

const plaza = (c: Ctx, p: Partial<PlazaProps> = {}) => <Plaza frame={c.frame} {...p} />;

const shots: Film["shots"] = {
  // "Nobody here may look at Lantern Hill at dusk. Yesterday, I looked."
  rule: (c) => {
    const yes = c.at("yesterday", 3.0);
    if (c.t < yes)
      return { cam: lerpCam(FACE0, { x: 800, y: G - 280, z: 1.15 }, ease(c.t, 0, yes - 0.1)), set: plaza(c, { low: true }), actors: (<>{crowd(c)}{dog(c)}</>) };
    return {
      cam: lerpCam({ x: 880, y: pipFace(c), z: 2.5 }, { x: 880, y: pipFace(c), z: 3.0 }, ease(c.t, yes, end(c))),
      set: plaza(c),
      actors: pip(c, 880, { mood: "shock", talk: c.t < c.dur, flip: false }),
    };
  },
  // "Every evening, four hundred people turn their backs to it. Even the dogs."
  backs: (c) => {
    const dogs = c.at("dogs", 5.0) - 0.2;
    if (c.t < dogs) return { cam: lerpCam({ x: 650, y: G - 300, z: 0.9 }, { x: 1650, y: G - 450, z: 0.78 }, ease(c.t, 0.2, dogs - 0.2)), set: plaza(c), actors: (<>{crowd(c)}{dog(c)}</>) };
    return { cam: lerpCam({ x: DOG_X, y: G - 110, z: 3.0 }, { x: DOG_X, y: G - 110, z: 3.4 }, ease(c.t, dogs, end(c))), set: plaza(c), actors: dog(c) };
  },
  // "I'm Pip, the mailman. I asked the baker why. He spun me round by the ears. "Other front, Pip.""
  pip: (c) => {
    const ask = c.at("asked", 2.0) - 0.1;
    const ears = c.at("ears", 4.3) - 0.2;
    const round = c.at("round", 3.9) - 0.1;
    const other = c.at("other", 5.3) - 0.1;
    if (c.t >= c.dur)
      return { cam: lerpCam({ x: 790, y: pipFace(c), z: 3.0 }, { x: 790, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)), set: plaza(c), actors: pip(c, 790, { mood: "happy", talk: true, flip: true }), shake: 5 };
    if (c.t < ask) return { cam: lerpCam({ x: 800, y: G - 330, z: 2.0 }, { x: 800, y: G - 330, z: 2.3 }, ease(c.t, 0, ask)), set: plaza(c), actors: pip(c, 800, { mood: "smug", hold: "✉️", talk: true }) };
    if (c.t < Math.min(round, ears))
      return { cam: lerpCam({ x: 880, y: G - 300, z: 1.5 }, { x: 880, y: G - 300, z: 1.7 }, ease(c.t, ask, round)), set: plaza(c), actors: (<>{pip(c, 790, { mood: "happy", talk: c.t < round - 0.4 })}{baker(c, 970, { mood: "smug", flip: true })}</>) };
    if (c.t < other) {
      const spin = ease(c.t, round - 0.2, round + 0.3);
      return {
        cam: lerpCam({ x: 880, y: G - 300, z: 1.7 }, { x: 860, y: G - 300, z: 1.9 }, ease(c.t, round, other)),
        set: plaza(c),
        actors: (<>{pip(c, 790, { mood: "shock", flip: spin > 0.5, rot: spin > 0 && spin < 1 ? Math.sin(spin * Math.PI * 2) * 22 : 0 })}{baker(c, 970, { mood: "smug", flip: true, talk: false })}</>),
      };
    }
    return { cam: lerpCam({ x: 940, y: pipFace(c) + 20, z: 2.5 }, { x: 930, y: pipFace(c) + 20, z: 2.9 }, ease(c.t, other, end(c))), set: plaza(c), actors: (<>{baker(c, 970, { mood: "smug", flip: true, talk: true })}{pip(c, 790, { mood: "shock", flip: true })}</>) };
  },
  // "Then, behind me, a tray crashed. What if somebody was hurt? I turned. Just once."
  crash: (c) => {
    const crashed = c.at("crashed", 2.4) - 0.3;
    const hurt = c.at("hurt", 4.3);
    const turned = c.at("turned", 5.2) - 0.1;
    if (c.t < hurt) {
      const p = c.t < crashed ? -1 : (c.t - crashed) / 1.2;
      return {
        cam: lerpCam({ x: 1000, y: G - 300, z: 1.35 }, { x: 1020, y: G - 280, z: 1.55 }, ease(c.t, 0, hurt)),
        set: plaza(c, { tray: p }),
        actors: pip(c, 880, { mood: p >= 0 ? "shock" : "smug", flip: true, hold: "✉️" }),
        shake: p > 0.4 && p < 0.7 ? 8 : 0,
      };
    }
    if (c.t < turned) return { cam: lerpCam({ x: 880, y: pipFace(c) + 10, z: 2.4 }, { x: 880, y: pipFace(c) + 10, z: 2.8 }, ease(c.t, hurt, turned)), set: plaza(c, { tray: 1.4 }), actors: pip(c, 880, { mood: "shock", flip: true, talk: true }) };
    return {
      cam: lerpCam({ x: 900, y: pipFace(c) + 10, z: 2.8 }, { x: 930, y: pipFace(c) + 10, z: 3.2 }, ease(c.t, turned, end(c))),
      set: plaza(c, { tray: 1.4 }),
      actors: pip(c, 880, { mood: "shock", flip: false, talk: c.t < c.dur }),
      fx: c.t > turned + 0.2 ? <Bubble x={1040} y={pipFace(c) - 250} p={Math.min(1, (c.t - turned) * 4)} text="!" /> : undefined,
    };
  },
  // "Four hundred heads turned with mine. Up on the hill stood a girl, holding her music."
  heads: (c) => {
    const heads = c.at("heads", 1.5) - 0.2;
    const up = c.at("up", 3.2) - 0.15;
    const holding = c.at("holding", 5.0) - 0.1;
    if (c.t < up) {
      const only = (p: Person) => p.x < 1300;
      return { cam: lerpCam({ x: 760, y: G - 280, z: 1.0 }, { x: 1000, y: G - 280, z: 1.0 }, ease(c.t, 0, up)), set: plaza(c), actors: (<>{crowd(c, { turnAt: heads, only })}{dog(c, DOG_X, c.t >= heads + 0.3)}{pip(c, 880, { flip: false, mood: "shock" })}</>) };
    }
    if (c.t < holding)
      return {
        cam: lerpCam({ x: 1880, y: G - 700, z: 1.0 }, { x: MARA_X - 60, y: G - 790, z: 2.0 }, ease(c.t, up, holding)),
        set: plaza(c, { notes: 0.6 }),
        actors: who(c, "mara", MARA_X, { y: hillY(MARA_X), s: 1.3, flip: true, mood: "shock", hold: "🎼" }),
      };
    return { cam: lerpCam({ x: MARA_X - 60, y: G - 790, z: 2.0 }, { x: MARA_X - 60, y: G - 780, z: 2.5 }, ease(c.t, holding, end(c))), set: plaza(c, { notes: 0.3 }), actors: who(c, "mara", MARA_X, { y: hillY(MARA_X), s: 1.3, flip: true, mood: "shock", hold: "🎼" }) };
  },
  // "Her music fell. She ran down the hill, and the singing stopped."
  ran: (c) => {
    const fell = c.at("fell", 1.2) - 0.1;
    const ran = c.at("ran", 2.0) - 0.1;
    const sing = c.at("singing", 4.2) - 0.1;
    const f = ease(c.t, fell, fell + 1.6);
    const sheetAt = (bx: number, by: number, sc: number) => (c.t >= fell ? <Sheet x={bx - f * 90 + Math.sin(f * 14) * 40} y={by - 130 + f * 130} rot={-30 + f * 160 + Math.sin(f * 12) * 30} s={sc} /> : null);
    const sheet = sheetAt(MARA_X - 90, hillY(MARA_X), 1.3);
    if (c.t < ran) return { cam: lerpCam({ x: 1400, y: G - 640, z: 2.2 }, { x: 1400, y: G - 640, z: 2.5 }, ease(c.t, 0, ran)), set: <HillTop frame={c.frame} notes={c.t < fell ? 0.6 : 0.2} />, actors: who(c, "mara", 1400, { y: G - 452, s: 1.3, flip: true, mood: "shock", hold: c.t < fell ? "🎼" : undefined }), fx: sheetAt(1290, G - 452, 1.1) };
    const x = interpolate(c.t, [ran, ran + 1.8], [MARA_X, 1500], clamp);
    return {
      cam: lerpCam({ x: MARA_X - 100, y: G - 700, z: 1.5 }, { x: 1750, y: G - 380, z: 1.1 }, ease(c.t, ran, sing + 0.4)),
      set: plaza(c, { notes: Math.max(0, 1 - (c.t - ran) * 0.9), paper: sheet }),
      actors: who(c, "mara", x, { y: hillY(x), s: 1.3, flip: true, mood: "sad", step: c.frame / 3 }),
    };
  },
  // ""Mara," the baker whispered. "Tonight she sings in the square. Seven o'clock. Her family leaves at dawn.""
  clock: (c) => {
    const seven = c.at("seven", 5.0) - 0.15;
    const dawn = c.at("dawn", 7.6) - 0.2;
    const mm = 40 + Math.floor(c.t * 1.2);
    if (c.t < seven)
      return { cam: lerpCam({ x: 970, y: pipFace(c) + 15, z: 2.3 }, { x: 970, y: pipFace(c) + 15, z: 2.8 }, ease(c.t, 0, seven)), set: plaza(c, { notes: 0 }), actors: baker(c, 970, { mood: "sad", flip: true, talk: true }) };
    if (c.t < dawn) return { cam: { x: 1200, y: 980, z: 1.0 }, set: <ClockClose frame={c.frame} h={6} m={mm} />, actors: null, shake: 2 };
    return { cam: lerpCam({ x: 1100, y: G - 280, z: 1.5 }, { x: 1100, y: G - 280, z: 1.7 }, ease(c.t, dawn, end(c))), set: <Doorstep frame={c.frame} />, actors: null };
  },
  // "Two years ago, Mara sang in this square. She opened her eyes. Four hundred faces."
  faces: (c) => {
    const eyes = c.at("eyes", 3.6) - 0.15;
    const four = c.at("four", 5.4) - 0.2;
    const lookers = (flip: boolean) => CROWD.filter((p) => p.x > 300 && p.x < 1260).map((p, i) => <g key={i}>{who(c, p.id, p.x, { s: p.s ?? 1.5, flip, mood: "happy" })}</g>);
    if (c.t < eyes)
      return { cam: lerpCam({ x: 1380, y: G - 280, z: 1.7 }, { x: 1400, y: G - 280, z: 2.0 }, ease(c.t, 0, eyes)), set: plaza(c, { dusk: false, notes: 0 }), actors: who(c, "mara", STAGE_X, { y: G - 70, s: 1.25, flip: true, mood: "happy", talk: true }), sepia: true };
    if (c.t < four) return { cam: lerpCam({ x: 1400, y: G - 300, z: 2.3 }, { x: 1400, y: G - 300, z: 2.7 }, ease(c.t, eyes, four)), set: plaza(c, { dusk: false, notes: 0 }), actors: who(c, "mara", STAGE_X, { y: G - 70, s: 1.25, flip: true, mood: "shock" }), sepia: true };
    return { cam: lerpCam({ x: 1000, y: G - 250, z: 1.0 }, { x: 1250, y: G - 250, z: 0.95 }, ease(c.t, four, end(c))), set: plaza(c, { dusk: false, notes: 0 }), actors: (<>{lookers(false)}{who(c, "mara", STAGE_X, { y: G - 70, s: 1.25, flip: true, mood: "shock" })}</>), sepia: true };
  },
  // "She stopped, mid-note. Her father said, "Sing to my back." He turned around. So did the street."
  father: (c) => {
    const said = c.at("said", 3.2) - 0.1;
    const turned = c.at("turned", 6.0) - 0.1;
    const street = c.at("street", 7.2) - 0.2;
    const mara = who(c, "mara", STAGE_X, { y: G - 70, s: 1.25, flip: true, mood: "sad" });
    const lookers = CROWD.filter((p) => p.x > 300 && p.x < 1260).map((p, i) => {
      const flip = c.t >= street + Math.abs(p.x - 1200) / 1500;
      return <g key={i}>{who(c, p.id, p.x, { s: p.s ?? 1.5, flip, mood: "happy" })}</g>;
    });
    if (c.t < said) return { cam: lerpCam({ x: 1400, y: G - 300, z: 2.5 }, { x: 1400, y: G - 300, z: 3.0 }, ease(c.t, 0, said)), set: plaza(c, { dusk: false, notes: 0 }), actors: mara, sepia: true };
    if (c.t < turned) {
      return { cam: lerpCam({ x: 1300, y: G - 280, z: 2.1 }, { x: 1300, y: G - 280, z: 2.4 }, ease(c.t, said, turned)), set: plaza(c, { dusk: false, notes: 0 }), actors: (<>{mara}{who(c, "dad", 1230, { s: 1.5, flip: false, mood: "sad", talk: c.t < said + 1.2 })}</>), sepia: true };
    }
    return {
      cam: lerpCam({ x: 1300, y: G - 280, z: 2.0 }, { x: 900, y: G - 260, z: 1.1 }, ease(c.t, turned, end(c))),
      set: plaza(c, { dusk: false, notes: 0 }),
      actors: (<>{mara}{who(c, "dad", 1230, { s: 1.5, flip: c.t >= turned + 0.2, mood: "sad" })}{lookers}</>),
      sepia: true,
    };
  },
  // "I ran to her house and shouted through the door. "I saw nothing!" "You saw everything, Pip," said the door."
  door: (c) => {
    const ran = c.at("ran", 0.7);
    const door = c.at("door", 3.2) - 0.1;
    const nothing = c.at("nothing", 4.4) - 0.1;
    const said = c.at("said", 7.0) - 0.1;
    if (c.t < door) {
      const x = interpolate(c.t, [0.1, ran + 1.8], [500, 1040], clamp);
      return { cam: lerpCam({ x: 640, y: G - 260, z: 1.3 }, { x: 1080, y: G - 260, z: 1.4 }, ease(c.t, 0, door)), set: <Doorstep frame={c.frame} />, actors: pip(c, x, { step: c.t < ran + 1.8 ? c.frame / 3 : undefined, mood: "shock", flip: false }) };
    }
    if (c.t < said) {
      const shout = c.t > nothing - 0.2;
      return {
        cam: lerpCam({ x: 1110, y: pipFace(c) + 10, z: 2.2 }, { x: 1130, y: pipFace(c) + 10, z: 2.6 }, ease(c.t, door, said)),
        set: <Doorstep frame={c.frame} />,
        actors: pip(c, 1040, { mood: shout ? "angry" : "shock", flip: false, talk: true, rot: shout ? Math.sin(c.frame / 2) * 3 : 0 }),
        fx: c.t > nothing ? <Bubble x={1040} y={pipFace(c) - 270} p={Math.min(1, (c.t - nothing) * 4)} text="!" /> : undefined,
      };
    }
    return { cam: lerpCam({ x: 1230, y: G - 250, z: 1.9 }, { x: 1230, y: G - 250, z: 2.3 }, ease(c.t, said, end(c))), set: <Doorstep frame={c.frame} light={0.6} />, actors: pip(c, 1040, { mood: "sad", flip: false, talk: c.t < c.dur }) };
  },
  // "The tower said quarter to seven. For once, my mouth had nothing left."
  tower: (c) => {
    const once = c.at("once", 3.1) - 0.1;
    if (c.t < once) return { cam: { x: 1130, y: 980, z: 1.0 }, set: <ClockClose frame={c.frame} h={6} m={45 - (c.t < 0.5 ? 1 : 0)} />, actors: null, shake: 2 };
    return { cam: lerpCam({ x: 1050, y: pipFace(c) + 30, z: 2.0 }, { x: 1050, y: pipFace(c) + 40, z: 2.5 }, ease(c.t, once, end(c))), set: <Doorstep frame={c.frame} light={0.5} />, actors: pip(c, 1040, { mood: "sad", flip: false, rot: -4 }) };
  },
  // "So I turned my back to her door. And I said it."
  back: (c) => {
    const back = c.at("back", 1.8) - 0.15;
    const said = c.at("said", 3.4) - 0.1;
    const t = ease(c.t, back - 0.3, back + 0.3);
    return {
      cam: lerpCam({ x: 1150, y: G - 280, z: 1.6 }, { x: 1110, y: pipFace(c) + 20, z: 2.2 }, ease(c.t, 0, said)),
      set: <Doorstep frame={c.frame} light={0.5} />,
      actors: pip(c, 1040, { mood: c.t < said ? "sad" : "smug", flip: t > 0.5, talk: c.t > said - 0.6 && c.t < c.dur, rot: t > 0 && t < 1 ? Math.sin(t * Math.PI) * 16 : 0 }),
    };
  },
  // ""Sing to my back.""
  sing2: (c) => ({
    cam: lerpCam({ x: 1110, y: pipFace(c) + 10, z: 3.0 }, { x: 1130, y: pipFace(c) + 10, z: 3.5 }, ease(c.t, 0, end(c))),
    set: <Doorstep frame={c.frame} light={0.5} />,
    actors: pip(c, 1040, { mood: "sad", flip: true, talk: c.t < c.dur }),
  }),
  // "A long time. Then, the latch."
  latch: (c) => {
    const lat = c.at("latch", 2.4) - 0.1;
    const l = ease(c.t, lat, lat + 0.25);
    const op = ease(c.t, lat + 0.3, lat + 1.3) * 0.7;
    if (c.t < lat - 0.2) return { cam: lerpCam({ x: 1130, y: G - 250, z: 1.5 }, { x: 1170, y: G - 250, z: 1.9 }, ease(c.t, 0, lat)), set: <Doorstep frame={c.frame} light={0.5} />, actors: pip(c, 1040, { mood: "sad", flip: true }) };
    return {
      cam: lerpCam({ x: 1130, y: G - 250, z: 1.7 }, { x: 1130, y: G - 270, z: 2.0 }, ease(c.t, lat - 0.2, end(c))),
      set: <Doorstep frame={c.frame} leaf={false} open={op > 0 ? 1 : 0} light={0.8} />,
      actors: (<>{op > 0.02 ? who(c, "mara", 1370, { s: 1.4, flip: true, mood: "sad" }) : null}{pip(c, 1040, { mood: "sad", flip: true })}</>),
      fx: <DoorLeaf x={1300} open={op} latch={l} />,
    };
  },
  // "The bell struck seven. Four hundred backs stood in the square, and mine stood in front."
  square: (c) => {
    const four = c.at("four", 2.5) - 0.15;
    const mine = c.at("mine", 6.0) - 0.2;
    if (c.t < four) return { cam: { x: 1200, y: 980, z: 1.0 }, set: <ClockClose frame={c.frame} h={7} m={0} bell={Math.max(0, 1 - c.t * 0.5)} />, actors: null, shake: 6 };
    if (c.t < mine)
      return { cam: lerpCam({ x: 640, y: G - 280, z: 0.95 }, { x: 1100, y: G - 280, z: 0.95 }, ease(c.t, four, mine)), set: plaza(c, { lit: 1, notes: 0, time: [7, 0] }), actors: (<>{crowd(c, { mood: "happy" })}{dog(c)}{baker(c, 970, { flip: true, mood: "happy" })}{pip(c, 1230, { flip: true, mood: "happy" })}</>), warm: true };
    return { cam: lerpCam({ x: 1200, y: G - 280, z: 1.8 }, { x: 1230, y: pipFace(c) + 20, z: 2.4 }, ease(c.t, mine, end(c))), set: plaza(c, { lit: 1, notes: 0, time: [7, 0] }), actors: pip(c, 1230, { flip: true, mood: "happy" }), warm: true };
  },
  // "Mara climbed the bandstand. She opened her eyes. And she sang."
  sing: (c) => {
    const eyes = c.at("eyes", 2.3) - 0.2;
    const sang = c.at("sang", 4.3) - 0.2;
    const x = interpolate(c.t, [0.2, 2.0], [1700, STAGE_X + 20], clamp);
    const yy = x < 1600 ? (x < STAGE_X + 150 ? G - 70 : G - 22 * Math.max(0, Math.min(3, (1600 - x) / 30))) : hillY(x);
    const pose = (mood: "happy" | "shock" | "sad") => who(c, "mara", x, { y: yy, s: 1.3, flip: true, mood, step: c.t < 2.0 ? c.frame / 4 : undefined, talk: c.t > sang });
    const backs = (<>{pip(c, 1230, { flip: true, mood: "happy" })}{baker(c, 970, { flip: true, mood: "happy" })}{crowd(c, { only: (p) => p.x > 1000 })}</>);
    if (c.t < eyes) return { cam: lerpCam({ x: 1560, y: G - 260, z: 1.3 }, { x: 1440, y: G - 260, z: 1.6 }, ease(c.t, 0, eyes)), set: plaza(c, { lit: 0.6, notes: 0, time: [7, 0] }), actors: (<>{backs}{pose("sad")}</>), warm: true };
    if (c.t < sang) return { cam: lerpCam({ x: 1440, y: G - 300, z: 2.6 }, { x: 1430, y: G - 300, z: 3.0 }, ease(c.t, eyes, sang)), set: plaza(c, { lit: 0.8, notes: 0, time: [7, 0] }), actors: pose("happy"), warm: true };
    return { cam: lerpCam({ x: 1400, y: G - 300, z: 2.0 }, { x: 1000, y: G - 300, z: 0.95 }, ease(c.t, sang, end(c))), set: plaza(c, { lit: 1, notes: 1, colour: true, time: [7, 0] }), actors: (<>{crowd(c)}{dog(c)}{backs}{pose("happy")}</>), warm: true };
  },
  // ""Again," said the baker. He didn't turn around."
  again: (c) => {
    const turn = c.at("turn", 2.2) - 0.1;
    return {
      cam: lerpCam({ x: 970, y: pipFace(c) + 15, z: 2.5 }, { x: 960, y: pipFace(c) + 15, z: 2.0 }, ease(c.t, 0, end(c))),
      set: plaza(c, { lit: 1, notes: 1, colour: true, time: [7, 0] }),
      actors: (<>{baker(c, 970, { flip: true, mood: "happy", talk: c.t < turn - 0.5 })}{pip(c, 790, { flip: true, mood: "happy" })}</>),
      warm: true,
    };
  },
  // "So if you ever hear singing, don't look..." (loops to the first line)
  end: (c) => ({
    cam: lerpCam({ x: 760, y: G - 280, z: 1.15 }, FACE0, ease(c.t, 0.5, end(c) + 0.4)),
    set: plaza(c, { lit: Math.max(0, 1 - c.t * 0.8), low: true }),
    actors: (<>{crowd(c)}{dog(c)}{pip(c, 880, { flip: true, mood: "smug", talk: c.t < c.dur })}</>),
  }),
};

export const film: Film = {
  shots,
  beats: [
    { scene: "crash", word: "crashed", sound: "thud", volume: 0.8 },
    { scene: "crash", word: "turned", sound: "swish", volume: 0.4 },
    { scene: "heads", word: "heads", sound: "whoosh", volume: 0.4 },
    { scene: "ran", word: "ran", sound: "swish", volume: 0.3 },
    { scene: "clock", word: "seven", sound: "tick", volume: 0.5 },
    { scene: "father", word: "turned", sound: "swish", volume: 0.3 },
    { scene: "door", word: "nothing", sound: "pop", volume: 0.4 },
    { scene: "tower", word: "tower", sound: "tick", volume: 0.5 },
    { scene: "latch", word: "latch", sound: "mouseClick", volume: 0.6 },
    { scene: "square", word: "bell", sound: "ding", volume: 0.7 },
    { scene: "sing", word: "sang", sound: "sparkle", volume: 0.5 },
  ],
};
