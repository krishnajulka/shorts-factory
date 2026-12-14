import React from "react";
import { interpolate, random } from "remotion";
import { Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Bakery, Cobbles, GROUND, Sky } from "../sets";

// "The Hole in the Hedge": Pear Lane, Dot's kitchen, the fair, Dot's porch, the bell tower and Bo's truck.
const INK = "#15121c";
const G = GROUND;
const HX = 1200; // the hole in the hedge: centre
const HL = 1070; // its left edge
const HR = 1330; // its right edge
const HEDGE_TOP = G - 400;
const JAM = "#c4162c";
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const gy = (z: number) => G - 480 / z; // camera y that puts the feet near screen y 1440
const p01 = (v: number) => Math.min(1, Math.max(0, v));

// ------------------------------------------------------------------ small props

// A jam jar standing on (0,0). full: red jam; empty: clear glass. flip upside down with rotate on the outside.
const Jar: React.FC<{ full?: boolean; s?: number; rot?: number; label?: boolean }> = ({ full = true, s = 1, rot = 0, label = true }) => (
  <g transform={`scale(${s}) rotate(${rot} 0 -45)`}>
    <rect x={-34} y={-92} width={68} height={92} rx={14} fill={full ? JAM : "#dff3fb"} fillOpacity={full ? 1 : 0.6} stroke={INK} strokeWidth={6} />
    <rect x={-24} y={-82} width={11} height={60} rx={5} fill="#fff" opacity={0.45} />
    {full && label ? <rect x={-30} y={-62} width={60} height={34} rx={5} fill="#fff6d9" stroke={INK} strokeWidth={4} /> : null}
    {full && label ? <circle cx={0} cy={-45} r={9} fill={JAM} stroke={INK} strokeWidth={3} /> : null}
    <rect x={-38} y={-110} width={76} height={22} rx={7} fill={full ? "#f2c14e" : "#c9ced6"} stroke={INK} strokeWidth={6} />
  </g>
);

const Stump: React.FC = () => (
  <g transform={`translate(${HX} ${G})`}>
    <rect x={-78} y={-74} width={156} height={78} rx={10} fill="#a06a3c" stroke={INK} strokeWidth={7} />
    <ellipse cx={0} cy={-74} rx={78} ry={22} fill="#d8a46a" stroke={INK} strokeWidth={7} />
    <ellipse cx={0} cy={-74} rx={44} ry={11} fill="none" stroke="#a06a3c" strokeWidth={4} />
    <ellipse cx={0} cy={-74} rx={16} ry={4} fill="none" stroke="#a06a3c" strokeWidth={4} />
  </g>
);

// A sleeve and hand reaching out of the hedge from anchor x towards the other side by `ext` pixels.
const Arm: React.FC<{ x: number; y?: number; dir: 1 | -1; ext: number; color: string; jar?: "full" | "empty" }> = ({ x, y = G - 175, dir, ext, color, jar }) =>
  ext < 8 ? null : (
    <g>
      <line x1={x} y1={y} x2={x + dir * ext} y2={y} stroke={INK} strokeWidth={62} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + dir * ext} y2={y} stroke={color} strokeWidth={46} strokeLinecap="round" />
      <circle cx={x + dir * ext} cy={y} r={32} fill={color} stroke={INK} strokeWidth={6} />
      {jar ? (
        <g transform={`translate(${x + dir * ext} ${y + 42})`}>
          <Jar full={jar === "full"} s={0.8} />
        </g>
      ) : null}
    </g>
  );

const Envelope: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-36} y={-24} width={72} height={48} rx={5} fill="#fffdf4" stroke={INK} strokeWidth={5} />
    <path d="M-36,-24 L0,4 L36,-24" fill="none" stroke={INK} strokeWidth={4} />
  </g>
);

// Pip's mailbag, hanging in front of him. torn shows a rip with a flap.
const Bag: React.FC<{ x: number; dir?: 1 | -1; torn?: boolean; jar?: number; y?: number; s?: number }> = ({ x, dir = 1, torn, jar = 0, y = G - 250, s = 0.95 }) => (
  <g transform={`translate(${x - dir * 62} ${y}) scale(${s})`}>
    <path d="M0,0 Q-40,60 -44,90 M0,0 Q40,60 44,90" stroke={INK} strokeWidth={9} fill="none" />
    {jar > 0 ? (
      <g transform={`translate(0 ${150 - 40 * jar})`}>
        <Jar s={0.6} />
      </g>
    ) : null}
    <rect x={-66} y={84} width={132} height={96} rx={18} fill="#9a5b30" stroke={INK} strokeWidth={7} />
    <path d="M-66,106 Q0,160 66,106" fill="none" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={132} r={9} fill="#ffd23f" stroke={INK} strokeWidth={4} />
    {torn ? <path d="M30,120 l22,16 l-10,10 l24,18 l-34,6 Z" fill="#6d3d1d" stroke={INK} strokeWidth={4} /> : null}
  </g>
);

const Boxes: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${G})`}>
    {[
      [0, -130, 190, 130],
      [-195, -110, 170, 110],
      [-30, -250, 150, 120],
    ].map(([bx, by, w, h], i) => (
      <g key={i}>
        <rect x={bx - w / 2} y={by} width={w} height={h} rx={6} fill={["#c9975c", "#b9854a", "#d3a56a"][i]} stroke={INK} strokeWidth={6} />
        <rect x={bx - 14} y={by} width={28} height={h} fill="#e8d7a8" opacity={0.7} />
      </g>
    ))}
  </g>
);

// Bo's moving truck, facing left, wheels turning. Rear (open) at the right.
const Truck: React.FC<{ x: number; frame: number; go?: number }> = ({ x, frame, go = 1 }) => (
  <g transform={`translate(${x} ${G + 6})`}>
    {go > 0
      ? [0, 1, 2, 3].map((k) => {
          const p = ((frame + k * 7) % 28) / 28;
          return <circle key={k} cx={290 + p * 90} cy={-30 - p * 120} r={16 + p * 34} fill="#d9d4dc" opacity={0.7 * (1 - p)} />;
        })
      : null}
    <rect x={-120} y={-330} width={520} height={270} rx={14} fill="#f4ecd8" stroke={INK} strokeWidth={8} />
    <rect x={-120} y={-330} width={520} height={50} rx={14} fill="#3f6fb5" stroke={INK} strokeWidth={8} />
    <path d="M-120,-210 L-290,-210 L-340,-120 L-340,-60 L-120,-60 Z" fill="#3f6fb5" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-150,-196 L-262,-196 L-300,-128 L-150,-128 Z" fill="#cfeaf2" stroke={INK} strokeWidth={6} />
    <rect x={-345} y={-86} width={30} height={26} rx={6} fill="#ffd23f" stroke={INK} strokeWidth={5} />
    {[-210, 270].map((wx) => (
      <g key={wx} transform={`translate(${wx} -30)`}>
        <circle r={62} fill="#2d2a3a" stroke={INK} strokeWidth={8} />
        <g transform={`rotate(${frame * 11 * go})`}>
          <circle r={30} fill="#b9bfc9" stroke={INK} strokeWidth={5} />
          <path d="M-30,0 H30 M0,-30 V30" stroke={INK} strokeWidth={5} />
        </g>
      </g>
    ))}
  </g>
);

// ------------------------------------------------------------------ Pear Lane

type Light = "day" | "eve" | "night";
const WALLS = ["#f4dd9a", "#f7b7c8", "#bfe3c4", "#a9c8e8", "#f9d0a0"];

const House: React.FC<{ x: number; w: number; wall: string; roof: string; win: React.ReactNode }> = ({ x, w, wall, roof, win }) => (
  <g>
    <polygon points={`${x - 24},${G - 760} ${x + w / 2},${G - 960} ${x + w + 24},${G - 760}`} fill={roof} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={x} y={G - 760} width={w} height={780} fill={wall} stroke={INK} strokeWidth={8} />
    {win}
    <rect x={x + w / 2 - 70} y={G - 340} width={140} height={340} rx={60} fill="#5a4a6a" stroke={INK} strokeWidth={7} />
  </g>
);

const Window: React.FC<{ x: number; y: number; shut?: number; curtain?: string; frame?: number }> = ({ x, y, shut = 0, curtain, frame = 0 }) => {
  const w = 150;
  const h = 190;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill="#ffe8a8" stroke={INK} strokeWidth={7} />
      <path d={`M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}`} stroke={INK} strokeWidth={5} />
      {curtain ? <path d={`M${x + 8},${y + 8} h${50 + Math.sin(frame / 5) * (shut < 0.5 ? 8 : 0)} q-18,80 -${6 + Math.sin(frame / 5) * 4},${h - 24} h-30 Z`} fill={curtain} stroke={INK} strokeWidth={4} /> : null}
      <rect x={x - 30 * (1 - shut)} y={y - 6} width={30 + 45 * shut} height={h + 12} rx={6} fill="#2f8f6b" stroke={INK} strokeWidth={6} />
      <rect x={x + w - 45 * shut} y={y - 6} width={30 + 45 * shut} height={h + 12} rx={6} fill="#2f8f6b" stroke={INK} strokeWidth={6} />
      <rect x={x - 14} y={y + h - 4} width={w + 28} height={20} rx={5} fill="#8a4b2f" stroke={INK} strokeWidth={5} />
    </g>
  );
};

const PearTree: React.FC<{ x: number; frame: number }> = ({ x, frame }) => (
  <g>
    <rect x={x - 38} y={G - 640} width={76} height={660} fill="#7a5233" stroke={INK} strokeWidth={7} />
    {[
      [-120, -740, 190],
      [120, -740, 190],
      [0, -840, 220],
      [-200, -640, 150],
      [200, -640, 150],
    ].map(([dx, dy, r], i) => (
      <circle key={i} cx={x + dx + Math.sin(frame / 25 + i) * 6} cy={G + dy} r={r} fill={i % 2 ? "#4ea457" : "#3f9449"} stroke={INK} strokeWidth={6} />
    ))}
    {[
      [-110, -640],
      [80, -690],
      [-30, -770],
      [170, -600],
      [-190, -560],
    ].map(([dx, dy], i) => (
      <ellipse key={i} cx={x + dx} cy={G + dy} rx={22} ry={29} fill="#d9e36a" stroke={INK} strokeWidth={5} />
    ))}
  </g>
);

const LEAFS = Array.from({ length: 8 }).map((_, i) => Array.from({ length: 13 }).map((__, k) => ({ x: random(`lx${i}${k}`), y: random(`ly${i}${k}`), r: 24 + random(`lr${i}${k}`) * 20, dark: random(`ld${i}${k}`) < 0.5 })));
const CUBES: [number, number][] = [[-340, 0], [0, 350], [350, 700], [700, HL], [HR, 1680], [1680, 2030], [2030, 2380], [2380, 2740]];

const HedgeRow: React.FC<{ frame: number; wind?: number }> = ({ frame, wind = 1 }) => (
  <g>
    {CUBES.map(([a, b], i) => (
      <g key={i}>
        <rect x={a} y={HEDGE_TOP} width={b - a} height={G - HEDGE_TOP + 14} rx={30} fill="#3b8a40" stroke={INK} strokeWidth={8} />
        {LEAFS[i].map((l, k) => (
          <ellipse key={k} cx={a + 20 + l.x * (b - a - 40) + Math.sin(frame / 22 + k + i) * wind * 2} cy={HEDGE_TOP + 40 + l.y * (G - HEDGE_TOP - 60)} rx={l.r} ry={l.r * 0.7} fill={l.dark ? "#2f7436" : "#58b05a"} opacity={0.75} />
        ))}
        <rect x={a + 6} y={HEDGE_TOP + 4} width={b - a - 12} height={56} rx={26} fill="#66bd62" stroke={INK} strokeWidth={5} opacity={0.9} />
      </g>
    ))}
    <rect x={HL - 20} y={HEDGE_TOP} width={HR - HL + 40} height={G - 340 - HEDGE_TOP} rx={20} fill="#3b8a40" stroke={INK} strokeWidth={8} />
    <rect x={HL - 10} y={HEDGE_TOP + 4} width={HR - HL + 20} height={52} rx={22} fill="#66bd62" stroke={INK} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((k) => (
      <g key={k}>
        <ellipse cx={HL + 8} cy={G - 330 + k * 70} rx={30} ry={26} fill="#2f7436" stroke={INK} strokeWidth={5} />
        <ellipse cx={HR - 8} cy={G - 300 + k * 70} rx={30} ry={26} fill="#2f7436" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);

const Twig: React.FC = () => (
  <g>
    <path d={`M${HL + 6},${G - 168} Q${HL + 50},${G - 180} ${HL + 104},${G - 214}`} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
    <path d={`M${HL + 6},${G - 168} Q${HL + 50},${G - 180} ${HL + 104},${G - 214}`} fill="none" stroke="#8a5a2c" strokeWidth={8} strokeLinecap="round" />
    <path d={`M${HL + 60},${G - 190} l26,-16 M${HL + 90},${G - 206} l10,-30`} stroke="#8a5a2c" strokeWidth={6} strokeLinecap="round" />
    {[[HL + 104, G - 214], [HL + 100, G - 244], [HL + 86, G - 174]].map(([lx, ly], i) => (
      <ellipse key={i} cx={lx} cy={ly} rx={16} ry={10} fill="#58b05a" stroke={INK} strokeWidth={4} transform={`rotate(${i * 50 - 30} ${lx} ${ly})`} />
    ))}
  </g>
);

// The board: three planks, 12 nails. planks 0..3 drops them in one at a time; lit lights up nails (counting).
const Board: React.FC<{ planks: number; shake?: number; lit?: number; frame?: number }> = ({ planks, shake = 0, lit = 0, frame = 0 }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const f = p01(planks - i);
      if (f <= 0) return null;
      const y = G - 335 + i * 115;
      const dx = shake ? Math.sin(frame * 1.7 + i) * shake : 0;
      return (
        <g key={i} transform={`translate(${dx} ${-110 * (1 - f)})`} opacity={Math.min(1, f * 5)}>
          <rect x={HL - 34} y={y} width={HR - HL + 68} height={100} rx={6} fill="#c98a4b" stroke={INK} strokeWidth={7} />
          <path d={`M${HL},${y + 30} h${HR - HL} M${HL + 20},${y + 66} h${HR - HL - 60}`} stroke="#a76d33" strokeWidth={4} />
          {[HL - 12, HL + 14, HR - 14, HR + 12].map((nx, k) => {
            const n = i * 4 + k;
            const on = lit > n;
            return (
              <g key={k}>
                {on ? <circle cx={nx} cy={y + 50} r={22} fill="#ffe27a" opacity={0.85} /> : null}
                <circle cx={nx} cy={y + 50} r={on ? 11 : 8} fill={on ? "#fff" : "#8d949d"} stroke={INK} strokeWidth={4} />
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

type LaneProps = { frame: number; light?: Light; planks?: number; shake?: number; lit?: number; jar?: "full" | "empty" | "none"; shut?: number; wind?: number; sepia?: boolean };
const Lane: React.FC<LaneProps> = ({ frame, light = "day", planks = 0, shake = 0, lit = 0, jar = "none", shut = 0, wind = 1 }) => (
  <>
    <Sky mood={light === "night" ? "dusk" : "day"} frame={frame} />
    <g>
      <House x={-260} w={560} wall={WALLS[0]} roof="#c2523f" win={<Window x={-60} y={G - 640} />} />
      <House x={340} w={560} wall={WALLS[1]} roof="#b5483a" win={<Window x={540} y={G - 640} shut={shut} curtain="#e56b8f" frame={frame} />} />
      <PearTree x={HX} frame={frame} />
      <House x={1500} w={560} wall={WALLS[3]} roof="#8a4b4b" win={<Window x={1700} y={G - 640} />} />
      <House x={2110} w={560} wall={WALLS[2]} roof="#c2523f" win={<Window x={2300} y={G - 640} />} />
    </g>
    <Cobbles mood={light === "day" || light === "eve" ? "day" : "dusk"} />
    <rect x={HL} y={G - 340} width={HR - HL} height={340} fill="#7fbf6e" />
    <rect x={HL} y={G - 70} width={HR - HL} height={74} fill="#a9d68a" />
    <HedgeRow frame={frame} wind={wind} />
    <Stump />
    {jar !== "none" ? (
      <g transform={`translate(${HX} ${G - 92})`}>
        <Jar full={jar === "full"} />
      </g>
    ) : null}
    {planks < 3 ? <Twig /> : null}
    <Board planks={planks} shake={shake} lit={lit} frame={frame} />
    {light === "eve" ? <rect x={-500} y={-500} width={3600} height={2800} fill="#ff8a3c" opacity={0.2} /> : null}
    {light === "night" ? <rect x={-500} y={-500} width={3600} height={2800} fill="#141a4a" opacity={0.55} /> : null}
  </>
);

// ------------------------------------------------------------------ the bell tower

const Belfry: React.FC<{ frame: number; h: number; m: number; swing?: number }> = ({ frame, h, m, swing = 0 }) => (
  <>
    <Sky mood="day" frame={frame} />
    <rect x={-500} y={-500} width={3600} height={2800} fill="#ff8a3c" opacity={0.2} />
    <rect x={820} y={-200} width={760} height={G + 300} fill="#c9a98a" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M820,${i * 150 - 100} h760`} stroke="#a8896a" strokeWidth={5} />
    ))}
    <polygon points={`780,-200 1200,-560 1620,-200`} fill="#9d3b34" stroke={INK} strokeWidth={10} />
    <g transform="translate(1200 640)">
      <circle r={300} fill="#fff8e7" stroke={INK} strokeWidth={20} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-262} x2={0} y2={i % 3 ? -240 : -220} stroke={INK} strokeWidth={i % 3 ? 9 : 17} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={22} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
      <line x1={0} y1={0} x2={0} y2={-228} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${m * 6})`} />
      <circle r={22} fill={INK} />
    </g>
    <path d={`M1060,1300 V1040 Q1060,930 1200,930 Q1340,930 1340,1040 V1300 Z`} fill="#2d2538" stroke={INK} strokeWidth={8} />
    <g transform={`translate(1200 980) rotate(${swing})`}>
      <path d="M-18,0 V26 M18,0 V26 M0,0 V26" stroke={INK} strokeWidth={8} />
      <path d="M-90,230 Q-92,120 -34,48 Q0,30 34,48 Q92,120 90,230 Z" fill="#e0a928" stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={236} r={20} fill="#8a6a1c" stroke={INK} strokeWidth={6} />
    </g>
    <rect x={-500} y={G - 30} width={3600} height={900} fill="#c9b79c" />
  </>
);

// ------------------------------------------------------------------ Dot's kitchen

const Kitchen: React.FC<{ frame: number; m: number; boil?: number }> = ({ frame, m, boil = 1 }) => (
  <>
    <rect x={-500} y={-500} width={3600} height={G + 500} fill="#f7e3b8" />
    <rect x={-500} y={G - 480} width={3600} height={500} fill="#e8c88f" />
    <rect x={-500} y={G - 30} width={3600} height={900} fill="#a9744a" />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={-400 + i * 260} y1={G - 30} x2={-400 + i * 260 - 80} y2={G + 800} stroke={INK} strokeWidth={4} opacity={0.25} />
    ))}
    <g transform="translate(330 0)">
      <rect x={0} y={G - 940} width={300} height={380} rx={14} fill="#bfe3f2" stroke={INK} strokeWidth={9} />
      <circle cx={150} cy={G - 800} r={90} fill="#3f9449" />
      <ellipse cx={120} cy={G - 730} rx={20} ry={26} fill="#d9e36a" stroke={INK} strokeWidth={4} />
      <path d={`M150,${G - 940} v380 M0,${G - 750} h300`} stroke={INK} strokeWidth={7} />
    </g>
    {[0, 1].map((r) => (
      <g key={r}>
        <rect x={760} y={G - 900 + r * 170} width={620} height={18} fill="#7a4a28" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k} transform={`translate(${810 + k * 120} ${G - 882 + r * 170})`}>
            <Jar s={0.62} full={(k + r) % 3 !== 0} label={false} />
          </g>
        ))}
      </g>
    ))}
    <g transform={`translate(1700 ${G - 840})`}>
      <circle r={105} fill="#fff8e7" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-86} x2={0} y2={i % 3 ? -78 : -68} stroke={INK} strokeWidth={i % 3 ? 4 : 7} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-50} stroke={INK} strokeWidth={9} strokeLinecap="round" transform="rotate(150)" />
      <line x1={0} y1={0} x2={0} y2={-80} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${m * 6})`} />
      <circle r={9} fill={INK} />
    </g>
    <g transform={`translate(1400 ${G})`}>
      <rect x={-210} y={-330} width={420} height={330} rx={12} fill="#6b6f7d" stroke={INK} strokeWidth={8} />
      <rect x={-210} y={-342} width={420} height={30} rx={8} fill="#4b4f5c" stroke={INK} strokeWidth={6} />
      {[-110, 110].map((bx) => (
        <circle key={bx} cx={bx} cy={-180} r={26} fill="#2d2a3a" stroke={INK} strokeWidth={5} />
      ))}
      <path d="M-120,-342 L-140,-470 H140 L120,-342 Z" fill="#b9bfc9" stroke={INK} strokeWidth={8} />
      <ellipse cx={0} cy={-470} rx={140} ry={26} fill={JAM} stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4].map((k) => {
        const p = ((frame * (0.7 + 0.3 * boil) + k * 17) % 40) / 40;
        return <circle key={k} cx={-90 + k * 45} cy={-470 - Math.sin(p * Math.PI) * 18} r={7 + 9 * Math.sin(p * Math.PI)} fill="#e63a50" stroke={INK} strokeWidth={3} opacity={0.9} />;
      })}
      {[0, 1, 2, 3].map((k) => {
        const p = ((frame + k * 15) % 60) / 60;
        return <circle key={k} cx={-60 + k * 40 + Math.sin(p * 6 + k) * 16} cy={-520 - p * 260} r={24 + p * 40} fill="#fff" opacity={0.7 * (1 - p)} />;
      })}
    </g>
    <g transform={`translate(560 ${G})`}>
      <rect x={-240} y={-210} width={480} height={34} rx={8} fill="#c98a4b" stroke={INK} strokeWidth={7} />
      <rect x={-210} y={-176} width={30} height={176} fill="#a76d33" stroke={INK} strokeWidth={6} />
      <rect x={180} y={-176} width={30} height={176} fill="#a76d33" stroke={INK} strokeWidth={6} />
    </g>
  </>
);

// ------------------------------------------------------------------ the fair, forty years ago

const Fair: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Sky mood="day" frame={frame} />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <polygon key={i} points={`${i * 300 - 100},${G - 900 + Math.sin(i * 1.9) * 12} ${i * 300 + 50},${G - 900 + Math.sin(i * 1.9) * 12} ${i * 300 - 25},${G - 780}`} fill={["#e63946", "#ffd23f", "#4ea8de", "#6fcf6f"][i % 4]} stroke={INK} strokeWidth={5} />
    ))}
    <path d={`M-200,${G - 900} Q1200,${G - 840} 2600,${G - 900}`} fill="none" stroke={INK} strokeWidth={6} />
    {[200, 2100].map((tx) => (
      <g key={tx}>
        <polygon points={`${tx - 220},${G - 500} ${tx},${G - 720} ${tx + 220},${G - 500}`} fill={tx < 1000 ? "#e8a24a" : "#7bb6dd"} stroke={INK} strokeWidth={7} />
        <rect x={tx - 190} y={G - 500} width={380} height={500} fill={tx < 1000 ? "#f5d9a0" : "#d5ecf7"} stroke={INK} strokeWidth={7} />
      </g>
    ))}
    <Cobbles mood="day" />
  </>
);

const FairTable: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${G})`}>
    <rect x={-300} y={-215} width={600} height={36} rx={8} fill="#c98a4b" stroke={INK} strokeWidth={7} />
    <rect x={-270} y={-179} width={540} height={179} fill="#fbeec1" stroke={INK} strokeWidth={7} />
    <rect x={-260} y={-168} width={520} height={50} fill="#e63946" opacity={0.85} />
    {[-230, -150, -70].map((jx, k) => (
      <g key={k} transform={`translate(${jx} -215)`}>
        <Jar s={0.7} />
      </g>
    ))}
    <g transform="translate(180 -300) rotate(-3)">
      <rect x={-120} y={-52} width={240} height={96} rx={10} fill="#fff6d9" stroke={INK} strokeWidth={6} />
      <text x={0} y={-6} fontSize={40} fontWeight={900} textAnchor="middle" fill="#a3122a" fontFamily="Montserrat">DOT'S JAM</text>
      <text x={0} y={30} fontSize={28} fontWeight={700} textAnchor="middle" fill={INK} fontFamily="Montserrat">fresh today</text>
    </g>
  </g>
);

const Spoon: React.FC<{ x: number; y: number; drip: number }> = ({ x, y, drip }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform="rotate(-38)">
      <rect x={0} y={-14} width={230} height={26} rx={12} fill="#c9ced6" stroke={INK} strokeWidth={6} />
      <ellipse cx={-10} cy={0} rx={62} ry={40} fill="#c9ced6" stroke={INK} strokeWidth={6} />
      <ellipse cx={-10} cy={-4} rx={48} ry={28} fill={JAM} />
    </g>
    {drip > 0 ? (
      <g>
        <path d={`M-48,26 C-44,${26 + 150 * drip} -52,${26 + 150 * drip} -50,${26 + 150 * drip}`} stroke={JAM} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M-50,${26 + 150 * drip} q-18,34 0,34 q18,0 0,-34 Z`} fill={JAM} stroke={INK} strokeWidth={4} />
      </g>
    ) : null}
  </g>
);

// ------------------------------------------------------------------ a porch: Dot's door

const Porch: React.FC<{ frame: number; wall: string; open?: number; sign?: string; web?: boolean; light?: "day" | "eve" }> = ({ frame, wall, open = 0, sign = "DOT", web, light = "day" }) => (
  <>
    <Sky mood="day" frame={frame} />
    <rect x={-500} y={G - 1200} width={3600} height={1240} fill={wall} stroke={INK} strokeWidth={8} />
    {Array.from({ length: 14 }).map((_, i) => (
      <line key={i} x1={-400 + i * 260} y1={G - 1200} x2={-400 + i * 260} y2={G} stroke={INK} strokeWidth={3} opacity={0.12} />
    ))}
    <Window x={520} y={G - 820} />
    <Window x={1530} y={G - 820} />
    <Cobbles mood="day" />
    <rect x={900} y={G - 30} width={600} height={50} rx={10} fill="#b9b2a6" stroke={INK} strokeWidth={7} />
    <rect x={930} y={G - 80} width={540} height={52} rx={10} fill="#cbc4b8" stroke={INK} strokeWidth={7} />
    <rect x={1050} y={G - 440} width={300} height={380} rx={110} fill="#3b2a24" stroke={INK} strokeWidth={9} />
    <rect x={1050} y={G - 440} width={300} height={380} rx={110} fill="#ffcf73" opacity={open} />
    <rect x={1050} y={G - 440} width={300 * Math.cos((open * Math.PI) / 2.4)} height={380} rx={110} fill="#2f6fb5" stroke={INK} strokeWidth={9} />
    <circle cx={1050 + 300 * Math.cos((open * Math.PI) / 2.4) - 40} cy={G - 250} r={13} fill="#ffd23f" stroke={INK} strokeWidth={4} />
    {open < 0.2 ? (
      <g transform={`translate(1200 ${G - 330})`}>
        <circle cy={-6} r={24} fill="#e0a928" stroke={INK} strokeWidth={6} />
        <rect x={-10} y={14} width={20} height={34} rx={6} fill="#e0a928" stroke={INK} strokeWidth={5} />
        {web ? <path d="M-60,-76 L0,-6 M-30,-76 L0,-6 M0,-76 L0,-6 M-70,-40 L0,-6 M-60,-76 Q-30,-40 0,-46 Q-20,-20 -70,-40 M-30,-76 Q-12,-60 0,-46" stroke="#e8e8ef" strokeWidth={3} fill="none" /> : null}
      </g>
    ) : null}
    <g transform={`translate(1200 ${G - 520})`}>
      <rect x={-90} y={-34} width={180} height={64} rx={8} fill="#fff6d9" stroke={INK} strokeWidth={6} />
      <text x={0} y={14} fontSize={44} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">{sign}</text>
    </g>
    {[320, 2080].map((px) => (
      <g key={px} transform={`translate(${px} ${G})`}>
        <path d="M-70,-60 L-52,0 H52 L70,-60 Z" fill="#c2523f" stroke={INK} strokeWidth={6} />
        {[-40, 0, 40].map((fx, k) => (
          <g key={k}>
            <line x1={fx} y1={-60} x2={fx + (k - 1) * 10} y2={-150} stroke="#2f8f4e" strokeWidth={7} />
            <circle cx={fx + (k - 1) * 10} cy={-160} r={20} fill={["#f15bb5", "#ffd23f", "#9b5de5"][k]} stroke={INK} strokeWidth={4} />
          </g>
        ))}
      </g>
    ))}
    {light === "eve" ? <rect x={-500} y={-500} width={3600} height={2800} fill="#ff8a3c" opacity={0.18} /> : null}
  </>
);

// ------------------------------------------------------------------ people

type Look = "dot" | "bo";
// Dot and Bo wear the same things in every shot: Dot a bun, glasses and an apron; Bo a flat cap and a white moustache.
// raise 0..1 lifts one arm to a fist; young leaves off the glasses and moustache (the fair, forty years ago).
const Folk: React.FC<{ c: Ctx; id: Look; x: number; o?: WhoOptions & { raise?: number; young?: boolean; tear?: boolean; jar?: boolean; jarRot?: number } }> = ({ c, id, x, o = {} }) => {
  const s = o.s ?? 1.45;
  const r = o.raise ?? 0;
  const fx = interpolate(r, [0, 1], [96, 128]);
  const fy = interpolate(r, [0, 1], [-102, -236]);
  const body = ((id === "dot" ? "dot" : "bo") as string) === "dot";
  return (
    <>
      {who(c, id, x, { s, ...o })}
      <g transform={`translate(${x} ${o.y ?? G}) scale(${o.flip ? -s : s} ${s}) rotate(${o.rot ?? 0})`}>
        {r > 0 ? (
          <g>
            <line x1={66} y1={-132} x2={fx} y2={fy} stroke={id === "dot" ? "#f783ac" : "#8ecae6"} strokeWidth={24} strokeLinecap="round" />
            <circle cx={fx} cy={fy} r={26} fill={id === "dot" ? "#f783ac" : "#8ecae6"} stroke={INK} strokeWidth={6} />
          </g>
        ) : null}
        {body ? (
          <g>
            <circle cx={0} cy={-268} r={32} fill="#e5e1ec" stroke={INK} strokeWidth={6} />
            <path d="M-72,-232 Q0,-290 72,-232 L66,-214 Q0,-250 -66,-214 Z" fill="#e5e1ec" stroke={INK} strokeWidth={5} />
            {!o.young ? (
              <g fill="none" stroke={INK} strokeWidth={5}>
                <circle cx={-25} cy={-175} r={27} />
                <circle cx={30} cy={-175} r={27} />
                <line x1={2} y1={-178} x2={3} y2={-178} />
              </g>
            ) : null}
            <path d="M-58,-100 Q-62,-38 -44,-30 H46 Q62,-38 58,-100 Z" fill="#fff7e6" stroke={INK} strokeWidth={5} />
            <rect x={-40} y={-96} width={80} height={10} fill="#e56b8f" />
          </g>
        ) : (
          <g>
            <path d="M-84,-244 Q-60,-296 12,-292 Q74,-290 86,-246 Q0,-262 -84,-244 Z" fill="#7a5c3e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M52,-258 Q104,-258 112,-240 Q80,-236 52,-246 Z" fill="#5f452b" stroke={INK} strokeWidth={5} />
            {!o.young ? <path d="M-34,-146 Q2,-166 40,-146 Q2,-132 -34,-146 Z" fill="#ecebf0" stroke={INK} strokeWidth={4} /> : null}
          </g>
        )}
        {o.tear ? (
          <g fill="#7cc8ff" stroke={INK} strokeWidth={3}>
            <path d="M-34,-150 q-8,16 0,20 q8,-4 0,-20 Z" />
          </g>
        ) : null}
      </g>
      {o.jar ? (
        <g transform={`translate(${x + (o.flip ? -1 : 1) * 108 * s * 0.9} ${(o.y ?? G) - 160}) `}>
          <Jar s={1.0} rot={o.jarRot ?? 0} />
        </g>
      ) : null}
    </>
  );
};

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });

// ------------------------------------------------------------------ the shots

const lane = (c: Ctx, p: Partial<LaneProps> = {}) => <Lane frame={c.frame} {...p} />;
const SEPIA = { sepia: true } as const;

const shots: Film["shots"] = {
  // "Nobody here may mend the hole in the hedge. Yesterday, I mended it."
  rule: (c) => {
    const yes = c.at("yesterday", 2.9);
    if (c.t < yes) {
      const dotExt = 195 * (1 - ease(c.t, 0.1, 0.75));
      const boExt = 195 * ease(c.t, 0.8, 1.3) - 195 * ease(c.t, 1.4, 2.0);
      const taken = c.t > 1.3;
      return {
        cam: lerpCam({ x: HX, y: G - 130, z: 3.6 }, { x: 1160, y: gy(1.0), z: 1.0 }, ease(c.t, 1.5, yes - 0.1)),
        set: lane(c, { jar: taken ? "none" : "full", wind: 1.6 }),
        actors: (
          <>
            <Arm x={1020} dir={1} ext={dotExt} color="#f783ac" />
            <Arm x={1390} dir={-1} ext={boExt} color="#8ecae6" jar={taken && boExt > 8 ? "full" : undefined} />
          </>
        ),
      };
    }
    return {
      cam: lerpCam({ x: 800, y: pipFace(c), z: 2.5 }, { x: 800, y: pipFace(c), z: 3.1 }, ease(c.t, yes, end(c))),
      set: lane(c),
      actors: pip(c, 800, { mood: "sad", hold: "🔨", talk: c.t < c.dur }),
    };
  },
  // "Sixty hedges line Pear Lane. One has a hole, big as a door."
  lane: (c) => {
    const hole = c.at("hole", 2.5);
    return {
      cam: lerpCam({ x: 640, y: gy(0.9), z: 0.9 }, { x: 1140, y: gy(1.45), z: 1.45 }, ease(c.t, 0.4, hole + 0.5)),
      set: lane(c, { wind: 1.2 }),
      actors: pip(c, 1000, { mood: "happy", hold: "✉️" }),
    };
  },
  // "I'm Pip, the mailman. I asked the baker why. "Mailmen talk," he said. So I talked for an hour." + Yap! Yap! YAP!
  pip: (c) => {
    const ask = c.at("asked", 1.6) - 0.1;
    const talk = c.at("mailmen", 3.2) - 0.1;
    const so = c.at("so", 4.6) - 0.1;
    const set = (late: boolean) => (
      <>
        <Sky mood={late ? "dusk" : "day"} frame={c.frame} />
        <Cobbles mood={late ? "dusk" : "day"} />
        <Bakery frame={c.frame} />
      </>
    );
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 1500, y: pipFace(c), z: 3 }, { x: 1500, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: set(true),
        actors: pip(c, 1500, { mood: "happy", talk: true }),
        shake: 5,
      };
    if (c.t < ask)
      return {
        cam: lerpCam({ x: 1500, y: G - 330, z: 2 }, { x: 1500, y: G - 330, z: 2.3 }, ease(c.t, 0, ask)),
        set: set(false),
        actors: pip(c, 1500, { mood: "smug", hold: "✉️", talk: true }),
      };
    if (c.t < so)
      return {
        cam: c.t < talk ? lerpCam({ x: 1180, y: G - 330, z: 1.5 }, { x: 1180, y: G - 330, z: 1.7 }, ease(c.t, ask, talk)) : lerpCam({ x: 1450, y: G - 330, z: 1.7 }, { x: 1450, y: G - 330, z: 1.9 }, ease(c.t, talk, so)),
        set: set(false),
        actors: (
          <>
            {pip(c, 1280, { mood: "happy", hold: "✉️", talk: c.t < talk })}
            {who(c, "baker", 1620, { flip: true, hat: "chefhat", mood: c.t > talk ? "smug" : "happy", talk: c.t > talk })}
          </>
        ),
      };
    // an hour of yapping: the sky goes dark, the baker's eyes glaze
    const late = c.t > so + 1.1;
    return {
      cam: lerpCam({ x: 1400, y: G - 340, z: 1.5 }, { x: 1400, y: G - 340, z: 1.8 }, ease(c.t, so, end(c))),
      set: set(late),
      actors: (
        <>
          {pip(c, 1240, { mood: "happy", hold: "✉️", talk: true })}
          {who(c, "baker", 1580, { flip: true, hat: "chefhat", mood: "sad" })}
          {[0, 1, 2].map((k) => {
            const p = ((c.frame + k * 14) % 42) / 42;
            return (
              <text key={k} x={1560 + k * 38 + p * 40} y={G - 440 - p * 130} fontSize={64 - k * 8} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={4} opacity={1 - p} fontFamily="Montserrat">
                z
              </text>
            );
          })}
        </>
      ),
    };
  },
  // "Then a branch ripped my mailbag. So I nailed a board over the hole. Bang."
  snag: (c) => {
    const rip = c.at("ripped", 1.7);
    const nail = c.at("nailed", 3.5);
    const bang = c.at("bang", 5.0);
    const planks = interpolate(c.t, [nail, bang - 0.05], [0, 3], clampOpt);
    const walk = c.t < rip - 0.1;
    const px = walk ? interpolate(c.t, [0, rip - 0.1], [640, 960], clampOpt) : interpolate(c.t, [rip - 0.1, rip + 0.6, nail], [960, 900, 1000], clampOpt);
    const letters = [0, 1, 2, 3, 4].map((i) => {
      const p = (c.t - rip) / 1.1;
      if (p <= 0) return null;
      const q = Math.min(1, p);
      const x = px + 110 + (i - 2) * 85 * q;
      const y = G - 210 - (q < 0.45 ? 260 * (q / 0.45) : 260 - 260 * ((q - 0.45) / 0.55) * 1.0 - 0) + (q >= 0.45 ? 0 : 0);
      const ground = G - 24 + (i % 2) * 6;
      const yy = Math.min(ground, y + 420 * Math.max(0, q - 0.35) * Math.max(0, q - 0.35));
      return <Envelope key={i} x={x} y={yy} rot={(i - 2) * 40 + q * 160} />;
    });
    const strike = c.t >= bang - 0.15 && c.t < bang + 0.2;
    return {
      cam: lerpCam({ x: 800, y: gy(1.6), z: 1.6 }, { x: 1120, y: gy(1.55), z: 1.55 }, ease(c.t, rip + 0.5, nail + 0.4)),
      set: lane(c, { planks, shake: strike ? 6 : 0 }),
      shake: strike ? 9 : 0,
      actors: (
        <>
          {pip(c, px, { mood: c.t < rip ? "happy" : "angry", hold: c.t >= nail - 0.3 ? "🔨" : undefined, step: walk ? c.frame / 7 : undefined, rot: strike ? 10 : 0 })}
          <Bag x={px} torn={c.t > rip} />
          {letters}
        </>
      ),
    };
  },
  // "A window slammed. The baker ran up. "Bo's truck comes at five," he whispered."
  quiet: (c) => {
    const slam = c.at("slammed", 1.2);
    const baker = c.at("baker", 1.9);
    const five = c.at("five", 4.0);
    if (c.t < baker - 0.1)
      return {
        cam: lerpCam({ x: 620, y: G - 560, z: 1.7 }, { x: 620, y: G - 560, z: 2.1 }, ease(c.t, 0, baker)),
        grey: true,
        shake: c.t > slam && c.t < slam + 0.25 ? 7 : 0,
        set: lane(c, { planks: 3, shut: ease(c.t, slam - 0.08, slam + 0.1), wind: 0.4 }),
        actors: null,
      };
    if (c.t < five - 0.15) {
      const bx = interpolate(c.t, [baker - 0.1, baker + 1.3], [1750, 1190], clampOpt);
      const arrived = c.t > baker + 1.3;
      return {
        cam: lerpCam({ x: 1180, y: gy(1.3), z: 1.3 }, { x: 1120, y: gy(1.5), z: 1.5 }, ease(c.t, baker, five)),
        grey: true,
        set: lane(c, { planks: 3, shut: 1, wind: 0.4 }),
        actors: (
          <>
            {pip(c, 860, { mood: "shock" })}
            {who(c, "baker", bx, { flip: true, hat: "chefhat", mood: "shock", step: arrived ? undefined : c.frame / 6, talk: arrived })}
          </>
        ),
      };
    }
    return {
      cam: lerpCam({ x: 1200, y: 700, z: 1.45 }, { x: 1200, y: 700, z: 1.6 }, ease(c.t, five - 0.15, end(c))),
      grey: true,
      set: <Belfry frame={c.frame} h={4} m={40 + interpolate(c.t, [five, end(c)], [0, 1.4], clampOpt)} />,
      actors: null,
    };
  },
  // "Forty years ago, Bo tasted Dot's jam. "Runny," he said."
  runny: (c) => {
    const tasted = c.at("tasted", 2.1);
    const run = c.at("runny", 3.7);
    if (c.t < tasted - 0.3)
      return {
        cam: lerpCam({ x: 1200, y: G - 320, z: 1.2 }, { x: 1220, y: G - 300, z: 1.45 }, ease(c.t, 0, tasted)),
        ...SEPIA,
        set: <Fair frame={c.frame} />,
        actors: (
          <>
            {who(c, "bo", interpolate(c.t, [0, tasted - 0.5], [700, 1060], clampOpt), { s: 1.45, mood: "happy", step: c.frame / 7 })}
            <Folk c={c} id="dot" x={1400} o={{ flip: true, mood: "happy", young: true, y: G - 105 }} />
            <FairTable x={1400} />
          </>
        ),
      };
    const dripP = ease(c.t, run + 0.05, run + 0.9);
    return {
      cam: lerpCam({ x: 1200, y: G - 290, z: 1.5 }, { x: 1220, y: G - 280, z: 2.1 }, ease(c.t, tasted - 0.3, run)),
      ...SEPIA,
      set: <Fair frame={c.frame} />,
      actors: (
        <>
          <Folk c={c} id="bo" x={1060} o={{ young: true, mood: c.t < run ? "happy" : "shock", talk: c.t > run - 0.1 && c.t < run + 0.7 }} />
          <Folk c={c} id="dot" x={1400} o={{ flip: true, young: true, mood: c.t < run ? "happy" : "sad", y: G - 105 }} />
          <FairTable x={1400} />
          <Spoon x={1250} y={G - 262 - 38 * ease(c.t, tasted - 0.3, tasted + 0.3) + 40 * ease(c.t, run - 0.2, run)} drip={dripP} />
        </>
      ),
    };
  },
  // ""Then don't eat it," said Dot. He said he wouldn't. Neither knocked at the other's door again."
  dont: (c) => {
    const he = c.at("he", 2.4) - 0.1;
    const neither = c.at("neither", 4.2) - 0.1;
    const other = c.at("other's", 5.4) - 0.05;
    if (c.t < he)
      return {
        cam: lerpCam({ x: 1230, y: gy(2.2), z: 2.2 }, { x: 1230, y: gy(2.4), z: 2.4 }, ease(c.t, 0, he)),
        ...SEPIA,
        set: <Fair frame={c.frame} />,
        actors: (
          <>
            <Folk c={c} id="bo" x={1080} o={{ young: true, mood: "shock" }} />
            <Folk c={c} id="dot" x={1400} o={{ flip: true, young: true, mood: "angry", talk: true, raise: 0.9, y: G - 105 }} />
            <FairTable x={1400} />
          </>
        ),
      };
    if (c.t < neither)
      return {
        cam: lerpCam({ x: 1100, y: gy(2.3), z: 2.3 }, { x: 1100, y: gy(2.5), z: 2.5 }, ease(c.t, he, neither)),
        ...SEPIA,
        set: <Fair frame={c.frame} />,
        actors: (
          <>
            <Folk c={c} id="bo" x={1080} o={{ young: true, mood: "smug", talk: true }} />
            <Folk c={c} id="dot" x={1400} o={{ flip: true, young: true, mood: "angry", y: G - 105 }} />
            <FairTable x={1400} />
          </>
        ),
      };
    if (c.t < other) {
      // Bo at Dot's door: his fist goes up and stops
      const raise = ease(c.t, neither + 0.2, neither + 0.8) * (1 - ease(c.t, other - 0.7, other - 0.2));
      return {
        cam: lerpCam({ x: 1150, y: gy(1.5), z: 1.5 }, { x: 1180, y: gy(1.8), z: 1.8 }, ease(c.t, neither, other)),
        ...SEPIA,
        set: <Porch frame={c.frame} wall="#f7b7c8" sign="DOT" />,
        actors: <Folk c={c} id="bo" x={1040} o={{ young: true, mood: "sad", raise, step: undefined }} />,
      };
    }
    const raise2 = ease(c.t, other + 0.1, other + 0.5) * (1 - ease(c.t, end(c) - 0.5, end(c) - 0.1));
    return {
      cam: lerpCam({ x: 1150, y: gy(1.5), z: 1.5 }, { x: 1180, y: gy(1.8), z: 1.8 }, ease(c.t, other, end(c))),
      ...SEPIA,
      set: <Porch frame={c.frame} wall="#a9c8e8" sign="BO" />,
      actors: <Folk c={c} id="dot" x={1040} o={{ young: true, mood: "sad", raise: raise2 }} />,
    };
  },
  // "But every day, Dot left a jar on the hedge stump. Every night, an empty one came back."
  jar: (c) => {
    const left = c.at("left", 2.3);
    const night = c.at("night", 4.3);
    const back = c.at("back", 6.0);
    const place = ease(c.t, left - 0.1, left + 0.55);
    const day = c.t < night - 0.1;
    // Dot's arm brings the full jar to the stump and goes; at night Bo's arm brings an empty one
    const dotExt = c.t < night ? 195 * place - 195 * ease(c.t, left + 0.8, left + 1.3) : 0;
    const boExt = 195 * ease(c.t, back - 1.1, back - 0.55) - 195 * ease(c.t, back - 0.1, back + 0.4);
    const stumpJar: "full" | "empty" | "none" = c.t > back - 0.6 ? "empty" : c.t > left + 0.4 && c.t < night ? "full" : "none";
    return {
      cam: lerpCam({ x: HX, y: gy(1.9), z: 1.9 }, { x: HX, y: gy(2.1), z: 2.1 }, ease(c.t, 0, end(c))),
      ...SEPIA,
      set: lane(c, { jar: stumpJar, light: day ? "day" : "night" }),
      actors: (
        <>
          <Arm x={1020} dir={1} ext={dotExt} color="#f783ac" jar={c.t < left + 0.4 ? "full" : undefined} />
          <Arm x={1390} dir={-1} ext={boExt} color="#8ecae6" jar={c.t < back - 0.5 ? "empty" : undefined} />
          {c.t < left - 0.1 ? <Folk c={c} id="dot" x={900} o={{ mood: "happy" }} /> : null}
        </>
      ),
    };
  },
  // "Today, Dot cooked her jam one minute longer."
  minute: (c) => {
    const minute = c.at("minute", 2.1);
    const longer = c.at("longer", 2.8);
    const m = 30 + (c.t > minute ? 1 : 0);
    const stir = Math.sin(c.frame / 4);
    const closeClock = c.t >= minute - 0.4 && c.t < longer - 0.05;
    return {
      cam: closeClock ? lerpCam({ x: 1700, y: G - 840, z: 2.3 }, { x: 1700, y: G - 840, z: 2.6 }, ease(c.t, minute - 0.4, longer)) : c.t < minute - 0.4 ? lerpCam({ x: 1150, y: G - 330, z: 1.35 }, { x: 1180, y: G - 330, z: 1.55 }, ease(c.t, 0, minute)) : lerpCam({ x: 1200, y: G - 330, z: 1.5 }, { x: 1200, y: G - 330, z: 1.35 }, ease(c.t, longer, end(c))),
      set: <Kitchen frame={c.frame} m={m * 6 / 6} boil={1.4} />,
      actors: (
        <>
          <Folk c={c} id="dot" x={1080} o={{ mood: c.t > longer ? "happy" : "smug" }} />
          <g transform={`translate(${1250 + stir * 10} ${G - 190}) rotate(${-38 + stir * 5})`}>
            <rect x={0} y={-8} width={310} height={16} rx={7} fill="#c98a4b" stroke={INK} strokeWidth={5} />
          </g>
          {c.t > longer ? (
            <g transform={`translate(560 ${G - 210})`}>
              <Jar s={0.95} />
            </g>
          ) : null}
        </>
      ),
    };
  },
  // "Dot stood at my board, holding the jar. Bo sat on his last box."
  board: (c) => {
    const bo = c.at("bo", 2.5) - 0.15;
    if (c.t < bo)
      return {
        cam: lerpCam({ x: 960, y: gy(1.3), z: 1.3 }, { x: 960, y: gy(1.55), z: 1.55 }, ease(c.t, 0, bo)),
        set: lane(c, { planks: 3, light: "eve", wind: 0.4 }),
        actors: (
          <>
            {pip(c, 800, { mood: "sad" })}
            <Folk c={c} id="dot" x={980} o={{ mood: "sad", jar: true }} />
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1390, y: gy(1.8), z: 1.8 }, { x: 1410, y: gy(2.1), z: 2.1 }, ease(c.t, bo, end(c))),
      set: lane(c, { planks: 3, light: "eve", wind: 0.4 }),
      actors: (
        <>
          <Boxes x={1700} />
          <Folk c={c} id="bo" x={1440} o={{ flip: true, mood: "sad", y: G - 36 }} />
          <g transform={`translate(1440 ${G})`}>
            <rect x={-105} y={-130} width={210} height={130} rx={8} fill="#c9975c" stroke={INK} strokeWidth={7} />
            <rect x={-16} y={-130} width={32} height={130} fill="#e8d7a8" opacity={0.7} />
          </g>
        </>
      ),
    };
  },
  // "His truck rumbled up the lane. Five minutes to five."
  truck: (c) => {
    const five = c.at("five", 3.0);
    const tx = interpolate(c.t, [0.2, 2.4], [3300, 2300], clampOpt);
    if (c.t < five - 0.1)
      return {
        cam: lerpCam({ x: 1560, y: gy(0.85), z: 0.85 }, { x: 1680, y: gy(0.9), z: 0.9 }, ease(c.t, 0, five)),
        set: lane(c, { planks: 3, light: "eve", wind: 0.6 }),
        actors: (
          <>
            <Boxes x={1700} />
            <Folk c={c} id="bo" x={1440} o={{ flip: true, mood: "sad", y: G - 36 }} />
            <g transform={`translate(1440 ${G})`}>
              <rect x={-105} y={-130} width={210} height={130} rx={8} fill="#c9975c" stroke={INK} strokeWidth={7} />
            </g>
            <Truck x={tx} frame={c.frame} go={c.t < 2.4 ? 1 : 0} />
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1200, y: 700, z: 1.45 }, { x: 1200, y: 700, z: 1.6 }, ease(c.t, five - 0.1, end(c))),
      set: <Belfry frame={c.frame} h={4} m={55 + interpolate(c.t, [five, end(c)], [0, 1.2], clampOpt)} />,
      actors: null,
    };
  },
  // "I pulled the board. Stuck. Twelve nails. The five o'clock bell began."
  stuck: (c) => {
    const stuckT = c.at("stuck", 1.5);
    const twelve = c.at("twelve", 2.3);
    const bell = c.at("bell", 4.4);
    if (c.t < stuckT)
      return {
        cam: lerpCam({ x: 1030, y: gy(1.5), z: 1.5 }, { x: 1050, y: gy(1.6), z: 1.6 }, ease(c.t, 0, stuckT)),
        set: lane(c, { planks: 3, light: "eve", shake: 3 * Math.sin(c.t * 9), wind: 0.4 }),
        actors: pip(c, 940, { mood: "angry", rot: -9 * Math.min(1, c.t / 0.6), step: undefined }),
      };
    if (c.t < twelve - 0.1)
      return {
        cam: lerpCam({ x: 1060, y: gy(1.8), z: 1.8 }, { x: 1060, y: gy(1.9), z: 1.9 }, ease(c.t, stuckT, twelve)),
        set: lane(c, { planks: 3, light: "eve", wind: 0.4 }),
        shake: c.t < stuckT + 0.25 ? 6 : 0,
        actors: pip(c, 940, { mood: "shock" }),
      };
    if (c.t < bell - 0.1)
      return {
        cam: lerpCam({ x: HX, y: G - 170, z: 2.2 }, { x: HX, y: G - 170, z: 2.9 }, ease(c.t, twelve - 0.1, bell)),
        set: lane(c, { planks: 3, light: "eve", lit: (c.t - twelve) / 0.12, wind: 0.4 }),
        actors: null,
      };
    const ring = Math.sin(c.t * 9) * 22 * Math.exp(-(c.t - bell) * 0.3);
    return {
      cam: lerpCam({ x: 1200, y: 760, z: 1.3 }, { x: 1200, y: 900, z: 1.7 }, ease(c.t, bell - 0.1, end(c))),
      set: <Belfry frame={c.frame} h={5} m={0} swing={ring} />,
      shake: 4,
      actors: null,
    };
  },
  // "Dot handed me the jar. I dropped it in my mailbag, and ran."
  mailbag: (c) => {
    const handed = c.at("handed", 1.0);
    const dropped = c.at("dropped", 2.4);
    const ran = c.at("ran", 3.7);
    const give = ease(c.t, handed - 0.1, handed + 0.7);
    const into = ease(c.t, dropped - 0.1, dropped + 0.5);
    const running = c.t > ran - 0.1;
    const px = running ? 780 - 1500 * ease(c.t, ran - 0.1, end(c) + 0.6) : 780;
    const jarX = interpolate(give, [0, 1], [1010 - 110, 780 + 100]);
    const jarY = G - 100;
    return {
      cam: running ? lerpCam({ x: 640, y: gy(1.5), z: 1.5 }, { x: 0, y: gy(1.4), z: 1.4 }, ease(c.t, ran - 0.1, end(c) + 0.6)) : lerpCam({ x: 900, y: gy(1.8), z: 1.8 }, { x: 880, y: gy(2.0), z: 2.0 }, ease(c.t, 0, ran)),
      set: lane(c, { planks: 3, light: "eve", wind: 0.4 }),
      actors: (
        <>
          <Folk c={c} id="dot" x={1010} o={{ flip: true, mood: c.t < handed ? "sad" : "happy" }} />
          {pip(c, px, { mood: running ? "angry" : "sad", step: running ? c.frame / 5 : undefined, flip: running })}
          <Bag x={px} dir={running ? -1 : 1} torn jar={into} />
          {give < 1 || into === 0 ? null : null}
          {c.t < dropped - 0.1 && c.t > handed - 0.2 ? (
            <g transform={`translate(${jarX} ${jarY})`}>
              <Jar s={0.8} />
            </g>
          ) : null}
        </>
      ),
    };
  },
  // "Bo stood by his truck. "Post," I said."
  post: (c) => {
    const postT = c.at("post", 2.2);
    const px = interpolate(c.t, [0.4, postT - 0.2], [1180, 1500], clampOpt);
    const there = c.t > postT - 0.2;
    return {
      cam: lerpCam({ x: 1850, y: gy(1.2), z: 1.2 }, { x: 1830, y: gy(1.4), z: 1.4 }, ease(c.t, 0, end(c))),
      set: lane(c, { planks: 3, light: "eve", wind: 0.4 }),
      actors: (
        <>
          <Truck x={2300} frame={c.frame} go={0} />
          <Folk c={c} id="bo" x={1700} o={{ flip: true, mood: "sad" }} />
          {pip(c, px, { mood: there ? "happy" : "shock", step: there ? undefined : c.frame / 5, talk: c.t > postT - 0.1 })}
          <Bag x={px} torn jar={1} />
        </>
      ),
    };
  },
  // "He tipped the jar upside down. The jam didn't move."
  tip: (c) => {
    const tipped = c.at("tipped", 1.2);
    const move = c.at("move", 3.6);
    const rot = 180 * ease(c.t, tipped - 0.1, tipped + 0.7);
    return {
      cam: lerpCam({ x: 1590, y: gy(2.0) + 20, z: 2.0 }, { x: 1590, y: gy(2.4) + 40, z: 2.4 }, ease(c.t, 0, end(c))),
      set: lane(c, { planks: 3, light: "eve", wind: 0.4 }),
      actors: (
        <>
          <Folk c={c} id="bo" x={1700} o={{ flip: true, mood: c.t > move ? "shock" : "sad" }} />
          <g transform={`translate(1480 ${G - 150})`}>
            <Jar s={1.9} rot={rot} />
            <circle cx={-62} cy={-60} r={0} />
          </g>
          {[-1, 1].map((d) => (
            <circle key={d} cx={1480 + d * 66} cy={G - 150 - 50} r={30} fill="#8ecae6" stroke={INK} strokeWidth={6} />
          ))}
        </>
      ),
    };
  },
  // ""Not runny," said Bo."
  notrunny: (c) => ({
    cam: lerpCam({ x: 1700, y: pipFace(c) + 10, z: 3.0 }, { x: 1700, y: pipFace(c) + 10, z: 3.5 }, ease(c.t, 0, end(c))),
    set: lane(c, { planks: 3, light: "eve", wind: 0.4 }),
    actors: <Folk c={c} id="bo" x={1700} o={{ flip: true, mood: "happy", talk: c.t < c.dur, tear: c.t > 0.8 }} />,
  }),
  // "He walked up to Dot's door. Forty years. He knocked."
  knock: (c) => {
    const forty = c.at("forty", 2.0);
    const knocked = c.at("knocked", 3.1);
    const bx = interpolate(c.t, [0, forty - 0.2], [520, 1010], clampOpt);
    const walking = c.t < forty - 0.2;
    const hit = c.t > knocked - 0.05 ? Math.abs(Math.sin((c.t - knocked + 0.05) * 7)) * Math.exp(-(c.t - knocked) * 1.2) : 0;
    const raise = ease(c.t, forty, knocked - 0.1) * 0.9 + hit * 0.1;
    return {
      cam: c.t < forty ? lerpCam({ x: 900, y: gy(1.3), z: 1.3 }, { x: 1080, y: gy(1.6), z: 1.6 }, ease(c.t, 0, forty)) : lerpCam({ x: 1130, y: G - 330, z: 2.3 }, { x: 1170, y: G - 330, z: 2.7 }, ease(c.t, forty, end(c))),
      set: <Porch frame={c.frame} wall="#f7b7c8" sign="DOT" web />,
      actors: <Folk c={c} id="bo" x={bx} o={{ mood: "sad", step: walking ? c.frame / 8 : undefined, raise, jar: true }} />,
      shake: hit > 0.5 ? 3 : 0,
    };
  },
  // "It opened before he finished. "Eat it, then," said Dot."
  eat: (c) => {
    const opened = c.at("opened", 1.0);
    const eat = c.at("eat", 3.0);
    const open = ease(c.t, opened - 0.3, opened + 0.5);
    return {
      cam: lerpCam({ x: 1110, y: gy(1.5), z: 1.5 }, { x: 1110, y: gy(1.8), z: 1.8 }, ease(c.t, 0, end(c))),
      set: <Porch frame={c.frame} wall="#f7b7c8" sign="DOT" open={open} />,
      warm: open > 0.5,
      actors: (
        <>
          {open > 0.1 ? <Folk c={c} id="dot" x={1270} o={{ flip: true, mood: c.t > eat ? "smug" : "shock", talk: c.t > eat - 0.1 && c.t < c.dur, hold: "🥄" }} /> : null}
          <Folk c={c} id="bo" x={930} o={{ mood: "shock", jar: true, raise: c.t < opened ? 0.9 : 0.2 }} />
        </>
      ),
    };
  },
  // "The truck left at five. Without him."
  gone: (c) => {
    const tx = interpolate(c.t, [0.5, end(c)], [2300, -1000], clampOpt);
    return {
      cam: lerpCam({ x: 1230, y: gy(1.0), z: 1.0 }, { x: 1200, y: gy(1.15), z: 1.15 }, ease(c.t, 0, end(c))),
      set: lane(c, { planks: 3, light: "eve", wind: 0.6 }),
      actors: (
        <>
          {pip(c, 860, { mood: "sad", hold: "🔨" })}
          <Truck x={tx} frame={c.frame} go={1} />
        </>
      ),
    };
  },
  // "So I don't care how many letters it tears..." (runs into the first line)
  end: (c) => {
    const letters = c.at("letters", 2.2);
    const tears = c.at("tears", 3.0);
    const planks = 3 - interpolate(c.t, [0.1, 1.9], [0, 3], clampOpt);
    const px = interpolate(c.t, [0.1, tears - 0.3], [880, 1010], clampOpt);
    const p = (c.t - tears) / 0.9;
    return {
      cam: c.t < tears + 0.2 ? lerpCam({ x: 1050, y: gy(1.5), z: 1.5 }, { x: 1090, y: gy(1.7), z: 1.7 }, ease(c.t, 0, tears)) : lerpCam({ x: 1090, y: gy(1.7), z: 1.7 }, { x: HX, y: G - 130, z: 3.6 }, ease(c.t, tears + 0.2, end(c) + 0.8)),
      set: lane(c, { planks, light: "eve", jar: c.t > tears ? "full" : "none", wind: 1.2 }),
      actors: (
        <>
          {pip(c, px, { mood: c.t > tears ? "smug" : "happy", hold: c.t < letters ? "🔨" : undefined })}
          <Bag x={px} torn />
          {p > 0 && p < 1 ? <Envelope x={px + 130 + p * 40} y={G - 200 - Math.sin(p * Math.PI) * 140 + p * 150} rot={p * 200} /> : null}
        </>
      ),
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "rule", word: "nobody", sound: "swish", volume: 0.25 },
    { scene: "snag", word: "ripped", sound: "swish", volume: 0.5 },
    { scene: "snag", word: "bang", sound: "thud", volume: 0.9 },
    { scene: "quiet", word: "slammed", sound: "thud", volume: 0.7 },
    { scene: "quiet", word: "five", sound: "tick", volume: 0.5 },
    { scene: "runny", word: "runny", sound: "swish", volume: 0.3 },
    { scene: "jar", word: "left", sound: "pop", volume: 0.4 },
    { scene: "jar", word: "back", sound: "pop", volume: 0.4 },
    { scene: "minute", word: "minute", sound: "tick", volume: 0.6 },
    { scene: "truck", word: "rumbled", sound: "thud", volume: 0.25 },
    { scene: "stuck", word: "stuck", sound: "thud", volume: 0.6 },
    { scene: "stuck", word: "bell", sound: "ding", volume: 0.8 },
    { scene: "mailbag", word: "dropped", sound: "pop", volume: 0.4 },
    { scene: "tip", word: "tipped", sound: "swish", volume: 0.35 },
    { scene: "tip", word: "move", sound: "sparkle", volume: 0.4 },
    { scene: "knock", word: "knocked", sound: "thud", volume: 0.8 },
    { scene: "eat", word: "opened", sound: "swish", volume: 0.4 },
    { scene: "eat", word: "eat", sound: "sparkle", volume: 0.5 },
    { scene: "end", word: "so", sound: "pop", volume: 0.4 },
  ],
};
