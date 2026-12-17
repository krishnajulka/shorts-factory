import React from "react";
import { interpolate, random } from "remotion";
import { Bubble, Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { GROUND, Sky } from "../sets";

// Places and props for "The Bridge Where Nobody Marches".
const INK = "#15121c";
const G = GROUND;
const LX = 520; // left end of Rope Bridge
const RX = 1880; // right end
const SPAN = RX - LX;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;

// Where the deck is at world x. amp 0 = calm; 1 = swinging wildly.
const deckY = (x: number, frame: number, amp: number, torn = 0) => {
  const u = Math.min(1, Math.max(0, (x - LX) / SPAN));
  const sag = 46 * Math.sin(Math.PI * u);
  const sway = amp * (Math.sin(Math.PI * u) * Math.sin(frame * 0.36) * 64 + Math.sin(2 * Math.PI * u) * Math.sin(frame * 0.51 + 1) * 26);
  const fall = torn > 0 && u > 0.45 ? torn * torn * (380 + (u - 0.45) * 1300) : 0;
  return G + sag - sway + fall;
};

// ------------------------------------------------------------ the place

const Cottage: React.FC<{ x: number; w?: number; h?: number; wall: string; roof: string }> = ({ x, w = 230, h = 260, wall, roof }) => (
  <g>
    <rect x={x} y={G - h} width={w} height={h} fill={wall} stroke={INK} strokeWidth={7} />
    <polygon points={`${x - 20},${G - h} ${x + w / 2},${G - h - 120} ${x + w + 20},${G - h}`} fill={roof} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={x + w / 2 - 28} y={G - 150} width={56} height={150} fill="#6b3f26" stroke={INK} strokeWidth={5} />
    <rect x={x + 26} y={G - h + 60} width={50} height={56} fill="#ffe9a8" stroke={INK} strokeWidth={5} />
    <rect x={x + w - 76} y={G - h + 60} width={50} height={56} fill="#ffe9a8" stroke={INK} strokeWidth={5} />
  </g>
);

const School: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <rect x={2000} y={G - 330} width={380} height={330} fill="#c8453a" stroke={INK} strokeWidth={8} />
    <polygon points={`1980,${G - 330} 2190,${G - 460} 2400,${G - 330}`} fill="#7a2f2a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={2150} y={G - 640} width={80} height={190} fill="#d8b98a" stroke={INK} strokeWidth={7} />
    <polygon points={`2136,${G - 640} 2190,${G - 720} 2244,${G - 640}`} fill="#7a2f2a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d={`M2170,${G - 560} q20,40 40,0 z`} fill="#e0b23e" stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(frame / 20) * 4} 2190 ${G - 590})`} />
    <rect x={2160} y={G - 190} width={64} height={190} fill="#4a2c1d" stroke={INK} strokeWidth={5} />
    {[0, 1].map((k) => <rect key={k} x={2030 + k * 270} y={G - 270} width={56} height={64} fill="#ffe9a8" stroke={INK} strokeWidth={5} />)}
  </g>
);

const Tree: React.FC<{ x: number; s?: number; col?: string }> = ({ x, s = 1, col = "#5da35a" }) => (
  <g transform={`translate(${x} ${G}) scale(${s})`}>
    <rect x={-20} y={-300} width={40} height={300} fill="#6b4423" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-370} r={130} fill={col} stroke={INK} strokeWidth={7} />
    <circle cx={-90} cy={-310} r={90} fill={col} stroke={INK} strokeWidth={7} />
    <circle cx={90} cy={-310} r={90} fill={col} stroke={INK} strokeWidth={7} />
  </g>
);

// The gate at the bridge's left end, with the sign.
const Gate: React.FC = () => (
  <g>
    {[LX - 60, LX + 60].map((x) => <rect key={x} x={x - 22} y={G - 560} width={44} height={560} fill="#7a4a2a" stroke={INK} strokeWidth={6} />)}
    <rect x={LX - 100} y={G - 600} width={240} height={46} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
    <g transform={`translate(${LX} ${G - 520})`}>
      <line x1={-70} y1={-10} x2={-70} y2={26} stroke={INK} strokeWidth={5} />
      <line x1={70} y1={-10} x2={70} y2={26} stroke={INK} strokeWidth={5} />
      <rect x={-110} y={22} width={220} height={96} rx={10} fill="#fbeec1" stroke={INK} strokeWidth={6} />
      <text x={0} y={60} fontSize={30} fontWeight={900} textAnchor="middle" fill="#7a1f1f" fontFamily="Montserrat">ROPE BRIDGE</text>
      <text x={0} y={100} fontSize={36} fontWeight={900} textAnchor="middle" fill="#2d2a3a" fontFamily="Montserrat">BREAK STEP</text>
    </g>
  </g>
);

const Hut: React.FC = () => (
  <g>
    <rect x={190} y={G - 300} width={190} height={300} fill="#d9b88a" stroke={INK} strokeWidth={7} />
    <polygon points={`168,${G - 300} 285,${G - 390} 402,${G - 300}`} fill="#3d6fa8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={225} y={G - 250} width={120} height={90} fill="#bfe3f2" stroke={INK} strokeWidth={6} />
    <text x={285} y={G - 195} fontSize={28} fontWeight={900} textAnchor="middle" fill="#2d2a3a" fontFamily="Montserrat">TOLL</text>
  </g>
);

type BridgeProps = {
  frame: number;
  mood?: "day" | "dusk";
  amp?: number;
  torn?: number;
  snow?: number;
  back?: React.ReactNode;
};
const BridgeScene: React.FC<BridgeProps> = ({ frame, mood = "day", amp = 0, torn = 0, snow = 0, back }) => {
  const dusk = mood === "dusk";
  const N = 40;
  const pts = Array.from({ length: N + 1 }).map((_, i) => {
    const x = LX + (SPAN * i) / N;
    const u = i / N;
    return { x, u, y: deckY(x, frame, amp, torn), gone: torn > 0 && u > 0.45 };
  });
  const stub = pts.filter((p) => !p.gone);
  const line = (arr: { x: number; y: number }[], dy = 0) => arr.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y + dy}`).join(" ");
  const railDy = -250;
  return (
    <>
      <Sky mood={mood} frame={frame} />
      <path d={`M-400,${G - 200} Q300,${G - 760} 900,${G - 420} T2000,${G - 520} T2900,${G - 360} V${G} H-400 Z`} fill={dusk ? "#5c4b86" : "#a9cfe0"} />
      <path d={`M-400,${G - 120} Q500,${G - 520} 1200,${G - 260} T2900,${G - 300} V${G} H-400 Z`} fill={dusk ? "#4a3b74" : "#8fc47a"} />
      <rect x={LX - 10} y={G - 12} width={SPAN + 20} height={300} fill={dusk ? "#8a6aa8" : "#cfe6f2"} />
      <path d={`M${LX},${G + 290} Q${LX + 380},${G + 20} ${LX + 760},${G + 170} T${RX},${G + 110} V${G + 290} Z`} fill={dusk ? "#5c4b86" : "#a9cfe0"} />
      <path d={`M${LX},${G + 290} Q${LX + 300},${G + 130} ${LX + 700},${G + 220} T${RX},${G + 190} V${G + 290} Z`} fill={dusk ? "#4a3b74" : "#8fc47a"} />
      {/* left bank */}
      <rect x={-400} y={G - 6} width={LX + 400} height={1500} fill="#8a6a45" stroke={INK} strokeWidth={6} />
      <rect x={-400} y={G - 10} width={LX + 400} height={48} fill={dusk ? "#4f7a5a" : "#7bb662"} />
      <rect x={RX} y={G - 6} width={1000} height={1500} fill="#8a6a45" stroke={INK} strokeWidth={6} />
      <rect x={RX} y={G - 10} width={1000} height={48} fill={dusk ? "#4f7a5a" : "#7bb662"} />
      <Tree x={-60} s={1.1} />
      <Cottage x={10} wall="#f2c6a0" roof="#b5483a" w={170} h={230} />
      <Hut />
      <Tree x={2640} s={1.2} col="#6aa860" />
      <School frame={frame} />
      <Gate />
      {back}
      {/* deck */}
      {torn > 0 ? (
        <>
          {pts.filter((p) => p.gone).map((p, i) => (
            <rect key={i} x={p.x - 42} y={p.y - 12} width={84} height={24} fill="#8a5a2b" stroke={INK} strokeWidth={5} transform={`rotate(${(i % 2 ? 1 : -1) * torn * (30 + (i % 5) * 18)} ${p.x} ${p.y})`} />
          ))}
          {[RX - 14, RX + 14].map((x) => <line key={x} x1={x} y1={G - 250} x2={x} y2={G + 20 + torn * 560} stroke="#d9b87a" strokeWidth={8} />)}
          {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={RX - 40} y={G + 30 + i * 70} width={80} height={18} fill="#8a5a2b" stroke={INK} strokeWidth={4} opacity={i * 70 < torn * 560 ? 1 : 0} />)}
          {[0, 1, 2].map((k) => <path key={k} d={`M${stub[stub.length - 1].x},${stub[stub.length - 1].y} q${14 + k * 10},${40 + k * 16} ${4 + k * 10},${90 + k * 26}`} fill="none" stroke="#d9b87a" strokeWidth={6} />)}
        </>
      ) : null}
      <path d={line(stub)} fill="none" stroke={INK} strokeWidth={42} strokeLinecap="round" strokeLinejoin="round" />
      <path d={line(stub)} fill="none" stroke="#9a6a38" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
      {stub.filter((_, i) => i % 2 === 0).map((p, i) => <line key={i} x1={p.x} y1={p.y - 14} x2={p.x} y2={p.y + 14} stroke={INK} strokeWidth={4} opacity={0.6} />)}
      {/* rope rails */}
      {stub.filter((_, i) => i % 3 === 0).map((p, i) => <line key={i} x1={p.x} y1={p.y} x2={p.x} y2={p.y + railDy} stroke="#d9b87a" strokeWidth={5} opacity={0.9} />)}
      <path d={line(stub, railDy)} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
      <path d={line(stub, railDy)} fill="none" stroke="#e8cf94" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <path d={line(stub, railDy + 110)} fill="none" stroke="#e8cf94" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      {/* far post */}
      <rect x={RX - 30} y={G - 420} width={60} height={420} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
      {/* river */}
      <g>
        <rect x={LX - 6} y={G + 270} width={SPAN + 12} height={1400} fill={dusk ? "#2f4f8a" : "#3d8fd1"} opacity={0.93} />
        {Array.from({ length: 14 }).map((_, i) => {
          const x = LX + ((i * 150 + frame * (1 + (i % 3) * 0.6)) % (SPAN - 120));
          return <path key={i} d={`M${x},${G + 330 + (i % 5) * 80} q40,-26 80,0 t80,0`} fill="none" stroke="#bfe6ff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />;
        })}
      </g>
      {snow > 0 ? (
        <>
          <rect x={-400} y={G - 12} width={LX + 400} height={22} fill="#f4faff" />
          <rect x={RX} y={G - 12} width={1000} height={22} fill="#f4faff" />
          <rect x={-400} y={-400} width={3400} height={2400} fill="#bcd0f0" opacity={0.16 * snow} />
          {Array.from({ length: 46 }).map((_, i) => (
            <circle key={i} cx={random(`sx${i}`) * 2800 - 300 + Math.sin(frame / 20 + i) * 30} cy={((random(`sy${i}`) * 2200 + frame * (4 + (i % 4))) % 2200) - 300} r={5 + (i % 3) * 3} fill="#fff" opacity={0.9 * snow} />
          ))}
        </>
      ) : null}
    </>
  );
};

const bridge = (c: Ctx, p: Partial<BridgeProps> = {}) => <BridgeScene frame={c.frame} {...p} />;

// ------------------------------------------------------------ people on the bridge

const WALKERS = ["a", "b", "c", "d", "e", "f", "a", "b", "c"];
// Everyday crowd: each crosses in a gait of their own. kind 0 hops, 1 shuffles, 2 skips.
const crowd = (c: Ctx, n = 8, amp = 0) =>
  WALKERS.slice(0, n).map((id, i) => {
    const dir = i % 2 === 0 ? 1 : -1;
    const v = 1.5 + ((i * 0.37) % 1.1);
    const base = (i * 397 + c.frame * v) % (SPAN + 500);
    const x = dir > 0 ? LX - 250 + base : RX + 250 - base;
    const kind = i % 3;
    const hop = kind === 0 ? Math.abs(Math.sin(c.frame / (3.2 + (i % 2)))) * 55 : kind === 2 ? Math.abs(Math.sin(c.frame / 5)) * 26 : 0;
    const sp = 5 + ((i * 3) % 5);
    return <g key={i}>{who(c, id, x, { y: deckY(x, c.frame, amp) - hop, flip: dir < 0, step: kind === 1 ? c.frame / (sp * 2) : c.frame / sp })}</g>;
  });

type Marcher = { id: string; x: number; hold?: string; s?: number; hat?: string };
// People marching together: one step, one bounce.
const march = (c: Ctx, list: Marcher[], amp: number, o: { torn?: number; sync?: boolean; flip?: boolean; seed?: number; bump?: number } = {}) =>
  list.map((m, i) => {
    const sync = o.sync !== false;
    const ph = sync ? 0 : random(`ph${i}${o.seed ?? 0}`) * 0.9;
    const bounce = Math.abs(Math.sin((c.frame / 6 + ph) * Math.PI)) * 16;
    const y = deckY(m.x, c.frame, amp, o.torn ?? 0) - bounce;
    const fall = o.torn ?? 0;
    const bumped = o.bump !== undefined && m.x < o.bump;
    const rot = fall > 0 && (m.x - LX) / SPAN > 0.45 ? fall * (20 + i * 14) * (i % 2 ? 1 : -1) : bumped ? Math.sin(c.frame / 2 + i) * 14 : 0;
    return <g key={m.id + i}>{who(c, m.id, m.x, { y, step: c.frame / 6 + ph, flip: o.flip, mood: o.sync === false ? "shock" : "happy", hold: m.hold, hat: m.hat, rot, s: m.s })}</g>;
  });

const BAND = (x: number): Marcher[] => [
  { id: "drum", x, hold: "🥁" },
  { id: "a", x: x - 170, hold: "🎺" },
  { id: "b", x: x - 340, hold: "🎷" },
];
const GUESTS = (x: number): Marcher[] => [
  { id: "mae", x, hold: "💐" },
  { id: "baker", x: x - 170, hat: "chefhat" },
  { id: "wren", x: x - 300, hold: "💍", s: 1.05 },
  { id: "c", x: x - 450 },
  { id: "d", x: x - 600 },
  { id: "e", x: x - 750 },
  { id: "f", x: x - 900 },
];

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });

// Pip's hen walk: head forward, bobbing, in a hurry.
const henPip = (c: Ctx, x: number, o: WhoOptions = {}) => {
  const k = Math.sin(c.frame * 0.9);
  const y = (o.y ?? G) - Math.abs(k) * 22;
  const fl = Math.sin(c.frame * 0.9) * 38;
  const wing = (dx: number, a: number) => <g transform={`translate(${x + dx} ${y - 120}) rotate(${a})`}><ellipse cx={0} cy={0} rx={62} ry={24} fill="#4fb85f" stroke={INK} strokeWidth={6} /></g>;
  return (
    <>
      {wing(-150, -28 - fl)}
      {wing(150, 28 + fl)}
      {pip(c, x, { rot: 12 + k * 12, step: c.frame / 3, mood: "angry", ...o, y })}
    </>
  );
};

// ------------------------------------------------------------ props

const DrumClose: React.FC<{ frame: number; hit: number; silent?: boolean; sepia?: boolean }> = ({ frame, hit, silent, sepia }) => {
  const wob = silent ? 0 : Math.max(0, hit);
  return (
    <>
      <rect x={-400} y={-400} width={3400} height={2800} fill={sepia ? "#c9b08a" : "#e8c27a"} />
      {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={(i * 263) % 2400} cy={(i * 191) % 1900} r={60 + (i % 3) * 30} fill="#fff" opacity={0.12} />)}
      <g transform={`translate(1200 1050) scale(${1 + wob * 0.04})`}>
        <rect x={-340} y={-150} width={680} height={400} rx={30} fill="#c0392b" stroke={INK} strokeWidth={12} />
        {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${-340 + i * 85},-150 L${-298 + i * 85},250 L${-255 + i * 85},-150`} fill="none" stroke="#f5e6c8" strokeWidth={9} />)}
        <ellipse cx={0} cy={-150} rx={340} ry={96} fill="#fbf1d6" stroke={INK} strokeWidth={12} />
        <ellipse cx={0} cy={250} rx={340} ry={70} fill="none" stroke={INK} strokeWidth={12} />
        {[0, 1].map((k) => (
          <g key={k} transform={`translate(${k ? 150 : -150} -170) rotate(${(k ? 1 : -1) * (30 - wob * 28)})`}>
            <line x1={0} y1={0} x2={k ? 120 : -120} y2={-330} stroke={INK} strokeWidth={26} strokeLinecap="round" />
            <line x1={0} y1={0} x2={k ? 120 : -120} y2={-330} stroke="#e8cf94" strokeWidth={14} strokeLinecap="round" />
            <circle cx={0} cy={0} r={26} fill="#e8cf94" stroke={INK} strokeWidth={8} />
          </g>
        ))}
        {wob > 0.2 ? [0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={-150} rx={340 + i * 60 * wob} ry={96 + i * 20 * wob} fill="none" stroke="#fff" strokeWidth={8} opacity={0.7 - i * 0.2} />) : null}
      </g>
    </>
  );
};

// A thick rope, close up. strain 0..1 pops strands.
const RopeClose: React.FC<{ frame: number; strain: number }> = ({ frame, strain }) => {
  const n = 9;
  return (
    <>
      <rect x={-400} y={-400} width={3400} height={2800} fill="#7fb0d8" />
      <path d={`M-400,1500 Q600,1200 1200,1500 T2800,1500 V2400 H-400 Z`} fill="#3d8fd1" />
      {Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={(i * 260 + frame * 3) % 3000 - 300} cy={1750 + (i % 4) * 90} rx={110} ry={16} fill="#bfe6ff" opacity={0.6} />)}
      <g transform={`translate(0 ${Math.sin(frame * 0.5) * 4 * strain})`}>
        <rect x={-400} y={870} width={3400} height={220} rx={110} fill="#c9a766" stroke={INK} strokeWidth={10} />
        {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${-400 + i * 130},1075 q50,-100 100,-190`} fill="none" stroke="#8a6a35" strokeWidth={20} strokeLinecap="round" />)}
        <path d="M-400,920 H3000" stroke="#e8cf94" strokeWidth={14} opacity={0.6} />
        {Array.from({ length: n }).map((_, i) => {
          const snapped = strain > (i + 1) / (n + 2);
          const x = 400 + i * 150;
          return snapped ? (
            <g key={i}>
              <path d={`M${x},900 q-30,-120 -${30 + i * 4},-220`} fill="none" stroke="#d9b87a" strokeWidth={10} strokeLinecap="round" />
              <path d={`M${x + 24},1060 q40,120 30,210`} fill="none" stroke="#d9b87a" strokeWidth={10} strokeLinecap="round" />
            </g>
          ) : null;
        })}
      </g>
    </>
  );
};

const Count: React.FC<{ cam: Cam; n: number | string; p?: number }> = ({ cam, n, p = 1 }) => {
  const x = cam.x;
  const y = cam.y + (400 - 960) / cam.z;
  return (
    <g transform={`translate(${x} ${y}) scale(${(1 / cam.z) * (0.6 + 0.4 * Math.min(1, p * 4))})`}>
      <rect x={-200} y={-120} width={400} height={240} rx={40} fill="#fff" stroke={INK} strokeWidth={10} />
      <text x={0} y={70} fontSize={200} fontWeight={900} textAnchor="middle" fill="#e63946" fontFamily="Montserrat">{n}</text>
    </g>
  );
};

const Envelope: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-34} y={-22} width={68} height={44} rx={4} fill="#fffaf0" stroke={INK} strokeWidth={4} />
    <path d="M-34,-22 L0,4 L34,-22" fill="none" stroke={INK} strokeWidth={3} />
  </g>
);

// ------------------------------------------------------------ the shots

const FEET = (z = 3.4): Cam => ({ x: 900, y: G - 100, z });
const WIDE = (z = 0.9, x = 1200): Cam => ({ x, y: G - 230, z });

const shots: Film["shots"] = {
  // "Nobody here may walk in step. Yesterday, I started a march."
  rule: (c) => {
    const yes = c.at("yesterday", 2.5);
    if (c.t < yes)
      return { cam: lerpCam(FEET(3.4), { x: 1150, y: G - 170, z: 1.9 }, ease(c.t, 0, yes - 0.1)), set: bridge(c), actors: crowd(c, 8) };
    return { cam: lerpCam({ x: 1100, y: pipFace(c), z: 2.5 }, { x: 1100, y: pipFace(c), z: 3 }, ease(c.t, yes, end(c))), set: bridge(c), actors: pip(c, 1100, { mood: "happy", talk: c.t < c.dur }) };
  },
  // "Two hundred people cross Rope Bridge daily. Hop. Shuffle. Skip. Never together."
  bridge: (c) => {
    const hop = c.at("hop", 2.4) - 0.1;
    const shuf = c.at("shuffle", 3.0) - 0.1;
    const skip = c.at("skip", 3.8) - 0.1;
    const never = c.at("never", 4.4) - 0.1;
    if (c.t < hop) return { cam: lerpCam(WIDE(0.85, 1100), WIDE(1.0, 1200), ease(c.t, 0, hop)), set: bridge(c), actors: crowd(c, 9) };
    if (c.t < shuf) {
      const x = interpolate(c.t, [hop, shuf], [1000, 1180], clamp);
      return { cam: { x: x + 40, y: G - 180, z: 2.3 }, set: bridge(c), actors: who(c, "b", x, { y: deckY(x, c.frame, 0) - Math.abs(Math.sin(c.frame / 3)) * 70, step: c.frame / 4 }) };
    }
    if (c.t < skip) {
      const x = interpolate(c.t, [shuf, skip], [1100, 1140], clamp);
      return { cam: { x: x + 20, y: G - 180, z: 2.3 }, set: bridge(c), actors: who(c, "d", x, { y: deckY(x, c.frame, 0), step: c.frame / 22, mood: "sad", rot: 6 }) };
    }
    if (c.t < never) {
      const x = interpolate(c.t, [skip, never], [1100, 1360], clamp);
      return { cam: { x: x + 40, y: G - 180, z: 2.3 }, set: bridge(c), actors: who(c, "e", x, { y: deckY(x, c.frame, 0) - Math.abs(Math.sin(c.frame / 5)) * 40, step: c.frame / 5 }) };
    }
    return { cam: lerpCam(WIDE(1.3, 1300), WIDE(1.1, 1200), ease(c.t, never, end(c))), set: bridge(c), actors: crowd(c, 9) };
  },
  // "I'm Pip, the mailman. I asked the baker why. He said, "You walk like a hen, Pip. Have a bun.""
  pip: (c) => {
    const ask = c.at("asked", 1.6) - 0.1;
    const said = c.at("said", 3.2) - 0.1;
    const hen = c.at("hen", 4.2) - 0.2;
    const bun = c.at("bun", 5.6) - 0.3;
    if (c.t >= c.dur)
      return { cam: lerpCam({ x: 380, y: pipFace(c), z: 3 }, { x: 380, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)), set: bridge(c), actors: pip(c, 380, { mood: "happy", talk: true }), shake: 5 };
    if (c.t < ask) return { cam: lerpCam({ x: 380, y: G - 330, z: 2.0 }, { x: 380, y: G - 330, z: 2.3 }, ease(c.t, 0, ask)), set: bridge(c), actors: pip(c, 380, { mood: "smug", hold: "✉️", talk: true }) };
    if (c.t < said)
      return { cam: lerpCam({ x: 300, y: G - 300, z: 1.45 }, { x: 290, y: G - 300, z: 1.6 }, ease(c.t, ask, said)), set: bridge(c), actors: (<>{baker(c, 120, { mood: "smug" })}{pip(c, 400, { mood: "happy", flip: true, talk: c.t > ask && c.t < said - 0.4 })}</>) };
    if (c.t < hen) return { cam: lerpCam({ x: 130, y: pipFace(c) + 20, z: 2.3 }, { x: 130, y: pipFace(c) + 20, z: 2.7 }, ease(c.t, said, hen)), set: bridge(c), actors: baker(c, 130, { mood: "smug", talk: true }) };
    if (c.t < bun) {
      const x = interpolate(c.t, [hen, bun], [200, 420], clamp);
      return { cam: lerpCam({ x: 260, y: G - 280, z: 1.6 }, { x: 380, y: G - 280, z: 1.6 }, ease(c.t, hen, bun)), set: bridge(c), actors: (<>{henPip(c, x)}<text x={x + 150} y={G - 36 - Math.abs(Math.sin(c.frame * 0.9)) * 12} fontSize={88} textAnchor="middle">🐔</text></>) };
    }
    return { cam: lerpCam({ x: 270, y: G - 300, z: 1.6 }, { x: 290, y: G - 300, z: 1.8 }, ease(c.t, bun, end(c))), set: bridge(c), actors: (<>{baker(c, 120, { mood: "happy", hold: "🥯", talk: true })}{pip(c, 420, { mood: "happy", flip: true })}</>) };
  },
  // "Then the baker got married. The town followed the band to the bridge. The drummer needed a count."
  wedding: (c) => {
    const fol = c.at("followed", 2.2) - 0.1;
    const drm = c.at("drummer", 4.6) - 0.1;
    const arch = (
      <g transform={`translate(330 ${G})`}>
        <path d="M-170,0 L-170,-420 Q0,-560 170,-420 L170,0" fill="none" stroke="#9a6a38" strokeWidth={26} />
        {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={-170 + i * 31} cy={-420 - Math.sin((i / 11) * Math.PI) * 120 + (i % 2) * 14} r={20} fill={["#f06595", "#ffd43b", "#fff", "#ff8787"][i % 4]} stroke={INK} strokeWidth={4} />)}
      </g>
    );
    if (c.t < fol) {
      const conf = Array.from({ length: 24 }).map((_, i) => <rect key={i} x={120 + random(`cf${i}`) * 420} y={((random(`cg${i}`) * 900 + c.frame * (3 + (i % 3))) % 900) - 700 + G} width={14} height={8} fill={["#f06595", "#ffd43b", "#74c0fc", "#69db7c"][i % 4]} transform={`rotate(${c.frame * 5 + i * 30} 0 0)`} />);
      return {
        cam: lerpCam({ x: 330, y: G - 280, z: 1.5 }, { x: 330, y: G - 280, z: 1.75 }, ease(c.t, 0, fol)),
        set: bridge(c, { back: arch }),
        actors: (<>{who(c, "mae", 410, { mood: "happy", hold: "💐", flip: false })}{baker(c, 270, { mood: "happy" })}{who(c, "wren", 150, { s: 1.05, hold: "💍", mood: "happy" })}</>),
        fx: <g>{conf}</g>,
      };
    }
    if (c.t < drm) {
      const p = ease(c.t, fol, drm);
      const hx = -300 + 740 * p;
      return {
        cam: lerpCam({ x: 300, y: G - 250, z: 1.0 }, { x: 560, y: G - 250, z: 1.1 }, p),
        set: bridge(c),
        actors: march(c, [...BAND(hx), ...GUESTS(hx - 520)].filter((m) => m.x < LX + 20), 0),
      };
    }
    return { cam: lerpCam({ x: 470, y: pipFace(c) + 10, z: 2.2 }, { x: 470, y: pipFace(c) + 10, z: 2.6 }, ease(c.t, drm, end(c))), set: bridge(c), actors: who(c, "drum", 470, { mood: "shock", hold: "🥁" }) };
  },
  // "I'm the loudest man in Yapton. So I yelled, "One, two, three, four!" Boom."
  count: (c) => {
    const yell = c.at("yelled", 2.2) - 0.1;
    const one = c.at("one", 2.6) - 0.05;
    const two = c.at("two", 3.1) - 0.05;
    const three = c.at("three", 3.5) - 0.05;
    const four = c.at("four", 4.0) - 0.05;
    const boom = c.at("boom", 4.9) - 0.1;
    if (c.t >= boom) {
      const hit = Math.max(0, 1 - (c.t - boom) * 3);
      return { cam: { x: 1200, y: 980, z: 1.0 }, set: <DrumClose frame={c.frame} hit={hit} />, actors: null, shake: 10 * hit };
    }
    const n = c.t >= four ? "4" : c.t >= three ? "3" : c.t >= two ? "2" : c.t >= one ? "1" : "";
    const talking = c.t > yell - 0.3;
    return {
      cam: lerpCam({ x: 400, y: pipFace(c), z: 1.9 }, { x: 400, y: pipFace(c), z: 2.3 }, ease(c.t, 0, boom)),
      set: bridge(c),
      actors: pip(c, 300, { mood: talking ? "angry" : "smug", talk: true }),
      fx: n ? <Bubble x={470} y={pipFace(c) - 120} p={1} text={n} /> : undefined,
    };
  },
  // "The band stepped onto the bridge. Left, right, left, right. Everyone froze."
  quiet: (c) => {
    const left = c.at("left", 2.3) - 0.1;
    const every = c.at("everyone", 5.4) - 0.1;
    const t0 = interpolate(c.t, [0, left], [330, 760], clamp);
    if (c.t < left) return { cam: lerpCam({ x: 560, y: G - 250, z: 1.15 }, { x: 760, y: G - 250, z: 1.2 }, ease(c.t, 0, left)), set: bridge(c, { amp: 0.15 }), actors: march(c, [...BAND(t0 + 300), ...GUESTS(t0 - 220)].filter((m) => m.x > 100), 0.15) };
    if (c.t < every) {
      const amp = interpolate(c.t, [left, every], [0.15, 0.35], clamp);
      const x0 = 760 + (c.t - left) * 70;
      return { cam: { x: x0 - 140, y: G - 100, z: 3.4 }, set: bridge(c, { amp }), actors: march(c, BAND(x0 + 100).slice(0, 3).map((m, i) => ({ ...m, x: x0 + 120 - i * 170 })), amp) };
    }
    return {
      cam: lerpCam({ x: 330, y: G - 300, z: 1.3 }, { x: 330, y: G - 300, z: 1.5 }, ease(c.t, every, end(c))),
      set: bridge(c),
      actors: (<>{who(c, "a", 90, { mood: "shock", flip: false })}{who(c, "hook", 330, { mood: "shock", hold: "🔑" })}{who(c, "c", 470, { mood: "shock", flip: true })}</>),
    };
  },
  // "Old Hook, the toll-keeper, dropped his keys. "Twenty beats," he whispered. "Then the ropes go.""
  clock: (c) => {
    const drop = c.at("dropped", 1.8) - 0.1;
    const tw = c.at("twenty", 3.0) - 0.1;
    const then = c.at("then", 5.0) - 0.1;
    if (c.t >= then) return { cam: { x: 1200, y: 980, z: 1.0 }, set: <RopeClose frame={c.frame} strain={0.25 + ease(c.t, then + 0.2, end(c)) * 0.45} />, actors: null, shake: 3 };
    const f = ease(c.t, drop, drop + 0.5);
    if (c.t < tw)
      return {
        cam: lerpCam({ x: 330, y: pipFace(c) + 10, z: 2.1 }, { x: 330, y: pipFace(c) + 70, z: 2.4 }, ease(c.t, 0, tw)),
        set: bridge(c, { amp: 0.3 }),
        actors: (<>{who(c, "hook", 330, { mood: "shock", hold: c.t < drop ? "🔑" : undefined })}{c.t >= drop ? <text x={430} y={G - 250 + f * 250} fontSize={90} textAnchor="middle" transform={`rotate(${f * 120} 430 ${G - 250 + f * 250})`}>🔑</text> : null}</>),
      };
    return { cam: lerpCam({ x: 330, y: pipFace(c) + 10, z: 2.8 }, { x: 330, y: pipFace(c) + 10, z: 3.2 }, ease(c.t, tw, then)), set: bridge(c, { amp: 0.4 }), actors: who(c, "hook", 330, { mood: "sad", talk: true }) };
  },
  // "Sixty years ago, a parade crossed in step. Drums. Horns. A hundred boots."
  parade: (c) => {
    const dr = c.at("drums", 2.9) - 0.1;
    const ho = c.at("horns", 3.6) - 0.1;
    const hu = c.at("hundred", 4.4) - 0.1;
    const px = interpolate(c.t, [0, end(c)], [700, 1300], clamp);
    const people: Marcher[] = [{ id: "drum", x: px, hold: "🥁" }, { id: "a", x: px - 170, hold: "🎺" }, { id: "b", x: px - 340 }, { id: "c", x: px - 510 }, { id: "d", x: px - 680 }, { id: "e", x: px - 850 }];
    if (c.t < dr) return { cam: lerpCam(WIDE(0.95, 1000), WIDE(1.05, 1150), ease(c.t, 0, dr)), set: bridge(c, { amp: 0.15 }), actors: march(c, people, 0.15), sepia: true };
    if (c.t < ho) {
      const hit = Math.max(0, Math.sin(c.t * 14)) ;
      return { cam: { x: 1200, y: 980, z: 1.0 }, set: <DrumClose frame={c.frame} hit={hit} sepia />, actors: null, sepia: true };
    }
    if (c.t < hu) return { cam: lerpCam({ x: 1100, y: pipFace(c), z: 2.4 }, { x: 1100, y: pipFace(c), z: 2.8 }, ease(c.t, ho, hu)), set: bridge(c), actors: who(c, "a", 1100, { mood: "happy", hold: "🎺", y: G - Math.abs(Math.sin(c.frame / 6 * Math.PI)) * 14 }), sepia: true };
    return { cam: { x: px - 100, y: G - 100, z: 3.4 }, set: bridge(c, { amp: 0.25 }), actors: march(c, people, 0.25), sepia: true };
  },
  // "The bridge began to swing. A little. Then more. Then the ropes tore."
  swing: (c) => {
    const lit = c.at("little", 2.3);
    const more = c.at("more", 3.3);
    const tore = c.at("tore", 4.7) - 0.15;
    const amp = interpolate(c.t, [0, lit, more, tore], [0.2, 0.5, 1.0, 1.4], clamp);
    const torn = ease(c.t, tore, tore + 1.0);
    const px = 1260;
    const people: Marcher[] = [{ id: "drum", x: px, hold: "🥁" }, { id: "a", x: px - 170, hold: "🎺" }, { id: "b", x: px - 340 }, { id: "c", x: px - 510 }, { id: "d", x: px - 680 }, { id: "e", x: px - 850 }];
    return { cam: lerpCam(WIDE(1.0, 1150), WIDE(0.9, 1250), ease(c.t, 0, end(c))), set: bridge(c, { amp, torn }), actors: march(c, people, amp, { torn }), sepia: true, shake: c.t > tore ? 8 : amp * 3 };
  },
  // "Half of it fell in the river. All winter, no child reached school, and no letter crossed."
  winter: (c) => {
    const wint = c.at("winter", 2.3) - 0.1;
    const child = c.at("child", 3.4) - 0.1;
    const letter = c.at("letter", 5.4) - 0.1;
    if (c.t < wint) return { cam: lerpCam({ x: 1300, y: G + 60, z: 0.9 }, { x: 1250, y: G + 20, z: 1.1 }, ease(c.t, 0, wint)), set: bridge(c, { torn: 1 }), actors: null, sepia: true };
    const snow = ease(c.t, wint, wint + 0.8);
    if (c.t < child) return { cam: lerpCam({ x: 1100, y: G - 200, z: 0.78 }, { x: 1700, y: G - 200, z: 0.78 }, ease(c.t, wint, child)), set: bridge(c, { torn: 1, snow }), actors: null, sepia: true };
    if (c.t < letter) return { cam: lerpCam({ x: 1000, y: G - 150, z: 1.3 }, { x: 1200, y: G - 170, z: 1.4 }, ease(c.t, child, letter)), set: bridge(c, { torn: 1, snow: 1 }), actors: who(c, "wren", 1010, { s: 1.0, mood: "sad", flip: false }), sepia: true };
    return { cam: lerpCam({ x: 940, y: G - 90, z: 2.2 }, { x: 940, y: G - 90, z: 2.6 }, ease(c.t, letter, end(c))), set: bridge(c, { torn: 1, snow: 1 }), actors: <Envelope x={900 + Math.sin(c.frame / 9) * 6} y={G - 24} rot={Math.sin(c.frame / 14) * 6} s={1.7} />, sepia: true };
  },
  // "The planks swung again. Five beats. Ten. The baker held his bride. Little Wren held the rings."
  now: (c) => {
    const five = c.at("five", 1.6) - 0.05;
    const ten = c.at("ten", 2.5) - 0.05;
    const bk = c.at("baker", 3.3) - 0.1;
    const wr = c.at("wren", 5.3) - 0.1;
    const amp = interpolate(c.t, [0, five, ten, end(c)], [0.3, 0.6, 1.0, 1.15], clamp);
    const px = 1450;
    const all = [...BAND(px), ...GUESTS(px - 520)];
    const cam0 = lerpCam(WIDE(0.95, 1150), WIDE(0.9, 1200), ease(c.t, 0, bk));
    if (c.t < bk) return { cam: cam0, set: bridge(c, { amp }), actors: march(c, all, amp), fx: c.t >= five ? <Count cam={cam0} n={c.t >= ten ? "10" : "5"} p={(c.t - (c.t >= ten ? ten : five)) * 3} /> : undefined, shake: amp * 3 };
    const bx = 1010;
    const by = deckY(bx, c.frame, amp);
    if (c.t < wr)
      return {
        cam: { x: bx + 90, y: by - 190, z: 2.0 },
        set: bridge(c, { amp }),
        actors: (<>{who(c, "baker", bx, { y: by, hat: "chefhat", mood: "shock", step: c.frame / 6 })}{who(c, "mae", bx + 190, { y: deckY(bx + 190, c.frame, amp), mood: "shock", hold: "💐", step: c.frame / 6 })}</>),
        shake: amp * 4,
      };
    const wx = 1180;
    return { cam: { x: wx, y: deckY(wx, c.frame, amp) - 140, z: 2.6 }, set: bridge(c, { amp }), actors: who(c, "wren", wx, { y: deckY(wx, c.frame, amp), s: 1.05, mood: "sad", hold: "💍", step: c.frame / 6 }), shake: amp * 4 };
  },
  // "I yelled, "Stop!" The drum was louder. The tuba knocked me flat."
  stop: (c) => {
    const stop = c.at("stop", 1.4) - 0.1;
    const loud = c.at("louder", 2.9) - 0.1;
    const tuba = c.at("tuba", 4.5) - 0.2;
    const flat = c.at("flat", 5.3) - 0.1;
    const amp = 1.1;
    if (c.t < loud) {
      const px = 1000 + (c.t > stop ? (c.t - stop) * 80 : 0);
      return {
        cam: lerpCam({ x: 560, y: G - 300, z: 1.3 }, { x: 640, y: G - 300, z: 1.4 }, ease(c.t, 0, loud)),
        set: bridge(c, { amp }),
        actors: (<>{pip(c, 480, { mood: "shock", talk: true, flip: false })}{march(c, BAND(px).slice(0, 3).map((m, i) => ({ ...m, x: px - i * 170 })), amp)}</>),
        fx: c.t > stop ? <Bubble x={640} y={G - 560} p={1} text="!" /> : undefined,
      };
    }
    if (c.t < tuba) { const hit = Math.max(0, Math.sin(c.t * 22)); return { cam: { x: 1200, y: 980, z: 1.0 }, set: <DrumClose frame={c.frame} hit={hit} />, actors: null, shake: 6 }; }
    const p = ease(c.t, tuba, flat);
    const px = 700 + p * 220;
    const down = ease(c.t, flat, flat + 0.35);
    return {
      cam: { x: 880, y: G - 230, z: 1.5 },
      set: bridge(c, { amp }),
      actors: (<>{who(c, "a", 1090, { y: deckY(1090, c.frame, amp), hold: "🎺", mood: "angry", rot: p > 0.7 ? -22 : 0, flip: true })}{pip(c, px, { y: deckY(px, c.frame, amp), step: c.t < flat ? c.frame / 4 : undefined, rot: -down * 84, mood: "shock" })}</>),
      shake: 6,
    };
  },
  // "Fifteen."
  fifteen: (c) => ({ cam: { x: 1200, y: 980, z: 1.0 }, set: <RopeClose frame={c.frame} strain={0.55 + ease(c.t, 0.2, end(c)) * 0.45} />, actors: null, fx: <Count cam={{ x: 1200, y: 980, z: 1.0 }} n="15" p={c.t * 3} />, shake: 6 }),
  // "I got up. And I walked like a hen."
  hen: (c) => {
    const got = c.at("got", 0.6) - 0.1;
    const and = c.at("and", 1.6) - 0.1;
    const hen = c.at("hen", 3.0) - 0.4;
    const amp = 1.1;
    if (c.t < and) {
      const up = 1 - ease(c.t, got, and - 0.2);
      return { cam: lerpCam({ x: 900, y: G - 160, z: 1.5 }, { x: 900, y: G - 220, z: 1.4 }, ease(c.t, 0, and)), set: bridge(c, { amp }), actors: pip(c, 900, { y: deckY(900, c.frame, amp), rot: -up * 84, mood: up > 0.3 ? "shock" : "angry" }), shake: 5 };
    }
    if (c.t < hen) return { cam: lerpCam({ x: 940, y: G - 280, z: 1.7 }, { x: 1020, y: G - 280, z: 1.9 }, ease(c.t, and, hen)), set: bridge(c, { amp }), actors: henPip(c, 950 + (c.t - and) * 60, { y: deckY(950 + (c.t - and) * 60, c.frame, amp) }), shake: 4 };
    const x = 1060 + (c.t - hen) * 80;
    return { cam: lerpCam({ x: x + 80, y: pipFace(c) + 40, z: 2.2 }, { x: x + 100, y: pipFace(c) + 40, z: 2.7 }, ease(c.t, hen, end(c))), set: bridge(c, { amp }), actors: henPip(c, x, { y: deckY(x, c.frame, amp) }), shake: 4 };
  },
  // "Straight down the middle. Flapping. Hopping. Bumping every boot."
  through: (c) => {
    const bump = c.at("bumping", 4.2) - 0.1;
    const px = interpolate(c.t, [0, end(c)], [800, 1560], clamp);
    const amp = interpolate(c.t, [0, end(c)], [1.1, 1.0], clamp);
    const list: Marcher[] = [{ id: "drum", x: 1500, hold: "🥁" }, { id: "a", x: 1330, hold: "🎺" }, { id: "b", x: 1160, hold: "🎷" }, { id: "c", x: 1000 }, { id: "d", x: 850 }];
    const bumped = list.map((m) => ({ ...m, sync: px > m.x - 30 }));
    return {
      cam: lerpCam({ x: 1000, y: G - 260, z: 1.3 }, { x: 1500, y: G - 260, z: 1.3 }, ease(c.t, 0, end(c))),
      set: bridge(c, { amp }),
      actors: (
        <>
          {bumped.map((m, i) => (
            <g key={i}>{who(c, m.id, m.x + (m.sync ? Math.sin(c.frame / 2 + i) * 18 : 0), { y: deckY(m.x, c.frame, amp) - Math.abs(Math.sin((c.frame / 6) * Math.PI)) * (m.sync ? 40 : 16), step: c.frame / (m.sync ? 3 : 6), rot: m.sync ? Math.sin(c.frame / 2 + i) * 18 : 0, mood: m.sync ? "shock" : "happy", hold: m.hold })}</g>
          ))}
          {henPip(c, px, { y: deckY(px, c.frame, amp) })}
        </>
      ),
      shake: c.t > bump ? 5 : 3,
    };
  },
  // "Boots tangled. The drummer tripped. The beat broke."
  broke: (c) => {
    const drum = c.at("drummer", 2.2) - 0.2;
    const beat = c.at("beat", 4.0) - 0.1;
    const amp = interpolate(c.t, [0, end(c)], [0.9, 0.4], clamp);
    if (c.t < drum)
      return {
        cam: lerpCam({ x: 1180, y: G - 100, z: 3.4 }, { x: 1250, y: G - 100, z: 3.4 }, ease(c.t, 0, drum)),
        set: bridge(c, { amp }),
        actors: march(c, [{ id: "a", x: 1100 }, { id: "b", x: 1240 }, { id: "c", x: 1380 }], amp, { sync: false, seed: 3 }),
        shake: 4,
      };
    if (c.t < beat) {
      const f = ease(c.t, drum + 0.4, beat);
      return {
        cam: lerpCam({ x: 1200, y: G - 200, z: 1.6 }, { x: 1260, y: G - 200, z: 1.6 }, ease(c.t, drum, beat)),
        set: bridge(c, { amp }),
        actors: (<>{who(c, "drum", 1200 + f * 40, { y: deckY(1200 + f * 40, c.frame, amp), rot: f * 80, mood: "shock", hold: "🥁" })}{who(c, "a", 1000, { y: deckY(1000, c.frame, amp), mood: "shock", rot: 12, hold: "🎺" })}</>),
      };
    }
    return { cam: { x: 1200, y: 980, z: 1.0 }, set: <DrumClose frame={c.frame} hit={0} silent />, actors: null };
  },
  // "The swinging slowed. Slower. Slower. Still."
  still: (c) => {
    const slower = c.at("slower", 1.6);
    const still = c.at("still", 3.6) - 0.1;
    const amp = interpolate(c.t, [0, slower, still], [0.8, 0.35, 0], clamp);
    const list: Marcher[] = [{ id: "drum", x: 1500 }, { id: "a", x: 1330 }, { id: "b", x: 1160 }, { id: "mae", x: 1000, hold: "💐" }, { id: "baker", x: 850, hat: "chefhat" }, { id: "wren", x: 720, s: 1.05, hold: "💍" }];
    return {
      cam: lerpCam(WIDE(0.9, 1150), WIDE(1.0, 1200), ease(c.t, 0, end(c))),
      set: bridge(c, { amp }),
      actors: (<>{list.map((m, i) => <g key={i}>{who(c, m.id, m.x, { y: deckY(m.x, c.frame, amp), mood: c.t < still ? "shock" : "happy", hold: m.hold, hat: m.hat, s: m.s })}</g>)}{pip(c, 1620, { y: deckY(1620, c.frame, amp), mood: c.t < still ? "shock" : "happy" })}</>),
      shake: amp * 4,
    };
  },
  // "The baker looked at me. "Walk like a hen, Pip," he said. "All the way home.""
  baker: (c) => {
    const walk = c.at("walk", 1.7) - 0.1;
    const all = c.at("all", 4.4) - 0.2;
    if (c.t < walk) return { cam: lerpCam({ x: 1030, y: G - 270, z: 1.7 }, { x: 1030, y: G - 280, z: 2.0 }, ease(c.t, 0, walk)), set: bridge(c), actors: (<>{baker(c, 960, { mood: "happy", flip: false })}{who(c, "mae", 1170, { mood: "happy", hold: "💐" })}</>) };
    if (c.t < all) return { cam: lerpCam({ x: 960, y: pipFace(c) + 10, z: 2.6 }, { x: 960, y: pipFace(c) + 10, z: 3.0 }, ease(c.t, walk, all)), set: bridge(c), actors: baker(c, 960, { mood: "smug", talk: true }) };
    const px = interpolate(c.t, [all, end(c)], [1100, 1700], clamp);
    return {
      cam: lerpCam({ x: 1200, y: G - 250, z: 1.1 }, { x: 1550, y: G - 250, z: 1.0 }, ease(c.t, all, end(c))),
      set: bridge(c, { mood: "dusk" }),
      actors: (<>{crowd(c, 7)}{henPip(c, px, { y: deckY(px, c.frame, 0), mood: "happy" })}</>),
      warm: true,
    };
  },
  // "So I don't care how loud the band plays..." (loops to the first line)
  end: (c) => ({
    cam: lerpCam({ x: 1250, y: G - 260, z: 1.2 }, FEET(3.4), ease(c.t, 0.6, end(c) + 0.4)),
    set: bridge(c),
    actors: c.t < 1.8 ? (<>{crowd(c, 8)}{pip(c, 1000, { y: deckY(1000, c.frame, 0), mood: "smug", talk: true })}</>) : crowd(c, 8),
  }),
};

export const film: Film = {
  shots,
  beats: [
    { scene: "bridge", word: "hop", sound: "boing", volume: 0.4 },
    { scene: "wedding", word: "married", sound: "sparkle", volume: 0.3 },
    { scene: "count", word: "one", sound: "pop", volume: 0.4 },
    { scene: "count", word: "two", sound: "pop", volume: 0.4 },
    { scene: "count", word: "three", sound: "pop", volume: 0.4 },
    { scene: "count", word: "four", sound: "pop", volume: 0.4 },
    { scene: "count", word: "boom", sound: "thud", volume: 0.9 },
    { scene: "quiet", word: "froze", sound: "riser", volume: 0.2 },
    { scene: "clock", word: "dropped", sound: "tick", volume: 0.5 },
    { scene: "clock", word: "ropes", sound: "slideDown", volume: 0.3 },
    { scene: "swing", word: "tore", sound: "whip", volume: 0.6 },
    { scene: "winter", word: "river", sound: "thud", volume: 0.4 },
    { scene: "now", word: "five", sound: "tick", volume: 0.5 },
    { scene: "now", word: "ten", sound: "tick", volume: 0.5 },
    { scene: "stop", word: "tuba", sound: "thud", volume: 0.6 },
    { scene: "fifteen", word: "fifteen", sound: "riser", volume: 0.5 },
    { scene: "hen", word: "hen", sound: "boing", volume: 0.5 },
    { scene: "broke", word: "tripped", sound: "thud", volume: 0.5 },
    { scene: "still", word: "still", sound: "ding", volume: 0.5 },
  ],
};
