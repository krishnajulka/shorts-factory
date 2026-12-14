import React from "react";
import { interpolate } from "remotion";
import { CharacterView } from "../../engine/characters";
import { Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Bakery, Cobbles, GROUND, LampPost, Sky, Skyline } from "../sets";

// Places and props for "The Harbour of Slack Ropes".
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;

// ---------------------------------------------------------------- the harbour
// The quay runs along the whole frame; we see its wall from the water. Boats float in
// front of it and are tied to posts on top. Ada's blue boat is tied to the post at BX.
const BX = 840; // Ada's mooring post
const KY = G - 150; // where the rope is tied (top of the post)
const BL = 420; // Ada's boat length
const SX = 1480; // her stern
const ATT = { x: -BL - 14, y: -100 }; // where the rope ties on, local to the boat
const wyOf = (w: number) => G + 250 + w * 280; // water level; w = 0 high tide

const rot = (p: { x: number; y: number }, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) };
};
const bowOf = (wy: number, deg: number) => {
  const r = rot(ATT, deg);
  return { x: SX + r.x, y: wy + r.y };
};
// How far the bow is dragged up by a rope of length `len` tied at the post.
const hang = (wy: number, len: number) => {
  for (let d = 0; d <= 75; d += 0.5) {
    const b = bowOf(wy, d);
    if (Math.hypot(b.x - BX, b.y - KY) <= len) return d;
  }
  return 75;
};

type Pt = { x: number; y: number };
const Rope: React.FC<{ a: Pt; b: Pt; len: number; frame: number; sway?: number; cut?: number; ph?: number }> = ({ a, b, len, frame, sway = 1, cut = 0, ph = 0 }) => {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const taut = d >= len - 6;
  if (taut) {
    const nx = (b.y - a.y) / d;
    const ny = -(b.x - a.x) / d;
    const C = { x: a.x + (b.x - a.x) * 0.16, y: a.y + (b.y - a.y) * 0.16 };
    return (
      <g strokeLinecap="round">
        {[-1, 0, 1].map((k, i) => {
          const o = k * 9;
          const A = { x: a.x + nx * o, y: a.y + ny * o };
          const B = { x: b.x + nx * o, y: b.y + ny * o };
          const Cc = { x: C.x + nx * o, y: C.y + ny * o };
          const isCut = cut > i + 0.01;
          const col = ["#c99a4f", "#e0b96f", "#b9894a"][i];
          return isCut ? (
            <g key={i}>
              <line x1={A.x} y1={A.y} x2={Cc.x - (b.x - a.x) * 0.02} y2={Cc.y - (b.y - a.y) * 0.02} stroke={col} strokeWidth={10} />
              <line x1={Cc.x + (b.x - a.x) * 0.02} y1={Cc.y + (b.y - a.y) * 0.02} x2={B.x} y2={B.y} stroke={col} strokeWidth={10} />
            </g>
          ) : (
            <line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={col} strokeWidth={10} />
          );
        })}
      </g>
    );
  }
  const sag = Math.sqrt(Math.max(0, len * len - d * d)) * 0.8;
  const cx = (a.x + b.x) / 2 + Math.sin(frame / 17 + ph) * 22 * sway;
  const cy = (a.y + b.y) / 2 + sag;
  const p = `M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={p} stroke={INK} strokeWidth={26} />
      <path d={p} stroke="#d9b36c" strokeWidth={16} />
      <path d={p} stroke="#8a6a35" strokeWidth={16} strokeDasharray="5 15" />
    </g>
  );
};

// A boat, local origin = stern at the waterline, bow to the left.
const BoatShape: React.FC<{ len: number; hull: string; cabin: string; frame: number; lit?: boolean; kids?: React.ReactNode; pole?: boolean }> = ({ len, hull, cabin, frame, lit, kids, pole }) => (
  <g>
    {pole ? <line x1={-len * 0.55} y1={-90} x2={-len * 0.55} y2={-520} stroke={INK} strokeWidth={12} /> : null}
    <polygon points={`${-len - 14},-100 24,-84 -34,44 ${-len + 60},44`} fill={hull} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <polygon points={`${-len - 8},-62 14,-52 6,-30 ${-len + 12},-34`} fill="#fff" opacity={0.9} />
    <rect x={-len * 0.6} y={-190} width={len * 0.4} height={106} rx={14} fill={cabin} stroke={INK} strokeWidth={8} />
    <rect x={-len * 0.64} y={-214} width={len * 0.48} height={30} rx={10} fill="#8a4b2f" stroke={INK} strokeWidth={8} />
    <circle cx={-len * 0.4} cy={-138} r={24} fill={lit ? "#ffe08a" : "#bfe6f5"} stroke={INK} strokeWidth={7} />
    <rect x={-len * 0.3} y={-262} width={30} height={52} fill="#7a7380" stroke={INK} strokeWidth={6} />
    {lit
      ? [0, 1, 2].map((i) => {
          const p = ((frame + i * 14) % 42) / 42;
          return <circle key={i} cx={-len * 0.3 + 17 + p * 20} cy={-270 - p * 110} r={14 + p * 26} fill="#fff" opacity={0.55 * (1 - p)} />;
        })
      : null}
    {kids}
  </g>
);

const WALL_BLOCKS = Array.from({ length: 6 }).flatMap((_, r) => Array.from({ length: 18 }).map((_, k) => ({ x: -300 + k * 190 + (r % 2) * 95, y: G + 30 + r * 120 })));
const OTHERS = [
  { bow: 40, len: 380, hull: "#e8683b", cabin: "#ffe2a8", ph: 1 },
  { bow: 540, len: 380, hull: "#f2c230", cabin: "#d8f1fa", ph: 2 },
  { bow: 1620, len: 380, hull: "#2fa77a", cabin: "#ffd6e0", ph: 3 },
  { bow: 2060, len: 380, hull: "#9b5de5", cabin: "#fff1c9", ph: 4 },
];

type Light = "day" | "eve" | "night";
type Pose = { wy: number; deg: number; bow: Pt; at: (lx: number, ly: number) => Pt };
type HarbourOpts = {
  light?: Light;
  w?: number; // tide, 0 high .. 1 low
  len?: number; // Ada's rope length
  cut?: number; // strands cut 0..3
  freed?: number; // seconds since the rope parted (-1 = not parted)
  deg?: number; // override the boat's tilt
  kids?: React.ReactNode; // things on Ada's deck (local to the boat)
  noAda?: boolean;
  loosen?: (i: number) => number; // length of every other rope, per boat
  mist?: boolean;
};

const harbour = (c: Ctx, o: HarbourOpts = {}): { set: React.ReactNode; fx: React.ReactNode; pose: Pose } => {
  const light = o.light ?? "day";
  const w = o.w ?? 0;
  const len = o.len ?? 620;
  const wy = wyOf(w) + Math.sin(c.frame / 22) * 4;
  const freed = o.freed ?? -1;
  const parted = freed >= 0;
  const tilt = hang(wy, len);
  const deg = o.deg ?? (parted ? 0 : tilt);
  const dark = light !== "day";
  const bow = bowOf(wy, deg);
  const at = (lx: number, ly: number): Pt => {
    const r = rot({ x: lx, y: ly }, deg);
    return { x: SX + r.x, y: wy + r.y };
  };
  const K = { x: BX, y: KY };
  const wave = (k: number) => `M-400,${wy} ${Array.from({ length: 48 }).map((_, i) => `L${-400 + i * 70},${wy + Math.sin(i * 0.9 + c.frame / 9 + k) * 7}`).join(" ")} L2900,${wy}`;
  // After the rope parts, its free end drops away from the cut.
  const q = Math.min(1, Math.max(0, freed / 0.9));
  const Cp = { x: K.x + (bow.x - K.x) * 0.16, y: K.y + (bow.y - K.y) * 0.16 };
  const F = { x: Cp.x + (bow.x - 50 - Cp.x) * ease(q, 0, 1), y: Cp.y + (bow.y + 120 - Cp.y) * ease(q, 0, 1) * ease(q, 0, 1) };
  const set = (
    <>
      <Sky mood={dark ? "dusk" : "day"} frame={c.frame} />
      <Skyline mood={dark ? "dusk" : "day"} />
      {/* the quay top and its wall */}
      <rect x={-400} y={G - 12} width={3200} height={42} fill="#cbb89b" stroke={INK} strokeWidth={7} />
      <rect x={-400} y={G + 30} width={3200} height={1100} fill="#8f8a96" />
      {WALL_BLOCKS.map((b, i) => <rect key={i} x={b.x} y={b.y} width={190} height={120} fill="none" stroke="#6c6676" strokeWidth={5} />)}
      {/* water behind the boats */}
      <rect x={-400} y={wy} width={3200} height={1400} fill="#2f7fc2" />
      <path d={wave(0)} fill="#2f7fc2" stroke="#8fd0ff" strokeWidth={5} />
      {/* tide pole on the wall */}
      <g>
        <rect x={1496} y={G + 40} width={46} height={620} fill="#f4ecd8" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <line x1={1496} y1={G + 90 + i * 100} x2={1542} y2={G + 90 + i * 100} stroke={i === 4 ? "#e8202f" : INK} strokeWidth={6} />
            <text x={1519} y={G + 80 + i * 100} fontSize={30} fontWeight={900} textAnchor="middle" fill={i === 4 ? "#e8202f" : INK} fontFamily="Montserrat">{i + 3}</text>
          </g>
        ))}
      </g>
      {/* other boats, each tied loose */}
      {OTHERS.map((b, i) => {
        const sx = b.bow + b.len;
        const py = wy + Math.sin(c.frame / 20 + b.ph) * 5;
        const post = { x: b.bow - 230, y: KY };
        const bw = { x: b.bow - 14, y: py - 100 };
        return (
          <g key={i}>
            <rect x={post.x - 16} y={KY} width={32} height={G - KY + 6} fill="#6a4a33" stroke={INK} strokeWidth={6} />
            <g transform={`translate(${sx} ${py})`}>
              <BoatShape len={b.len} hull={b.hull} cabin={b.cabin} frame={c.frame} />
            </g>
            <Rope a={{ x: post.x, y: KY }} b={bw} len={(o.loosen ? o.loosen(i) : 620) + 0} frame={c.frame} ph={b.ph} />
          </g>
        );
      })}
      {/* Ada's post and boat */}
      <rect x={BX - 18} y={KY} width={36} height={G - KY + 6} fill="#6a4a33" stroke={INK} strokeWidth={6} />
      {o.noAda ? null : (
        <g transform={`translate(${SX} ${wy}) rotate(${deg})`}>
          <BoatShape len={BL} hull="#3f86f2" cabin="#ffe9b0" frame={c.frame} lit={dark} kids={o.kids} />
        </g>
      )}
      {/* the rope, on top of the boat's bow */}
      {o.noAda ? <Rope a={K} b={{ x: K.x + 40, y: K.y + 200 }} len={420} frame={c.frame} /> : null}
      {!o.noAda && !parted ? (
        <>
          <Rope a={K} b={bow} len={len} frame={c.frame} cut={o.cut} ph={0.5} />
          <ellipse cx={K.x} cy={K.y} rx={len < 500 ? 30 : 17} ry={len < 500 ? 26 : 15} fill="#c99a4f" stroke={INK} strokeWidth={7} />
        </>
      ) : null}
      {!o.noAda && parted ? (
        <>
          <Rope a={F} b={bow} len={Math.hypot(F.x - bow.x, F.y - bow.y) + 60} frame={c.frame} />
          <path d={`M${K.x},${K.y} q${14 + 6 * Math.sin(c.frame / 5)},50 -6,${95}`} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" />
          <path d={`M${K.x},${K.y} q${14 + 6 * Math.sin(c.frame / 5)},50 -6,${95}`} fill="none" stroke="#d9b36c" strokeWidth={14} strokeLinecap="round" />
          <ellipse cx={K.x} cy={K.y} rx={26} ry={22} fill="#c99a4f" stroke={INK} strokeWidth={7} />
        </>
      ) : null}
      {/* water in front of the hulls */}
      <rect x={-400} y={wy + 8} width={3200} height={1400} fill="#2a78bd" opacity={0.55} />
      <path d={wave(2)} fill="none" stroke="#fff" strokeWidth={5} opacity={0.6} />
      <LampPost x={200} mood={dark ? "dusk" : "day"} frame={c.frame} />
      <LampPost x={2150} mood={dark ? "dusk" : "day"} frame={c.frame} />
      <g>
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${1700 + i * 170} ${G})`}>
            <rect x={-60} y={-110} width={120} height={110} fill="#c98a4b" stroke={INK} strokeWidth={7} />
            <path d="M-60,-55 H60 M0,-110 V0" stroke={INK} strokeWidth={5} />
          </g>
        ))}
      </g>
    </>
  );
  const fx = dark ? (
    <g>
      <rect x={-400} y={-400} width={3200} height={2700} fill={light === "night" ? "#0d1440" : "#5a2a5e"} opacity={light === "night" ? 0.42 : 0.2} />
      {light === "night" ? <circle cx={1900} cy={400} r={110} fill="#f6f1c8" opacity={0.9} /> : null}
      {!o.noAda ? <circle cx={at(-BL * 0.4, -138).x} cy={at(-BL * 0.4, -138).y} r={46} fill="#ffd773" opacity={0.65} /> : null}
    </g>
  ) : null;
  return { set, fx, pose: { wy, deg, bow, at } };
};

// ---------------------------------------------------------------- people and props
const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const ada = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "ada", x, { hat: "👒", ...o });
const youngAda = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "ada", x, { s: 1.35, ...o });
// A character standing on Ada's deck (no ground shadow).
const onDeck = (c: Ctx, id: string, p: Pt, o: WhoOptions = {}) => (
  <CharacterView key={id} character={c.cast[id]} x={p.x} y={p.y} s={o.s ?? 1.4} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} rot={o.rot} talk={o.talk ? 0.35 + 0.35 * Math.abs(Math.sin(c.frame / 3)) : 0} />
);

const Dog: React.FC<{ x: number; y: number; bark: number; frame: number; flip?: boolean }> = ({ x, y, bark, frame, flip }) => (
  <g transform={`translate(${x} ${y - Math.abs(Math.sin(frame / 3)) * 14 * bark}) scale(${flip ? -1 : 1} 1)`}>
    <text x={0} y={0} fontSize={150} textAnchor="middle">🐕</text>
  </g>
);

// The silver letter opener; (x,y) is the hand, saw = 0..1 how hard it is working.
const Opener: React.FC<{ x: number; y: number; frame: number; saw?: number; a?: number }> = ({ x, y, frame, saw = 0, a = -30 }) => (
  <g transform={`translate(${x + Math.sin(frame / 2.2) * 16 * saw} ${y + Math.sin(frame / 2.2) * 5 * saw}) rotate(${a})`}>
    <rect x={-8} y={-10} width={70} height={22} rx={8} fill="#8a4b2f" stroke={INK} strokeWidth={5} />
    <polygon points="60,-12 190,-3 60,12" fill="#e4eaf0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

const Bubble2: React.FC<{ x: number; y: number; p: number; text: string }> = ({ x, y, p, text }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1, p * 3)})`}>
      <ellipse cx={0} cy={0} rx={80} ry={58} fill="#fff" stroke={INK} strokeWidth={6} />
      <polygon points="-20,44 10,52 -30,92" fill="#fff" stroke={INK} strokeWidth={6} />
      <text x={0} y={20} fontSize={58} fontWeight={900} textAnchor="middle" fill="#e63946" fontFamily="Montserrat">{text}</text>
    </g>
  );

const TowerClock: React.FC<{ h: number; m: number; shake?: number }> = ({ h, m, shake = 0 }) => (
  <g transform={`translate(1200 760) rotate(${Math.sin(shake * 40) * shake * 2})`}>
    <rect x={-380} y={-460} width={760} height={1900} fill="#b9a58a" stroke={INK} strokeWidth={10} />
    <polygon points="-430,-460 0,-800 430,-460" fill="#a8412f" stroke={INK} strokeWidth={10} />
    <circle r={300} fill="#fff8e7" stroke={INK} strokeWidth={18} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-262} x2={0} y2={i % 3 ? -240 : -215} stroke={INK} strokeWidth={i % 3 ? 9 : 16} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={22} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-225} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={22} fill={INK} />
  </g>
);

const Loaf: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <ellipse rx={80} ry={36} fill="#d9902f" stroke={INK} strokeWidth={6} />
    <path d="M-46,-8 l18,-20 M-10,-12 l18,-20 M26,-10 l18,-20" stroke="#f6d38a" strokeWidth={7} strokeLinecap="round" />
  </g>
);

// Things that slide off Ada's deck in the old night, then fall into the sea.
const Slider: React.FC<{ emoji: string; t0: number; t: number; pose: Pose; from: number; vx: number }> = ({ emoji, t0, t, pose, from, vx }) => {
  const s = t - t0;
  if (s < 0) {
    const p = pose.at(from, -130);
    return <text x={p.x} y={p.y} fontSize={90} textAnchor="middle" transform={`rotate(${pose.deg} ${p.x} ${p.y})`}>{emoji}</text>;
  }
  const q = Math.min(1, s / 0.7);
  const lx = from + (10 - from) * q * q;
  if (q < 1) {
    const p = pose.at(lx, -130);
    return <text x={p.x} y={p.y} fontSize={90} textAnchor="middle" transform={`rotate(${pose.deg + q * 40} ${p.x} ${p.y})`}>{emoji}</text>;
  }
  const f = s - 0.7;
  const p0 = pose.at(10, -130);
  const y = p0.y + 900 * f * f;
  if (y > pose.wy + 30) {
    const fade = Math.max(0, 1 - (y - pose.wy - 30) / 260);
    return <text x={p0.x + vx * f} y={y} fontSize={90} textAnchor="middle" opacity={fade}>{emoji}</text>;
  }
  return <text x={p0.x + vx * f} y={y} fontSize={90} textAnchor="middle" transform={`rotate(${f * 200} ${p0.x + vx * f} ${y})`}>{emoji}</text>;
};

// The shot every loop starts and ends on: a loose rope swaying, close.
const ropeClose = (z: number): Cam => ({ x: 1120, y: G + 210, z });

// ---------------------------------------------------------------- the shots
const shots: Film["shots"] = {
  // "Nobody in Yapton may pull a rope tight. Yesterday, I did."
  rule: (c) => {
    const yes = c.at("yesterday", 2.5);
    const h = harbour(c, { w: 0.05, len: 620 });
    if (c.t < yes)
      return { cam: lerpCam(ropeClose(3.4), { x: 1180, y: G + 150, z: 1.0 }, ease(c.t, 0.4, yes - 0.1)), set: h.set, fx: h.fx, actors: pip(c, 760, { mood: "happy", hold: "✉️" }) };
    return {
      cam: lerpCam({ x: 760, y: pipFace(c), z: 2.5 }, { x: 760, y: pipFace(c), z: 3.1 }, ease(c.t, yes, end(c))),
      set: h.set,
      fx: h.fx,
      actors: pip(c, 760, { mood: "sad", talk: c.t < c.dur }),
    };
  },
  // "Forty boats bob in Yapton harbour. Every rope hangs loose."
  harbour: (c) => {
    const rope = c.at("rope", 2.6);
    const h = harbour(c, { w: 0.08, len: 620 });
    return {
      cam: c.t < rope - 0.2 ? lerpCam({ x: 300, y: G + 220, z: 1.25 }, { x: 1900, y: G + 220, z: 1.25 }, ease(c.t, 0, rope)) : lerpCam({ x: 1560, y: G + 150, z: 2.0 }, { x: 1560, y: G + 150, z: 2.5 }, ease(c.t, rope - 0.2, end(c))),
      set: h.set,
      fx: h.fx,
      actors: null,
    };
  },
  // "I'm Pip, the mailman. I open everything. I asked old Ada why. "Plenty of slack, Pip," she said. "For ropes, and mailmen."" + Yap! Yap! YAP!
  pip: (c) => {
    const open = c.at("open", 1.9);
    const asked = c.at("asked", 2.9) - 0.2;
    const plenty = c.at("plenty", 4.3) - 0.2;
    const h = harbour(c, { w: 0.05, len: 620 });
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 1100, y: pipFace(c), z: 3 }, { x: 1100, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: h.set,
        fx: h.fx,
        actors: pip(c, 1100, { mood: "happy", talk: true }),
        shake: 5,
      };
    if (c.t < asked) {
      const px = 900;
      return {
        cam: lerpCam({ x: px + 60, y: G - 300, z: 2.1 }, { x: px + 60, y: G - 300, z: 2.4 }, ease(c.t, 0, asked)),
        set: h.set,
        fx: h.fx,
        actors: (
          <>
            {pip(c, px, { mood: "smug", hold: "✉️", talk: c.t < open + 0.5 })}
            <Opener x={px + 190} y={G - 140} frame={c.frame} saw={c.t > open - 0.5 ? 1 : 0.2} a={-70} />
          </>
        ),
      };
    }
    const deck = h.pose.at(-250, -84);
    const people = (
      <>
        {pip(c, 840, { mood: "happy", talk: c.t < plenty - 0.3 })}
        {onDeck(c, "ada", deck, { hat: "👒", flip: true, mood: c.t > plenty ? "smug" : "happy", talk: c.t > plenty && c.t < c.dur - 0.2 })}
      </>
    );
    return {
      cam: c.t < plenty ? lerpCam({ x: 1010, y: G + 20, z: 1.5 }, { x: 1010, y: G + 20, z: 1.7 }, ease(c.t, asked, plenty)) : lerpCam({ x: deck.x, y: deck.y - 160, z: 2.3 }, { x: deck.x, y: deck.y - 160, z: 2.7 }, ease(c.t, plenty, c.dur)),
      set: h.set,
      fx: h.fx,
      actors: people,
    };
  },
  // "Then her rope tripped me. My letters went in the sea. So I hauled it tight. Double knot."
  trip: (c) => {
    const tr = c.at("tripped", 1.5);
    const sea = c.at("sea", 3.3);
    const hauled = c.at("hauled", 4.6);
    const dbl = c.at("double", 6.0);
    const wy = wyOf(0.05);
    const tighten = ease(c.t, hauled, hauled + 0.7);
    const len = 620 - 200 * tighten;
    const h = harbour(c, { w: 0.05, len });
    const letters = [0, 1, 2, 3, 4].map((i) => {
      const p = (c.t - tr - 0.15 - i * 0.07) / 1.1;
      if (p <= 0) return null;
      const x0 = BX - 30;
      const x = x0 + (1180 + i * 70 - x0) * Math.min(1, p);
      const y = G - 180 + (wy - (G - 180)) * Math.min(1, p) - Math.sin(Math.min(1, p) * Math.PI) * 430;
      return (
        <text key={i} x={x} y={p >= 1 ? wy - 6 + Math.sin(c.frame / 9 + i) * 5 : y} fontSize={80} textAnchor="middle" transform={p < 1 ? `rotate(${p * 360 * (i % 2 ? 1 : -1)} ${x} ${y})` : undefined}>
          ✉️
        </text>
      );
    });
    // Pip walks, trips over the rope lying on the quay, then hauls it.
    const walkX = interpolate(c.t, [0, tr], [BX - 520, BX - 130], clamp);
    const fall = interpolate(c.t, [tr - 0.1, tr + 0.35, tr + 1.3, tr + 1.8], [0, 88, 88, 0], clamp);
    const coil = (
      <path d={`M${BX - 260},${G - 8} q40,-34 90,0 t90,0 t90,0 q30,6 40,-14`} fill="none" stroke="#d9b36c" strokeWidth={16} strokeLinecap="round" />
    );
    if (c.t < sea - 0.5)
      return {
        cam: c.t < tr ? lerpCam({ x: 760, y: G - 250, z: 1.5 }, { x: 860, y: G - 230, z: 1.6 }, ease(c.t, 0, tr)) : lerpCam({ x: 1060, y: G + 120, z: 1.05 }, { x: 1100, y: G + 150, z: 1.2 }, ease(c.t, tr, sea - 0.5)),
        set: (
          <>
            {h.set}
            {coil}
          </>
        ),
        fx: <>{letters}{h.fx}</>,
        actors: pip(c, walkX + 20 * (fall / 88), { mood: c.t > tr ? "shock" : "happy", hold: c.t < tr + 0.1 ? "✉️" : undefined, rot: fall, step: c.t < tr ? c.frame / 8 : undefined }),
        shake: c.t > tr && c.t < tr + 0.35 ? 6 : 0,
      };
    if (c.t < hauled - 0.1)
      return {
        cam: lerpCam({ x: 1180, y: wy - 60, z: 1.8 }, { x: 1200, y: wy - 80, z: 2.2 }, ease(c.t, sea - 0.5, hauled)),
        set: h.set,
        fx: <>{letters}{h.fx}</>,
        actors: null,
      };
    if (c.t < dbl - 0.2)
      return {
        cam: lerpCam({ x: BX + 40, y: G - 200, z: 1.5 }, { x: BX + 40, y: G - 150, z: 1.9 }, ease(c.t, hauled - 0.1, dbl)),
        set: h.set,
        fx: h.fx,
        actors: pip(c, BX - 190, { mood: c.t > hauled + 0.5 ? "smug" : "angry", flip: false, rot: -6 * (1 - tighten) }),
      };
    return {
      cam: lerpCam({ x: BX, y: KY + 20, z: 3.2 }, { x: BX, y: KY + 20, z: 3.6 }, ease(c.t, dbl - 0.2, end(c))),
      set: h.set,
      fx: h.fx,
      actors: null,
    };
  },
  // "I told the baker. He dropped his bread."
  baker: (c) => {
    const baker = c.at("baker", 1.1);
    const drop = c.at("dropped", 2.2);
    const p = Math.min(1, Math.max(0, (c.t - drop) / 0.4));
    const bounce = p >= 1 ? Math.sin(Math.min(1, (c.t - drop - 0.4) / 0.5) * Math.PI) * 40 : 0;
    const set = (
      <>
        <Sky mood="day" frame={c.frame} />
        <Cobbles mood="day" />
        <Bakery frame={c.frame} />
      </>
    );
    if (c.t < baker + 0.2)
      return { cam: lerpCam({ x: 1100, y: pipFace(c), z: 2.2 }, { x: 1150, y: pipFace(c), z: 2.5 }, ease(c.t, 0, baker)), set, actors: pip(c, 1050, { mood: "smug", talk: true }) };
    return {
      cam: lerpCam({ x: 1400, y: G - 330, z: 1.8 }, { x: 1400, y: G - 290, z: 2.0 }, ease(c.t, baker, end(c))),
      grey: c.t > drop,
      set,
      actors: (
        <>
          {pip(c, 1160, { mood: "smug", hold: undefined })}
          {who(c, "baker", 1520, { hat: "chefhat", mood: c.t > drop - 0.2 ? "shock" : "happy", flip: true })}
          <Loaf x={1330} y={G - 175 + p * p * 160 - bounce} r={-20 - p * 50 + bounce / 2} />
        </>
      ),
    };
  },
  // ""Which boat?" he whispered. "Ada's." He looked at the clock. "Tide goes out at seven. Run.""
  clock: (c) => {
    const looked = c.at("looked", 2.6);
    const run = c.at("run", 5.4);
    const ads = looked - 1.0;
    const set = (
      <>
        <Sky mood="day" frame={c.frame} />
        <Cobbles mood="day" />
        <Bakery frame={c.frame} />
      </>
    );
    if (c.t < ads)
      return { cam: lerpCam({ x: 1500, y: pipFace(c), z: 2.3 }, { x: 1500, y: pipFace(c), z: 2.6 }, ease(c.t, 0, ads)), set, grey: true, actors: who(c, "baker", 1500, { hat: "chefhat", mood: "shock", flip: true, talk: true }) };
    if (c.t < looked - 0.1)
      return { cam: lerpCam({ x: 1000, y: pipFace(c), z: 2.4 }, { x: 1000, y: pipFace(c), z: 2.7 }, ease(c.t, ads, looked)), set, grey: true, actors: pip(c, 1000, { mood: "sad", talk: true, flip: true }) };
    if (c.t < run - 0.25) {
      const m = 40 + (c.t - looked) * 4;
      return {
        cam: lerpCam({ x: 1200, y: 830, z: 1.15 }, { x: 1200, y: 780, z: 1.4 }, ease(c.t, looked, run)),
        set: (
          <>
            <Sky mood="dusk" frame={c.frame} />
          </>
        ),
        actors: <TowerClock h={6} m={m} />,
      };
    }
    const x = interpolate(c.t, [run, end(c)], [800, 2000], clamp);
    return {
      cam: { x: x + 120, y: G - 330, z: 1.5 },
      set: (
        <>
          <Sky mood="day" frame={c.frame} />
          <Skyline mood="day" />
          <Cobbles mood="day" />
        </>
      ),
      actors: pip(c, x, { mood: "shock", step: c.frame / 7, rot: 9, y: G - Math.abs(Math.sin(c.frame / 3.5)) * 24 }),
      fx: [0, 1, 2].map((i) => {
        const p = ((c.frame + i * 5) % 15) / 15;
        return <circle key={i} cx={x - 100 - p * 90} cy={G - 20 - p * 30} r={18 + p * 24} fill="#fff" opacity={0.5 * (1 - p)} />;
      }),
    };
  },
  // "Long ago, young Ada tied her boat tight. It was her only home."
  young: (c) => {
    const tight = c.at("tight", 2.0);
    const home = c.at("home", 3.6) - 0.5;
    const tighten = ease(c.t, tight - 0.3, tight + 0.5);
    const h = harbour(c, { light: "eve", w: 0.02, len: 620 - 200 * tighten, kids: null });
    return {
      cam: c.t < home ? lerpCam({ x: BX - 40, y: G - 220, z: 1.5 }, { x: BX - 20, y: G - 150, z: 1.8 }, ease(c.t, 0, home)) : lerpCam({ x: SX - 260, y: wyOf(0.02) - 200, z: 1.7 }, { x: SX - 260, y: wyOf(0.02) - 200, z: 2.3 }, ease(c.t, home, end(c))),
      sepia: true,
      warm: true,
      set: h.set,
      fx: h.fx,
      actors: c.t < home ? youngAda(c, BX - 190, { mood: tighten > 0.5 ? "smug" : "happy", rot: -6 * (1 - tighten) }) : null,
    };
  },
  // "At midnight, the tide went out. The rope didn't. The boat hung by its nose, and tipped."
  night: (c) => {
    const tide = c.at("tide", 1.5);
    const nose = c.at("nose", 4.6);
    const w = 0.02 + 0.95 * ease(c.t, tide, nose + 1.2);
    const h = harbour(c, { light: "night", w, len: 420 });
    return {
      cam: lerpCam({ x: 1250, y: G + 250, z: 0.95 }, { x: 1150, y: G + 330, z: 1.25 }, ease(c.t, 0, end(c))),
      sepia: true,
      set: h.set,
      fx: h.fx,
      actors: null,
    };
  },
  // "Everything slid into the sea. Her bed. Her kettle. Her wedding dress."
  sank: (c) => {
    const bed = c.at("bed", 2.4);
    const kettle = c.at("kettle", 3.3);
    const dress = c.at("dress", 4.2);
    const h = harbour(c, { light: "night", w: 1.0, len: 420, kids: null });
    const items = (
      <>
        <Slider emoji="🛏️" t0={bed - 0.5} t={c.t} pose={h.pose} from={-300} vx={90} />
        <Slider emoji="🫖" t0={kettle - 0.5} t={c.t} pose={h.pose} from={-240} vx={130} />
        <Slider emoji="👗" t0={dress - 0.5} t={c.t} pose={h.pose} from={-280} vx={70} />
      </>
    );
    return {
      cam: lerpCam({ x: SX - 250, y: wyOf(1.0) - 250, z: 1.3 }, { x: SX - 100, y: wyOf(1.0) - 180, z: 1.45 }, ease(c.t, 0, end(c))),
      sepia: true,
      set: h.set,
      fx: (
        <>
          {items}
          {h.fx}
        </>
      ),
      actors: youngAda(c, 640, { mood: "shock", flip: false }),
    };
  },
  // "By morning, it was gone. Next day, every rope in Yapton was tied loose."
  loose: (c) => {
    const next = c.at("next", 2.2);
    const every = c.at("every", 3.4);
    if (c.t < next - 0.2) {
      const h = harbour(c, { light: "day", w: 1.0, len: 420, noAda: true });
      return {
        cam: lerpCam({ x: 1300, y: G + 220, z: 1.25 }, { x: BX + 60, y: G + 60, z: 1.6 }, ease(c.t, 0, next)),
        sepia: true,
        set: h.set,
        fx: h.fx,
        actors: youngAda(c, BX - 130, { mood: "sad", flip: false }),
      };
    }
    const loosen = (i: number) => 420 + 230 * ease(c.t, every + i * 0.35 - 0.3, every + i * 0.35 + 0.4);
    const h = harbour(c, { light: "day", w: 0.1, len: 620, loosen });
    return {
      cam: lerpCam({ x: 300, y: G + 220, z: 1.2 }, { x: 1900, y: G + 220, z: 1.2 }, ease(c.t, next, end(c))),
      sepia: true,
      set: h.set,
      fx: h.fx,
      actors: null,
    };
  },
  // "I ran. The water was draining fast. Biscuit, her dog, barked on the deck."
  run: (c) => {
    const water = c.at("water", 1.0);
    const bis = c.at("biscuit", 2.6) - 0.1;
    const rx = interpolate(c.t, [0, water + 0.2], [300, 880], clamp);
    if (c.t < water - 0.2) {
      const h = harbour(c, { light: "eve", w: 0.2, len: 420 });
      return {
        cam: { x: rx + 140, y: G - 330, z: 1.5 },
        set: h.set,
        fx: h.fx,
        actors: pip(c, rx, { mood: "shock", step: c.frame / 7, rot: 9, y: G - Math.abs(Math.sin(c.frame / 3.5)) * 24 }),
      };
    }
    const w = 0.2 + 0.22 * ease(c.t, water - 0.2, bis);
    const h = harbour(c, { light: "eve", w, len: 420 });
    if (c.t < bis)
      return { cam: lerpCam({ x: 1519, y: G + 330, z: 1.9 }, { x: 1519, y: G + 330, z: 2.2 }, ease(c.t, water - 0.2, bis)), set: h.set, fx: h.fx, actors: null };
    const dog = h.pose.at(-340, -84);
    const bark = ease(c.t, bis, bis + 0.3);
    return {
      cam: lerpCam({ x: dog.x, y: dog.y - 120, z: 2.1 }, { x: dog.x, y: dog.y - 120, z: 2.5 }, ease(c.t, bis, end(c))),
      set: h.set,
      fx: (
        <>
          <Dog x={dog.x} y={dog.y + 10} bark={bark} frame={c.frame} />
          <Bubble2 x={dog.x - 140} y={dog.y - 230} p={ease(c.t, bis + 0.2, bis + 0.5)} text="WOOF!" />
          {h.fx}
        </>
      ),
      actors: null,
    };
  },
  // "The rope pulled straight. The bow lifted. The deck began to lean."
  lean: (c) => {
    const bow = c.at("bow", 1.6) - 0.1;
    const deck = c.at("deck", 2.9) - 0.1;
    const w = 0.45 + 0.35 * ease(c.t, 0, end(c));
    const h = harbour(c, { light: "eve", w, len: 420 });
    const dogP = h.pose.at(-340 + 130 * ease(c.t, deck, end(c)), -84);
    const dog = <Dog x={dogP.x} y={dogP.y + 10} bark={1} frame={c.frame} />;
    const cams: Cam =
      c.t < bow
        ? lerpCam({ x: BX + 20, y: KY + 90, z: 2.4 }, { x: BX + 30, y: KY + 130, z: 2.2 }, ease(c.t, 0, bow))
        : c.t < deck
          ? lerpCam({ x: h.pose.bow.x + 60, y: h.pose.bow.y - 60, z: 1.7 }, { x: h.pose.bow.x + 60, y: h.pose.bow.y - 20, z: 1.4 }, ease(c.t, bow, deck))
          : lerpCam({ x: SX - 280, y: wyOf(w) - 200, z: 1.2 }, { x: SX - 280, y: wyOf(w) - 160, z: 1.5 }, ease(c.t, deck, end(c)));
    return { cam: cams, set: h.set, fx: <>{dog}{h.fx}</>, actors: c.t < bow ? pip(c, BX - 190, { mood: "shock" }) : null, shake: c.t < bow ? 2 : 0 };
  },
  // "I tugged the knot. Stuck. The seven o'clock bell began."
  stuck: (c) => {
    const stuck = c.at("stuck", 1.5);
    const bell = c.at("bell", 3.0) - 0.3;
    if (c.t >= bell) {
      const q = c.t - bell;
      return { cam: lerpCam({ x: 1200, y: 760, z: 1.2 }, { x: 1200, y: 740, z: 1.45 }, ease(c.t, bell, end(c))), set: <Sky mood="dusk" frame={c.frame} />, actors: <TowerClock h={7} m={0} shake={Math.exp(-q * 1.5) * Math.sin(q * 30) * 0.5 + 0.08} />, shake: 6 };
    }
    const h = harbour(c, { light: "eve", w: 0.8, len: 420 });
    const yank = c.t < stuck ? Math.sin(c.frame / 2.5) * 7 : 0;
    return {
      cam: lerpCam({ x: BX + 10, y: G - 260, z: 2.2 }, { x: BX + 10, y: G - 220, z: 2.6 }, ease(c.t, 0, bell)),
      set: h.set,
      fx: h.fx,
      actors: pip(c, BX - 175 + yank, { mood: c.t < stuck ? "angry" : "shock", rot: -8 }),
    };
  },
  // "The rope had no slack. So I made some, with my letter opener."
  saw: (c) => {
    const made = c.at("made", 1.9);
    const cut = 2.2 * ease(c.t, made, end(c));
    const h = harbour(c, { light: "eve", w: 0.8, len: 420, cut });
    if (c.t < made - 0.3)
      return { cam: lerpCam({ x: (BX + h.pose.bow.x) / 2, y: (KY + h.pose.bow.y) / 2, z: 1.0 }, { x: BX + 40, y: KY + 120, z: 1.7 }, ease(c.t, 0, made - 0.3)), set: h.set, fx: h.fx, actors: pip(c, BX - 190, { mood: "angry" }) };
    return {
      cam: lerpCam({ x: BX + 40, y: G - 110, z: 2.7 }, { x: BX + 50, y: G - 90, z: 3.1 }, ease(c.t, made - 0.3, end(c))),
      set: h.set,
      fx: (
        <>
          {h.fx}
          <Opener x={BX + 8} y={G - 165} frame={c.frame} saw={1} a={15} />
        </>
      ),
      actors: pip(c, BX - 175, { mood: "angry", talk: false }),
    };
  },
  // "The last strand snapped. The boat dropped flat, and rocked."
  snap: (c) => {
    const snapped = c.at("snapped", 1.0);
    const s = Math.max(0, c.t - snapped);
    const d0 = hang(wyOf(0.8), 420);
    const deg = c.t < snapped ? d0 : d0 * Math.exp(-4.5 * s) * Math.cos(9 * s);
    const h = harbour(c, { light: "eve", w: 0.8, len: 420, cut: c.t < snapped ? 2.4 : 3, freed: c.t < snapped ? -1 : s, deg });
    const dogP = h.pose.at(-340, -84);
    return {
      cam: c.t < snapped - 0.2 ? lerpCam({ x: BX + 30, y: KY + 40, z: 3.3 }, { x: BX + 40, y: KY + 60, z: 3.6 }, ease(c.t, 0, snapped)) : lerpCam({ x: 1300, y: G + 190, z: 1.1 }, { x: 1300, y: G + 230, z: 1.3 }, ease(c.t, snapped - 0.2, end(c))),
      set: h.set,
      fx: (
        <>
          {c.t >= snapped - 0.2 ? <Dog x={dogP.x} y={dogP.y + 10} bark={c.t > snapped + 1 ? 1 : 0.2} frame={c.frame} /> : null}
          {h.fx}
        </>
      ),
      actors: pip(c, BX - 190, { mood: c.t < snapped ? "angry" : "shock", rot: c.t > snapped ? -10 * Math.exp(-4 * s) : 0 }),
      shake: c.t > snapped && c.t < snapped + 0.3 ? 8 : 0,
    };
  },
  // "Ada came down the quay with her basket. She looked at the rope. At me."
  ada: (c) => {
    const looked = c.at("looked", 2.6);
    const at = c.at("at", 3.9);
    const h = harbour(c, { light: "eve", w: 0.8, len: 420, freed: 9 });
    const ax = interpolate(c.t, [0, looked - 0.3], [-100, 700], clamp);
    const set = h.set;
    const dogP = h.pose.at(-340, -84);
    const dog = <Dog x={dogP.x} y={dogP.y + 10} bark={0} frame={c.frame} />;
    if (c.t < looked - 0.2)
      return { cam: { x: ax + 260, y: G - 300, z: 1.5 }, set, fx: <>{dog}{h.fx}</>, actors: ada(c, ax, { s: 1.5, hold: "🧺", step: c.frame / 9 }) };
    if (c.t < at - 0.2)
      return { cam: lerpCam({ x: BX + 10, y: KY + 80, z: 2.6 }, { x: BX + 10, y: KY + 90, z: 3.0 }, ease(c.t, looked - 0.2, at)), set, fx: <>{dog}{h.fx}</>, actors: null };
    return { cam: lerpCam({ x: 780, y: pipFace(c), z: 2.4 }, { x: 780, y: pipFace(c), z: 2.8 }, ease(c.t, at - 0.2, end(c))), set, fx: <>{dog}{h.fx}</>, actors: pip(c, 780, { mood: "sad" }) };
  },
  // ""Plenty of slack, Pip," she said, and held her blanket open."
  blanket: (c) => {
    const plenty = c.at("plenty", 0.3);
    const blanket = c.at("blanket", 2.4) - 0.2;
    const open = ease(c.t, blanket, blanket + 0.6);
    const h = harbour(c, { light: "eve", w: 0.8, len: 420, freed: 9 });
    const cx = 760;
    const dogP = h.pose.at(-340, -84);
    return {
      cam: c.t < blanket ? lerpCam({ x: cx + 110, y: pipFace(c), z: 2.1 }, { x: cx + 110, y: pipFace(c), z: 2.3 }, ease(c.t, 0, blanket)) : lerpCam({ x: cx + 100, y: G - 280, z: 1.7 }, { x: cx + 100, y: G - 280, z: 1.85 }, ease(c.t, blanket, end(c))),
      warm: true,
      set: h.set,
      fx: (
        <>
          <Dog x={dogP.x} y={dogP.y + 10} bark={0} frame={c.frame} />
          {h.fx}
        </>
      ),
      actors: (
        <>
          {pip(c, cx + 230 - 30 * open, { mood: c.t > blanket + 0.5 ? "happy" : "sad", flip: true })}
          {ada(c, cx - 30, { s: 1.5, mood: "smug", talk: c.t > plenty && c.t < blanket - 0.2 })}
          {open > 0 ? (
            <g transform={`translate(${cx + 80} ${G - 290}) scale(${open} 1)`}>
              <path d="M0,0 Q60,-40 120,0 L130,230 Q60,260 -10,230 Z" fill="#e8665a" stroke={INK} strokeWidth={7} />
              <path d="M10,60 H120 M10,130 H122 M10,190 H125 M40,-10 V240 M85,-10 V245" stroke="#ffd0a8" strokeWidth={6} opacity={0.8} />
            </g>
          ) : null}
        </>
      ),
    };
  },
  // "So I don't care how messy it looks..." (loops to the first shot)
  end: (c) => {
    const h = harbour(c, { w: 0.05, len: 620 });
    return {
      cam: lerpCam({ x: 700, y: G - 280, z: 1.7 }, ropeClose(3.4), ease(c.t, 1.1, end(c) + 0.6)),
      set: h.set,
      fx: h.fx,
      actors: c.t < 2.6 ? pip(c, 760, { mood: "smug", talk: c.t < 1.9, hold: "✉️" }) : null,
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "trip", word: "tripped", sound: "thud", volume: 0.5 },
    { scene: "trip", word: "sea", sound: "pop", volume: 0.3 },
    { scene: "trip", word: "knot", sound: "mouseClick", volume: 0.8 },
    { scene: "baker", word: "dropped", sound: "thud", volume: 0.4 },
    { scene: "clock", word: "looked", sound: "tick", volume: 0.5 },
    { scene: "clock", word: "run", sound: "swish", volume: 0.4 },
    { scene: "night", word: "tipped", sound: "thud", volume: 0.4 },
    { scene: "sank", word: "bed", sound: "pop", volume: 0.3 },
    { scene: "sank", word: "kettle", sound: "pop", volume: 0.3 },
    { scene: "sank", word: "dress", sound: "pop", volume: 0.3 },
    { scene: "run", word: "woof", sound: "pop", volume: 0.3 },
    { scene: "stuck", word: "bell", sound: "ding", volume: 0.7 },
    { scene: "saw", word: "made", sound: "swish", volume: 0.3 },
    { scene: "snap", word: "snapped", sound: "pop", volume: 0.6 },
    { scene: "snap", word: "dropped", sound: "thud", volume: 0.5 },
    { scene: "blanket", word: "blanket", sound: "sparkle", volume: 0.35 },
  ],
};
