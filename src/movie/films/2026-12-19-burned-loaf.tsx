import React from "react";
import { interpolate, random } from "remotion";
import { Bubble, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { GROUND, LampPost, Sky } from "../sets";

// Places and props for "The Burned Loaf".
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const lin = (t: number, a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], clamp);

type Tone = "dawn" | "day" | "snow";
const SILL_X = 880;
const SILL_TOP = G - 230;
const LOAF_Y = SILL_TOP - 40;
const DOOR_X = 1330;
const BR_Y = G - 110; // the bridge deck

// ------------------------------------------------------------ the places

const Houses: React.FC<{ tone: Tone }> = ({ tone }) => (
  <g>
    {Array.from({ length: 16 }).map((_, i) => {
      const x = -300 + i * 190;
      const h = 300 + random(`bh${i}`) * 200;
      const wall = tone === "dawn" ? ["#5b3f6e", "#6a4a78", "#4f3a66"][i % 3] : tone === "snow" ? ["#d9c9b8", "#cbb9a6", "#e0d2c0"][i % 3] : ["#e8b48a", "#d9a37a", "#f0c49c"][i % 3];
      const roof = tone === "snow" ? "#f4f8ff" : tone === "dawn" ? "#8a3f46" : "#b5483a";
      const lit = tone === "dawn" && random(`bl${i}`) < 0.4;
      return (
        <g key={i}>
          <rect x={x} y={G - 40 - h} width={180} height={h + 40} fill={wall} stroke={INK} strokeWidth={6} />
          <polygon points={`${x - 12},${G - 40 - h} ${x + 90},${G - 130 - h} ${x + 192},${G - 40 - h}`} fill={roof} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {[0, 1].map((r) => (
            <rect key={r} x={x + 52} y={G - 10 - h + r * 120} width={76} height={70} fill={tone === "dawn" ? (lit ? "#ffd27a" : "#7a6a9a") : "#fff6d9"} stroke={INK} strokeWidth={5} />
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

const Tower: React.FC<{ x: number; tone: Tone; m: number }> = ({ x, tone, m }) => (
  <g transform={`translate(${x} ${G})`}>
    <rect x={-80} y={-820} width={160} height={820} fill={tone === "dawn" ? "#6a4a78" : tone === "snow" ? "#d6c6b4" : "#d9a37a"} stroke={INK} strokeWidth={7} />
    <polygon points="-100,-820 0,-960 100,-820" fill={tone === "snow" ? "#f4f8ff" : "#b5483a"} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <g transform="translate(0 -660)">
      <ClockFace r={64} h={5} m={m} />
    </g>
  </g>
);

const Ground: React.FC<{ tone: Tone }> = ({ tone }) => (
  <g>
    <rect x={-400} y={G - 30} width={3400} height={900} fill={tone === "dawn" ? "#6d5a72" : tone === "snow" ? "#eef2fb" : "#c9b79c"} />
    {Array.from({ length: 42 }).map((_, i) => {
      const row = Math.floor(i / 14);
      return <ellipse key={i} cx={(i % 14) * 190 + (row % 2) * 95 - 100} cy={G + 40 + row * 90} rx={70 + row * 8} ry={20 + row * 4} fill={tone === "dawn" ? "#5d4b63" : tone === "snow" ? "#d5dcec" : "#b8a487"} />;
    })}
  </g>
);

const Snow: React.FC<{ frame: number }> = ({ frame }) => (
  <g fill="#fff" opacity={0.9}>
    {Array.from({ length: 110 }).map((_, i) => (
      <circle key={i} cx={random(`wx${i}`) * 2600 - 100 + Math.sin(frame / 20 + i) * 30} cy={((random(`wy${i}`) * 1900 + frame * (4 + (i % 4))) % 1900) - 100} r={6 + (i % 4) * 3} />
    ))}
  </g>
);

const Steam: React.FC<{ x: number; y: number; frame: number; s?: number }> = ({ x, y, frame, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.75}>
    {[-40, 0, 40].map((dx, i) => {
      const p = ((frame + i * 17) % 60) / 60;
      return <path key={i} d={`M${dx},${-p * 30} q22,-34 0,-68 t0,-68`} opacity={Math.min(1, (1 - p) * 1.6)} transform={`translate(0 ${-p * 40})`} />;
    })}
  </g>
);

// A loaf sitting at (x, y). black = the burned one; the plain one is golden. bitten shows the white crumb.
const Loaf: React.FC<{ x: number; y: number; s?: number; black?: boolean; bitten?: boolean; steam?: boolean; frame: number }> = ({ x, y, s = 1, black = true, bitten, steam = true, frame }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-96,0 C-102,-54 -50,-76 0,-76 C50,-76 102,-54 96,0 Z" fill={black ? "#2b1b14" : "#e0a255"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-52,-62 l16,40 M-8,-72 l16,50 M36,-64 l16,42" stroke={black ? "#5a3a2a" : "#f6d79a"} strokeWidth={7} strokeLinecap="round" />
    {bitten ? (
      <g>
        <path d="M52,-70 C84,-60 100,-30 96,0 L38,0 C54,-20 54,-48 52,-70 Z" fill="#fff3d6" stroke={INK} strokeWidth={5} />
        {[-6, -26, -48].map((yy, i) => <circle key={i} cx={64 + i * 6} cy={yy} r={5} fill="#f0dcb0" />)}
      </g>
    ) : null}
    {steam ? <Steam x={-10} y={-84} frame={frame} /> : null}
  </g>
);

// A loaf cut open, close: crust ring and white crumb.
const LoafCut: React.FC<{ s?: number; black?: boolean }> = ({ s = 1, black = true }) => (
  <g transform={`scale(${s})`}>
    <path d="M-170,0 C-180,-100 -90,-140 0,-140 C90,-140 180,-100 170,0 Z" fill={black ? "#2b1b14" : "#e0a255"} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-146,-8 C-152,-88 -82,-118 0,-118 C82,-118 152,-88 146,-8 Z" fill="#fff3d6" />
    {[[-90, -50, 11], [-30, -80, 8], [34, -56, 12], [88, -40, 8], [0, -30, 7], [-60, -20, 6]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#f0dcb0" />)}
  </g>
);

const Pigeon: React.FC<{ x: number; y: number; frame: number; flip?: boolean }> = ({ x, y, frame, flip }) => {
  const hop = Math.abs(Math.sin(frame / 5)) * 10;
  return (
    <g transform={`translate(${x} ${y - hop}) scale(${flip ? -1 : 1} 1)`}>
      <line x1={-8} y1={20} x2={-8} y2={40} stroke="#c0654a" strokeWidth={5} />
      <line x1={12} y1={20} x2={12} y2={40} stroke="#c0654a" strokeWidth={5} />
      <ellipse cx={0} cy={0} rx={44} ry={30} fill="#8d96a8" stroke={INK} strokeWidth={5} />
      <path d="M-44,-4 L-76,10 L-44,16 Z" fill="#6e7790" stroke={INK} strokeWidth={4} />
      <circle cx={38} cy={-26} r={17} fill="#8d96a8" stroke={INK} strokeWidth={5} />
      <polygon points="52,-28 70,-22 52,-18" fill="#f2b24a" stroke={INK} strokeWidth={3} />
      <circle cx={43} cy={-30} r={4} fill={INK} />
    </g>
  );
};

type FrontProps = { frame: number; tone?: Tone; loaf?: "whole" | "bitten" | "none" | "slide"; slide?: number; door?: number; pigeon?: boolean; time?: number; extra?: React.ReactNode };
// The bakery front: window with the sill, the door, the chimney.
const Front: React.FC<FrontProps> = ({ frame, tone = "dawn", loaf = "whole", slide = 0, door = 0, pigeon, time = 45, extra }) => {
  const wall = tone === "dawn" ? "#e3c59c" : tone === "snow" ? "#eadfcb" : "#f3d9b1";
  const dawn = tone === "dawn";
  const w = 200 * (1 - door * 0.8);
  return (
    <>
      <Sky mood={tone === "day" || tone === "snow" ? "day" : "dusk"} frame={frame} />
      <Houses tone={tone} />
      <Tower x={2080} tone={tone} m={time} />
      <Ground tone={tone} />
      <LampPost x={380} mood={dawn ? "dusk" : "day"} frame={frame} />
      <g>
        <rect x={560} y={G - 780} width={1000} height={780} fill={wall} stroke={INK} strokeWidth={8} />
        <polygon points={`530,${G - 780} 1060,${G - 940} 1590,${G - 780}`} fill={tone === "snow" ? "#f4f8ff" : "#7a3e2b"} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <rect x={600} y={G - 740} width={920} height={110} rx={16} fill="#7a3e2b" stroke={INK} strokeWidth={6} />
        <text x={1060} y={G - 655} fontSize={84} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
          BAKERY
        </text>
        <rect x={730} y={SILL_TOP - 360} width={300} height={360} rx={8} fill={dawn ? "#ffd98a" : "#bfe3f2"} stroke={INK} strokeWidth={8} />
        <path d={`M880,${SILL_TOP - 360} v360 M730,${SILL_TOP - 180} h300`} stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${730 + i * 50},${SILL_TOP - 360} h50 v46 q-25,24 -50,0 Z`} fill={i % 2 ? "#ffffff" : "#e63946"} stroke={INK} strokeWidth={4} />
        ))}
        <rect x={706} y={SILL_TOP} width={348} height={30} rx={6} fill="#a8703a" stroke={INK} strokeWidth={6} />
        <rect x={DOOR_X - 110} y={G - 480} width={220} height={480} fill={door > 0 ? "#3a2418" : "#8a4b2f"} stroke={INK} strokeWidth={8} />
        {door > 0 ? <rect x={DOOR_X - 90} y={G - 460} width={180} height={460} fill="#ffb347" opacity={0.9} /> : null}
        <rect x={DOOR_X - 100} y={G - 470} width={w} height={470} fill="#8a4b2f" stroke={INK} strokeWidth={6} />
        <circle cx={DOOR_X - 100 + w - 24} cy={G - 230} r={11} fill="#ffd23f" />
        <rect x={1400} y={G - 1010} width={90} height={130} fill="#b5483a" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3].map((k) => {
          const p = ((frame + k * 22) % 88) / 88;
          return <circle key={k} cx={1445 + p * 70} cy={G - 1030 - p * 280} r={28 + p * 46} fill="#ffffff" opacity={0.55 * (1 - p)} />;
        })}
      </g>
      {tone === "snow" ? <rect x={706} y={SILL_TOP - 10} width={348} height={14} rx={6} fill="#fff" /> : null}
      {loaf === "whole" ? <Loaf x={SILL_X} y={LOAF_Y} frame={frame} /> : null}
      {loaf === "bitten" ? <Loaf x={SILL_X} y={LOAF_Y} frame={frame} bitten /> : null}
      {loaf === "slide" ? <Loaf x={SILL_X - slide * 160} y={LOAF_Y + slide * 120} frame={frame} steam={slide < 0.2} /> : null}
      {pigeon ? <Pigeon x={SILL_X + 330 - Math.sin(frame / 20) * 20} y={G - 20} frame={frame} flip /> : null}
      {tone === "snow" ? <Snow frame={frame} /> : null}
      {extra}
    </>
  );
};

const Lane: React.FC<{ frame: number; tone?: Tone; time?: number; far?: React.ReactNode }> = ({ frame, tone = "dawn", time = 50, far }) => (
  <>
    <Sky mood={tone === "day" ? "day" : "dusk"} frame={frame} />
    <path d={`M1500,${G - 200} Q1900,${G - 520} 2500,${G - 380} V${G} H1500 Z`} fill={tone === "day" ? "#9fcf8f" : "#5a6a7a"} stroke={INK} strokeWidth={6} />
    <Houses tone={tone} />
    <Tower x={420} tone={tone} m={time} />
    <path d={`M1700,${G - 8} Q1960,${G - 200} 2300,${G - 330}`} fill="none" stroke={tone === "day" ? "#d9c79e" : "#8a7a68"} strokeWidth={30} strokeLinecap="round" />
    <Ground tone={tone} />
    <LampPost x={1150} mood={tone === "day" ? "day" : "dusk"} frame={frame} />
    {far}
  </>
);

const Bridge: React.FC<{ frame: number; tone?: Tone }> = ({ frame, tone = "dawn" }) => (
  <>
    <Sky mood="dusk" frame={frame} />
    <Houses tone={tone} />
    <rect x={-400} y={G - 30} width={3400} height={900} fill={tone === "dawn" ? "#5d6a5a" : "#7aa56a"} />
    <rect x={540} y={G - 70} width={1320} height={900} fill="#4a7ab8" />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M${600 + i * 105},${G - 40 + (i % 3) * 38} q26,-14 52,0 t52,0`} fill="none" stroke="#9cc6f0" strokeWidth={5} transform={`translate(${Math.sin(frame / 14 + i) * 10} 0)`} />
    ))}
    <path d={`M700,${BR_Y + 6} Q1200,${G + 170} 1700,${BR_Y + 6} Z`} fill="#243a5e" opacity={0.85} />
    <rect x={540} y={BR_Y - 6} width={1320} height={50} fill="#9a9aa6" stroke={INK} strokeWidth={7} />
    <rect x={560} y={BR_Y - 120} width={1280} height={116} fill="#b8b8c4" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${640 + i * 124},${BR_Y - 120} v116`} stroke="#8a8a96" strokeWidth={5} />)}
    <LampPost x={470} mood="dusk" frame={frame} />
    {[1930, 2050, 2200].map((x, i) => <path key={i} d={`M${x},${G} q-8,-70 -22,-110 M${x},${G} q6,-80 18,-120`} fill="none" stroke="#6a8a4a" strokeWidth={8} strokeLinecap="round" />)}
  </>
);

const GATES = Array.from({ length: 9 }).map((_, k) => 2150 - k * 230);
const Gardens: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Sky mood="dusk" frame={frame} />
    <Houses tone="dawn" />
    <rect x={-400} y={G - 30} width={3400} height={900} fill="#5f7a5a" />
    {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${i * 190 - 60},${G + 70 + (i % 3) * 60} h120`} stroke="#4a6648" strokeWidth={8} strokeLinecap="round" />)}
    {GATES.map((x, k) => (
      <g key={k}>
        {k % 3 === 0 ? (
          <g>
            <line x1={x - 230} y1={G - 330} x2={x - 20} y2={G - 330} stroke="#3a2a22" strokeWidth={4} />
            {[0, 1].map((j) => <rect key={j} x={x - 210 + j * 100} y={G - 330} width={80} height={120} fill={["#fff", "#ffd1dc"][j]} stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(frame / 12 + j + k) * 3} ${x - 170 + j * 100} ${G - 330})`} />)}
          </g>
        ) : k % 3 === 1 ? (
          <g>{[0, 1, 2, 3].map((j) => <circle key={j} cx={x - 190 + j * 54} cy={G - 26} r={28} fill="#7fbf6a" stroke={INK} strokeWidth={4} />)}</g>
        ) : (
          <g>
            <polygon points={`${x - 220},${G - 90} ${x - 160},${G - 150} ${x - 100},${G - 90}`} fill="#a8703a" stroke={INK} strokeWidth={4} />
            <rect x={x - 220} y={G - 92} width={120} height={92} fill="#c98f4f" stroke={INK} strokeWidth={4} />
          </g>
        )}
        <rect x={x - 12} y={G - 150} width={24} height={150} fill="#a0673b" stroke={INK} strokeWidth={5} />
        {[1, 2, 3].map((j) => <rect key={j} x={x - 12 + j * 0} y={G - 150} width={0} height={0} />)}
        <rect x={x - 90} y={G - 130} width={180} height={18} fill="#a0673b" stroke={INK} strokeWidth={4} />
        <rect x={x - 90} y={G - 70} width={180} height={18} fill="#a0673b" stroke={INK} strokeWidth={4} />
        {[-72, -36, 0, 36, 72].map((dx) => <rect key={dx} x={x + dx - 8} y={G - 160} width={16} height={160} fill="#c0834f" stroke={INK} strokeWidth={4} />)}
      </g>
    ))}
  </>
);

const OvenRoom: React.FC<{ frame: number; board?: boolean }> = ({ frame, board }) => (
  <>
    <rect x={-400} y={-400} width={3400} height={2800} fill="#4a3228" />
    {Array.from({ length: 12 }).map((_, r) =>
      Array.from({ length: 14 }).map((_, k) => <rect key={`${r}${k}`} x={-300 + k * 220 + (r % 2) * 110} y={G - 1300 + r * 110} width={210} height={100} fill={["#7a4a38", "#6a3e30", "#8a5640"][(r + k) % 3]} stroke="#2a1a14" strokeWidth={4} />),
    )}
    <rect x={-400} y={G - 30} width={3400} height={900} fill="#2a1a14" />
    <path d={`M780,${G} V${G - 420} Q780,${G - 700} 1200,${G - 700} Q1620,${G - 700} 1620,${G - 420} V${G} Z`} fill="#8a5640" stroke={INK} strokeWidth={10} />
    <path d={`M860,${G} V${G - 400} Q860,${G - 620} 1200,${G - 620} Q1540,${G - 620} 1540,${G - 400} V${G} Z`} fill="#ff8a2a" stroke={INK} strokeWidth={8} />
    <ellipse cx={1200} cy={G - 200} rx={300 + Math.sin(frame / 5) * 12} ry={160} fill="#ffd23f" opacity={0.7} />
    {[0, 1, 2].map((k) => <ellipse key={k} cx={1020 + k * 180} cy={G - 120} rx={70} ry={34} fill="#e0a255" stroke={INK} strokeWidth={5} />)}
    {board ? (
      <g transform={`translate(380 ${G - 560}) rotate(-4)`}>
        <rect x={-150} y={-130} width={300} height={260} rx={10} fill="#2f4a3a" stroke="#8a5a2a" strokeWidth={14} />
        <text x={0} y={42} fontSize={150} fontWeight={900} textAnchor="middle" fill="#f5f0dc" fontFamily="Montserrat">
          40
        </text>
        <text x={0} y={100} fontSize={44} fontWeight={900} textAnchor="middle" fill="#f5f0dc" fontFamily="Montserrat">
          MIN
        </text>
      </g>
    ) : null}
  </>
);

const ClockClose: React.FC<{ frame: number; m: number; shake?: number }> = ({ frame, m, shake = 0 }) => (
  <>
    <rect x={-400} y={-400} width={3400} height={2800} fill="#3b2d55" />
    <rect x={-400} y={-400} width={3400} height={2800} fill="#8a4f8f" opacity={0.35} />
    <g transform={`translate(1200 980) rotate(${Math.sin(frame * 2.2) * shake})`}>
      <ClockFace r={420} h={5} m={m} />
    </g>
  </>
);

const BagInside: React.FC = () => (
  <>
    <rect x={-400} y={-400} width={3400} height={2800} fill="#4a2c1a" />
    <rect x={-400} y={-400} width={3400} height={2800} fill="#000" opacity={0.25} />
    {Array.from({ length: 7 }).map((_, i) => (
      <g key={i} transform={`translate(${380 + (i % 4) * 420} ${400 + Math.floor(i / 4) * 900}) rotate(${(i * 37) % 40 - 20})`} opacity={0.7}>
        <rect x={-110} y={-70} width={220} height={140} fill="#f4ead0" stroke={INK} strokeWidth={5} />
        <path d="M-110,-70 L0,10 L110,-70" fill="none" stroke={INK} strokeWidth={5} />
      </g>
    ))}
    <path d="M-100,60 H3000 M-100,1860 H3000" stroke="#c9a06a" strokeWidth={8} strokeDasharray="30 22" />
  </>
);

const Paper: React.FC = () => (
  <>
    <rect x={-400} y={-400} width={3400} height={2800} fill="#e8d6b0" />
    <rect x={-400} y={-400} width={3400} height={2800} fill="#c9a06a" opacity={0.2} />
  </>
);

const PaperRoll: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-260} y={-90} width={520} height={180} rx={20} fill="#c9a06a" stroke={INK} strokeWidth={9} />
    <ellipse cx={-260} cy={0} rx={50} ry={90} fill="#a8703a" stroke={INK} strokeWidth={9} />
    <ellipse cx={-260} cy={0} rx={20} ry={36} fill="#5a3a22" stroke={INK} strokeWidth={6} />
    <path d="M-200,-60 L220,-50 M-200,0 L240,10 M-200,50 L200,60" stroke="#a8703a" strokeWidth={5} opacity={0.6} />
  </g>
);
const StringBall: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={150} fill="#e8d3a0" stroke={INK} strokeWidth={9} />
    {[-110, -60, -10, 40, 90].map((y, i) => <path key={i} d={`M${-Math.sqrt(150 * 150 - y * y)},${y} Q0,${y + 40} ${Math.sqrt(150 * 150 - y * y)},${y}`} fill="none" stroke="#a8814a" strokeWidth={7} />)}
    <path d="M110,100 q80,60 160,20" fill="none" stroke="#e8d3a0" strokeWidth={14} strokeLinecap="round" />
  </g>
);
const PenBig: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s}) rotate(-24)`}>
    <rect x={-300} y={-34} width={520} height={68} rx={30} fill="#2a4a9a" stroke={INK} strokeWidth={9} />
    <polygon points="220,-34 320,0 220,34" fill="#f2d9a8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <polygon points="290,-10 320,0 290,10" fill={INK} />
    <rect x={-120} y={-44} width={30} height={88} rx={8} fill="#ffd23f" stroke={INK} strokeWidth={6} />
  </g>
);

const SignBook: React.FC<{ p: number; s?: number }> = ({ p, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-170} y={-120} width={340} height={240} rx={14} fill="#a8703a" stroke={INK} strokeWidth={8} />
    <rect x={-146} y={-98} width={292} height={196} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={4} />
    {[-40, 0, 40, 76].map((y) => <line key={y} x1={-130} y1={y} x2={130} y2={y} stroke="#b8a888" strokeWidth={3} />)}
    <text x={-130} y={-62} fontSize={30} fontWeight={900} fill="#8a3b2b" fontFamily="Montserrat">
      SIGN HERE
    </text>
    <path d="M-112,56 C-102,8 -92,72 -82,20 C-74,-2 -68,58 -60,36 C-52,12 -42,62 -32,40 C-22,22 -12,58 2,34 C12,16 18,50 34,30 C48,14 56,52 70,36" fill="none" stroke="#1a2a6a" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  </g>
);

const Parcel: React.FC<{ s?: number; label?: boolean; from?: boolean; wrap?: number; torn?: number }> = ({ s = 1, label = true, from, wrap = 1, torn = 0 }) => (
  <g transform={`scale(${s})`}>
    {wrap < 1 || torn > 0 ? <Loaf x={0} y={60} s={1.3} black={false} steam={torn > 0} frame={0} /> : null}
    {torn < 1 ? (
      <g opacity={Math.min(1, wrap * 1.4)} transform={`translate(${torn * 330} ${torn * 40}) rotate(${torn * 24}) scale(${0.55 + wrap * 0.45})`}>
        <rect x={-150} y={-100} width={300} height={200} rx={12} fill="#c9a06a" stroke={INK} strokeWidth={9} />
        <path d="M-150,0 H150 M0,-100 V100" stroke="#6a4a2a" strokeWidth={9} />
        {label ? (
          <g transform="rotate(-5)">
            <rect x={-120} y={-80} width={200} height={from ? 100 : 66} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={5} />
            <text x={-110} y={-36} fontSize={34} fontWeight={900} fill="#1a2a6a" fontFamily="Montserrat">
              TO: NICO
            </text>
            {from ? (
              <text x={-110} y={4} fontSize={28} fontWeight={900} fill="#8a3b2b" fontFamily="Montserrat">
                FROM: NOBODY
              </text>
            ) : null}
          </g>
        ) : null}
      </g>
    ) : null}
  </g>
);

// ------------------------------------------------------------ the people

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });
const nico = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "nico", x, { s: 1.2, ...o });
const walker = (c: Ctx, id: string, x: number, o: WhoOptions = {}) => who(c, id, x, { step: c.frame / 4, ...o });

// Townsfolk who walk past the sill without looking at it.
const PARADE = [
  { id: "a", x0: -200, v: 260 },
  { id: "b", x0: -820, v: 300 },
  { id: "c", x0: -1500, v: 340 },
  { id: "a", x0: 2700, v: -280 },
  { id: "c", x0: 3300, v: -250 },
];
const parade = (c: Ctx) => PARADE.map((p, i) => <g key={i}>{walker(c, p.id, p.x0 + p.v * c.t, { flip: p.v < 0, mood: "smug" })}</g>);

// ------------------------------------------------------------ the shots

const front = (c: Ctx, p: Partial<FrontProps> = {}) => <Front frame={c.frame} {...p} />;
const FRAME0 = { x: SILL_X, y: G - 285, z: 3.6 };

const shots: Film["shots"] = {
  // "Nobody here may eat the burned loaf. Yesterday, I ate it."
  rule: (c) => {
    const yes = c.at("yesterday", c.dur * 0.55);
    if (c.t < yes)
      return {
        cam: lerpCam(FRAME0, { x: 1000, y: G - 330, z: 1.1 }, ease(c.t, 0.4, yes - 0.1)),
        set: front(c, { pigeon: true }),
        actors: <>{walker(c, "b", -100 + c.t * 300, { mood: "smug" })}{walker(c, "a", 2500 - c.t * 280, { flip: true, mood: "smug" })}</>,
      };
    return {
      cam: lerpCam({ x: 700, y: pipFace(c), z: 2.4 }, { x: 700, y: pipFace(c), z: 2.9 }, ease(c.t, yes, end(c))),
      set: front(c),
      actors: pip(c, 700, { mood: "shock", talk: c.t < c.dur, flip: false }),
    };
  },
  // "One black loaf sits on the bakery sill. Three hundred walk past. Nobody looks."
  sill: (c) => {
    const three = c.at("three", c.dur * 0.38);
    const nobody = c.at("nobody", c.dur * 0.72);
    if (c.t < three) return { cam: lerpCam({ x: SILL_X, y: G - 285, z: 2.4 }, { x: 960, y: G - 330, z: 1.6 }, ease(c.t, 0, three)), set: front(c, { pigeon: true }), actors: null };
    if (c.t < nobody) return { cam: lerpCam({ x: 1000, y: G - 330, z: 0.95 }, { x: 1200, y: G - 330, z: 0.9 }, ease(c.t, three, nobody)), set: front(c), actors: parade(c) };
    return { cam: lerpCam({ x: SILL_X, y: G - 290, z: 2.6 }, { x: SILL_X, y: G - 290, z: 3.0 }, ease(c.t, nobody, end(c))), set: front(c, { pigeon: true }), actors: null };
  },
  // ""Burned again!" the baker shouts. "Who'd eat that?""
  shout: (c) => {
    const who2 = c.at("who", c.dur * 0.5);
    return {
      cam: lerpCam({ x: 1060, y: pipFace(c) + 10, z: 1.8 }, { x: 1080, y: pipFace(c) + 10, z: 2.1 }, ease(c.t, 0, end(c))),
      set: front(c),
      actors: baker(c, 1230, { mood: c.t < who2 ? "angry" : "smug", flip: true, talk: c.t < c.dur }),
    };
  },
  // "I'm Pip, the mailman. I asked him why. "Mind your letters," he said."
  pip: (c) => {
    const asked = c.at("asked", c.dur * 0.3);
    const mind = c.at("mind", c.dur * 0.55);
    if (c.t >= c.dur)
      return { cam: lerpCam({ x: 1150, y: pipFace(c), z: 3.0 }, { x: 1150, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)), set: front(c, { loaf: "none" }), actors: pip(c, 1150, { mood: "happy", talk: true, flip: false }), shake: 5 };
    if (c.t < asked) return { cam: lerpCam({ x: 1150, y: G - 330, z: 2.0 }, { x: 1150, y: G - 330, z: 2.3 }, ease(c.t, 0, asked)), set: front(c, { loaf: "none" }), actors: pip(c, 1150, { mood: "smug", hold: "✉️", talk: true, flip: false }) };
    return {
      cam: lerpCam({ x: 1220, y: G - 310, z: 1.5 }, { x: 1220, y: G - 310, z: 1.65 }, ease(c.t, asked, end(c))),
      set: front(c, { loaf: "none" }),
      actors: (<>{pip(c, 1030, { mood: "happy", talk: c.t < mind - 0.3, flip: false })}{baker(c, 1400, { mood: "angry", flip: true, talk: c.t > mind - 0.1 && c.t < c.dur })}</>),
    };
  },
  // "I'd skipped breakfast. The loaf was warm. So I took a bite. Crunch."
  bite: (c) => {
    const warm = c.at("warm", c.dur * 0.4);
    const took = c.at("took", c.dur * 0.62);
    const crunch = c.at("crunch", c.dur * 0.84);
    if (c.t < warm) {
      const x = lin(c.t, 0, warm, 260, 600);
      return { cam: lerpCam({ x: 450, y: G - 320, z: 1.3 }, { x: 640, y: G - 320, z: 1.5 }, ease(c.t, 0, warm)), set: front(c), actors: pip(c, x, { mood: "sad", step: c.frame / 5, hold: "✉️", flip: false, rot: -3 }) };
    }
    if (c.t < took) return { cam: lerpCam({ x: SILL_X, y: G - 290, z: 2.8 }, { x: SILL_X, y: G - 290, z: 3.3 }, ease(c.t, warm, took)), set: front(c), actors: null };
    return {
      cam: lerpCam({ x: SILL_X - 70, y: G - 280, z: 2.2 }, { x: SILL_X - 70, y: G - 280, z: 2.6 }, ease(c.t, took, end(c))),
      set: front(c, { loaf: c.t >= crunch ? "bitten" : "whole" }),
      actors: pip(c, SILL_X - 200, { mood: c.t >= crunch ? "happy" : "smug", flip: false, rot: 6 + (c.t >= crunch ? 0 : ease(c.t, took, crunch) * 6), talk: c.t >= crunch }),
      shake: c.t >= crunch && c.t < crunch + 0.25 ? 6 : 0,
    };
  },
  // "Soft. White. Perfect inside. I ate every crumb."
  inside: (c) => {
    const ate = c.at("ate", c.dur * 0.62);
    const crumb = c.at("crumb", c.dur * 0.88);
    if (c.t < ate)
      return { cam: lerpCam({ x: 1200, y: 900, z: 1.1 }, { x: 1200, y: 900, z: 1.3 }, ease(c.t, 0, ate)), set: <Paper />, actors: null, fx: <g transform="translate(1200 1000)"><LoafCut s={2.3} /><Steam x={0} y={-340} frame={c.frame} s={1.6} /></g> };
    if (c.t < crumb)
      return { cam: lerpCam({ x: SILL_X - 120, y: pipFace(c), z: 2.4 }, { x: SILL_X - 120, y: pipFace(c), z: 2.8 }, ease(c.t, ate, crumb)), set: front(c, { loaf: "bitten" }), actors: pip(c, SILL_X - 200, { mood: "happy", flip: false, talk: true, rot: 4 + Math.sin(c.frame / 2) * 2 }) };
    return { cam: lerpCam({ x: SILL_X, y: G - 290, z: 2.6 }, { x: SILL_X, y: G - 290, z: 3.0 }, ease(c.t, crumb, end(c))), set: front(c, { loaf: "none" }), actors: null };
  },
  // "The baker came out. He stared at the empty sill. "What time is it?""
  caught: (c) => {
    const stared = c.at("stared", c.dur * 0.35);
    const time = c.at("time", c.dur * 0.78);
    const x = lin(c.t, 0.2, 1.5, 1440, 1230);
    if (c.t < stared)
      return { cam: lerpCam({ x: 1000, y: G - 330, z: 1.0 }, { x: 1120, y: G - 330, z: 1.2 }, ease(c.t, 0, stared)), set: front(c, { loaf: "none", door: ease(c.t, 0, 0.5) }), actors: (<>{pip(c, 640, { mood: "shock", flip: false })}{baker(c, x, { mood: "happy", flip: true, step: c.t < 1.5 ? c.frame / 4 : undefined })}</>) };
    if (c.t < time)
      return { cam: lerpCam({ x: 1150, y: pipFace(c) + 10, z: 2.2 }, { x: 1110, y: pipFace(c) + 10, z: 2.6 }, ease(c.t, stared, time)), set: front(c, { loaf: "none", door: 1 }), actors: baker(c, 1230, { mood: "shock", flip: true }) };
    return { cam: lerpCam({ x: 1150, y: pipFace(c) + 10, z: 2.6 }, { x: 1150, y: pipFace(c) + 10, z: 3.0 }, ease(c.t, time, end(c))), set: front(c, { loaf: "none", door: 1 }), actors: baker(c, 1230, { mood: "shock", flip: true, talk: c.t < c.dur }) };
  },
  // "Quarter to six. "He comes at six," he whispered. "The oven needs forty minutes.""
  clock: (c) => {
    const he = c.at("he", c.dur * 0.25);
    const oven = c.at("oven", c.dur * 0.62);
    if (c.t < he) return { cam: lerpCam({ x: 1200, y: 980, z: 1.0 }, { x: 1200, y: 980, z: 1.08 }, ease(c.t, 0, he)), set: <ClockClose frame={c.frame} m={45} shake={1.5} />, actors: null, shake: 2 };
    if (c.t < oven) return { cam: lerpCam({ x: 1180, y: pipFace(c) + 10, z: 2.4 }, { x: 1180, y: pipFace(c) + 10, z: 2.9 }, ease(c.t, he, oven)), set: front(c, { loaf: "none", door: 1, time: 45 }), actors: baker(c, 1230, { mood: "sad", flip: true, talk: true }) };
    return { cam: lerpCam({ x: 1150, y: G - 300, z: 1.4 }, { x: 900, y: G - 300, z: 1.7 }, ease(c.t, oven, end(c))), set: <OvenRoom frame={c.frame} board />, actors: baker(c, 700, { mood: "sad", flip: false, talk: true }) };
  },
  // "A hundred days ago, the baker offered a boy named Nico a loaf. He shook his head."
  ago: (c) => {
    const baker2 = c.at("baker", c.dur * 0.3);
    const shook = c.at("shook", c.dur * 0.78);
    const sh = c.t > shook ? Math.sin((c.t - shook) * 16) * 10 * Math.max(0, 1 - (c.t - shook) * 0.9) : 0;
    const turned = c.t > shook + 1.0;
    const nx = turned ? 800 - (c.t - shook - 1.0) * 140 : 800;
    return {
      cam: c.t < baker2 ? lerpCam({ x: 1000, y: G - 330, z: 0.9 }, { x: 1000, y: G - 310, z: 1.1 }, ease(c.t, 0, baker2)) : lerpCam({ x: 960, y: G - 280, z: 1.5 }, { x: 960, y: G - 280, z: 1.75 }, ease(c.t, baker2, end(c))),
      set: front(c, { tone: "snow", loaf: "none" }),
      actors: (<>{baker(c, 1100, { mood: "happy", flip: true, hold: "🍞", talk: c.t > baker2 && c.t < shook })}{nico(c, nx, { mood: "sad", flip: turned, rot: sh, step: turned ? c.frame / 5 : undefined })}</>),
      sepia: true,
    };
  },
  // "Nico took nothing from anyone. Only his mum's postcards. "Sign here," I'd say. He signed."
  cards: (c) => {
    const post = c.at("postcards", c.dur * 0.36);
    const sign = c.at("sign", c.dur * 0.62);
    const signed = c.at("signed", c.dur * 0.86);
    const shake = Math.sin(c.t * 14) * 8 * (c.t > 1.1 && c.t < 2.0 ? 1 : 0);
    const ll = <Lane frame={c.frame} tone="day" time={50} />;
    if (c.t < post - 0.1)
      return { cam: lerpCam({ x: 850, y: G - 260, z: 1.5 }, { x: 850, y: G - 260, z: 1.7 }, ease(c.t, 0, post)), set: ll, actors: (<>{who(c, "a", 620, { flip: false, hold: "🧥", mood: "happy" })}{nico(c, 960, { flip: true, mood: "sad", rot: shake })}</>) };
    if (c.t < sign - 0.1)
      return { cam: lerpCam({ x: 940, y: G - 260, z: 1.5 }, { x: 940, y: G - 260, z: 1.7 }, ease(c.t, post, sign)), set: ll, actors: (<>{pip(c, 760, { flip: false, hold: "💌", mood: "happy", talk: true })}{nico(c, 1090, { flip: true, mood: "happy", hold: c.t > post + 0.9 ? "💌" : undefined })}</>) };
    return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 960, z: 1.12 }, ease(c.t, sign, end(c))), set: <Paper />, actors: null, fx: <g transform="translate(1200 960)"><SignBook p={lin(c.t, sign + 0.4, signed + 0.6, 0, 1)} s={2.3} /></g> };
  },
  // "So the baker burned a loaf. He left it on the sill. A small hand took it."
  burned: (c) => {
    const left = c.at("left", c.dur * 0.38);
    const hand = c.at("hand", c.dur * 0.7);
    if (c.t < left)
      return { cam: lerpCam({ x: 1000, y: G - 300, z: 1.4 }, { x: 1000, y: G - 300, z: 1.7 }, ease(c.t, 0, left)), set: <OvenRoom frame={c.frame} />, actors: baker(c, 780, { mood: "angry", flip: false }), fx: <Loaf x={1010} y={G - 180} s={0.8} frame={c.frame} />, sepia: true };
    if (c.t < hand) {
      const bx = lin(c.t, left + 0.2, left + 1.2, 1090, 1330);
      return { cam: lerpCam({ x: 1000, y: G - 300, z: 1.5 }, { x: 1080, y: G - 300, z: 1.5 }, ease(c.t, left, hand)), set: front(c, { tone: "snow", loaf: "whole" }), actors: baker(c, bx, { mood: "happy", flip: bx > 1100, step: c.t > left + 0.2 && c.t < left + 1.2 ? c.frame / 4 : undefined }), sepia: true };
    }
    const p = ease(c.t, hand, hand + 0.8);
    const nx = lin(c.t, hand - 0.9, hand - 0.1, 500, SILL_X - 170);
    const away = c.t > hand + 0.9;
    return {
      cam: { x: SILL_X - 100, y: G - 280, z: 2.1 },
      set: front(c, { tone: "snow", loaf: p < 1 ? "slide" : "none", slide: p }),
      actors: nico(c, away ? SILL_X - 170 - (c.t - hand - 0.9) * 220 : nx, { mood: "sad", flip: away, step: c.t < hand - 0.1 || away ? c.frame / 5 : undefined }),
      sepia: true,
    };
  },
  // ""If it's empty," he whispered, "he won't come back.""
  fear: (c) => {
    const back = c.at("back", c.dur * 0.7);
    if (c.t < back - 0.3) return { cam: lerpCam({ x: 1180, y: pipFace(c) + 10, z: 2.3 }, { x: 1180, y: pipFace(c) + 10, z: 2.8 }, ease(c.t, 0, back)), set: front(c, { loaf: "none", door: 1, time: 46 }), actors: baker(c, 1230, { mood: "sad", flip: true, talk: true }) };
    const nx = lin(c.t, back - 0.3, end(c), 2250, 2080);
    return { cam: lerpCam({ x: 1500, y: G - 330, z: 0.8 }, { x: 1700, y: G - 330, z: 0.9 }, ease(c.t, back - 0.3, end(c))), set: <Lane frame={c.frame} tone="dawn" time={46} />, actors: nico(c, nx, { flip: true, mood: "sad", step: c.frame / 5, s: 1.0 }) };
  },
  // "I grabbed a plain loaf. "Free bread!" He shook his head, and walked away."
  free: (c) => {
    const free = c.at("free", c.dur * 0.32);
    const shook = c.at("shook", c.dur * 0.55);
    const walked = c.at("walked", c.dur * 0.76);
    const pxr = lin(c.t, 0, free - 0.2, 100, 1030);
    const nxr = c.t < walked ? lin(c.t, 0, free - 0.2, 1900, 1350) : lin(c.t, walked, end(c), 1350, 1700);
    const sh = c.t > shook ? Math.sin((c.t - shook) * 16) * 10 * Math.max(0, 1 - (c.t - shook) * 1.2) : 0;
    return {
      cam: lerpCam({ x: 600, y: G - 300, z: 1.2 }, { x: 1180, y: G - 300, z: 1.5 }, ease(c.t, 0, free)),
      set: <Lane frame={c.frame} tone="dawn" time={50} />,
      actors: (<>{pip(c, pxr, { mood: "angry", flip: false, hold: "🍞", step: c.t < free - 0.2 ? c.frame / 3 : undefined, talk: c.t > free - 0.2 && c.t < shook })}{nico(c, nxr, { mood: "sad", flip: c.t < walked, rot: sh, step: c.t < free - 0.2 || c.t > walked ? c.frame / 5 : undefined })}</>),
      fx: c.t > free && c.t < shook + 0.6 ? <Bubble x={1060} y={G - 600} p={Math.min(1, (c.t - free) * 4)} text="!" /> : undefined,
    };
  },
  // "I looked in my bag. Brown paper. String. A pen."
  bag: (c) => {
    const paper = c.at("brown", c.dur * 0.3);
    const string = c.at("string", c.dur * 0.55);
    const pen = c.at("pen", c.dur * 0.78);
    const popS = (t0: number) => 0.6 + 0.4 * ease(c.t, t0, t0 + 0.25);
    const item = c.t < paper ? null : c.t < string ? <g transform={`translate(1200 960) scale(${popS(paper)})`}><PaperRoll s={1.6} /></g> : c.t < pen ? <g transform={`translate(1200 960) scale(${popS(string)})`}><StringBall s={1.7} /></g> : <g transform={`translate(1200 960) scale(${popS(pen)})`}><PenBig s={1.6} /></g>;
    return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 960, z: 1.12 }, ease(c.t, 0, end(c))), set: <BagInside />, actors: null, fx: item ?? undefined };
  },
  // "I wrapped the loaf, and ran through nine back gardens. The baker ran behind me."
  gardens: (c) => {
    const ran = c.at("ran", c.dur * 0.25);
    const baker2 = c.at("baker", c.dur * 0.8);
    if (c.t < ran - 0.1)
      return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 960, z: 1.15 }, ease(c.t, 0, ran)), set: <Paper />, actors: null, fx: <g transform="translate(1200 960)"><Parcel s={2.2} wrap={ease(c.t, 0.2, ran - 0.4)} label={c.t > 0.8} /></g> };
    const x = lin(c.t, ran, end(c) - 0.1, 2300, 300);
    const jump = (px: number) => GATES.reduce((m, gx) => Math.max(m, Math.max(0, 1 - Math.pow((px - gx) / 120, 2)) * 190), 0);
    const bx = x + 330;
    return {
      cam: { x: x + 120, y: G - 280, z: 1.25 },
      set: <Gardens frame={c.frame} />,
      actors: (<>{c.t > baker2 - 1.2 ? baker(c, bx, { mood: "shock", flip: true, step: c.frame / 3, y: G - jump(bx) }) : null}{pip(c, x, { mood: "angry", flip: true, hold: "📦", step: c.frame / 3, y: G - jump(x) })}</>),
    };
  },
  // ""Parcel for Nico," I said. "From: nobody." He frowned. "Sign here.""
  parcel: (c) => {
    const from = c.at("from", c.dur * 0.34);
    const frowned = c.at("frowned", c.dur * 0.6);
    const sign = c.at("sign", c.dur * 0.78);
    const nicoMood = c.t > frowned ? "angry" : "sad";
    if (c.t < from - 0.1)
      return { cam: lerpCam({ x: 1160, y: BR_Y - 260, z: 1.4 }, { x: 1160, y: BR_Y - 260, z: 1.55 }, ease(c.t, 0, from)), set: <Bridge frame={c.frame} />, actors: (<>{pip(c, 980, { flip: false, hold: "📦", mood: "happy", talk: true, y: BR_Y })}{nico(c, 1340, { flip: true, mood: "sad", y: BR_Y })}</>) };
    if (c.t < frowned - 0.1) return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 960, z: 1.12 }, ease(c.t, from, frowned)), set: <Paper />, actors: null, fx: <g transform="translate(1200 960)"><Parcel s={2.4} from /></g> };
    if (c.t < sign - 0.1) return { cam: lerpCam({ x: 1340, y: BR_Y - 280, z: 2.4 }, { x: 1340, y: BR_Y - 280, z: 2.8 }, ease(c.t, frowned, sign)), set: <Bridge frame={c.frame} />, actors: nico(c, 1340, { flip: true, mood: nicoMood, y: BR_Y }) };
    return {
      cam: lerpCam({ x: 1160, y: BR_Y - 260, z: 1.4 }, { x: 1160, y: BR_Y - 260, z: 1.55 }, ease(c.t, sign, end(c))),
      set: <Bridge frame={c.frame} />,
      actors: (<>{pip(c, 980, { flip: false, mood: "happy", talk: true, y: BR_Y })}{nico(c, 1340, { flip: true, mood: "angry", y: BR_Y })}</>),
      fx: <g transform={`translate(1160 ${BR_Y - 150}) scale(${0.55 * Math.min(1, (c.t - sign) * 5)})`}><SignBook p={0} s={1} /></g>,
    };
  },
  // "He signed, in his best handwriting. And took it."
  signed: (c) => {
    const took = c.at("took", c.dur * 0.7);
    if (c.t < took - 0.1) return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 960, z: 1.15 }, ease(c.t, 0, took)), set: <Paper />, actors: null, fx: <g transform="translate(1200 960)"><SignBook p={lin(c.t, 0.2, took - 0.3, 0, 1)} s={2.3} /></g> };
    return {
      cam: lerpCam({ x: 1160, y: BR_Y - 260, z: 1.4 }, { x: 1200, y: BR_Y - 260, z: 1.65 }, ease(c.t, took, end(c))),
      set: <Bridge frame={c.frame} />,
      actors: (<>{pip(c, 980, { flip: false, mood: "happy", y: BR_Y })}{nico(c, 1340, { flip: true, mood: "sad", hold: "📦", y: BR_Y })}</>),
    };
  },
  // "He tore the paper. Steam. White. "Burned again," he said. "Who'd eat that?""
  eat: (c) => {
    const steam = c.at("steam", c.dur * 0.25);
    const burned = c.at("burned", c.dur * 0.5);
    const who2 = c.at("who", c.dur * 0.76);
    if (c.t < steam - 0.1) return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 960, z: 1.12 }, ease(c.t, 0, steam)), set: <Paper />, actors: null, fx: <g transform="translate(1200 960)"><Parcel s={2.3} from={false} torn={ease(c.t, 0.2, steam - 0.15)} /></g> };
    if (c.t < burned - 0.1) return { cam: lerpCam({ x: 1200, y: 900, z: 1.1 }, { x: 1200, y: 900, z: 1.25 }, ease(c.t, steam, burned)), set: <Paper />, actors: null, fx: <g transform="translate(1200 1000)"><LoafCut s={2.3} black={false} /><Steam x={0} y={-340} frame={c.frame} s={1.6} /></g> };
    if (c.t < who2 - 0.1) return { cam: lerpCam({ x: 1340, y: BR_Y - 280, z: 2.4 }, { x: 1340, y: BR_Y - 280, z: 2.8 }, ease(c.t, burned, who2)), set: <Bridge frame={c.frame} />, actors: nico(c, 1340, { flip: true, mood: "smug", talk: true, hold: "🍞", y: BR_Y }) };
    return {
      cam: lerpCam({ x: 1000, y: BR_Y - 300, z: 1.1 }, { x: 960, y: BR_Y - 300, z: 1.25 }, ease(c.t, who2 - 0.1, end(c))),
      set: <Bridge frame={c.frame} />,
      actors: (<>{baker(c, 680, { mood: c.t > who2 + 0.4 ? "happy" : "shock", flip: false, y: BR_Y + 100 - 100, rot: c.t > who2 + 0.4 ? Math.sin(c.frame / 4) * 3 : 0 })}{pip(c, 980, { flip: false, mood: "happy", y: BR_Y })}{nico(c, 1300, { flip: true, mood: "happy", hold: "🍞", talk: c.t < c.dur, y: BR_Y })}</>),
    };
  },
  // "So now, whenever I see a black loaf, I know..." (loops to the first line)
  end: (c) => {
    const black = c.at("black", c.dur * 0.5);
    const x = lin(c.t, 0, black + 0.4, 360, 620);
    if (c.t < black)
      return { cam: lerpCam({ x: 640, y: G - 320, z: 1.2 }, { x: 760, y: G - 320, z: 1.5 }, ease(c.t, 0, black)), set: front(c), actors: pip(c, x, { mood: "smug", flip: false, step: c.frame / 5, hold: "✉️" }) };
    return { cam: lerpCam({ x: 760, y: G - 320, z: 1.5 }, FRAME0, ease(c.t, black, end(c) + 0.2)), set: front(c, { pigeon: true }), actors: c.t < black + 0.5 ? pip(c, x + (c.t - black) * 160, { mood: "smug", flip: false, step: c.frame / 5, hold: "✉️" }) : null };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "rule", word: "yesterday", sound: "swish", volume: 0.3 },
    { scene: "shout", word: "burned", sound: "thud", volume: 0.4 },
    { scene: "bite", word: "crunch", sound: "pop", volume: 0.7 },
    { scene: "caught", word: "came", sound: "mouseClick", volume: 0.4 },
    { scene: "clock", word: "quarter", sound: "tick", volume: 0.5 },
    { scene: "clock", word: "oven", sound: "ding", volume: 0.4 },
    { scene: "ago", word: "shook", sound: "swish", volume: 0.3 },
    { scene: "cards", word: "sign", sound: "pop", volume: 0.4 },
    { scene: "free", word: "free", sound: "whoosh", volume: 0.4 },
    { scene: "bag", word: "brown", sound: "pop", volume: 0.4 },
    { scene: "bag", word: "string", sound: "pop", volume: 0.4 },
    { scene: "bag", word: "pen", sound: "pop", volume: 0.4 },
    { scene: "gardens", word: "ran", sound: "swish", volume: 0.4 },
    { scene: "parcel", word: "sign", sound: "mouseClick", volume: 0.5 },
    { scene: "eat", word: "tore", sound: "swish", volume: 0.5 },
    { scene: "eat", word: "steam", sound: "sparkle", volume: 0.5 },
  ],
};
