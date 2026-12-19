import React from "react";
import { interpolate, random } from "remotion";
import { Bubble, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { GROUND } from "../sets";

// Places and props for "The Night Pump".
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const lin = (t: number, a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], clamp);

type Tone = "night" | "dawn" | "day";
const PUMPS = [380, 700, 1020, 1340];
const MAIN = PUMPS[3]; // Pip's pump, the one next to the ferry
const stand = (px: number) => px - 260; // where a pumper stands
const HULL_X = 1560;
const PANEL = { x: 1700, y: G - 215, w: 520, h: 240 };
const RED = 0.62; // the red line, as a share of the panel height
const waterY = (w: number) => PANEL.y + PANEL.h - w * PANEL.h;
const BOARD_X = 640;

// ------------------------------------------------------------ the places

const SkyBox: React.FC<{ tone: Tone; frame: number }> = ({ tone, frame }) => {
  const [a, b] = tone === "night" ? ["#10133a", "#2c3267"] : tone === "dawn" ? ["#3b4380", "#f0a47e"] : ["#8cc8f0", "#e6f3fb"];
  return (
    <g>
      <defs>
        <linearGradient id={`nsky-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-600} width={3400} height={G + 600} fill={`url(#nsky-${tone})`} />
      {tone !== "day"
        ? Array.from({ length: 50 }).map((_, i) => (
            <circle key={i} cx={random(`sx${i}`) * 2800 - 200} cy={random(`sy${i}`) * 700 - 200} r={3 + (i % 3)} fill="#fff" opacity={(tone === "night" ? 0.85 : 0.35) * (0.6 + 0.4 * Math.sin(frame / 12 + i))} />
          ))
        : null}
      {tone === "night" ? <circle cx={300} cy={120} r={90} fill="#fff6d0" stroke="#e8dca8" strokeWidth={6} /> : null}
    </g>
  );
};

const Roofs: React.FC<{ tone: Tone; lit?: number[]; litP?: number }> = ({ tone, lit = [], litP = 0 }) => (
  <g>
    {Array.from({ length: 11 }).map((_, i) => {
      const x = -150 + i * 260;
      const h = 360 + random(`h${i}`) * 220;
      const wall = tone === "night" ? ["#2a2a55", "#33336a", "#262650"][i % 3] : tone === "dawn" ? ["#5b4a7e", "#6a5a8c", "#514174"][i % 3] : ["#e8b48a", "#d9a37a", "#f0c49c"][i % 3];
      const roof = tone === "day" ? "#b5483a" : "#3c2f58";
      const isLit = lit.includes(i);
      return (
        <g key={i}>
          <rect x={x} y={G - 40 - h} width={240} height={h + 40} fill={wall} stroke={INK} strokeWidth={6} />
          <polygon points={`${x - 14},${G - 40 - h} ${x + 120},${G - 150 - h} ${x + 254},${G - 40 - h}`} fill={roof} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {[0, 1].map((r) => (
            <rect key={r} x={x + 84} y={G - 20 - h + r * 140} width={72} height={80} fill={tone === "day" ? "#fff6d9" : "#171a3e"} stroke={INK} strokeWidth={5} />
          ))}
          {isLit ? (
            <>
              <rect x={x + 84} y={G - 20 - h + 140} width={72} height={80} fill="#ffd27a" opacity={litP} stroke={INK} strokeWidth={5} />
              <circle cx={x + 120} cy={G - 20 - h + 180} r={120} fill="#ffd27a" opacity={0.2 * litP} />
              <rect x={x + 90} y={G - 150} width={60} height={110} fill="#6a4a2a" stroke={INK} strokeWidth={5} />
            </>
          ) : null}
        </g>
      );
    })}
  </g>
);

const QuayGround: React.FC<{ tone: Tone }> = ({ tone }) => (
  <g>
    <rect x={-400} y={G - 30} width={1960} height={900} fill={tone === "night" ? "#4a4666" : tone === "dawn" ? "#6d5f80" : "#c9b79c"} />
    {Array.from({ length: 30 }).map((_, i) => {
      const row = Math.floor(i / 10);
      return <ellipse key={i} cx={(i % 10) * 190 + (row % 2) * 95 - 100} cy={G + 40 + row * 90} rx={70 + row * 8} ry={20 + row * 4} fill={tone === "night" ? "#3d3a58" : tone === "dawn" ? "#5d5070" : "#b8a487"} />;
    })}
  </g>
);

// A cast-iron hand pump at px. a = handle angle in degrees (positive = the grip end goes down). flow 0..1 = water from the spout.
const Pump: React.FC<{ px: number; a: number; flow: number; frame: number }> = ({ px, a, flow, frame }) => {
  const pvx = px - 6;
  const pvy = G - 300;
  const rad = (a * Math.PI) / 180;
  const ex = pvx - 190 * Math.cos(rad);
  const ey = pvy + 190 * Math.sin(rad);
  return (
    <g>
      <rect x={px - 40} y={G - 330} width={80} height={330} rx={10} fill="#4d5a63" stroke={INK} strokeWidth={7} />
      <rect x={px - 52} y={G - 60} width={104} height={60} rx={8} fill="#3a444c" stroke={INK} strokeWidth={7} />
      <path d={`M${px + 40},${G - 250} h46 v26 h-20`} fill="#4d5a63" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {flow > 0 ? (
        <g>
          <path d={`M${px + 80},${G - 226} q40,10 46,${220 * flow}`} fill="none" stroke="#8fd0f6" strokeWidth={14} strokeLinecap="round" opacity={0.9} />
          {[0, 1, 2].map((k) => {
            const p = ((frame + k * 5) % 15) / 15;
            return <circle key={k} cx={px + 120 + p * 24} cy={G - 40 - p * 30} r={8 * flow} fill="#bfe6fa" opacity={1 - p} />;
          })}
        </g>
      ) : (
        <circle cx={px + 82} cy={G - 200 + ((frame % 40) / 40) * 40} r={7} fill="#8fd0f6" opacity={0.7} />
      )}
      <line x1={pvx} y1={pvy} x2={ex} y2={ey} stroke="#2d2a3a" strokeWidth={22} strokeLinecap="round" />
      <circle cx={ex} cy={ey} r={20} fill="#a8703a" stroke={INK} strokeWidth={6} />
      <circle cx={pvx} cy={pvy} r={16} fill="#c8d0d6" stroke={INK} strokeWidth={6} />
    </g>
  );
};

const NAMES = 40;
const Board: React.FC<{ chalk: number }> = ({ chalk }) => (
  <g transform={`translate(${BOARD_X} ${G - 500})`}>
    <rect x={-20} y={150} width={24} height={150} fill="#6a4a2a" stroke={INK} strokeWidth={5} />
    <rect x={340} y={150} width={24} height={150} fill="#6a4a2a" stroke={INK} strokeWidth={5} />
    <rect x={-60} y={-130} width={460} height={290} rx={14} fill="#2b3a33" stroke="#a8703a" strokeWidth={14} />
    <text x={170} y={-78} fontSize={44} fontWeight={900} textAnchor="middle" fill="#f4f1de" fontFamily="Montserrat">
      PUMP BOARD
    </text>
    {Array.from({ length: NAMES }).map((_, i) => {
      const cx = -30 + (i % 8) * 54;
      const cy = -40 + Math.floor(i / 8) * 40;
      return <path key={i} d={`M${cx},${cy} h${24 + random(`n${i}`) * 14} m-${20},12 h${14 + random(`m${i}`) * 12}`} stroke="#f4f1de" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.9} />;
    })}
    {chalk > 0 ? (
      <g>
        <path d="M-30,160 h1" stroke="#f4f1de" />
        <text x={340} y={138} fontSize={64} fontWeight={900} fill="#ffe66d" fontFamily="Montserrat" opacity={chalk} textAnchor="end">
          PIP
        </text>
      </g>
    ) : null}
  </g>
);

const Drip: React.FC<{ x: number; y: number; frame: number; seed: number }> = ({ x, y, frame, seed }) => {
  const p = ((frame + seed * 7) % 24) / 24;
  return <ellipse cx={x} cy={y + p * 40} rx={5} ry={9} fill="#8fd0f6" opacity={1 - p * 0.6} />;
};

// The ferry beside the quay, with a cut-away panel in her side: water level w (0..1) against the red line.
const Ferry: React.FC<{ w: number; frame: number; leak?: number; tilt?: number; wet?: boolean; flash?: boolean }> = ({ w, frame, leak = 1, tilt = 0, wet, flash }) => (
  <g transform={`rotate(${tilt} ${HULL_X + 400} ${G + 20})`}>
    <path d={`M${HULL_X},${G - 250} L${HULL_X + 900},${G - 250} L${HULL_X + 820},${G + 90} L${HULL_X + 80},${G + 90} Z`} fill="#2f8f9d" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={HULL_X + 30} y={G - 276} width={840} height={28} rx={8} fill="#f4f1de" stroke={INK} strokeWidth={7} />
    <rect x={HULL_X + 560} y={G - 520} width={220} height={250} rx={12} fill="#f4f1de" stroke={INK} strokeWidth={8} />
    <rect x={HULL_X + 590} y={G - 480} width={60} height={60} fill="#bfe3f2" stroke={INK} strokeWidth={5} />
    <rect x={HULL_X + 680} y={G - 480} width={60} height={60} fill="#bfe3f2" stroke={INK} strokeWidth={5} />
    <rect x={HULL_X + 640} y={G - 600} width={36} height={90} fill="#e63946" stroke={INK} strokeWidth={6} />
    <text x={HULL_X + 450} y={G - 190} fontSize={40} fontWeight={900} textAnchor="middle" fill="#f4f1de" fontFamily="Montserrat" opacity={0.0}>
      .
    </text>
    {/* the cut-away */}
    <rect x={PANEL.x - 14} y={PANEL.y - 14} width={PANEL.w + 28} height={PANEL.h + 28} rx={10} fill="#d9a37a" stroke={INK} strokeWidth={8} />
    <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} fill="#241d33" />
    {Array.from({ length: 6 }).map((_, i) => (
      <path key={i} d={`M${PANEL.x + i * 90 + 40},${PANEL.y} v${PANEL.h}`} stroke="#3a3050" strokeWidth={5} />
    ))}
    <rect x={PANEL.x} y={waterY(w)} width={PANEL.w} height={PANEL.y + PANEL.h - waterY(w)} fill="#4a9be0" opacity={0.92} />
    <path d={`M${PANEL.x},${waterY(w)} ${Array.from({ length: 9 }).map((_, i) => `q${29},${-9 + Math.sin(frame / 5 + i) * 8} ${58},0`).join(" ")}`} stroke="#bfe6fa" strokeWidth={6} fill="none" />
    <line x1={PANEL.x - 14} y1={waterY(RED)} x2={PANEL.x + PANEL.w + 14} y2={waterY(RED)} stroke={flash ? "#ff3b3b" : "#e63946"} strokeWidth={flash ? 14 : 9} strokeDasharray="22 12" />
    <rect x={PANEL.x + PANEL.w - 12} y={waterY(RED) - 52} width={12} height={52} fill="#e63946" />
    {leak > 0 ? [PANEL.x + 90, PANEL.x + 230, PANEL.x + 360].map((x, i) => <Drip key={i} x={x} y={PANEL.y + 10} frame={frame} seed={i} />) : null}
    {wet ? (
      <g>
        <rect x={HULL_X + 90} y={G - 240} width={380} height={40} fill="#ffd23f" opacity={0.85} />
        <path d={`M${HULL_X + 150},${G - 200} v60 M${HULL_X + 260},${G - 200} v90 M${HULL_X + 380},${G - 200} v46`} stroke="#ffd23f" strokeWidth={14} strokeLinecap="round" />
      </g>
    ) : null}
  </g>
);

const Harbor: React.FC<{ tone: Tone; frame: number; mud?: boolean }> = ({ tone, frame, mud }) => (
  <g>
    <rect x={HULL_X - 40} y={G - 40} width={1500} height={900} fill={mud ? "#6a5238" : tone === "day" ? "#6fb4e8" : tone === "night" ? "#1d3a78" : "#4a6fa8"} />
    {mud
      ? Array.from({ length: 10 }).map((_, i) => <ellipse key={i} cx={HULL_X + 80 + i * 150} cy={G + 20 + (i % 3) * 30} rx={60} ry={14} fill="#54402a" />)
      : Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d={`M${HULL_X + i * 120},${G - 10 + (i % 3) * 36} q30,-14 60,0 t60,0`} fill="none" stroke={tone === "night" ? "#4a7ac0" : "#bfe0f6"} strokeWidth={5} transform={`translate(${Math.sin(frame / 14 + i) * 10} 0)`} />
        ))}
  </g>
);

type QuayProps = { frame: number; tone?: Tone; w?: number; flow?: number; leak?: number; chalk?: number; handles?: number[]; mud?: boolean; wet?: boolean; flash?: boolean; clockM?: number };
const Quay: React.FC<QuayProps> = ({ frame, tone = "night", w = 0.4, flow = 0, leak = 1, chalk = 0, handles = [0, 0, 0, 0], mud, wet, flash }) => (
  <>
    <SkyBox tone={tone} frame={frame} />
    <Roofs tone={tone} />
    <QuayGround tone={tone} />
    <Harbor tone={tone} frame={frame} mud={mud} />
    <Ferry w={mud ? 0.1 : w} frame={frame} leak={mud ? 0 : leak} tilt={mud ? -5 : 0} wet={wet} flash={flash} />
    <Board chalk={chalk} />
    {PUMPS.map((px, i) => (
      <Pump key={i} px={px} a={handles[i]} flow={i === 3 ? flow : flow * 0.8} frame={frame} />
    ))}
    <rect x={-400} y={G - 20} width={10} height={10} fill="none" />
  </>
);

const Street: React.FC<{ frame: number; tone?: Tone; lit?: number[]; litP?: number }> = ({ frame, tone = "night", lit = [], litP = 1 }) => (
  <>
    <SkyBox tone={tone} frame={frame} />
    <Roofs tone={tone} lit={lit} litP={litP} />
    <rect x={-400} y={G - 30} width={3400} height={900} fill={tone === "night" ? "#4a4666" : "#6d5f80"} />
    {Array.from({ length: 36 }).map((_, i) => {
      const row = Math.floor(i / 12);
      return <ellipse key={i} cx={(i % 12) * 220 + (row % 2) * 110 - 100} cy={G + 40 + row * 90} rx={80} ry={22} fill="#3d3a58" />;
    })}
  </>
);

const Paper: React.FC = () => (
  <>
    <rect x={-400} y={-400} width={3400} height={2800} fill="#e8d6b0" />
    <rect x={-400} y={-400} width={3400} height={2800} fill="#c9a06a" opacity={0.2} />
  </>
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

const ClockClose: React.FC<{ frame: number; h: number; m: number; shake?: number }> = ({ frame, h, m, shake = 0 }) => (
  <>
    <rect x={-400} y={-400} width={3400} height={2800} fill="#2a2f5e" />
    <rect x={-400} y={-400} width={3400} height={2800} fill="#e9a07a" opacity={0.25} />
    <g transform={`translate(1200 980) rotate(${Math.sin(frame * 2.2) * shake})`}>
      <ClockFace r={420} h={h} m={m} />
    </g>
  </>
);

// Planks seen close: gaps (0..1) between them, with drips.
const Planks: React.FC<{ gap: number; frame: number; s?: number }> = ({ gap, frame, s = 1 }) => (
  <g transform={`scale(${s})`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <g key={i}>
        <rect x={-300} y={-300 + i * 120 + gap * 14 * i} width={600} height={112} rx={6} fill={i % 2 ? "#c9955a" : "#d9a56a"} stroke={INK} strokeWidth={8} />
        <path d={`M-260,${-250 + i * 120} h${200 + random(`p${i}`) * 100}`} stroke="#a8703a" strokeWidth={5} opacity={0.6} />
      </g>
    ))}
    {gap > 0.05
      ? [0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={-300} y={-190 + i * 120 + gap * 14 * (i + 1)} width={600} height={Math.max(2, gap * 14)} fill="#2a8fd0" />
            {[-180, 40, 220].map((x, k) => (
              <Drip key={k} x={x} y={-180 + i * 120 + gap * 14 * (i + 1)} frame={frame} seed={i * 3 + k} />
            ))}
          </g>
        ))
      : null}
  </g>
);

const HouseSold: React.FC<{ p: number }> = ({ p }) => (
  <g transform={`translate(1200 960) scale(${0.6 + 0.4 * p})`} opacity={Math.min(1, p * 3)}>
    <rect x={-200} y={-120} width={400} height={300} fill="#e8b48a" stroke={INK} strokeWidth={10} />
    <polygon points="-240,-120 0,-300 240,-120" fill="#b5483a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-50} y={20} width={100} height={160} fill="#6a4a2a" stroke={INK} strokeWidth={8} />
    <rect x={-170} y={-60} width={90} height={90} fill="#fff6d9" stroke={INK} strokeWidth={7} />
    <rect x={80} y={-60} width={90} height={90} fill="#fff6d9" stroke={INK} strokeWidth={7} />
    <g transform="translate(210 40) rotate(-6)">
      <rect x={-6} y={0} width={12} height={160} fill="#6a4a2a" stroke={INK} strokeWidth={5} />
      <rect x={-120} y={-70} width={240} height={110} rx={8} fill="#fffaf0" stroke={INK} strokeWidth={7} />
      <text x={0} y={5} fontSize={64} fontWeight={900} textAnchor="middle" fill="#e63946" fontFamily="Montserrat">
        SOLD
      </text>
    </g>
  </g>
);

const Moons: React.FC<{ n: number }> = ({ n }) => (
  <g>
    {[0, 1, 2].map((i) =>
      n > i ? (
        <g key={i} transform={`translate(${800 + i * 190} 260)`}>
          <circle r={70} fill="#fff6d0" stroke={INK} strokeWidth={7} />
          <circle cx={26} cy={-10} r={58} fill="#2c3267" />
        </g>
      ) : null,
    )}
  </g>
);

// ------------------------------------------------------------ the people

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });
const bob = (c: Ctx) => Math.abs(Math.sin(c.frame / 4)) * 9;
const swing = (c: Ctx, k = 0) => Math.sin(c.frame / 4 + k) * 16 + 4; // handle angle while pumping
const handlesAll = (c: Ctx, on: boolean[]) => [0, 1, 2, 3].map((i) => (on[i] ? swing(c, i * 1.3) : 4));
const pumper = (c: Ctx, id: string, px: number, o: WhoOptions = {}) => who(c, id, stand(px), { y: G - bob(c), flip: false, ...o });
const runner = (c: Ctx, id: string, x: number, o: WhoOptions = {}) => who(c, id, x, { step: c.frame / 3, flip: false, ...o });

const quay = (c: Ctx, p: Partial<QuayProps> = {}) => <Quay frame={c.frame} {...p} />;
const FRAME0 = { x: MAIN + 70, y: G - 260, z: 3.4 };

// ------------------------------------------------------------ the shots

const shots: Film["shots"] = {
  // "Nobody here may stop pumping the ferry. Yesterday, I stopped."
  rule: (c) => {
    const yes = c.at("yesterday", c.dur * 0.55);
    if (c.t < yes)
      return {
        cam: lerpCam(FRAME0, { x: 1000, y: G - 300, z: 1.1 }, ease(c.t, 0.4, yes - 0.1)),
        set: quay(c, { flow: 1, w: 0.4, handles: handlesAll(c, [true, true, true, true]) }),
        actors: (<>{pumper(c, "a", PUMPS[3], { mood: "smug" })}{pumper(c, "b", PUMPS[2], { mood: "smug" })}{pumper(c, "alf", PUMPS[1], { mood: "smug" })}{pumper(c, "aki", PUMPS[0], { mood: "smug" })}</>),
      };
    return {
      cam: lerpCam({ x: 900, y: pipFace(c), z: 2.4 }, { x: 900, y: pipFace(c), z: 2.9 }, ease(c.t, yes, end(c))),
      set: quay(c, { flow: 0, w: 0.5 }),
      actors: pip(c, 900, { mood: "shock", talk: c.t < c.dur, flip: false }),
    };
  },
  // "Forty names are chalked by the quay. All night, one pumps."
  board: (c) => {
    const night = c.at("night", c.dur * 0.6);
    if (c.t < night)
      return { cam: lerpCam({ x: BOARD_X + 170, y: G - 400, z: 2.6 }, { x: BOARD_X + 170, y: G - 400, z: 1.8 }, ease(c.t, 0, night)), set: quay(c), actors: null };
    return {
      cam: lerpCam({ x: 1100, y: G - 300, z: 1.6 }, { x: 1180, y: G - 300, z: 1.9 }, ease(c.t, night, end(c))),
      set: quay(c, { flow: 1, handles: handlesAll(c, [false, false, false, true]) }),
      actors: pumper(c, "a", MAIN, { mood: "sad" }),
    };
  },
  // "I'm Pip, the mailman. I know who's awake. I asked the baker why. "Less talking, Pip," he said. "More pumping.""
  pip: (c) => {
    const awake = c.at("awake", c.dur * 0.33);
    const less = c.at("less", c.dur * 0.62);
    const more = c.at("more", c.dur * 0.86);
    if (c.t >= c.dur)
      return { cam: lerpCam({ x: 900, y: pipFace(c), z: 3.0 }, { x: 900, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)), set: quay(c), actors: pip(c, 900, { mood: "happy", talk: true, flip: false }), shake: 5 };
    if (c.t < awake) {
      const x = lin(c.t, 0, awake, 500, 760);
      return { cam: lerpCam({ x: 780, y: G - 330, z: 1.8 }, { x: 860, y: G - 330, z: 2.1 }, ease(c.t, 0, awake)), set: quay(c), actors: pip(c, x, { mood: "smug", hold: "✉️", talk: true, flip: false, step: c.t < awake - 0.3 ? c.frame / 5 : undefined }) };
    }
    const swapped = c.t > more + 0.15;
    return {
      cam: lerpCam({ x: 1060, y: G - 330, z: 1.5 }, { x: 1120, y: G - 330, z: 1.65 }, ease(c.t, awake, end(c))),
      set: quay(c, { flow: 1, handles: handlesAll(c, [false, false, false, true]) }),
      actors: swapped ? (<>{pumper(c, "pip", MAIN, { mood: "sad", hat: "🧢" })}{baker(c, 700, { mood: "smug", flip: false, talk: false })}</>) : (<>{pip(c, 760, { mood: "happy", talk: c.t < less - 0.2, flip: false })}{baker(c, stand(MAIN), { mood: "angry", flip: false, talk: c.t > less - 0.1, y: G - bob(c) })}</>),
    };
  },
  // "My shift was four to six. I'd been up two nights. So I rested my head on the handle. Thunk."
  nod: (c) => {
    const nights = c.at("nights", c.dur * 0.38);
    const rested = c.at("rested", c.dur * 0.55);
    const thunk = c.at("thunk", c.dur * 0.88);
    if (c.t < nights)
      return { cam: lerpCam({ x: 1100, y: G - 320, z: 1.6 }, { x: 1100, y: G - 320, z: 1.9 }, ease(c.t, 0, nights)), set: quay(c, { flow: 1, handles: handlesAll(c, [false, false, false, true]) }), actors: pumper(c, "pip", MAIN, { mood: "happy", hat: "🧢", talk: true }) };
    if (c.t < thunk) {
      const slow = 1 - ease(c.t, nights, thunk) * 0.8;
      return { cam: lerpCam({ x: 1110, y: pipFace(c), z: 2.6 }, { x: 1110, y: pipFace(c), z: 3.1 }, ease(c.t, nights, thunk)), set: quay(c, { flow: slow, handles: [4, 4, 4, Math.sin(c.frame / 8) * 10 * slow + 6] }), actors: pip(c, stand(MAIN), { mood: "sad", flip: false, talk: c.t < rested + 0.8, rot: 2 + ease(c.t, rested, thunk) * 8, y: G - bob(c) * slow }) };
    }
    return { cam: { x: 1130, y: pipFace(c), z: 3.1 }, set: quay(c, { flow: 0, handles: [4, 4, 4, 22] }), actors: pip(c, stand(MAIN), { mood: "sad", flip: false, rot: 12 }), shake: c.t < thunk + 0.3 ? 8 : 0 };
  },
  // "The pump stopped. Below, the water kept climbing."
  quiet: (c) => {
    const stopped = c.at("stopped", c.dur * 0.35);
    const below = c.at("below", c.dur * 0.5);
    if (c.t < below)
      return { cam: lerpCam({ x: MAIN - 120, y: G - 280, z: 2.2 }, { x: MAIN - 150, y: G - 280, z: 2.5 }, ease(c.t, 0, below)), set: quay(c, { flow: c.t < stopped ? 0.8 * (1 - ease(c.t, 0, stopped)) : 0, handles: [4, 4, 4, 22] }), actors: pip(c, stand(MAIN), { mood: "sad", flip: false, rot: 12 }) };
    const w = lin(c.t, below, end(c), 0.38, 0.6);
    return { cam: lerpCam({ x: PANEL.x + 250, y: G - 120, z: 1.4 }, { x: PANEL.x + 250, y: G - 120, z: 1.6 }, ease(c.t, below, end(c))), set: quay(c, { w, flow: 0, handles: [4, 4, 4, 22] }), actors: null };
  },
  // "I woke at five. The water was past the red line. The bell rings at six."
  wake: (c) => {
    const five = c.at("five", c.dur * 0.2);
    const bell = c.at("bell", c.dur * 0.78);
    if (c.t < five)
      return { cam: { x: 1130, y: pipFace(c), z: 3.1 }, set: quay(c, { tone: "dawn", flow: 0, handles: [4, 4, 4, 22] }), actors: pip(c, stand(MAIN), { mood: "shock", flip: false, rot: 12 * (1 - ease(c.t, 0, 0.3)) }), shake: 6 };
    if (c.t < bell - 0.1)
      return { cam: lerpCam({ x: PANEL.x + 250, y: G - 120, z: 1.5 }, { x: PANEL.x + 250, y: G - 120, z: 1.65 }, ease(c.t, five, bell)), set: quay(c, { tone: "dawn", w: 0.72, flow: 0, flash: Math.floor(c.frame / 6) % 2 === 0, handles: [4, 4, 4, 22] }), actors: null };
    return { cam: lerpCam({ x: 1200, y: 980, z: 1.0 }, { x: 1200, y: 980, z: 1.08 }, ease(c.t, bell, end(c))), set: <ClockClose frame={c.frame} h={5} m={2} shake={1.2} />, actors: null, shake: 2 };
  },
  // "Captain Ines stared at the line. "I sold my house for her," she whispered."
  ines: (c) => {
    const house = c.at("house", c.dur * 0.7);
    if (c.t < house - 0.2)
      return { cam: lerpCam({ x: 1350, y: pipFace(c) + 10, z: 2.0 }, { x: 1360, y: pipFace(c) + 10, z: 2.5 }, ease(c.t, 0, house)), set: quay(c, { tone: "dawn", w: 0.74, flow: 0 }), actors: who(c, "ines", 1400, { mood: "shock", flip: false, talk: c.t > 1.2, s: 1.6 }) };
    return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 960, z: 1.12 }, ease(c.t, house - 0.2, end(c))), set: <Paper />, actors: null, fx: <HouseSold p={ease(c.t, house - 0.2, house + 0.5)} /> };
  },
  // "Forty years ago, Yapton built a ferry. New planks are dry. Dry planks leak."
  built: (c) => {
    const built = c.at("built", c.dur * 0.3);
    const dry = c.at("dry", c.dur * 0.55);
    const leak = c.at("leak", c.dur * 0.9);
    if (c.t < dry - 0.1)
      return { cam: lerpCam({ x: 1300, y: G - 300, z: 0.95 }, { x: 1700, y: G - 300, z: 1.2 }, ease(c.t, 0, dry)), set: quay(c, { tone: "day", w: 0.05, flow: 0, leak: 0, wet: c.t < built + 0.5 }), actors: <>{who(c, "a", 900, { mood: "happy", flip: false })}{who(c, "b", 1050, { mood: "happy", flip: false })}</>, sepia: true };
    return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 960, z: 1.1 }, ease(c.t, dry - 0.1, end(c))), set: <Paper />, actors: null, fx: <g transform="translate(1200 960)"><Planks gap={ease(c.t, dry - 0.1, leak) * 0.9} frame={c.frame} s={1.5} /></g>, sepia: true };
  },
  // "For three nights, the town pumped. On the third, the pumper slept."
  third: (c) => {
    const nights = c.at("nights", c.dur * 0.25);
    const third = c.at("third", c.dur * 0.62);
    const slept = c.at("slept", c.dur * 0.9);
    const n = c.t < c.at("three", 0.4) ? 0 : c.t < nights + 0.3 ? 1 : c.t < third ? 2 : 3;
    if (c.t < third - 0.1)
      return {
        cam: lerpCam({ x: 1000, y: G - 380, z: 0.95 }, { x: 1100, y: G - 360, z: 1.05 }, ease(c.t, 0, third)),
        set: quay(c, { flow: 1, w: 0.3, handles: handlesAll(c, [true, true, true, true]) }),
        actors: (<>{pumper(c, "a", PUMPS[3])}{pumper(c, "b", PUMPS[2])}{pumper(c, "alf", PUMPS[1])}{baker(c, stand(PUMPS[0]), { y: G - bob(c), flip: false })}</>),
        fx: <Moons n={n} />,
        sepia: true,
      };
    const slump = ease(c.t, slept - 0.4, slept + 0.2);
    return { cam: lerpCam({ x: 1040, y: G - 300, z: 1.8 }, { x: 1040, y: G - 300, z: 2.2 }, ease(c.t, third, end(c))), set: quay(c, { flow: 1 - slump, handles: [4, 4, 4, lin(c.t, slept - 0.4, slept + 0.2, 4, 22)] }), actors: who(c, "a", stand(MAIN), { mood: "sad", flip: false, rot: slump * 12 }), fx: <Moons n={3} />, sepia: true };
  },
  // "By morning, she sat in the mud, paint still wet."
  mud: (c) => {
    const paint = c.at("paint", c.dur * 0.72);
    if (c.t < paint - 0.1)
      return { cam: lerpCam({ x: 1500, y: G - 250, z: 0.95 }, { x: 1700, y: G - 260, z: 1.2 }, ease(c.t, 0, paint)), set: quay(c, { tone: "dawn", mud: true, flow: 0, wet: true }), actors: null, sepia: true };
    return { cam: lerpCam({ x: HULL_X + 300, y: G - 190, z: 1.9 }, { x: HULL_X + 300, y: G - 190, z: 2.3 }, ease(c.t, paint - 0.1, end(c))), set: quay(c, { tone: "dawn", mud: true, flow: 0, wet: true }), actors: null, sepia: true };
  },
  // "Three pumps stood empty. I shouted at the dark windows. Nobody woke."
  shout: (c) => {
    const shouted = c.at("shouted", c.dur * 0.32);
    const nobody = c.at("nobody", c.dur * 0.76);
    if (c.t < shouted - 0.1)
      return { cam: lerpCam({ x: 700, y: G - 300, z: 1.1 }, { x: 1000, y: G - 300, z: 1.25 }, ease(c.t, 0, shouted)), set: quay(c, { tone: "dawn", w: 0.8, flow: 0, handles: [4, 4, 4, 22] }), actors: pip(c, stand(MAIN), { mood: "shock", flip: false }) };
    if (c.t < nobody)
      return { cam: lerpCam({ x: 700, y: pipFace(c), z: 1.5 }, { x: 640, y: pipFace(c), z: 1.3 }, ease(c.t, shouted, nobody)), set: <Street frame={c.frame} tone="dawn" />, actors: pip(c, 800, { mood: "angry", flip: true, talk: true, step: undefined }), fx: <Bubble x={560} y={G - 600} p={Math.min(1, (c.t - shouted) * 4)} text="HEY!" /> };
    return { cam: lerpCam({ x: 700, y: G - 420, z: 0.95 }, { x: 900, y: G - 420, z: 0.9 }, ease(c.t, nobody, end(c))), set: <Street frame={c.frame} tone="dawn" />, actors: pip(c, 1300, { mood: "sad", flip: true }) };
  },
  // "Then I stopped. Forty doors was too many. I only needed four."
  know: (c) => {
    const forty = c.at("forty", c.dur * 0.3);
    const four = c.at("four", c.dur * 0.78);
    if (c.t < forty)
      return { cam: lerpCam({ x: 1200, y: pipFace(c), z: 2.4 }, { x: 1200, y: pipFace(c), z: 2.9 }, ease(c.t, 0, forty)), set: <Street frame={c.frame} tone="dawn" />, actors: pip(c, 1200, { mood: "sad", flip: false, talk: true }) };
    const litP = ease(c.t, four, four + 0.5);
    return { cam: lerpCam({ x: 1200, y: G - 380, z: 0.8 }, { x: 1200, y: G - 380, z: 0.95 }, ease(c.t, forty, end(c))), set: <Street frame={c.frame} tone="night" lit={[1, 4, 6, 8]} litP={litP} />, actors: null };
  },
  // "I know who's awake. Alf, the milkman. The fishermen. Mrs. Aki, and her baby."
  doors: (c) => {
    const alf = c.at("alf", c.dur * 0.26);
    const fishermen = c.at("fishermen", c.dur * 0.52);
    const aki = c.at("aki", c.dur * 0.7);
    const door = (i: number) => -150 + i * 260 + 120;
    if (c.t < alf - 0.1)
      return { cam: lerpCam({ x: 1200, y: pipFace(c), z: 2.4 }, { x: 1200, y: pipFace(c), z: 2.9 }, ease(c.t, 0, alf)), set: <Street frame={c.frame} tone="night" lit={[1, 4, 6, 8]} />, actors: pip(c, 1200, { mood: "smug", flip: false, talk: true }) };
    if (c.t < fishermen - 0.1)
      return { cam: lerpCam({ x: door(1), y: G - 330, z: 1.8 }, { x: door(1), y: G - 330, z: 2.1 }, ease(c.t, alf, fishermen)), set: <Street frame={c.frame} tone="night" lit={[1, 4, 6, 8]} />, actors: who(c, "alf", door(1), { mood: "happy", hold: "🥛", flip: false, s: 1.5 }) };
    if (c.t < aki - 0.1)
      return { cam: lerpCam({ x: door(4), y: G - 330, z: 1.8 }, { x: door(4), y: G - 330, z: 2.1 }, ease(c.t, fishermen, aki)), set: <Street frame={c.frame} tone="night" lit={[1, 4, 6, 8]} />, actors: (<>{who(c, "fish", door(4) - 80, { mood: "happy", hold: "🎣", flip: false })}{who(c, "b", door(4) + 150, { mood: "happy", flip: true })}</>) };
    return { cam: lerpCam({ x: door(6), y: G - 330, z: 1.8 }, { x: door(6), y: G - 330, z: 2.1 }, ease(c.t, aki, end(c))), set: <Street frame={c.frame} tone="night" lit={[1, 4, 6, 8]} />, actors: who(c, "aki", door(6), { mood: "happy", hold: "👶", flip: false }) };
  },
  // "They ran out in slippers. Four handles. The water began to fall."
  run: (c) => {
    const four = c.at("four", c.dur * 0.42);
    const water = c.at("water", c.dur * 0.76);
    if (c.t < four)
      return { cam: lerpCam({ x: 300, y: G - 300, z: 1.2 }, { x: 900, y: G - 300, z: 1.0 }, ease(c.t, 0, four)), set: quay(c, { tone: "dawn", w: 0.85, flow: 0, handles: [4, 4, 4, 4] }), actors: (<>{runner(c, "aki", lin(c.t, 0, four, -200, 300), { hold: "👶" })}{runner(c, "alf", lin(c.t, 0, four, -420, 620), {})}{runner(c, "fish", lin(c.t, 0, four, -640, 940), {})}{pip(c, lin(c.t, 0, four, 900, 1080), { step: c.frame / 3, flip: false })}</>) };
    if (c.t < water)
      return { cam: lerpCam({ x: 760, y: G - 320, z: 0.95 }, { x: 900, y: G - 320, z: 1.05 }, ease(c.t, four, water)), set: quay(c, { tone: "dawn", w: 0.85, flow: 1, handles: handlesAll(c, [true, true, true, true]) }), actors: (<>{pumper(c, "aki", PUMPS[0], { mood: "angry" })}{pumper(c, "alf", PUMPS[1], { mood: "angry" })}{pumper(c, "fish", PUMPS[2], { mood: "angry" })}{pumper(c, "pip", MAIN, { mood: "angry", hat: "🧢" })}</>) };
    const w = lin(c.t, water, end(c), 0.85, 0.75);
    return { cam: { x: PANEL.x + 250, y: G - 120, z: 1.5 }, set: quay(c, { tone: "dawn", w, flow: 1, handles: handlesAll(c, [true, true, true, true]) }), actors: null };
  },
  // "Five to six. The red line climbed out of the water."
  line: (c) => {
    const red = c.at("red", c.dur * 0.45);
    if (c.t < red - 0.1)
      return { cam: lerpCam({ x: 1200, y: 980, z: 1.0 }, { x: 1200, y: 980, z: 1.1 }, ease(c.t, 0, red)), set: <ClockClose frame={c.frame} h={5} m={55} shake={1.5} />, actors: null, shake: 2 };
    const w = lin(c.t, red, end(c), 0.68, 0.5);
    return { cam: lerpCam({ x: PANEL.x + 250, y: G - 120, z: 1.5 }, { x: PANEL.x + 250, y: G - 120, z: 1.7 }, ease(c.t, red, end(c))), set: quay(c, { tone: "dawn", w, flow: 1, handles: handlesAll(c, [true, true, true, true]) }), actors: null };
  },
  // "The planks drank. The leaks closed. Ines laid a hand on the hull."
  drink: (c) => {
    const leaks = c.at("leaks", c.dur * 0.35);
    const ines = c.at("ines", c.dur * 0.65);
    if (c.t < ines - 0.1)
      return { cam: lerpCam({ x: 1200, y: 960, z: 1.0 }, { x: 1200, y: 960, z: 1.1 }, ease(c.t, 0, ines)), set: <Paper />, actors: null, fx: <g transform="translate(1200 960)"><Planks gap={0.9 * (1 - ease(c.t, 0.1, leaks + 0.6))} frame={c.frame} s={1.5} /></g> };
    return { cam: lerpCam({ x: HULL_X + 40, y: pipFace(c) + 10, z: 2.0 }, { x: HULL_X + 40, y: pipFace(c) + 10, z: 2.4 }, ease(c.t, ines - 0.1, end(c))), set: quay(c, { tone: "day", w: 0.2, flow: 0, leak: 0 }), actors: who(c, "ines", HULL_X - 90, { mood: "happy", flip: false, hold: "🤚", s: 1.6 }) };
  },
  // "Ines chalked a forty-first name. The baker handed me the handle. "Less talking, Pip. More pumping.""
  chalk: (c) => {
    const baker2 = c.at("baker", c.dur * 0.34);
    const less = c.at("less", c.dur * 0.68);
    if (c.t < baker2 - 0.1)
      return { cam: lerpCam({ x: BOARD_X + 170, y: G - 400, z: 2.0 }, { x: BOARD_X + 170, y: G - 400, z: 2.5 }, ease(c.t, 0, baker2)), set: quay(c, { tone: "day", chalk: ease(c.t, 0.4, 1.4) }), actors: who(c, "ines", BOARD_X + 120, { mood: "happy", flip: false, hold: "✏️", s: 1.5 }) };
    return {
      cam: lerpCam({ x: 1020, y: G - 330, z: 1.6 }, { x: 1020, y: G - 330, z: 1.85 }, ease(c.t, baker2, end(c))),
      set: quay(c, { tone: "day", chalk: 1, flow: 1, handles: handlesAll(c, [false, false, false, c.t > less + 0.6]) }),
      actors: (<>{baker(c, 850, { mood: "smug", flip: false, talk: c.t > less - 0.2, hold: c.t < less ? "✋" : undefined })}{pip(c, 1190, { mood: "happy", flip: true, talk: false })}</>),
    };
  },
  // "So now the whole town knows, and that is why..." (loops to the first line)
  end: (c) => {
    const why = c.at("why", c.dur * 0.8);
    return {
      cam: lerpCam({ x: 1000, y: G - 300, z: 1.0 }, FRAME0, ease(c.t, why - 0.8, end(c) + 0.2)),
      set: quay(c, { tone: "night", flow: 1, handles: handlesAll(c, [true, true, true, true]) }),
      actors: (<>{pumper(c, "a", PUMPS[3], { mood: "smug" })}{pumper(c, "b", PUMPS[2], { mood: "smug" })}{pumper(c, "alf", PUMPS[1], { mood: "smug" })}{pumper(c, "aki", PUMPS[0], { mood: "smug" })}</>),
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "rule", word: "yesterday", sound: "swish", volume: 0.3 },
    { scene: "nod", word: "thunk", sound: "thud", volume: 0.7 },
    { scene: "quiet", word: "stopped", sound: "slideDown", volume: 0.4 },
    { scene: "wake", word: "five", sound: "ding", volume: 0.5 },
    { scene: "wake", word: "bell", sound: "tick", volume: 0.5 },
    { scene: "ines", word: "house", sound: "pop", volume: 0.4 },
    { scene: "third", word: "slept", sound: "thud", volume: 0.5 },
    { scene: "shout", word: "shouted", sound: "whoosh", volume: 0.4 },
    { scene: "know", word: "four", sound: "ding", volume: 0.5 },
    { scene: "run", word: "four", sound: "whoosh", volume: 0.4 },
    { scene: "line", word: "five", sound: "tick", volume: 0.5 },
    { scene: "drink", word: "drank", sound: "pop", volume: 0.4 },
    { scene: "chalk", word: "chalked", sound: "mouseClick", volume: 0.5 },
  ],
};
