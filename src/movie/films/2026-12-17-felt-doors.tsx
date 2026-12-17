import React from "react";
import { interpolate, random } from "remotion";
import { Item } from "../../engine/characters";
import { Bubble, Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND, Sky } from "../sets";

// Places and props for "The Town of Slow Doors": Door Street, Pell's shop with the matchstick
// Yapton on the table, the bus stop, and close-ups of a latch, a tower and an arm of rubber bands.
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const lin = (t: number, a: number, b: number, from = 0, to = 1) => interpolate(t, [a, b], [from, to], clamp);

// ------------------------------------------------------------ Door Street

const DOOR_X = [290, 710, 1130, 1550, 1970]; // house 2 is Pell's shop, house 3 the bakery

const Door: React.FC<{ x: number; open: number; color?: string }> = ({ x, open, color = "#8a4b2f" }) => {
  const w = 130;
  const h = 240;
  const leaf = w * Math.cos(Math.min(1, Math.max(0, open)) * 1.25);
  return (
    <g>
      <rect x={x - w / 2 - 12} y={G - h - 12} width={w + 24} height={h + 12} fill="#f4e9d0" stroke={INK} strokeWidth={6} />
      <rect x={x - w / 2} y={G - h} width={w} height={h} fill="#2a1d1a" />
      {open > 0.02 ? <rect x={x - w / 2} y={G - h} width={w} height={h} fill="#ffcf73" opacity={0.5 * Math.min(1, open * 2)} /> : null}
      <rect x={x - w / 2} y={G - h} width={leaf} height={h} fill={color} stroke={INK} strokeWidth={6} />
      <rect x={x + w / 2 - 4} y={G - h} width={12} height={h} fill="#9aa0aa" stroke={INK} strokeWidth={3} />
      <circle cx={x - w / 2 + leaf - 18} cy={G - h / 2} r={9} fill="#e0b23e" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const HOUSES = [
  { x: 100, h: 430, wall: "#f2c6a0", roof: "#b5483a" },
  { x: 520, h: 380, wall: "#c8e3c4", roof: "#4f7a9a" },
  { x: 940, h: 470, wall: "#d9c3a0", roof: "#6e3b2a" },
  { x: 1360, h: 400, wall: "#f3d9b1", roof: "#c2523f" },
  { x: 1780, h: 440, wall: "#cfd8f2", roof: "#7a5c9a" },
];

const Street: React.FC<{ frame: number; doors?: number[]; mood?: "day" | "dusk"; rain?: boolean }> = ({ frame, doors = [0, 0, 0, 0, 0], mood = "day", rain }) => (
  <>
    <Sky mood={mood} frame={frame} />
    <path d={`M-400,${G - 200} Q300,${G - 640} 900,${G - 380} T2000,${G - 460} T2900,${G - 330} V${G} H-400 Z`} fill={mood === "day" ? "#a8c6e8" : "#4a3a78"} />
    <Cobbles mood={mood} />
    {HOUSES.map((hs, i) => (
      <g key={i}>
        <rect x={hs.x} y={G - hs.h} width={380} height={hs.h} fill={hs.wall} stroke={INK} strokeWidth={7} />
        <polygon points={`${hs.x - 22},${G - hs.h} ${hs.x + 190},${G - hs.h - 150} ${hs.x + 402},${G - hs.h}`} fill={hs.roof} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {[0, 1].map((k) => (
          <rect key={k} x={hs.x + 40 + k * 230} y={G - hs.h + 70} width={80} height={90} fill={mood === "day" ? "#bfe3f2" : "#ffd27a"} stroke={INK} strokeWidth={6} />
        ))}
        <Door x={DOOR_X[i]} open={doors[i] ?? 0} color={["#8a4b2f", "#3a7bd5", "#6b3f26", "#8a4b2f", "#b5483a"][i]} />
      </g>
    ))}
    {/* Pell's sign and the bakery awning */}
    <g transform={`translate(1130 ${G - 640})`}>
      <rect x={-150} y={-34} width={300} height={68} rx={10} fill="#fbeec1" stroke={INK} strokeWidth={6} />
      <text x={0} y={14} fontSize={38} fontWeight={900} textAnchor="middle" fill="#6e3b2a" fontFamily="Montserrat">PELL · TINY TOWNS</text>
    </g>
    {Array.from({ length: 5 }).map((_, i) => (
      <path key={i} d={`M${1380 + i * 74},${G - 330} h74 v70 q-37,34 -74,0 Z`} fill={i % 2 ? "#ffffff" : "#e63946"} stroke={INK} strokeWidth={5} />
    ))}
    <g transform={`translate(1550 ${G - 410})`}>
      <rect x={-130} y={-30} width={260} height={56} rx={10} fill="#7a3e2b" stroke={INK} strokeWidth={5} />
      <text x={0} y={10} fontSize={40} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">BAKERY</text>
    </g>
    {/* the notice nailed beside the first door */}
    <g transform={`translate(470 ${G - 300}) rotate(-3)`}>
      <rect x={-70} y={-80} width={140} height={160} rx={8} fill="#fbeec1" stroke={INK} strokeWidth={5} />
      <text x={0} y={-30} fontSize={26} fontWeight={900} textAnchor="middle" fill="#7a1f1f" fontFamily="Montserrat">CLOSE</text>
      <text x={0} y={6} fontSize={26} fontWeight={900} textAnchor="middle" fill="#7a1f1f" fontFamily="Montserrat">IT</text>
      <text x={0} y={42} fontSize={26} fontWeight={900} textAnchor="middle" fill="#7a1f1f" fontFamily="Montserrat">SLOWLY</text>
    </g>
    {rain ? <rect x={-400} y={-400} width={3400} height={2400} fill="#3a4a6a" opacity={0.28} /> : null}
  </>
);

const RainFx: React.FC<{ frame: number; amount?: number }> = ({ frame, amount = 1 }) => (
  <g stroke="#dbe9ff" strokeWidth={4} opacity={0.75 * amount} strokeLinecap="round">
    {Array.from({ length: 110 }).map((_, i) => {
      const x = random(`rx${i}`) * 3000 - 300;
      const y = ((random(`ry${i}`) * 2000 + frame * (30 + (i % 5) * 3)) % 2000) - 300;
      return <line key={i} x1={x} y1={y} x2={x - 16} y2={y + 56} />;
    })}
  </g>
);

// ------------------------------------------------------------ the matchstick Yapton

const TX = 150; // the bell tower's x on the board
const MHOUSES = [
  { x: -290, w: 110, h: 100, wall: "#e8c27a", roof: "#b5483a", y: 0 },
  { x: -170, w: 100, h: 130, wall: "#d9a86a", roof: "#4f7a9a", y: 0 },
  { x: -50, w: 90, h: 90, wall: "#ecd08a", roof: "#c2523f", y: 0 },
  { x: -230, w: 80, h: 70, wall: "#d9a86a", roof: "#7a5c9a", y: -26 },
  { x: -110, w: 80, h: 80, wall: "#e8c27a", roof: "#6e3b2a", y: -26 },
  { x: 290, w: 90, h: 110, wall: "#d9a86a", roof: "#b5483a", y: 0 },
  { x: 250, w: 70, h: 70, wall: "#ecd08a", roof: "#4f7a9a", y: -26 },
];

const MHouse: React.FC<{ h: (typeof MHOUSES)[number]; sx: number; rot: number; p: number }> = ({ h, sx, rot, p }) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${h.x + sx} ${h.y}) rotate(${rot}) scale(1 ${p})`}>
      <rect x={-h.w / 2} y={-h.h} width={h.w} height={h.h} fill={h.wall} stroke={INK} strokeWidth={3} />
      {Array.from({ length: Math.floor(h.w / 9) }).map((_, i) => (
        <line key={i} x1={-h.w / 2 + 9 * (i + 1)} y1={-h.h} x2={-h.w / 2 + 9 * (i + 1)} y2={0} stroke="#b88a4a" strokeWidth={2} />
      ))}
      <polygon points={`${-h.w / 2 - 8},${-h.h} 0,${-h.h - h.w * 0.45} ${h.w / 2 + 8},${-h.h}`} fill={h.roof} stroke={INK} strokeWidth={3} />
      <rect x={-h.w * 0.34} y={-h.h * 0.66} width={h.w * 0.24} height={h.h * 0.26} fill="#ffe9a8" stroke={INK} strokeWidth={2} />
      <rect x={h.w * 0.04} y={-h.h * 0.4} width={h.w * 0.22} height={h.h * 0.4} fill="#6b3f26" stroke={INK} strokeWidth={2} />
    </g>
  );
};

const Tower: React.FC<{ lean: number; roof: number; fall: number; wet: boolean; frame: number }> = ({ lean, roof, fall, wet, frame }) => {
  const toppling = lean + ease(fall, 0, 0.6) * 78;
  const bodyOpacity = fall > 0.6 ? Math.max(0, 1 - (fall - 0.6) / 0.15) : 1;
  return (
    <>
      {bodyOpacity > 0 ? (
        <g transform={`translate(${TX} 0) rotate(${toppling})`} opacity={bodyOpacity}>
          <rect x={-38} y={-300} width={76} height={300} fill="#e8c27a" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 29 }).map((_, i) => (
            <line key={i} x1={-38} y1={-10 - i * 10} x2={38} y2={-10 - i * 10} stroke="#b88a4a" strokeWidth={2} />
          ))}
          <rect x={-24} y={-296} width={48} height={50} fill="#3a2a24" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-268} r={13} fill="#e0b23e" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-200} r={19} fill="#fffaf0" stroke={INK} strokeWidth={3} />
          <line x1={0} y1={-200} x2={0} y2={-214} stroke={INK} strokeWidth={3} />
          <line x1={0} y1={-200} x2={10} y2={-196} stroke={INK} strokeWidth={3} />
          <rect x={-48} y={-306} width={96} height={12} fill="#b88a4a" stroke={INK} strokeWidth={3} />
          {roof <= 0 ? (
            <path d="M-46,-306 L0,-384 L46,-306 M0,-384 L0,-306" fill="none" stroke="#b88a4a" strokeWidth={6} strokeLinecap="round" />
          ) : (
            <g transform={`translate(${(1 - roof) * 60} ${-(1 - roof) * 150}) rotate(${(1 - roof) * 14})`}>
              <polygon points="-56,-306 0,-396 56,-306" fill="#b5483a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <circle cx={0} cy={-398} r={7} fill="#e0b23e" stroke={INK} strokeWidth={3} />
            </g>
          )}
        </g>
      ) : null}
      {fall > 0.5
        ? Array.from({ length: 18 }).map((_, i) => {
            const p = ease(fall, 0.5, 0.95);
            const fx = TX + 40 + random(`sf${i}`) * 220;
            const fy = -6 - (i % 3) * 7;
            const x = interpolate(p, [0, 1], [TX + 160, fx]);
            const y = interpolate(p, [0, 1], [-150 - random(`sy${i}`) * 80, fy]);
            return <rect key={i} x={x - 26} y={y - 3} width={52} height={6} fill="#e8c27a" stroke={INK} strokeWidth={2} transform={`rotate(${(random(`sr${i}`) - 0.5) * 140 * p} ${x} ${y})`} />;
          })
        : null}
      {wet && fall <= 0 ? (
        <g>
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={TX - 30 + i * 30} cy={-6} rx={14} ry={5} fill="#fff" opacity={0.45 + 0.25 * Math.sin(frame / 8 + i)} />
          ))}
        </g>
      ) : null}
    </>
  );
};

const CORNERS: [number, number][] = [[-320, 20], [-170, 34], [330, 20], [250, 34]];
const BAND_COLOURS = ["#e63946", "#4dabf7", "#ffd166", "#f4a261"];

type TownProps = { frame: number; lean?: number; roof?: number; shake?: number; fall?: number; build?: number; bands?: number[]; wet?: boolean; extra?: React.ReactNode };
const MatchTown: React.FC<TownProps> = ({ frame, lean = 0, roof = 0, shake = 0, fall = 0, build = 1, bands = [], wet = false, extra }) => {
  const rad = (lean * Math.PI) / 180;
  const ax = TX + 240 * Math.sin(rad);
  const ay = -240 * Math.cos(rad);
  return (
    <g>
      <rect x={-340} y={0} width={680} height={38} rx={6} fill="#a0673b" stroke={INK} strokeWidth={4} />
      <rect x={-330} y={-4} width={660} height={8} fill="#c9b79c" stroke={INK} strokeWidth={2} />
      {MHOUSES.map((h, i) => (
        <MHouse key={i} h={h} sx={shake ? Math.sin(frame * 1.9 + i * 2) * shake : 0} rot={shake ? Math.sin(frame * 2.3 + i) * shake * 0.35 : 0} p={ease(build * MHOUSES.length, i, i + 1)} />
      ))}
      {[-10, 70].map((x) => (
        <g key={x}>
          <rect x={x - 2} y={-70} width={4} height={70} fill="#b88a4a" stroke={INK} strokeWidth={1.5} />
          <circle cx={x} cy={-74} r={6} fill="#ffe39a" stroke={INK} strokeWidth={2} />
        </g>
      ))}
      {build >= 0.6 ? <Tower lean={lean} roof={roof} fall={fall} wet={wet} frame={frame} /> : null}
      {bands.map((p, i) => {
        if (p <= 0) return null;
        const [cx, cy] = CORNERS[i];
        const q = Math.min(1, p);
        const ex = cx + (ax - cx) * q;
        const ey = cy + (ay - cy) * q;
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={BAND_COLOURS[i]} strokeWidth={6} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={8} fill="#9aa0aa" stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      {extra}
    </g>
  );
};

// A green mitt (Pip's hand) in model or world coordinates.
const Mitt: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={34} ry={28} fill="#69db7c" stroke={INK} strokeWidth={5} />
    <ellipse cx={-14} cy={-24} rx={12} ry={18} fill="#69db7c" stroke={INK} strokeWidth={4} transform="rotate(-24 -14 -24)" />
  </g>
);

const Arm: React.FC<{ x1: number; y1: number; x2: number; y2: number; w?: number }> = ({ x1, y1, x2, y2, w = 34 }) => (
  <g strokeLinecap="round">
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w + 8} />
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#69db7c" strokeWidth={w} />
  </g>
);

// ------------------------------------------------------------ Pell's shop

const WallClock: React.FC<{ x: number; y: number; r?: number; hh: number }> = ({ x, y, r = 110, hh }) => {
  const min = (hh % 1) * 360;
  const hour = hh * 30;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 12} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
      <circle r={r} fill="#fff8e7" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + (i % 3 === 0 ? 30 : 20)} stroke={INK} strokeWidth={i % 3 === 0 ? 7 : 4} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={8} x2={0} y2={-r * 0.78} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${min})`} />
      <line x1={0} y1={6} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hour})`} />
      <circle r={9} fill="#c0392b" stroke={INK} strokeWidth={3} />
    </g>
  );
};

type ShopProps = { frame: number; door?: number; hh?: number; night?: number; children?: React.ReactNode };
const Shop: React.FC<ShopProps> = ({ frame, door = 0, hh = 4, night = 0, children }) => {
  const dw = 220 * Math.cos(Math.min(1, Math.max(0, door)) * 1.25);
  return (
    <>
      <rect x={-400} y={-400} width={3400} height={G + 400} fill={night ? "#7a5a45" : "#e3c49c"} />
      {Array.from({ length: 22 }).map((_, i) => (
        <line key={i} x1={-300 + i * 150} y1={-400} x2={-300 + i * 150} y2={G} stroke={night ? "#5e4332" : "#c9a67a"} strokeWidth={5} />
      ))}
      <rect x={-400} y={G} width={3400} height={900} fill={night ? "#4a3326" : "#8a6240"} />
      <rect x={-400} y={G - 40} width={3400} height={44} fill="#6b4630" stroke={INK} strokeWidth={5} />
      {/* window with rain */}
      <rect x={150} y={G - 760} width={320} height={330} fill={night ? "#1d2748" : "#8fb1d4"} stroke={INK} strokeWidth={8} />
      <line x1={310} y1={G - 760} x2={310} y2={G - 430} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 10 }).map((_, i) => {
        const x = 170 + ((i * 53) % 280);
        const y = G - 750 + ((i * 97 + frame * 9) % 300);
        return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 26} stroke="#dbe9ff" strokeWidth={4} strokeLinecap="round" />;
      })}
      {/* shelf of glue pots and matchboxes */}
      <rect x={640} y={G - 800} width={560} height={16} fill="#6b4630" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${700 + i * 90} ${G - 800})`}>
          <rect x={-26} y={-62} width={52} height={62} rx={8} fill="#f4e9d0" stroke={INK} strokeWidth={4} />
          <rect x={-26} y={-76} width={52} height={16} rx={4} fill="#c0392b" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={1000 + i * 52} y={G - 850} width={46} height={50} fill={["#e63946", "#4dabf7", "#ffd166", "#69db7c"][i]} stroke={INK} strokeWidth={4} />
      ))}
      <WallClock x={1560} y={G - 800} hh={hh} />
      <g transform={`translate(1560 ${G - 610}) rotate(3)`}>
        <rect x={-70} y={-44} width={140} height={88} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={5} />
        <text x={0} y={-6} fontSize={30} fontWeight={900} textAnchor="middle" fill="#2d6fb5" fontFamily="Montserrat">BUS</text>
        <text x={0} y={30} fontSize={34} fontWeight={900} textAnchor="middle" fill="#c0392b" fontFamily="Montserrat">5:00</text>
        <circle cx={0} cy={-44} r={9} fill="#c0392b" stroke={INK} strokeWidth={3} />
      </g>
      {/* the door: hinged on the right, the street behind it */}
      <rect x={1860} y={G - 460} width={220} height={460} fill="#2f3f66" stroke={INK} strokeWidth={8} />
      {door > 0.05 ? Array.from({ length: 8 }).map((_, i) => {
        const x = 1880 + ((i * 41) % 180);
        const y = G - 450 + ((i * 83 + frame * 12) % 420);
        return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 30} stroke="#dbe9ff" strokeWidth={4} strokeLinecap="round" opacity={Math.min(1, door)} />;
      }) : null}
      <rect x={2080 - dw} y={G - 460} width={dw} height={460} fill="#8a4b2f" stroke={INK} strokeWidth={8} />
      <circle cx={2080 - dw + 24} cy={G - 220} r={11} fill="#e0b23e" stroke={INK} strokeWidth={4} />
      {/* the table */}
      <rect x={560} y={G - 300} width={980} height={30} rx={6} fill="#a0673b" stroke={INK} strokeWidth={6} />
      <rect x={600} y={G - 270} width={26} height={270} fill="#8a5a33" stroke={INK} strokeWidth={5} />
      <rect x={1474} y={G - 270} width={26} height={270} fill="#8a5a33" stroke={INK} strokeWidth={5} />
      <g transform={`translate(1050 ${G - 300})`}>{children}</g>
      {/* glue pot and tweezers on the table */}
      <g transform={`translate(1450 ${G - 300})`}>
        <rect x={-24} y={-48} width={48} height={48} rx={8} fill="#f4e9d0" stroke={INK} strokeWidth={4} />
        <rect x={-24} y={-48} width={48} height={14} rx={4} fill="#4dabf7" stroke={INK} strokeWidth={4} />
      </g>
      {/* lamp */}
      <line x1={820} y1={-400} x2={820} y2={G - 1000} stroke={INK} strokeWidth={5} />
      <path d={`M770,${G - 1000} h100 l-18,50 h-64 Z`} fill="#3d6fa8" stroke={INK} strokeWidth={6} />
      {night ? <ellipse cx={820} cy={G - 600} rx={420} ry={520} fill="#ffd27a" opacity={0.16 + 0.03 * Math.sin(frame / 9)} /> : null}
      {night ? <rect x={-400} y={-400} width={3400} height={2400} fill="#10163a" opacity={0.3 * night} /> : null}
    </>
  );
};

const TABLE_Y = G - 300;
const TOWN_X = 1050;

// ------------------------------------------------------------ the bus stop

const Bus: React.FC<{ x: number; frame: number; honk?: number; door?: number }> = ({ x, frame, honk = 0, door = 1 }) => {
  const bob = honk * Math.sin(frame * 1.6) * 5;
  const dw = 96 * Math.cos(Math.min(1, Math.max(0, door)) * 1.2);
  return (
    <g transform={`translate(${x} ${bob})`}>
      <rect x={-330} y={G - 400} width={720} height={340} rx={36} fill="#3aa6a0" stroke={INK} strokeWidth={8} />
      <rect x={-330} y={G - 190} width={720} height={26} fill="#2d8a84" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-290 + i * 150} y={G - 350} width={116} height={120} rx={12} fill="#bfe3f2" stroke={INK} strokeWidth={6} />
      ))}
      <rect x={180} y={G - 350} width={150} height={150} rx={12} fill="#bfe3f2" stroke={INK} strokeWidth={6} />
      <rect x={210} y={G - 250} width={dw + 18} height={190} fill="#2a1d1a" stroke={INK} strokeWidth={5} />
      <rect x={210} y={G - 250} width={dw} height={190} fill="#8fd0cb" stroke={INK} strokeWidth={5} />
      <circle cx={376} cy={G - 130} r={18} fill="#ffe39a" stroke={INK} strokeWidth={4} />
      <rect x={-120} y={G - 442} width={140} height={46} rx={10} fill="#fbeec1" stroke={INK} strokeWidth={5} />
      <text x={-50} y={G - 406} fontSize={32} fontWeight={900} textAnchor="middle" fill="#c0392b" fontFamily="Montserrat">BUS 5</text>
      {[-190, 250].map((wx) => (
        <g key={wx} transform={`translate(${wx} ${G - 56})`}>
          <circle r={62} fill="#2d2a3a" stroke={INK} strokeWidth={7} />
          <circle r={26} fill="#9aa0aa" stroke={INK} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

// ------------------------------------------------------------ close-ups

// The first and last picture of the film: a hand easing a latch shut, felt on the frame.
const LatchClose: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  const angle = -38 + 38 * p;
  const rad = (angle * Math.PI) / 180;
  const px = 1330;
  const py = 960;
  const hx = px + 300 * Math.cos(rad);
  const hy = py + 300 * Math.sin(rad);
  return (
    <>
      <rect x={-400} y={-400} width={3400} height={2800} fill="#3b2a24" />
      <g transform={`translate(${p * 46} 0)`}>
        <rect x={560} y={-200} width={1000} height={2400} fill="#9a5b34" stroke={INK} strokeWidth={10} />
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={i} x1={560 + i * 166} y1={-200} x2={560 + i * 166} y2={2200} stroke="#7a4524" strokeWidth={8} />
        ))}
      </g>
      <rect x={1560} y={-200} width={500} height={2400} fill="#e9dcc0" stroke={INK} strokeWidth={10} />
      <rect x={1536} y={-200} width={54} height={2400} fill="#8d949e" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 24 }).map((_, i) => (
        <line key={i} x1={1540} y1={i * 90 - 120} x2={1586} y2={i * 90 - 90} stroke="#6f7680" strokeWidth={4} />
      ))}
      <g transform={`translate(${p * 46} 0)`}>
        <rect x={1240} y={700} width={190} height={520} rx={40} fill="#d9a93a" stroke={INK} strokeWidth={8} />
        <circle cx={1335} cy={1130} r={22} fill="#7a5a14" stroke={INK} strokeWidth={5} />
        <g transform={`rotate(${angle} ${px} ${py})`}>
          <rect x={px - 30} y={py - 30} width={380} height={60} rx={30} fill="#e8c35a" stroke={INK} strokeWidth={8} />
        </g>
        <circle cx={px} cy={py} r={44} fill="#b8861f" stroke={INK} strokeWidth={8} />
        <Mitt x={hx + 40} y={hy} s={3.2} rot={angle * 0.5} />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${1470 + i * 14},${760 + i * 70} q40,-34 0,-70`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={Math.max(0, 0.7 - Math.abs(p - 0.9 - i * 0.03) * 4) * (p > 0.5 ? 1 : 0)} />
      ))}
      {Array.from({ length: 18 }).map((_, i) => (
        <circle key={i} cx={random(`dx${i}`) * 1080 + 660} cy={((random(`dy${i}`) * 2000 - frame * (0.8 + (i % 4) * 0.4)) % 2000 + 2000) % 2000 - 40} r={4 + (i % 3) * 3} fill="#fff" opacity={0.35} />
      ))}
    </>
  );
};

// The mailman's arm with forty rubber bands.
const ArmBands: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <rect x={-400} y={-400} width={3400} height={2800} fill="#e8d5b0" />
    <rect x={-400} y={1500} width={3400} height={900} fill="#c9a97a" />
    <g transform="rotate(-6 1200 960)">
      <rect x={-300} y={800} width={2700} height={330} rx={160} fill="#69db7c" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 40 }).map((_, i) => {
        const x = -150 + i * 62;
        return <rect key={i} x={x} y={770 + Math.sin(frame / 10 + i) * 3} width={22} height={390} rx={11} fill={["#e63946", "#ffd166", "#4dabf7", "#f4a261", "#fffaf0"][i % 5]} stroke={INK} strokeWidth={4} />;
      })}
      <Mitt x={2250} y={965} s={4.2} />
    </g>
  </>
);

// ------------------------------------------------------------ people

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });

const street = (c: Ctx, doors?: number[], o: { mood?: "day" | "dusk"; rain?: boolean } = {}) => <Street frame={c.frame} doors={doors} {...o} />;
const shop = (c: Ctx, o: { door?: number; hh?: number; night?: number } = {}, town?: React.ReactNode) => (
  <Shop frame={c.frame} {...o}>{town}</Shop>
);
const town = (c: Ctx, o: Partial<TownProps> = {}) => <MatchTown frame={c.frame} {...o} />;

// camera that centres the tower: lean-aware
const TOWER_CAM = (z: number, dy = 0): Cam => ({ x: TOWN_X + TX + 20, y: TABLE_Y - 200 + dy, z });
const MODEL_CAM = (z: number): Cam => ({ x: TOWN_X, y: TABLE_Y - 150, z });

// where a point at height h up the tower is, in world coordinates
const towerPoint = (lean: number, h: number) => {
  const r = (lean * Math.PI) / 180;
  return { x: TOWN_X + TX + h * Math.sin(r), y: TABLE_Y - h * Math.cos(r) };
};


// ------------------------------------------------------------ the shots

const shots: Film["shots"] = {
  // "Nobody here may slam a door. Yesterday, I slammed one."
  rule: (c) => {
    const yes = c.at("yesterday", 2.4);
    if (c.t < yes) return { cam: { x: 1200, y: 960, z: 1 }, set: <LatchClose frame={c.frame} p={ease(c.t, 0, yes + 0.2)} />, actors: null };
    return {
      cam: lerpCam({ x: 1130, y: pipFace(c), z: 2.4 }, { x: 1130, y: pipFace(c), z: 2.9 }, ease(c.t, yes, end(c))),
      set: street(c),
      actors: pip(c, 1130, { mood: "shock", talk: c.t < c.dur }),
    };
  },
  // "Four hundred doors in Yapton. Each one closes slowly, by hand. Never a bang."
  doors: (c) => {
    const each = c.at("each", 2.3);
    const never = c.at("never", 5.0);
    const slow = (i: number, s: number, d = 2.6) => 1 - ease(c.t, s, s + d);
    if (c.t < each) {
      const doors = [slow(0, 0.2, 2.2), slow(1, 0.5, 2.4), 1, slow(3, 0.9, 2.2), slow(4, 0.4, 2.6)];
      return {
        cam: lerpCam({ x: 600, y: G - 330, z: 1.0 }, { x: 1500, y: G - 330, z: 1.0 }, ease(c.t, 0, each)),
        set: street(c, doors),
        actors: (<>{who(c, "a", 430, { flip: true })}{who(c, "b", 870, { flip: true })}{who(c, "c", 1700, { flip: true })}</>),
      };
    }
    if (c.t < never) {
      const o = 1 - ease(c.t, each, never - 0.1);
      return {
        cam: lerpCam({ x: 780, y: G - 230, z: 2.1 }, { x: 760, y: G - 230, z: 2.5 }, ease(c.t, each, never)),
        set: street(c, [0, o, 1, 0, 0]),
        actors: who(c, "b", 880, { flip: true, mood: "happy", talk: false }),
      };
    }
    const o = 0.22 * (1 - ease(c.t, never, end(c)));
    return { cam: { x: 760, y: G - 140, z: 4.2 }, set: street(c, [0, o, 1, 0, 0]), actors: null };
  },
  // "I'm Pip, the mailman. Forty rubber bands on my arm. I asked the baker why. "Chew," he said, and stuffed in a roll."
  pip: (c) => {
    const forty = c.at("forty", 1.6);
    const asked = c.at("asked", 4.0);
    const chew = c.at("chew", 5.4);
    const stuffed = c.at("stuffed", 6.4);
    if (c.t < forty) return { cam: lerpCam({ x: 1400, y: pipFace(c), z: 2.2 }, { x: 1400, y: pipFace(c), z: 2.6 }, ease(c.t, 0, forty)), set: street(c), actors: pip(c, 1400, { mood: "happy", talk: true }) };
    if (c.t < asked) return { cam: lerpCam({ x: 700, y: 960, z: 0.95 }, { x: 1100, y: 960, z: 1.05 }, ease(c.t, forty, asked)), set: <ArmBands frame={c.frame} />, actors: null };
    if (c.t < c.dur + 0.05) {
      const r = ease(c.t, stuffed, stuffed + 0.5);
      return {
        cam: lerpCam({ x: 1440, y: pipFace(c) + 20, z: 1.9 }, { x: 1440, y: pipFace(c) + 20, z: 2.3 }, ease(c.t, asked, c.dur)),
        set: street(c),
        actors: (
          <>
            {pip(c, 1330, { mood: c.t > stuffed ? "shock" : "happy", talk: c.t > stuffed + 0.3 })}
            {baker(c, 1580, { flip: true, mood: c.t > chew ? "smug" : "happy", talk: c.t > chew && c.t < stuffed })}
            {c.t > chew ? (
              <g transform={`translate(${interpolate(r, [0, 1], [1470, 1395])} ${interpolate(r, [0, 1], [G - 180, G - 205])}) rotate(${-20 - r * 20})`}>
                <Item item="🥖" size={96} />
              </g>
            ) : null}
          </>
        ),
      };
    }
    return { cam: { x: 1330, y: pipFace(c) + 10, z: 3.2 }, set: street(c), actors: pip(c, 1330, { mood: "happy", talk: true }) };
  },
  // "Then it rained on my parcels. I ran into Pell's shop, and kicked the door shut. Bang."
  bang: (c) => {
    const ran = c.at("ran", 2.4);
    const kicked = c.at("kicked", 4.4);
    const bang = c.at("bang", 5.4);
    if (c.t < ran) return { cam: lerpCam({ x: 800, y: pipFace(c), z: 2.0 }, { x: 800, y: pipFace(c), z: 2.4 }, ease(c.t, 0, ran)), set: street(c, undefined, { rain: true }), actors: pip(c, 800, { mood: "sad", hold: "📦" }), fx: <RainFx frame={c.frame} /> };
    if (c.t < kicked - 0.7) {
      const x = interpolate(c.t, [ran, kicked - 0.7], [800, 1130], clamp);
      return { cam: lerpCam({ x: 900, y: G - 260, z: 1.5 }, { x: 1130, y: G - 260, z: 1.5 }, ease(c.t, ran, kicked - 0.7)), set: street(c, [0, 0, 1, 0, 0], { rain: true }), actors: pip(c, x, { mood: "angry", hold: "📦", step: c.frame / 5 }), fx: <RainFx frame={c.frame} /> };
    }
    const doorShut = ease(c.t, kicked, kicked + 0.16);
    const since = Math.max(0, c.t - bang);
    return {
      cam: { x: 1400, y: G - 330, z: 1.0 },
      set: shop(c, { door: 1 - doorShut, hh: 3.97 }, town(c, { frame: c.frame, shake: since > 0 && since < 0.7 ? 5 : 0, roof: 0 })),
      actors: (<>{pip(c, 1740 - doorShut * 40, { mood: "angry", hold: "📦", rot: c.t > kicked - 0.1 && c.t < kicked + 0.4 ? -12 : 0 })}{who(c, "pell", 470, { mood: "happy" })}</>),
      shake: since > 0 && since < 0.5 ? 14 * (1 - since * 2) : 0,
      fx: since > 0 && since < 0.25 ? <rect x={-400} y={-400} width={3400} height={2400} fill="#fff" opacity={0.8 * (1 - since * 4)} /> : null,
    };
  },
  // "Pell dropped his tweezers. On his table, a tiny Yapton shivered. The bell tower leaned."
  shiver: (c) => {
    const dropped = c.at("dropped", 1.2);
    const tiny = c.at("tiny", 2.8);
    const leaned = c.at("leaned", 5.0);
    if (c.t < tiny - 0.1) {
      const f = Math.max(0, c.t - dropped);
      return {
        cam: lerpCam({ x: 900, y: G - 300, z: 1.5 }, { x: 900, y: G - 300, z: 1.5 }, ease(c.t, 0, tiny)),
        set: shop(c, { hh: 3.97 }, town(c, { shake: 4 })),
        actors: (
          <>
            {who(c, "pell", 670, { mood: "shock", s: 1.5 })}
            <g transform={`translate(${815 + f * 20} ${G - 140 + f * f * 330}) rotate(${f * 90})`} opacity={f * 330 > 160 ? 0 : 1}>
              <line x1={0} y1={0} x2={6} y2={-70} stroke="#c9ced6" strokeWidth={8} strokeLinecap="round" />
              <line x1={14} y1={0} x2={8} y2={-70} stroke="#9aa0aa" strokeWidth={8} strokeLinecap="round" />
            </g>
          </>
        ),
      };
    }
    if (c.t < leaned - 0.2) return { cam: lerpCam(MODEL_CAM(1.3), MODEL_CAM(1.6), ease(c.t, tiny, leaned)), set: shop(c, { hh: 3.97 }, town(c, { shake: 6 * (1 - ease(c.t, tiny, leaned)) + 1.5 })), actors: null };
    const lean = 7 * ease(c.t, leaned - 0.2, end(c) - 0.1);
    return { cam: lerpCam(TOWER_CAM(1.8), TOWER_CAM(2.4), ease(c.t, leaned - 0.2, end(c))), set: shop(c, { hh: 3.97 }, town(c, { lean, wet: true, shake: 0.6 })), actors: null };
  },
  // ""The glue is wet until five," Pell whispered. "And Ody's bus leaves at five.""
  glue: (c) => {
    const ody = c.at("ody's", 3.6);
    if (c.t < ody) return { cam: lerpCam({ x: 470, y: pipFace(c), z: 2.4 }, { x: 470, y: pipFace(c), z: 2.9 }, ease(c.t, 0, ody)), set: shop(c, { hh: 3.98 }, town(c, { lean: 7, wet: true })), actors: who(c, "pell", 470, { mood: "shock", talk: true }) };
    return { cam: lerpCam({ x: 1560, y: G - 720, z: 1.7 }, { x: 1560, y: G - 720, z: 2.2 }, ease(c.t, ody, end(c))), set: shop(c, { hh: 3.98 + 0.01 * ease(c.t, ody, end(c)) }, town(c, { lean: 7, wet: true })), actors: null };
  },
  // "Three years ago, Pell's grandson Ody asked, "When I move away, where will Yapton be?""
  ask: (c) => {
    const when = c.at("when", 3.4);
    return {
      cam: lerpCam({ x: 880, y: pipFace(c) - 20, z: 1.5 }, { x: 900, y: pipFace(c) - 20, z: 2.0 }, ease(c.t, 0, end(c))),
      set: shop(c, { hh: 4 }),
      actors: (<>{who(c, "pell", 790, { mood: "happy" })}{who(c, "ody", 1010, { flip: true, s: 1.1, mood: c.t > when ? "sad" : "happy", talk: c.t > when && c.t < c.dur })}</>),
      sepia: true,
    };
  },
  // "Pell started gluing that night. "Ready the day you go," he said."
  night: (c) => {
    const ready = c.at("ready", 3.0);
    if (c.t < ready - 0.2) {
      const b = ease(c.t, 0.3, ready - 0.3);
      return { cam: lerpCam({ x: 900, y: TABLE_Y - 120, z: 1.4 }, { x: 1000, y: TABLE_Y - 120, z: 1.6 }, ease(c.t, 0, ready)), set: shop(c, { night: 1 }, town(c, { build: b * 0.7 })), actors: who(c, "pell", 780, { mood: "happy" }), sepia: true };
    }
    return { cam: lerpCam({ x: 790, y: pipFace(c), z: 2.4 }, { x: 790, y: pipFace(c), z: 2.8 }, ease(c.t, ready - 0.2, end(c))), set: shop(c, { night: 1 }, town(c, { build: 0.7 })), actors: who(c, "pell", 790, { mood: "happy", talk: c.t < c.dur }), sepia: true };
  },
  // "The first tower fell when a door slammed three streets away. So the town stopped slamming doors."
  fell: (c) => {
    const fell = c.at("fell", 1.4);
    const slammed = c.at("slammed", 3.6);
    const so = c.at("so", 5.2);
    if (c.t < slammed) {
      const f = ease(c.t, fell, fell + 1.1);
      return { cam: lerpCam(TOWER_CAM(2.0), TOWER_CAM(2.2), ease(c.t, 0, slammed)), set: shop(c, { night: 1 }, town(c, { build: 0.7, fall: f, roof: 0 })), actors: null, shake: f > 0.3 && f < 0.8 ? 4 : 0, sepia: true };
    }
    const slam = 1 - ease(c.t, slammed, slammed + 0.12);
    const doors = c.t < so ? [slam, 1, 1, 1, 1].map((d, i) => (i === 0 ? d : 0)) : [1 - ease(c.t, so, so + 2), 1 - ease(c.t, so + 0.3, so + 2.3), 0, 1 - ease(c.t, so + 0.6, so + 2.6), 1 - ease(c.t, so + 0.2, so + 2.4)];
    return {
      cam: lerpCam({ x: 700, y: G - 330, z: 1.0 }, { x: 1300, y: G - 330, z: 1.0 }, ease(c.t, slammed, end(c))),
      set: street(c, doors, { mood: "dusk" }),
      actors: c.t < so ? who(c, "a", 430, { flip: true, mood: "shock" }) : (<>{who(c, "a", 430, { flip: true })}{who(c, "b", 870, { flip: true })}{who(c, "c", 1700, { flip: true })}</>),
      sepia: true,
    };
  },
  // "Now the tower leaned. A hair. A thumb. The clock said four."
  lean: (c) => {
    const clock = c.at("clock", 4.2);
    if (c.t < clock - 0.1) {
      const lean = lin(c.t, 0, clock, 7, 10);
      return { cam: lerpCam(TOWER_CAM(2.2), TOWER_CAM(2.6), ease(c.t, 0, clock)), set: shop(c, { hh: 4.0 }, town(c, { lean, wet: true })), actors: null };
    }
    return { cam: lerpCam({ x: 1560, y: G - 720, z: 1.7 }, { x: 1560, y: G - 720, z: 2.2 }, ease(c.t, clock, end(c))), set: shop(c, { hh: 4.0 }, town(c, { lean: 10, wet: true })), actors: null };
  },
  // "I held it. My hands shook. It leaned anyway."
  held: (c) => {
    const shook = c.at("shook", 2.0);
    const anyway = c.at("anyway", 3.2);
    const lean = c.t < anyway ? 10 : lin(c.t, anyway, anyway + 0.8, 10, 13);
    const wob = c.t > shook - 0.4 ? Math.sin(c.frame * 1.7) * 7 : 0;
    const hand = towerPoint(lean, 190);
    return {
      cam: lerpCam({ x: 1400, y: TABLE_Y - 130, z: 1.7 }, { x: 1400, y: TABLE_Y - 150, z: 1.85 }, ease(c.t, 0, end(c))),
      set: shop(c, { hh: 4.15 }, town(c, { lean, wet: true })),
      actors: (
        <>
          {pip(c, 1500, { flip: true, mood: c.t < shook ? "angry" : "shock", talk: c.t < c.dur })}
          <Arm x1={1425} y1={G - 140} x2={hand.x + 36 + wob} y2={hand.y} />
          <Mitt x={hand.x + 28 + wob} y={hand.y} s={1.2} rot={-20} />
        </>
      ),
      shake: c.t > shook ? 2 : 0,
    };
  },
  // "Outside, the bus honked. Twice."
  honk: (c) => {
    const honked = c.at("honked", 1.6);
    const twice = c.at("twice", 2.4);
    const h1 = lin(c.t, honked, honked + 0.4, 1, 0) * (c.t > honked ? 1 : 0);
    const h2 = lin(c.t, twice, twice + 0.4, 1, 0) * (c.t > twice ? 1 : 0);
    const h = Math.max(h1, h2);
    return {
      cam: lerpCam({ x: 1500, y: G - 300, z: 1.1 }, { x: 1560, y: G - 300, z: 1.25 }, ease(c.t, 0, end(c))),
      set: (<>{street(c, undefined, { mood: "dusk" })}<Bus x={1650} frame={c.frame} honk={h} /></>),
      actors: (
        <>
          {who(c, "ody", 1190, { flip: true, s: 1.2, mood: "sad", hold: "🎒" })}
          <Bubble x={1900} y={G - 520} p={h * 2} text="!" />
        </>
      ),
      warm: true,
    };
  },
  // "Then I looked at my arm. Forty rubber bands."
  bands: (c) => {
    const forty = c.at("forty", 2.4);
    if (c.t < forty - 0.2) return { cam: lerpCam({ x: 1470, y: pipFace(c), z: 2.2 }, { x: 1470, y: pipFace(c), z: 2.6 }, ease(c.t, 0, forty)), set: shop(c, { hh: 4.7 }, town(c, { lean: 13, wet: true })), actors: pip(c, 1470, { flip: true, mood: "shock", talk: true }) };
    return { cam: lerpCam({ x: 1500, y: 960, z: 1.0 }, { x: 800, y: 960, z: 1.05 }, ease(c.t, forty - 0.2, end(c))), set: <ArmBands frame={c.frame} />, actors: null };
  },
  // "I hooked one on the tower. One on each corner. Stretch. Snap. Hold."
  hook: (c) => {
    const hooked = c.at("hooked", 1.1);
    const each = c.at("each", 2.6);
    const stretch = c.at("stretch", 4.2);
    const snap = c.at("snap", 4.9);
    const hold = c.at("hold", 5.5);
    const b0 = ease(c.t, hooked, hooked + 0.5);
    const b1 = ease(c.t, each, each + 0.4);
    const b2 = ease(c.t, each + 0.45, each + 0.85);
    const b3 = ease(c.t, each + 0.9, each + 1.3);
    const lean = interpolate(c.t, [hooked + 0.3, each, stretch, snap, hold], [13, 11, 9, 0, 0], clamp) + (c.t > snap && c.t < snap + 0.9 ? Math.sin((c.t - snap) * 22) * 1.8 * (1 - (c.t - snap) / 0.9) : 0);
    const top = towerPoint(lean, 240);
    const reach = c.t < each ? 1 : 0;
    return {
      cam: lerpCam(MODEL_CAM(1.45), MODEL_CAM(1.7), ease(c.t, 0, end(c))),
      set: shop(c, { hh: 4.85 + 0.05 * ease(c.t, 0, end(c)) }, town(c, { lean, wet: true, bands: [b0, b1, b2, b3] })),
      actors: reach ? (<><Arm x1={1560} y1={G - 330} x2={top.x + 30} y2={top.y + 10} /><Mitt x={top.x + 22} y={top.y + 10} s={0.95} /></>) : null,
      shake: c.t > snap && c.t < snap + 0.25 ? 3 : 0,
    };
  },
  // "The tower stopped. Five o'clock. The glue went hard."
  five: (c) => {
    const five = c.at("five", 1.6);
    const glue = c.at("glue", 3.0);
    const b = [1, 1, 1, 1];
    if (c.t < five - 0.1) return { cam: lerpCam(TOWER_CAM(2.2), TOWER_CAM(2.0), ease(c.t, 0, five)), set: shop(c, { hh: 4.99 }, town(c, { lean: 0, wet: true, bands: b })), actors: null };
    if (c.t < glue - 0.1) return { cam: lerpCam({ x: 1560, y: G - 720, z: 1.7 }, { x: 1560, y: G - 720, z: 2.2 }, ease(c.t, five, glue)), set: shop(c, { hh: 5.0 }, town(c, { lean: 0, bands: b })), actors: null, shake: c.t < five + 0.3 ? 2 : 0 };
    return { cam: lerpCam(TOWER_CAM(1.8), TOWER_CAM(2.2), ease(c.t, glue, end(c))), set: shop(c, { hh: 5.0 }, town(c, { lean: 0, bands: b })), actors: null, warm: true };
  },
  // "Pell set the last roof. "Ready the day you go," he said."
  ready: (c) => {
    const set = c.at("set", 0.8);
    const roofAt = c.at("roof", 1.8);
    const ready = c.at("ready", 2.6);
    if (c.t < ready - 0.2) {
      const r = ease(c.t, set, roofAt + 0.3);
      const rx = TOWN_X + TX + (1 - r) * 60;
      const ry = TABLE_Y - 350 - (1 - r) * 150;
      return {
        cam: lerpCam(TOWER_CAM(2.4, -60), TOWER_CAM(2.8, -80), ease(c.t, 0, ready)),
        set: shop(c, { hh: 5.02 }, town(c, { lean: 0, bands: [1, 1, 1, 1], roof: r })),
        actors: (<><Arm x1={rx + 440} y1={ry + 300} x2={rx + 80} y2={ry + 8} w={30} /><Mitt x={rx + 70} y={ry} s={0.9} rot={20} /></>),
        warm: true,
      };
    }
    return {
      cam: lerpCam({ x: 1080, y: pipFace(c), z: 1.9 }, { x: 1080, y: pipFace(c), z: 2.3 }, ease(c.t, ready - 0.2, end(c))),
      set: shop(c, { hh: 5.02 }, town(c, { roof: 1, bands: [1, 1, 1, 1] })),
      actors: (<>{who(c, "pell", 980, { mood: "happy", talk: c.t < c.dur })}{who(c, "ody", 1240, { flip: true, s: 1.15, mood: "happy" })}</>),
      warm: true,
    };
  },
  // "Ody carried it onto the bus like an egg. Nobody slammed the door."
  bus: (c) => {
    const nobody = c.at("nobody", 3.2);
    const doorWord = c.at("door", 4.4);
    const walk = interpolate(c.t, [0, nobody - 0.2], [1200, 2050], clamp);
    if (c.t < nobody - 0.1)
      return {
        cam: lerpCam({ x: 1450, y: G - 300, z: 1.2 }, { x: 1800, y: G - 300, z: 1.2 }, ease(c.t, 0, nobody)),
        set: (<>{street(c, undefined, { mood: "dusk" })}<Bus x={1900} frame={c.frame} door={1} /></>),
        actors: (
          <>
            {who(c, "ody", walk, { s: 1.2, step: c.frame / 6, mood: "happy" })}
            <g transform={`translate(${walk + 170} ${G - 95}) scale(0.27)`}>
              <MatchTown frame={c.frame} roof={1} bands={[1, 1, 1, 1]} />
            </g>
          </>
        ),
        warm: true,
      };
    const closing = 1 - ease(c.t, doorWord - 0.2, end(c) + 1.6);
    return {
      cam: lerpCam({ x: 1820, y: G - 250, z: 1.15 }, { x: 1830, y: G - 250, z: 1.3 }, ease(c.t, nobody, end(c))),
      set: (<>{street(c, undefined, { mood: "dusk" })}<Bus x={1900} frame={c.frame} door={closing} /></>),
      actors: (
        <>
          {who(c, "ody", 1968, { s: 0.55, y: G - 226, mood: "happy" })}
          {pip(c, 1520, { mood: "happy" })}
          {who(c, "pell", 1710, { mood: "happy" })}
        </>
      ),
      warm: true,
    };
  },
  // "So no matter how hard it rains..." (loops to the latch of the first line)
  end: (c) => {
    const cut = Math.max(1.2, c.dur - 1.0);
    if (c.t < cut)
      return {
        cam: lerpCam({ x: 720, y: pipFace(c), z: 1.7 }, { x: 720, y: pipFace(c), z: 2.2 }, ease(c.t, 0, cut)),
        set: street(c, [0, 1 - ease(c.t, 0.3, cut), 0, 0, 0], { rain: true }),
        actors: pip(c, 850, { flip: true, mood: "smug", talk: true }),
        fx: <RainFx frame={c.frame} />,
      };
    return { cam: { x: 1200, y: 960, z: 1 }, set: <LatchClose frame={c.frame} p={ease(c.t, cut, cut + 3)} />, actors: null };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "doors", word: "never", sound: "tick", volume: 0.3 },
    { scene: "pip", word: "stuffed", sound: "pop", volume: 0.4 },
    { scene: "bang", word: "bang", sound: "thud", volume: 0.9 },
    { scene: "shiver", word: "leaned", sound: "slideDown", volume: 0.3 },
    { scene: "glue", word: "five", sound: "riser", volume: 0.2 },
    { scene: "fell", word: "fell", sound: "thud", volume: 0.6 },
    { scene: "fell", word: "slammed", sound: "thud", volume: 0.5 },
    { scene: "lean", word: "clock", sound: "tick", volume: 0.5 },
    { scene: "held", word: "anyway", sound: "whip", volume: 0.4 },
    { scene: "honk", word: "honked", sound: "ding", volume: 0.6 },
    { scene: "honk", word: "twice", sound: "ding", volume: 0.6 },
    { scene: "bands", word: "forty", sound: "pop", volume: 0.4 },
    { scene: "hook", word: "hooked", sound: "pop", volume: 0.4 },
    { scene: "hook", word: "snap", sound: "whip", volume: 0.7 },
    { scene: "hook", word: "hold", sound: "ding", volume: 0.5 },
    { scene: "five", word: "five", sound: "ding", volume: 0.6 },
    { scene: "ready", word: "roof", sound: "sparkle", volume: 0.4 },
    { scene: "bus", word: "door", sound: "tick", volume: 0.3 },
  ],
};
