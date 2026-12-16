import React from "react";
import { interpolate, random } from "remotion";
import { Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND, LampPost, Sky } from "../sets";

// "The Thousand Coins of Yapton": the fountain square, the street with its cellar hatches, the drain
// shaft, the underground pipe, the post office cellar, and the old windmill in the past.
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const FX = 1200; // fountain centre
const DX = 1800; // the drain grate
const HALL_X = 2090;
const CART_X = 520;
const WHEEL_R = 66;

// ------------------------------------------------------------------ props

const Coin: React.FC<{ x: number; y: number; r?: number; rot?: number; scratch?: boolean; flat?: number; color?: string }> = ({ x, y, r = 36, rot = 0, scratch, flat = 1, color = "#f2c230" }) => (
  <g transform={`translate(${x} ${y}) scale(${flat} 1)`}>
    <circle r={r} fill={color} stroke={INK} strokeWidth={Math.max(3, r / 7)} />
    <circle r={r * 0.72} fill="none" stroke="#b8860b" strokeWidth={Math.max(2, r / 12)} />
    <g transform={`rotate(${rot})`}>
      <polygon points={`0,${-r * 0.45} ${r * 0.13},${-r * 0.14} ${r * 0.43},${-r * 0.14} ${r * 0.19},${r * 0.07} ${r * 0.27},${r * 0.38} 0,${r * 0.2} ${-r * 0.27},${r * 0.38} ${-r * 0.19},${r * 0.07} ${-r * 0.43},${-r * 0.14} ${-r * 0.13},${-r * 0.14}`} fill="#b8860b" />
    </g>
    {scratch ? <path d={`M${-r * 0.7},${-r * 0.05} L${r * 0.7},${r * 0.05}`} stroke={INK} strokeWidth={Math.max(3, r / 8)} strokeLinecap="round" /> : null}
  </g>
);

const COIN_COLORS = ["#f2c230", "#d9dde4", "#c98a4b", "#f2c230", "#e8b923"];
const COINS = Array.from({ length: 150 }).map((_, i) => ({
  x: FX - 372 + (i % 50) * 15.2 + (random(`cx${i}`) - 0.5) * 6,
  y: G - 62 - Math.floor(i / 50) * 20 - random(`cy${i}`) * 8,
  color: COIN_COLORS[Math.floor(random(`cc${i}`) * COIN_COLORS.length)],
  ph: random(`cp${i}`) * 6.28,
}));
const TAKEN = 15;
const takenSpot = { x: COINS[TAKEN].x, y: COINS[TAKEN].y };

type FountainProps = { frame: number; gone?: boolean; drip?: number };
const Fountain: React.FC<FountainProps> = ({ frame, gone, drip }) => (
  <g>
    <rect x={FX - 420} y={G - 300} width={840} height={300} rx={24} fill="#b9b3c9" stroke={INK} strokeWidth={9} />
    <rect x={FX - 390} y={G - 262} width={780} height={222} rx={14} fill="#6cc3f0" stroke={INK} strokeWidth={6} />
    {COINS.map((k, i) =>
      gone && i === TAKEN ? null : (
        <g key={i}>
          <circle cx={k.x} cy={k.y} r={12} fill={k.color} stroke={INK} strokeWidth={2.5} />
          {Math.sin(frame / 8 + k.ph) > 0.93 ? <path d={`M${k.x - 20},${k.y} h40 M${k.x},${k.y - 20} v40`} stroke="#fff" strokeWidth={4} strokeLinecap="round" /> : null}
        </g>
      ),
    )}
    <path d={`M${FX - 390},${G - 250} ${Array.from({ length: 14 }).map((_, i) => `q28,${i % 2 ? 7 : -7} 56,0`).join(" ")}`} fill="none" stroke="#e6f6ff" strokeWidth={6} opacity={0.8} transform={`translate(${Math.sin(frame / 12) * 8} 0)`} />
    <rect x={FX - 40} y={G - 760} width={80} height={470} fill="#c4bfd4" stroke={INK} strokeWidth={8} />
    <ellipse cx={FX} cy={G - 770} rx={190} ry={44} fill="#cfc9dd" stroke={INK} strokeWidth={8} />
    <path d={`M${FX - 150},${G - 770} q150,-170 300,0`} fill="none" stroke="#a9e1ff" strokeWidth={10} strokeLinecap="round" opacity={0.85} />
    {Array.from({ length: 5 }).map((_, i) => {
      const p = ((frame * 1.6 + i * 14) % 70) / 70;
      return <circle key={i} cx={FX + (i % 2 ? 1 : -1) * (30 + p * 150)} cy={G - 770 + p * 440} r={7} fill="#a9e1ff" opacity={1 - p} />;
    })}
    <rect x={FX - 440} y={G - 314} width={880} height={36} rx={18} fill="#d8d2e6" stroke={INK} strokeWidth={8} />
    {drip ? (() => {
      const p = ((frame / 30) % 1.2) / 1.2;
      return (
        <g>
          <circle cx={FX - 40} cy={G - 280 + p * 150} r={11} fill="#f2c230" stroke={INK} strokeWidth={3} opacity={p < 0.9 ? 1 : 0} />
          {p > 0.75 ? <ellipse cx={FX - 40} cy={G - 252} rx={(p - 0.75) * 220} ry={(p - 0.75) * 40} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - (p - 0.75) * 4} /> : null}
        </g>
      );
    })() : null}
  </g>
);

const Dial: React.FC<{ cx: number; cy: number; r: number; h: number; m: number; frame: number; arc?: number; shakeIt?: number }> = ({ cx, cy, r, h, m, frame, arc = 0, shakeIt = 0 }) => {
  const mA = m * 6 + Math.sin(frame * 2.2) * shakeIt;
  const hA = (h % 12) * 30 + m * 0.5;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={r + 16} fill="#5a3a2a" stroke={INK} strokeWidth={9} />
      <circle r={r} fill="#fff8e7" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-r * 0.9} x2={0} y2={-r * 0.74} stroke={INK} strokeWidth={8} transform={`rotate(${i * 30})`} />)}
      {arc > 0 ? <path d={`M${Math.sin((mA * Math.PI) / 180) * r * 0.66},${-Math.cos((mA * Math.PI) / 180) * r * 0.66} A${r * 0.66},${r * 0.66} 0 ${360 - mA > 180 ? 1 : 0} 1 0,${-r * 0.66}`} fill="none" stroke="#e63946" strokeWidth={14} strokeLinecap="round" opacity={arc} /> : null}
      <line x1={0} y1={0} x2={0} y2={-r * 0.48} stroke={INK} strokeWidth={r * 0.09} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={INK} strokeWidth={r * 0.06} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={r * 0.07} fill={INK} />
    </g>
  );
};

const Windmill: React.FC<{ x: number; y: number; k: number; frame: number; rate?: number; sold?: number; cracks?: number; tilt?: number }> = ({ x, y, k, frame, rate = 1, sold = 0, cracks = 0, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k})`}>
    <polygon points="-140,0 140,0 90,-520 -90,-520" fill="#e9d6b0" stroke={INK} strokeWidth={9} />
    {[-140, -250, -360, -450].map((yy) => <line key={yy} x1={-130 + (-yy) * 0.1} y1={yy} x2={130 - (-yy) * 0.1} y2={yy} stroke="#b89a6a" strokeWidth={5} />)}
    <path d="M-110,-520 Q0,-640 110,-520 Z" fill="#8a4b2f" stroke={INK} strokeWidth={9} />
    <rect x={-52} y={-170} width={104} height={170} rx={50} fill="#5a3a2a" stroke={INK} strokeWidth={7} />
    <rect x={-40} y={-400} width={80} height={90} rx={12} fill="#cfeaf2" stroke={INK} strokeWidth={6} />
    <g transform={`translate(0 -560) rotate(${frame * 0.9 * rate})`}>
      {[0, 90, 180, 270].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <rect x={-9} y={-330} width={18} height={330} fill="#7a5233" stroke={INK} strokeWidth={5} />
          <rect x={12} y={-320} width={80} height={200} fill="#f4ead2" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={12} y1={-300 + i * 50} x2={92} y2={-300 + i * 50} stroke="#b89a6a" strokeWidth={4} />)}
        </g>
      ))}
      <circle r={22} fill="#4a3a2a" stroke={INK} strokeWidth={6} />
    </g>
    {cracks > 0 ? <path d="M-30,-480 l24,60 l-30,50 l36,70 l-22,60 l30,90" fill="none" stroke={INK} strokeWidth={7 * cracks} strokeLinecap="round" /> : null}
    {sold > 0 ? (
      <g transform={`translate(0 ${-250 - (1 - sold) * 500}) rotate(-6)`}>
        <rect x={-120} y={-44} width={240} height={88} rx={10} fill="#fff6d9" stroke="#c0392b" strokeWidth={8} />
        <text x={0} y={22} fontSize={64} fontWeight={900} textAnchor="middle" fill="#c0392b" fontFamily="Montserrat">SOLD</text>
      </g>
    ) : null}
  </g>
);

const Hall: React.FC<{ frame: number; h: number; m: number; arc?: number; shakeIt?: number }> = ({ frame, h, m, arc, shakeIt }) => (
  <g>
    <rect x={HALL_X - 190} y={G - 960} width={380} height={960} fill="#d9b98f" stroke={INK} strokeWidth={9} />
    <polygon points={`${HALL_X - 230},${G - 960} ${HALL_X},${G - 1130} ${HALL_X + 230},${G - 960}`} fill="#3a4a6a" stroke={INK} strokeWidth={9} />
    <Dial cx={HALL_X} cy={G - 760} r={130} h={h} m={m} frame={frame} arc={arc} shakeIt={shakeIt} />
    <rect x={HALL_X - 70} y={G - 330} width={140} height={330} rx={60} fill="#3b2a24" stroke={INK} strokeWidth={8} />
    <rect x={HALL_X - 150} y={G - 560} width={70} height={100} rx={8} fill="#cfeaf2" stroke={INK} strokeWidth={6} />
    <rect x={HALL_X + 80} y={G - 560} width={70} height={100} rx={8} fill="#cfeaf2" stroke={INK} strokeWidth={6} />
  </g>
);

const Houses: React.FC<{ from: number; n: number; seed?: number }> = ({ from, n, seed = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, k) => {
      const x = from + k * 330;
      const h = 560 + Math.floor(random(`h${seed}${k}`) * 220);
      const wall = ["#ffcf9c", "#a9dcd0", "#f7b7c5", "#cfd8f2"][k % 4];
      return (
        <g key={k}>
          <polygon points={`${x - 12},${G - h} ${x + 150},${G - h - 150} ${x + 312},${G - h}`} fill="#b5483a" stroke={INK} strokeWidth={8} />
          <rect x={x} y={G - h} width={300} height={h} fill={wall} stroke={INK} strokeWidth={8} />
          {[0, 1].map((r) => <rect key={r} x={x + 50 + r * 110} y={G - h + 90} width={80} height={110} rx={6} fill="#e2f4fb" stroke={INK} strokeWidth={6} />)}
          <rect x={x + 100} y={G - 300} width={100} height={300} rx={40} fill={["#3a7bd5", "#8a4b2f", "#c0392b"][k % 3]} stroke={INK} strokeWidth={7} />
        </g>
      );
    })}
  </g>
);

const HillBack: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <path d={`M-400,${G - 200} Q100,${G - 640} 560,${G - 420} T1500,${G - 300} V${G} H-400 Z`} fill="#8fbf80" />
    <path d={`M-400,${G - 100} Q300,${G - 380} 900,${G - 200} T1900,${G - 160} V${G} H-400 Z`} fill="#a4cf8f" />
    <Windmill x={420} y={G - 330} k={0.7} frame={frame} />
  </g>
);

type SquareProps = { frame: number; dusk?: boolean; gone?: boolean; hm?: [number, number]; arc?: number; shake?: number; shaft?: boolean; drip?: number; board?: number };
const Square: React.FC<SquareProps> = ({ frame, dusk, gone, hm = [3, 30], arc, shake, shaft, drip, board }) => (
  <>
    <Sky mood={dusk ? "dusk" : "day"} frame={frame} />
    <HillBack frame={frame} />
    <Houses from={1560} n={1} seed={3} />
    <Hall frame={frame} h={hm[0]} m={hm[1]} arc={arc} shakeIt={shake} />
    <Cobbles mood={dusk ? "dusk" : "day"} />
    <LampPost x={700} mood={dusk ? "dusk" : "day"} frame={frame} />
    {shaft ? (
      <g>
        <rect x={DX - 105} y={G - 6} width={210} height={760} fill="#2a2330" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={DX - 105} y1={G + 60 + i * 80} x2={DX - 70} y2={G + 60 + i * 80} stroke="#5a4a63" strokeWidth={8} />)}
        <rect x={DX - 105} y={G + 700} width={210} height={56} fill="#3b3a4a" />
        <circle cx={DX} cy={G + 672} r={10} fill="#f2c230" opacity={0.0} />
      </g>
    ) : null}
    <Fountain frame={frame} gone={gone} drip={drip} />
    {board !== undefined ? <Board x={1860} n={board} /> : null}
    {dusk ? <rect x={-400} y={-400} width={3200} height={2700} fill="#6a2f6a" opacity={0.12} /> : null}
  </>
);

// The drain grate in the cobbles; bars in front of anything falling in.
const GrateBars: React.FC = () => (
  <g>
    <rect x={DX - 105} y={G - 8} width={210} height={30} fill="#2a2330" stroke={INK} strokeWidth={6} opacity={0.0} />
    {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={DX - 96 + i * 27} y={G - 12} width={13} height={36} rx={4} fill="#6a6a78" stroke={INK} strokeWidth={4} />)}
    <rect x={DX - 118} y={G - 14} width={236} height={10} rx={4} fill="#7a7a88" stroke={INK} strokeWidth={5} />
  </g>
);

const Board: React.FC<{ x: number; n: number; pop?: number }> = ({ x, n, pop = 0 }) => (
  <g transform={`translate(${x} ${G})`}>
    <line x1={-70} y1={0} x2={-40} y2={-330} stroke="#5a3a2a" strokeWidth={14} strokeLinecap="round" />
    <line x1={70} y1={0} x2={40} y2={-330} stroke="#5a3a2a" strokeWidth={14} strokeLinecap="round" />
    <g transform={`translate(0 -380) scale(${1 + pop * 0.15})`}>
      <rect x={-170} y={-100} width={340} height={200} rx={14} fill="#2d4a3a" stroke="#8a5a30" strokeWidth={14} />
      <text x={0} y={36} fontSize={n >= 1000 ? 112 : 128} fontWeight={900} textAnchor="middle" fill="#fdfaf2" fontFamily="Montserrat">{n}</text>
    </g>
  </g>
);

const Cart: React.FC<{ x: number; frame: number; off?: number; wx?: number; wrot?: number; tilt?: number }> = ({ x, frame, off = 0, wx, wrot = 0, tilt = 0 }) => (
  <g>
    <g transform={`translate(${x + 110} ${G}) rotate(${tilt}) translate(${-x - 110} ${-G})`}>
      <rect x={x - 180} y={G - 320} width={360} height={190} rx={14} fill="#c0392b" stroke={INK} strokeWidth={8} />
      <rect x={x - 180} y={G - 320} width={360} height={36} rx={10} fill="#e0594a" stroke={INK} strokeWidth={6} />
      <text x={x} y={G - 190} fontSize={64} fontWeight={900} textAnchor="middle" fill="#fff6d9" fontFamily="Montserrat">MAIL</text>
      <line x1={x + 180} y1={G - 280} x2={x + 300} y2={G - 330} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <circle cx={x + 110} cy={G - WHEEL_R} r={WHEEL_R} fill="#5a3a2a" stroke={INK} strokeWidth={9} />
      <circle cx={x + 110} cy={G - WHEEL_R} r={18} fill="#9aa0ad" stroke={INK} strokeWidth={5} />
      {off < 1 ? (
        <g transform={`rotate(${Math.sin(frame / 3) * 3 * (off > 0 ? 1 : 0.3)} ${x - 110} ${G - WHEEL_R})`}>
          <circle cx={x - 110} cy={G - WHEEL_R} r={WHEEL_R} fill="#5a3a2a" stroke={INK} strokeWidth={9} />
          <circle cx={x - 110} cy={G - WHEEL_R} r={18} fill="#9aa0ad" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      {off >= 1 ? (
        <g>
          <rect x={x - 118} y={G - WHEEL_R - 8} width={16} height={16} fill="#6a6a78" stroke={INK} strokeWidth={4} />
          <circle cx={x - 110} cy={G - WHEEL_R} r={14} fill="#9aa0ad" stroke={INK} strokeWidth={5} />
          <path d={`M${x - 122},${G - WHEEL_R} h24`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
    {off >= 1 && wx !== undefined ? (
      <g transform={`translate(${wx} ${G - WHEEL_R}) rotate(${wrot})`}>
        <circle r={WHEEL_R} fill="#5a3a2a" stroke={INK} strokeWidth={9} />
        <circle r={18} fill="#9aa0ad" stroke={INK} strokeWidth={5} />
        {[0, 60, 120].map((a) => <line key={a} x1={0} y1={-WHEEL_R + 10} x2={0} y2={WHEEL_R - 10} stroke="#7a5233" strokeWidth={6} transform={`rotate(${a})`} />)}
      </g>
    ) : null}
  </g>
);

const Arm: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string }> = ({ x1, y1, x2, y2, color }) => (
  <g strokeLinecap="round" fill="none">
    <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${Math.max(y1, y2) + 20} ${x2},${y2}`} stroke={INK} strokeWidth={34} />
    <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${Math.max(y1, y2) + 20} ${x2},${y2}`} stroke={color} strokeWidth={22} />
    <circle cx={x2} cy={y2} r={19} fill={color} stroke={INK} strokeWidth={7} />
  </g>
);

const Letter: React.FC<{ x: number; y: number; rot: number; k?: number; wet?: boolean }> = ({ x, y, rot, k = 1, wet }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-42} y={-28} width={84} height={56} rx={4} fill={wet ? "#d9d6c8" : "#fffaf0"} stroke={INK} strokeWidth={5} />
    <path d="M-42,-28 L0,6 L42,-28" fill="none" stroke={INK} strokeWidth={4} />
  </g>
);

const Goose: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y - p * 20}) scale(${Math.min(1, p * 4) * 1.7})`}>
      <circle r={74} fill="#fff" stroke={INK} strokeWidth={6} />
      <path d="M-30,30 Q-40,-10 -14,-30 Q-4,-60 20,-48 L52,-42 L24,-34 Q16,-10 22,12 Q40,34 6,40 Z" fill="#fdfaf2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={14} cy={-44} r={4} fill={INK} />
      <path d="M26,-46 L54,-40 L28,-34 Z" fill="#f4a261" stroke={INK} strokeWidth={3} />
    </g>
  );

// ---- the street with its cellar hatches
const HOLES = [640, 1020, 1400];
const Street: React.FC<{ frame: number; open?: number[]; dust?: number }> = ({ frame, open = [], dust }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Houses from={-200} n={3} seed={7} />
    <g>
      <rect x={1580} y={G - 760} width={760} height={760} fill="#f1d9a8" stroke={INK} strokeWidth={8} />
      <rect x={1620} y={G - 740} width={680} height={110} rx={14} fill="#2f6f73" stroke={INK} strokeWidth={6} />
      <text x={1960} y={G - 655} fontSize={80} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">POST OFFICE</text>
      <rect x={1660} y={G - 520} width={200} height={180} rx={10} fill="#cfeaf2" stroke={INK} strokeWidth={7} />
      <rect x={2040} y={G - 440} width={200} height={440} rx={14} fill="#8a4b2f" stroke={INK} strokeWidth={7} />
      <rect x={1880} y={G - 330} width={120} height={150} rx={10} fill="#c0392b" stroke={INK} strokeWidth={7} />
      <rect x={1880} y={G - 300} width={120} height={14} fill={INK} />
    </g>
    <Cobbles mood="day" />
    {HOLES.map((hx, i) => (
      <g key={hx}>
        <ellipse cx={hx} cy={G + 8} rx={104} ry={24} fill={open.includes(i) ? "#1b1520" : "#5a4a3a"} stroke={INK} strokeWidth={7} />
        {!open.includes(i) ? <rect x={hx - 100} y={G - 12} width={200} height={24} rx={8} fill="#8a5a30" stroke={INK} strokeWidth={6} /> : null}
      </g>
    ))}
    {dust ? <circle cx={HOLES[1]} cy={G - 40} r={60 * dust} fill="#fff" opacity={0.6 * (1 - dust)} /> : null}
  </>
);

// ---- under the street: the drain, its pipe, and the cellar under the post office
const Section: React.FC<{ frame: number; coin: number }> = ({ frame, coin }) => {
  const px = interpolate(coin, [0, 0.35, 1], [560, 560, 1700], clamp);
  const py = interpolate(coin, [0, 0.35, 1], [G + 20, G + 420, G + 420], clamp);
  return (
    <>
      <rect x={-400} y={-600} width={3200} height={G + 600} fill="#bfe3f2" />
      <rect x={-400} y={G - 30} width={3200} height={1400} fill="#6b4a32" />
      {Array.from({ length: 30 }).map((_, i) => <ellipse key={i} cx={random(`sx${i}`) * 2800 - 200} cy={G + 60 + random(`sy${i}`) * 900} rx={26} ry={12} fill="#5a3c28" />)}
      <line x1={-400} y1={G - 30} x2={2800} y2={G - 30} stroke={INK} strokeWidth={9} />
      <rect x={1450} y={G - 760} width={760} height={730} fill="#f1d9a8" stroke={INK} strokeWidth={8} />
      <text x={1830} y={G - 380} fontSize={84} fontWeight={900} textAnchor="middle" fill="#2f6f73" fontFamily="Montserrat">POST OFFICE</text>
      <rect x={470} y={G - 14} width={180} height={26} fill="#2a2330" stroke={INK} strokeWidth={5} />
      <rect x={530} y={G} width={60} height={440} fill="#2a2330" />
      <rect x={560} y={G + 380} width={1100} height={80} fill="#2a2330" stroke={INK} strokeWidth={6} />
      <rect x={1450} y={G + 300} width={620} height={440} fill="#3a3040" stroke={INK} strokeWidth={8} />
      <rect x={1500} y={G + 360} width={140} height={140} fill="#2a2330" stroke="#8a8a98" strokeWidth={10} />
      {Array.from({ length: 4 }).map((_, i) => <line key={i} x1={1500} y1={G + 395 + i * 32} x2={1640} y2={G + 395 + i * 32} stroke="#8a8a98" strokeWidth={5} />)}
      <Coin x={px} y={py} r={24} rot={coin * 900} />
    </>
  );
};

// ---- the post office cellar
const Cellar: React.FC<{ frame: number; pile: number; found?: boolean }> = ({ frame, pile, found }) => (
  <>
    <rect x={-400} y={-600} width={3200} height={G + 600} fill="#2d2630" />
    {Array.from({ length: 22 }).map((_, r) =>
      Array.from({ length: 18 }).map((__, k) => <rect key={`${r}${k}`} x={-200 + k * 180 + (r % 2) * 90} y={-300 + r * 90} width={172} height={82} rx={6} fill={random(`b${r}${k}`) > 0.5 ? "#4a3a46" : "#3d313c"} stroke="#2a2230" strokeWidth={4} />),
    )}
    <rect x={-400} y={G - 30} width={3200} height={900} fill="#5a4a50" />
    <line x1={-400} y1={G - 30} x2={2800} y2={G - 30} stroke={INK} strokeWidth={8} />
    <rect x={-400} y={G - 1250} width={3200} height={70} fill="#6a4a38" stroke={INK} strokeWidth={8} />
    <g>
      <rect x={1380} y={G - 560} width={300} height={330} rx={10} fill="#2a2330" stroke="#8a8a98" strokeWidth={14} />
      {Array.from({ length: 5 }).map((_, i) => <line key={i} x1={1390} y1={G - 530 + i * 62} x2={1670} y2={G - 530 + i * 62} stroke="#8a8a98" strokeWidth={9} />)}
      <rect x={1500} y={G - 230} width={60} height={200} fill="#2a2330" stroke="#8a8a98" strokeWidth={8} />
    </g>
    {Array.from({ length: 11 }).map((_, i) => {
      const gone = i / 11 < pile;
      return gone ? null : <Letter key={i} x={1430 + (i % 4) * 70 + (i > 7 ? 30 : 0)} y={G - 520 + Math.floor(i / 4) * 92} rot={-30 + random(`lg${i}`) * 60} wet />;
    })}
    {Array.from({ length: 14 }).map((_, i) => (i / 14 < pile * 0.6 ? null : <Letter key={i} x={1280 + (i % 7) * 70} y={G - 36 - Math.floor(i / 7) * 36} rot={-40 + random(`lp${i}`) * 80} k={0.9} wet />))}
    {found ? <g><Coin x={1520} y={G - 180} r={44} scratch rot={frame * 3} /><path d={`M1440,${G - 180} h160 M1520,${G - 260} v160`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} /></g> : null}
    <g transform={`translate(380 ${G - 900})`}>
      <line x1={0} y1={-240} x2={0} y2={-100} stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={0} r={380} fill="#ffd27a" opacity={0.14 + 0.03 * Math.sin(frame / 6)} />
      <rect x={-34} y={-100} width={68} height={100} rx={12} fill="#ffe39a" stroke={INK} strokeWidth={6} />
    </g>
  </>
);

// ---- the old mill, in the past
const MillSet: React.FC<{ frame: number; sold?: number; ball?: number; cracks?: number; rate?: number }> = ({ frame, sold, ball = -1, cracks, rate }) => {
  const swing = interpolate(ball, [0, 0.7, 1], [28, -62, -50], clamp);
  return (
    <>
      <Sky mood="day" frame={frame} />
      <path d={`M-400,${G - 160} Q300,${G - 420} 1000,${G - 200} T2800,${G - 260} V${G} H-400 Z`} fill="#8fbf80" />
      <Cobbles mood="day" />
      <Windmill x={1200} y={G} k={1.45} frame={frame} rate={ball > 0.7 ? 0.2 : rate} sold={sold} cracks={cracks} tilt={ball > 0.7 ? interpolate(ball, [0.7, 1], [0, 4], clamp) : 0} />
      {ball >= 0 ? (
        <g transform={`translate(2050 ${G - 1300}) rotate(${swing})`}>
          <line x1={0} y1={0} x2={0} y2={700} stroke={INK} strokeWidth={14} />
          <circle cx={0} cy={800} r={120} fill="#4a4a58" stroke={INK} strokeWidth={10} />
        </g>
      ) : null}
    </>
  );
};

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });
const tansy = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "tansy", x, { hat: "👒", ...o });
const grice = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "grice", x, { hat: "🎩", ...o });

const above = (kids: React.ReactNode) => (
  <>
    <defs>
      <clipPath id="aboveG">
        <rect x={-600} y={-1200} width={4000} height={G + 1200 + 6} />
      </clipPath>
    </defs>
    <g clipPath="url(#aboveG)">{kids}</g>
  </>
);

const basinShot = (c: Ctx, z0 = 3.4, z1 = 3.4, t0 = 0, t1 = 1) => ({
  cam: lerpCam({ x: FX - 40, y: G - 150, z: z0 }, { x: FX - 40, y: G - 150, z: z1 }, ease(c.t, t0, t1)),
  set: <Square frame={c.frame} drip={1} />,
  actors: null as React.ReactNode,
});

// ------------------------------------------------------------------ the shots

const shots: Film["shots"] = {
  // "Nobody here may ever take a coin from the fountain. Yesterday, I took one."
  rule: (c) => {
    const yes = c.at("yesterday", 2.9);
    if (c.t < yes)
      return {
        cam: lerpCam({ x: FX - 40, y: G - 150, z: 3.4 }, { x: 1100, y: 840, z: 0.95 }, ease(c.t, 0.5, yes - 0.1)),
        set: <Square frame={c.frame} drip={1} />,
        actors: c.t > 1.4 ? pip(c, 760, { mood: "happy" }) : null,
      };
    return {
      cam: lerpCam({ x: 930, y: pipFace(c), z: 2.4 }, { x: 960, y: pipFace(c), z: 2.8 }, ease(c.t, yes, end(c))),
      set: <Square frame={c.frame} gone />,
      actors: pip(c, 860, { mood: "sad", hold: "🪙", talk: c.t < c.dur }),
    };
  },
  // "A thousand coins lie in Yapton's fountain. Not one is ever spent."
  fountain: (c) => {
    const spent = c.at("spent", 4.0);
    const ax = interpolate(c.t, [0, end(c)], [300, 1500], clamp);
    return {
      cam: c.t < spent - 0.4
        ? lerpCam({ x: 800, y: G - 150, z: 1.7 }, { x: 1400, y: G - 150, z: 1.7 }, ease(c.t, 0, spent - 0.4))
        : lerpCam({ x: 1400, y: G - 150, z: 1.7 }, { x: 1180, y: G - 90, z: 3.2 }, ease(c.t, spent - 0.4, end(c))),
      set: <Square frame={c.frame} />,
      actors: (
        <>
          {who(c, "a", ax, { s: 1.4, mood: "smug", step: c.frame / 6, flip: false })}
          {who(c, "b", 2000 - ax * 0.9, { s: 1.4, mood: "happy", step: c.frame / 6, flip: true })}
        </>
      ),
    };
  },
  // "I'm Pip, the mailman. I asked Tansy why. "Count them," she said. I got to forty. Then I told her about my goose." + Yap
  pip: (c) => {
    const asked = c.at("asked", 1.8) - 0.15;
    const count = c.at("count", 3.8) - 0.15;
    const forty = c.at("forty", 6.2) - 0.1;
    const goose = c.at("goose", 8.2);
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 900, y: pipFace(c), z: 3 }, { x: 900, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <Square frame={c.frame} />,
        actors: pip(c, 900, { mood: "happy", talk: true }),
        shake: 5,
      };
    if (c.t < asked)
      return { cam: lerpCam({ x: 900, y: pipFace(c), z: 2.3 }, { x: 900, y: pipFace(c), z: 2.6 }, ease(c.t, 0, asked)), set: <Square frame={c.frame} />, actors: pip(c, 900, { mood: "smug", hold: "✉️", talk: true }) };
    if (c.t < count)
      return {
        cam: lerpCam({ x: 1000, y: G - 330, z: 1.45 }, { x: 1010, y: G - 330, z: 1.65 }, ease(c.t, asked, count)),
        set: <Square frame={c.frame} />,
        actors: (
          <>
            {tansy(c, 1380, { flip: true, mood: "smug", talk: c.t > count - 0.9 })}
            {pip(c, 700, { mood: "happy", talk: c.t < c.at("why", 3.0) })}
          </>
        ),
      };
    const n = Math.min(40, Math.floor(interpolate(c.t, [count + 0.4, forty], [1, 40], clamp)));
    if (c.t < forty + 0.9)
      return {
        cam: lerpCam({ x: 960, y: G - 330, z: 1.6 }, { x: 960, y: G - 330, z: 1.9 }, ease(c.t, count, forty + 0.9)),
        set: <Square frame={c.frame} />,
        actors: (
          <>
            {tansy(c, 1420, { flip: true, mood: "happy" })}
            {pip(c, 760, { mood: c.t > forty ? "shock" : "happy", rot: 8 })}
          </>
        ),
        fx: c.t > count + 0.3 ? (
          <text x={FX - 200} y={G - 440} fontSize={c.t > forty ? 150 : 100} fontWeight={900} textAnchor="middle" fill="#ffd23f" stroke={INK} strokeWidth={8} paintOrder="stroke" fontFamily="Montserrat">
            {c.t > forty ? 40 : n}
          </text>
        ) : undefined,
      };
    return {
      cam: lerpCam({ x: 930, y: pipFace(c) + 40, z: 1.7 }, { x: 930, y: pipFace(c) + 40, z: 2.0 }, ease(c.t, forty + 0.9, c.dur)),
      set: <Square frame={c.frame} />,
      actors: (
        <>
          {tansy(c, 1380, { flip: true, mood: "sad", rot: Math.sin(c.frame / 14) * 2 })}
          {pip(c, 800, { mood: "happy", talk: true })}
        </>
      ),
      fx: <Goose x={1010} y={G - 430} p={ease(c.t, goose - 0.1, goose + 0.3)} />,
    };
  },
  // "I know every cellar in Yapton. I've fallen into most."
  cellars: (c) => {
    const fallen = c.at("fallen", 3.0);
    const x = interpolate(c.t, [0, fallen], [260, HOLES[0]], clamp);
    if (c.t < fallen - 0.05)
      return {
        cam: { x: x + 200, y: G - 330, z: 1.35 },
        set: <Street frame={c.frame} open={[]} />,
        actors: (
          <>
            {pip(c, x, { mood: "happy", step: c.frame / 6, hold: "✉️" })}
          </>
        ),
      };
    const up = (k: number) => {
      const t0 = fallen + 0.25 + k * 0.5;
      const pop = ease(c.t, t0, t0 + 0.22) * (1 - ease(c.t, t0 + 0.55, t0 + 0.75));
      return -(1 - pop) * 380;
    };
    const o = [0, 1, 2].filter((k) => c.t > fallen + 0.25 + k * 0.5 - 0.1);
    return {
      cam: { x: 1020, y: G - 300, z: 1.2 },
      set: <Street frame={c.frame} open={[0, 1, 2]} />,
      actors: above(
        <>
          {[0, 1, 2].map((k) => (
            <g key={k}>{pip(c, HOLES[k], { mood: "shock", y: G - up(k) - 0 })}</g>
          ))}
        </>,
      ),
      fx: o.length ? undefined : undefined,
    };
  },
  // "My cart wheel fell off. The screw needed a coin. The fountain had a thousand. So I took one. Clink."
  take: (c) => {
    const off = c.at("off", 1.8);
    const screw = c.at("screw", 2.8) - 0.1;
    const thousand = c.at("thousand", 5.0) - 0.4;
    const took = c.at("took", 6.2);
    const clink = c.at("clink", 6.9) - 0.15;
    const q = Math.max(0, c.t - off);
    const wx = CART_X - 110 - q * 300;
    const wheelState = { off: c.t > off ? 1 : 0, wx, wrot: -q * 300 * (180 / (Math.PI * WHEEL_R)), tilt: c.t > off ? 4 * ease(c.t, off, off + 0.4) : 0 };
    if (c.t < screw)
      return {
        cam: lerpCam({ x: 720, y: G - 260, z: 1.6 }, { x: 700, y: G - 240, z: 1.75 }, ease(c.t, 0, screw)),
        set: <Square frame={c.frame} />,
        actors: (
          <>
            <Cart x={CART_X} frame={c.frame} {...wheelState} />
            {pip(c, 760, { flip: true, mood: c.t > off ? "shock" : "happy", step: c.t < off ? c.frame / 6 : undefined })}
          </>
        ),
      };
    if (c.t < thousand)
      return {
        cam: lerpCam({ x: CART_X - 110, y: G - 70, z: 3.6 }, { x: CART_X - 110, y: G - 90, z: 4.0 }, ease(c.t, screw, thousand)),
        set: <Square frame={c.frame} />,
        actors: <Cart x={CART_X} frame={c.frame} off={1} wx={-500} />,
        fx: c.t > c.at("coin", 4.0) - 0.1 ? <Coin x={CART_X - 110} y={G - 200 - 8 * Math.sin(c.frame / 5)} r={46} color="#fff" scratch={false} /> : undefined,
      };
    if (c.t < took - 0.2)
      return {
        cam: lerpCam({ x: 1000, y: G - 200, z: 1.8 }, { x: FX - 60, y: G - 180, z: 2.3 }, ease(c.t, thousand, took)),
        set: <Square frame={c.frame} />,
        actors: pip(c, 880, { mood: "smug", talk: false }),
      };
    const lift = ease(c.t, took - 0.1, clink);
    const cx = interpolate(lift, [0, 1], [takenSpot.x, 880 + 120]);
    const cy = interpolate(lift, [0, 1], [takenSpot.y, G - 280]);
    if (c.t < clink)
      return {
        cam: { x: 1000, y: G - 190, z: 2.2 },
        set: <Square frame={c.frame} gone={lift > 0.05} />,
        actors: (
          <>
            {pip(c, 880, { mood: "happy" })}
            <Arm x1={880 + 70} y1={G - 190} x2={cx} y2={cy} color="#69db7c" />
            <Coin x={cx + 4} y={cy - 6} r={24} />
          </>
        ),
      };
    return {
      cam: { x: 1010, y: G - 250, z: 3.6 },
      set: <Square frame={c.frame} gone />,
      actors: (
        <>
          {pip(c, 880, { mood: "shock" })}
          <Arm x1={880 + 70} y1={G - 190} x2={1040} y2={G - 250} color="#69db7c" />
          <Coin x={1044} y={G - 256} r={38} rot={c.t * 100} />
        </>
      ),
      fx: <path d={`M980,${G - 310} h130 M1045,${G - 380} v130`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={Math.max(0, 1 - (c.t - clink) * 3)} />,
      shake: c.t < clink + 0.3 ? 5 : 0,
    };
  },
  // "The coin slipped, rolled across the square, and dropped down the drain."
  drain: (c) => {
    const slipped = c.at("slipped", 1.2);
    const rolled = c.at("rolled", 2.2);
    const dropped = c.at("dropped", 5.0) - 0.3;
    const hub = { x: CART_X - 110, y: G - WHEEL_R };
    if (c.t < rolled - 0.1) {
      const turn = ease(c.t, 0.1, slipped - 0.1) * 70;
      const fly = ease(c.t, slipped - 0.05, rolled - 0.1);
      return {
        cam: { x: hub.x + 30, y: hub.y - 30, z: 4.0 },
        set: <Square frame={c.frame} />,
        actors: (
          <>
            <Cart x={CART_X} frame={c.frame} off={1} wx={-500} />
            <Arm x1={hub.x + 250} y1={hub.y - 140} x2={hub.x + 6} y2={hub.y - 24 - fly * 120} color="#69db7c" />
            <Coin x={hub.x} y={hub.y - 24 - fly * 120} r={44} rot={turn * 2} flat={Math.max(0.2, 1 - 0.5 * (turn / 70) * (1 - fly))} />
          </>
        ),
      };
    }
    const p = ease(c.t, rolled - 0.1, dropped);
    const cx = interpolate(p, [0, 1], [hub.x, DX - 80]);
    if (c.t < dropped)
      return {
        cam: { x: cx + 150, y: G - 150, z: 1.6 },
        set: <Square frame={c.frame} />,
        actors: null,
        fx: <Coin x={cx} y={G - 36 - Math.abs(Math.sin(p * 18)) * 18 * (1 - p)} r={36} rot={cx * 1.4} />,
      };
    const dd = ease(c.t, dropped, dropped + 0.9);
    return {
      cam: lerpCam({ x: DX - 40, y: G - 60, z: 1.9 }, { x: DX, y: G + 280, z: 1.5 }, ease(c.t, dropped, end(c))),
      set: <Square frame={c.frame} shaft />,
      actors: <Coin x={interpolate(dd, [0, 0.2, 1], [DX - 80, DX - 20, DX + 6])} y={interpolate(dd, [0, 0.2, 1], [G - 36, G - 10, G + 660])} r={36} rot={dd * 1200} flat={dd > 0.2 ? 0.8 : 1} />,
      fx: <GrateBars />,
    };
  },
  // "The square went silent. "Nine hundred ninety-nine," whispered the baker."
  quiet: (c) => {
    const nine = c.at("nine", 2.2) - 0.25;
    if (c.t < nine)
      return {
        cam: lerpCam({ x: 1000, y: 880, z: 0.95 }, { x: 1000, y: 960, z: 1.15 }, ease(c.t, 0, nine)),
        grey: true,
        set: <Square frame={c.frame} gone />,
        actors: (
          <>
            {who(c, "a", 520, { mood: "shock", s: 1.3 })}
            {who(c, "b", 760, { mood: "shock", s: 1.3 })}
            {tansy(c, 1560, { mood: "shock", s: 1.3, flip: true })}
            {who(c, "c", 1800, { mood: "shock", s: 1.3, flip: true })}
            {pip(c, 1050, { mood: "shock", s: 1.3 })}
          </>
        ),
        fx: [0, 1, 2, 3].map((i) => {
          const p = ((c.t * 0.6 + i * 0.25) % 1);
          return <text key={i} x={300 + i * 400 + p * 200} y={300 - p * 160} fontSize={60} fill={INK} opacity={0.6 * (1 - p)}>v</text>;
        }),
      };
    return {
      cam: lerpCam({ x: 1100, y: pipFace(c) + 20, z: 2.0 }, { x: 1100, y: pipFace(c) + 20, z: 2.6 }, ease(c.t, nine, end(c))),
      grey: true,
      set: <Square frame={c.frame} gone />,
      actors: baker(c, 1100, { mood: "shock", talk: c.t < c.dur - 0.3 }),
    };
  },
  // "Tansy looked at the clock. "Grice counts at four." It was half past three."
  clock: (c) => {
    const clk = c.at("clock", 1.6) - 0.15;
    const four = c.at("four", 3.3) - 0.1;
    const half = c.at("half", 4.5) - 0.1;
    if (c.t < clk)
      return { cam: lerpCam({ x: 1500, y: pipFace(c), z: 2.3 }, { x: 1500, y: pipFace(c), z: 2.7 }, ease(c.t, 0, clk)), set: <Square frame={c.frame} gone />, actors: tansy(c, 1500, { mood: "sad", flip: false, talk: false }) };
    if (c.t < four)
      return { cam: lerpCam({ x: HALL_X, y: G - 760, z: 2.2 }, { x: HALL_X, y: G - 760, z: 2.5 }, ease(c.t, clk, four)), set: <Square frame={c.frame} gone hm={[3, 30]} />, actors: null };
    if (c.t < half)
      return {
        cam: { x: HALL_X, y: G - 760, z: 2.5 },
        set: <Square frame={c.frame} gone hm={[3, 30]} arc={ease(c.t, four, four + 0.4)} />,
        actors: null,
      };
    return {
      cam: lerpCam({ x: 1700, y: G - 500, z: 1.2 }, { x: HALL_X - 100, y: G - 700, z: 1.4 }, ease(c.t, half, end(c))),
      set: <Square frame={c.frame} gone hm={[3, 30]} arc={1} />,
      actors: (
        <>
          {tansy(c, 1560, { mood: "sad", s: 1.4, flip: false })}
          {baker(c, 1380, { mood: "shock", s: 1.4, flip: false })}
        </>
      ),
    };
  },
  // "Last spring, a man named Grice bought Tansy's mill."
  mill: (c) => {
    const bought = c.at("bought", 3.6);
    const gx = interpolate(c.t, [0.5, bought - 0.3], [2100, 1560], clamp);
    return {
      cam: lerpCam({ x: 1200, y: G - 560, z: 0.9 }, { x: 1300, y: G - 420, z: 1.25 }, ease(c.t, 0, end(c))),
      sepia: true,
      set: <MillSet frame={c.frame} sold={c.t > bought ? ease(c.t, bought - 0.1, bought + 0.25) : 0} />,
      actors: (
        <>
          {tansy(c, 1040, { mood: c.t > bought ? "shock" : "happy", hold: "🌾", s: 1.2 })}
          {grice(c, gx, { flip: true, mood: "smug", s: 1.3, step: c.t < bought - 0.3 ? c.frame / 6 : undefined, hold: "📄" })}
        </>
      ),
    };
  },
  // ""A thousand coins, counted at four, a year from today," he said. "Or I knock it down.""
  year: (c) => {
    const knock = c.at("knock", 4.2) - 0.35;
    const thousand = c.at("thousand", 0.5);
    if (c.t < knock)
      return {
        cam: lerpCam({ x: 1500, y: pipFace(c) + 20, z: 2.0 }, { x: 1500, y: pipFace(c) + 20, z: 2.4 }, ease(c.t, 0, knock)),
        sepia: true,
        set: <MillSet frame={c.frame} sold={1} />,
        actors: grice(c, 1500, { flip: true, mood: "smug", s: 1.5, talk: true, hold: "📄" }),
        fx: (
          <>
            {c.t > thousand ? [0, 1, 2, 3, 4].map((i) => <Coin key={i} x={1080 + (i % 3) * 36} y={G - 130 - Math.floor(i / 3) * 34} r={24} />) : null}
            {c.t > c.at("four", 2.4) - 0.1 ? <Dial cx={1120} cy={G - 420} r={90} h={4} m={0} frame={c.frame} /> : null}
          </>
        ),
      };
    const b = ease(c.t, knock, end(c));
    return {
      cam: { x: 1250, y: G - 520, z: 0.95 },
      sepia: true,
      set: <MillSet frame={c.frame} sold={1} ball={b} cracks={b > 0.72 ? 1 : 0} />,
      actors: tansy(c, 800, { mood: "shock", s: 1.3, flip: false }),
      shake: b > 0.7 ? 8 : 0,
    };
  },
  // "So everyone dropped in a coin each Friday. Yesterday, the baker dropped the last."
  fridays: (c) => {
    const yest = c.at("yesterday", 3.5) - 0.2;
    if (c.t < yest) {
      return {
        cam: lerpCam({ x: 1100, y: G - 330, z: 1.15 }, { x: 1150, y: G - 330, z: 1.35 }, ease(c.t, 0, yest)),
        sepia: true,
        set: <Square frame={c.frame} dusk={false} />,
        actors: [0, 1, 2, 3].map((i) => {
          const t0 = 0.3 + i * 0.75;
          const w = ease(c.t, t0 - 0.9, t0);
          const px = interpolate(w, [0, 1], [200 + i * 90, 520 + i * 200]);
          const id = ["a", "b", "c", "tansy"][i];
          return <g key={i}>{id === "tansy" ? tansy(c, px, { s: 1.3, step: w < 1 ? c.frame / 6 : undefined }) : who(c, id, px, { s: 1.3, step: w < 1 ? c.frame / 6 : undefined })}</g>;
        }),
        fx: [0, 1, 2, 3].map((i) => {
          const t0 = 0.3 + i * 0.75;
          const p = ease(c.t, t0, t0 + 0.45);
          if (p <= 0 || p >= 1) return null;
          return <Coin key={i} x={interpolate(p, [0, 1], [640 + i * 190, 880 + i * 60])} y={G - 330 - Math.sin(p * Math.PI) * 220 + p * 200} r={20} />;
        }),
      };
    }
    const toss = c.at("last", 6.5) - 0.7;
    const p = ease(c.t, toss, toss + 0.7);
    return {
      cam: lerpCam({ x: 1000, y: G - 330, z: 1.7 }, { x: 1050, y: G - 300, z: 1.9 }, ease(c.t, yest, end(c))),
      warm: true,
      set: <Square frame={c.frame} dusk />,
      actors: baker(c, 780, { mood: "smug", s: 1.4, flip: false }),
      fx: p > 0 && p < 1 ? <Coin x={interpolate(p, [0, 1], [880, 1190])} y={G - 330 - Math.sin(p * Math.PI) * 200 + p * 220} r={24} rot={p * 600} /> : undefined,
    };
  },
  // "Half the town knelt at the drain. Every arm was too short."
  grate: (c) => {
    const every = c.at("every", 3.0) - 0.15;
    const kneel = (id: string, x: number, o: WhoOptions = {}) => (id === "tansy" ? tansy(c, x, o) : id === "baker" ? baker(c, x, o) : who(c, id, x, o));
    const reach = (c.t > 0.8 ? 1 : 0) * (0.7 + 0.3 * Math.sin(c.frame / 4));
    if (c.t < every)
      return {
        cam: lerpCam({ x: 1600, y: G - 280, z: 1.15 }, { x: 1750, y: G - 240, z: 1.35 }, ease(c.t, 0, every)),
        set: <Square frame={c.frame} gone />,
        actors: [
          ["a", 1520],
          ["tansy", 1600],
          ["baker", 1690],
          ["b", 1910],
          ["c", 2000],
        ].map(([id, x], i) => <g key={i}>{kneel(id as string, x as number, { s: 1.25, rot: (x as number) < DX ? 32 : -32, flip: (x as number) > DX, mood: "sad", y: G + 6 })}</g>),
      };
    return {
      cam: lerpCam({ x: DX, y: G + 120, z: 1.1 }, { x: DX, y: G + 220, z: 1.45 }, ease(c.t, every, end(c))),
      set: <Square frame={c.frame} gone shaft />,
      actors: (
        <>
          {baker(c, DX - 190, { s: 1.3, rot: 38, mood: "sad", y: G + 6 })}
          <Arm x1={DX - 110} y1={G - 140} x2={DX - 60} y2={G + 120 + reach * 70} color="#ffa94d" />
          <Coin x={DX + 4} y={G + 668} r={20} rot={c.frame * 4} />
        </>
      ),
      fx: (
        <>
          <GrateBars />
          <path d={`M${DX + 70},${G + 140} V${G + 640}`} stroke="#e63946" strokeWidth={10} strokeDasharray="20 14" strokeLinecap="round" />
        </>
      ),
    };
  },
  // "The drain runs under the post office. I have the only key."
  key: (c) => {
    const have = c.at("have", 3.4) - 0.2;
    const q = ease(c.t, 0.3, have);
    if (c.t < have)
      return {
        cam: lerpCam({ x: 700, y: G + 260, z: 1.0 }, { x: 1500, y: G + 360, z: 1.05 }, q),
        set: <Section frame={c.frame} coin={q} />,
        actors: null,
      };
    return {
      cam: lerpCam({ x: 900, y: pipFace(c), z: 2.3 }, { x: 900, y: pipFace(c), z: 2.8 }, ease(c.t, have, end(c))),
      set: <Street frame={c.frame} />,
      actors: pip(c, 900, { mood: "smug", hold: "🗝️", talk: true }),
    };
  },
  // "I know every cellar in Yapton. I've fallen into most."
  plant: (c) => {
    const fallen = c.at("fallen", 2.9);
    const x = interpolate(c.t, [0.2, fallen], [200, HOLES[1]], clamp);
    const drop = ease(c.t, fallen, fallen + 0.35);
    if (c.t < fallen + 0.2)
      return {
        cam: lerpCam({ x: x + 220, y: G - 330, z: 1.4 }, { x: HOLES[1] + 40, y: G - 300, z: 1.7 }, ease(c.t, 0.4, fallen + 0.2)),
        set: <Street frame={c.frame} open={[1]} />,
        actors: above(pip(c, x, { mood: "angry", step: c.t < fallen ? c.frame / 4 : undefined, y: G + drop * 420, rot: c.t < fallen ? 0 : 14 })),
      };
    return {
      cam: { x: HOLES[1], y: G - 150, z: 2.2 },
      set: <Street frame={c.frame} open={[1]} dust={ease(c.t, fallen + 0.3, end(c))} />,
      actors: null,
    };
  },
  // "The grate was packed with my lost letters. I dug."
  dark: (c) => {
    const dug = c.at("dug", 4.4) - 0.5;
    const pile = ease(c.t, dug, end(c) - 0.1);
    const px = 1000;
    const dig = c.t > dug ? 1 : 0;
    const hx = 1300 + Math.sin(c.t * 10) * 60;
    const hy = G - 120 - Math.abs(Math.cos(c.t * 10)) * 70;
    return {
      cam: lerpCam({ x: 1150, y: G - 330, z: 1.2 }, { x: 1230, y: G - 260, z: 1.75 }, ease(c.t, 0, end(c))),
      set: <Cellar frame={c.frame} pile={dig ? pile : 0} />,
      actors: (
        <>
          {pip(c, px, { mood: dig ? "angry" : "shock", flip: false, s: 1.4 })}
          {dig ? <Arm x1={px + 60} y1={G - 170} x2={hx} y2={hy} color="#69db7c" /> : null}
        </>
      ),
      fx: dig
        ? [0, 1, 2, 3].map((i) => {
            const p = ((c.t * 2 + i * 0.25) % 1);
            return <g key={i}><Letter x={1300 + i * 40 - p * 360} y={G - 140 - Math.sin(p * Math.PI) * 340} rot={p * 400} wet /></g>;
          })
        : undefined,
    };
  },
  // "The bell struck. There."
  there: (c) => {
    const struck = c.at("struck", 0.9);
    const there = c.at("there", 1.8) - 0.1;
    return {
      cam: lerpCam({ x: 1300, y: G - 240, z: 2.0 }, { x: 1340, y: G - 200, z: 2.4 }, ease(c.t, 0, there + 0.5)),
      set: <Cellar frame={c.frame} pile={1} found={c.t > there} />,
      actors: c.t > there ? (
        <>
          {pip(c, 1180, { mood: "happy", s: 1.4 })}
          <Arm x1={1240} y1={G - 170} x2={1500} y2={G - 175} color="#69db7c" />
        </>
      ) : (
        pip(c, 1180, { mood: "shock", s: 1.4 })
      ),
      shake: c.t > struck - 0.1 && c.t < struck + 0.5 ? 6 : 0,
    };
  },
  // "Grice was counting. Nine hundred ninety-nine. The bell struck four. I threw it. Plink."
  count: (c) => {
    const nine = c.at("nine", 2.0) - 0.1;
    const struck = c.at("struck", 4.2) - 0.1;
    const threw = c.at("threw", 6.0) - 0.15;
    const plink = c.at("plink", 7.3) - 0.2;
    const watchers = (
      <>
        {baker(c, 430, { s: 1.3, mood: "shock" })}
        {tansy(c, 560, { s: 1.3, mood: "sad", flip: false })}
        {who(c, "a", 310, { s: 1.2, mood: "sad" })}
      </>
    );
    const gr = (mood: "smug" | "shock", talk = false) => grice(c, 1620, { flip: true, mood, hold: "📒", talk });
    if (c.t < nine)
      return {
        cam: lerpCam({ x: 1700, y: G - 330, z: 1.4 }, { x: 1740, y: G - 340, z: 1.7 }, ease(c.t, 0, nine)),
        set: <Square frame={c.frame} dusk gone board={998} hm={[3, 58]} />,
        actors: gr("smug", c.t > 0.6),
      };
    if (c.t < struck)
      return {
        cam: lerpCam({ x: 1760, y: G - 400, z: 1.8 }, { x: 1790, y: G - 420, z: 2.3 }, ease(c.t, nine, struck)),
        set: <Square frame={c.frame} dusk gone board={999} hm={[3, 59]} />,
        actors: gr("smug", true),
      };
    if (c.t < struck + 1.0)
      return {
        cam: { x: HALL_X, y: G - 760, z: 2.5 },
        set: <Square frame={c.frame} dusk gone hm={[4, 0]} />,
        actors: null,
        shake: 6,
      };
    if (c.t < threw) {
      const rx = interpolate(c.t, [struck + 1.0, threw], [-120, 700], clamp);
      return {
        cam: { x: rx + 260, y: G - 330, z: 1.4 },
        set: <Square frame={c.frame} dusk gone board={999} hm={[4, 0]} />,
        actors: pip(c, rx, { mood: "angry", step: c.frame / 4, rot: -10, y: G - Math.abs(Math.sin(c.frame / 3)) * 24 }),
      };
    }
    const p = ease(c.t, threw, plink);
    const hand = { x: 780, y: G - 300 };
    const cx = interpolate(p, [0, 1], [hand.x, FX - 70]);
    const cy = interpolate(p, [0, 0.5, 1], [hand.y, G - 900, G - 280]);
    if (c.t < plink)
      return {
        cam: { x: Math.max(800, cx + 60), y: Math.min(G - 420, cy + 140), z: 1.3 },
        set: <Square frame={c.frame} dusk gone board={999} hm={[4, 0]} />,
        actors: (
          <>
            {watchers}
            {pip(c, 700, { mood: "angry", rot: -6 })}
            {gr("shock")}
          </>
        ),
        fx: <Coin x={cx} y={cy} r={30} rot={p * 900} />,
      };
    const flip = ease(c.t, plink, plink + 0.25);
    return {
      cam: lerpCam({ x: FX - 20, y: G - 220, z: 1.8 }, { x: 1430, y: G - 330, z: 1.15 }, ease(c.t, plink + 0.2, end(c))),
      set: <Square frame={c.frame} dusk gone board={flip > 0.5 ? 1000 : 999} hm={[4, 0]} />,
      actors: <>{pip(c, 700, { mood: "shock", rot: -4 })}</>,
      fx: (
        <g opacity={1 - ease(c.t, plink + 0.2, plink + 0.9)}>
          <ellipse cx={FX - 70} cy={G - 252} rx={30 + (c.t - plink) * 260} ry={6 + (c.t - plink) * 40} fill="none" stroke="#fff" strokeWidth={6} />
        </g>
      ),
    };
  },
  // ""One thousand," said Grice. "It's scratched." "It's counted," said Tansy."
  grice: (c) => {
    const scratched = c.at("scratched", 1.9) - 0.1;
    const counted = c.at("counted", 3.6) - 0.25;
    if (c.t < scratched)
      return {
        cam: lerpCam({ x: 1720, y: pipFace(c) + 20, z: 1.7 }, { x: 1720, y: pipFace(c) + 20, z: 2.0 }, ease(c.t, 0, scratched)),
        set: <Square frame={c.frame} dusk gone board={1000} hm={[4, 0]} />,
        actors: (
          <>
            {grice(c, 1640, { flip: true, mood: "shock", talk: true })}
            <Arm x1={1580} y1={G - 190} x2={1470} y2={G - 330} color="#868e96" />
            <Coin x={1466} y={G - 338} r={28} scratch />
          </>
        ),
      };
    if (c.t < counted)
      return {
        cam: { x: 1470, y: G - 335, z: 5.0 },
        set: <Square frame={c.frame} dusk gone board={1000} hm={[4, 0]} />,
        actors: (
          <>
            <Arm x1={1580} y1={G - 190} x2={1470} y2={G - 330} color="#868e96" />
            <Coin x={1466} y={G - 338} r={28} scratch />
          </>
        ),
      };
    if (c.t < end(c) - 1.2)
      return {
        cam: lerpCam({ x: 700, y: pipFace(c), z: 2.3 }, { x: 700, y: pipFace(c), z: 2.7 }, ease(c.t, counted, end(c))),
        set: <Square frame={c.frame} dusk gone board={1000} hm={[4, 0]} />,
        actors: tansy(c, 700, { mood: "happy", talk: c.t < c.dur - 0.2, s: 1.5 }),
        warm: true,
      };
    const gx = interpolate(c.t, [end(c) - 1.2, end(c)], [1640, 2200], clamp);
    return {
      cam: { x: 1100, y: G - 380, z: 1.0 },
      set: <Square frame={c.frame} dusk gone board={1000} hm={[4, 0]} />,
      actors: (
        <>
          {grice(c, gx, { mood: "smug", step: c.frame / 6 })}
          {tansy(c, 700, { mood: "happy", s: 1.3 })}
          {baker(c, 520, { mood: "happy", s: 1.3 })}
          {pip(c, 900, { mood: "happy", s: 1.3 })}
        </>
      ),
      warm: true,
    };
  },
  // "So no matter how loose my wheel gets..." (loops to the first line)
  end: (c) => {
    const back = end(c) - 1.2;
    if (c.t >= back)
      return basinShot(c, 2.6, 3.4, back, end(c));
    return {
      cam: lerpCam({ x: 640, y: pipFace(c), z: 2.2 }, { x: 700, y: pipFace(c), z: 2.5 }, ease(c.t, 0, back)),
      set: <Square frame={c.frame} dusk={false} />,
      actors: (
        <>
          <Cart x={CART_X - 100} frame={c.frame} off={0} />
          {pip(c, 760, { mood: "smug", talk: c.t < c.dur - 0.1, flip: true })}
        </>
      ),
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "rule", word: "yesterday", sound: "tick", volume: 0.4 },
    { scene: "fountain", word: "spent", sound: "sparkle", volume: 0.3 },
    { scene: "pip", word: "forty", sound: "pop", volume: 0.4 },
    { scene: "pip", word: "goose", sound: "pop", volume: 0.4 },
    { scene: "cellars", word: "fallen", sound: "slideDown", volume: 0.4 },
    { scene: "take", word: "off", sound: "thud", volume: 0.5 },
    { scene: "take", word: "clink", sound: "ding", volume: 0.8 },
    { scene: "drain", word: "slipped", sound: "boing", volume: 0.4 },
    { scene: "drain", word: "dropped", sound: "slideDown", volume: 0.4 },
    { scene: "quiet", word: "silent", sound: "tick", volume: 0.4 },
    { scene: "clock", word: "four", sound: "tick", volume: 0.5 },
    { scene: "mill", word: "bought", sound: "thud", volume: 0.6 },
    { scene: "year", word: "knock", sound: "vineBoom", volume: 0.4 },
    { scene: "fridays", word: "coin", sound: "ding", volume: 0.3 },
    { scene: "fridays", word: "last", sound: "ding", volume: 0.5 },
    { scene: "grate", word: "arm", sound: "swish", volume: 0.3 },
    { scene: "plant", word: "fallen", sound: "slideDown", volume: 0.4 },
    { scene: "dark", word: "dug", sound: "swish", volume: 0.4 },
    { scene: "there", word: "struck", sound: "ding", volume: 0.6 },
    { scene: "there", word: "there", sound: "sparkle", volume: 0.6 },
    { scene: "count", word: "struck", sound: "ding", volume: 0.9 },
    { scene: "count", word: "threw", sound: "whoosh", volume: 0.5 },
    { scene: "count", word: "plink", sound: "sparkle", volume: 0.9 },
    { scene: "grice", word: "counted", sound: "ding", volume: 0.5 },
  ],
};
