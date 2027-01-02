import React from "react";
import { CharacterView, characterHeight } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { GROUND } from "../sets";

// 2027-01-02: Sofa Cake. The doorstep street (Pip's house, the bakery, the clock tower), the bakery inside and the palace hall.
const INK = "#15121c";
const G = GROUND;
const RED = "#e5383b";
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FONT = "Montserrat";

// ---------- layout ----------
const CAKEX = 1250; // the doorstep: where the cake stands
const num = (a: number, b: number, p: number) => a + (b - a) * p;

type PO = WhoOptions & { sq?: number; mouth?: number; tears?: boolean };
const P: React.FC<{ c: Ctx; id: string; x: number; y?: number; o?: PO }> = ({ c, id, x, y = G, o = {} }) => (
  <CharacterView character={c.cast[id] as Character} x={x} y={y} s={o.s ?? 1.8} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} tears={o.tears} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} id="pip" x={x} y={y} o={{ hat: "🧢", ...o }} />;
const king = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="king" c={c} id="king" x={x} y={y} o={{ s: 2.1, ...o }} />;
const baker = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="baker" c={c} id="baker" x={x} y={y} o={{ s: 1.3, hat: undefined, ...o }} />;

// Where a body part is: a point on the character (local x toward the face, y up from the feet as a fraction of the height).
const body = (c: Ctx, id: string, x: number, y: number, s: number, flip: boolean, rot: number, fx: number, fy: number): [number, number] => {
  const h = characterHeight(c.cast[id] as Character) * s;
  const lx = fx * h;
  const ly = -fy * h;
  const r = (rot * Math.PI) / 180;
  const rx = lx * Math.cos(r) - ly * Math.sin(r);
  const ry = lx * Math.sin(r) + ly * Math.cos(r);
  return [x + (flip ? -rx : rx), y + ry];
};
const Arm: React.FC<{ x1: number; y1: number; x2: number; y2: number; col: string; w?: number; hand?: boolean }> = ({ x1, y1, x2, y2, col, w = 24, hand = true }) => (
  <g>
    <path d={`M${x1},${y1} L${x2},${y2}`} stroke={INK} strokeWidth={w + 12} strokeLinecap="round" />
    <path d={`M${x1},${y1} L${x2},${y2}`} stroke={col} strokeWidth={w} strokeLinecap="round" />
    {hand ? <circle cx={x2} cy={y2} r={w * 0.85} fill={col} {...st} strokeWidth={5} /> : null}
  </g>
);
const Hand: React.FC<{ x: number; y: number; col: string; w?: number }> = ({ x, y, col, w = 24 }) => <circle cx={x} cy={y} r={w * 0.85} fill={col} {...st} strokeWidth={5} />;
const PIPCOL = "#69db7c";
const KINGCOL = "#9775fa";

const sweat = (c: Ctx, x: number, y: number, n = 3) => (
  <g>
    {Array.from({ length: n }).map((_, k) => {
      const p = ((c.frame + k * 9) % 27) / 27;
      return <path key={k} d="M0,-18 C9,-4 13,3 13,9 A13,13 0 1 1 -13,9 C-13,3 -9,-4 0,-18 Z" fill="#7fd3ff" stroke={INK} strokeWidth={3} transform={`translate(${x + (k - 1) * 64} ${y + p * 90})`} opacity={1 - p * 0.7} />;
    })}
  </g>
);
const Word: React.FC<{ x: number; y: number; text: string; s?: number; rot?: number; col?: string }> = ({ x, y, text, s = 1, rot = 0, col = "#ffd166" }) => (
  <text x={x} y={y} fontSize={90 * s} fontWeight={900} textAnchor="middle" fill={col} stroke={INK} strokeWidth={9} paintOrder="stroke" fontFamily={FONT} transform={`rotate(${rot} ${x} ${y})`}>
    {text}
  </text>
);
const Dust: React.FC<{ x: number; y: number; frame: number; n?: number; r?: number }> = ({ x, y, frame, n = 6, r = 60 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((frame * 2 + i * 13) % 40) / 40;
      return <circle key={i} cx={x + (i - n / 2) * r * 0.9 + p * (i % 2 ? 40 : -40)} cy={y - p * 70} r={r * (0.5 + p * 0.7)} fill="#efe6d2" stroke={INK} strokeWidth={4} opacity={0.85 - p * 0.8} />;
    })}
  </g>
);

const guard = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="guard" c={c} id="guard" x={x} y={y} o={{ s: 1.7, hat: undefined, ...o }} />;
const extra = (c: Ctx, id: string, x: number, y: number, o: PO = {}) => <P key={id} c={c} id={id} x={x} y={y} o={{ s: 1.5, hat: undefined, ...o }} />;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const PINK = "#ffb3d1";
const PINK2 = "#ff8fb8";
const CREAM = "#fff8ef";
const SPONGE = "#ffe2a0";
const CHOC = "#8a4b2f";

// ---------- small props ----------
const Candle: React.FC<{ x: number; y: number; frame: number; s?: number; lit?: number }> = ({ x, y, frame, s = 1, lit = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-100} width={28} height={100} rx={6} fill="#fff" {...st} strokeWidth={6} />
    <path d="M-14,-80 L14,-64 M-14,-52 L14,-36 M-14,-24 L14,-8" stroke="#e5383b" strokeWidth={9} />
    {lit > 0 ? (
      <g transform={`translate(0 -108) scale(${lit} ${lit * (1 + Math.sin(frame / 2.2) * 0.12)})`}>
        <path d="M0,-78 C30,-40 34,-12 0,6 C-34,-12 -30,-40 0,-78 Z" fill="#ffa94d" {...st} strokeWidth={5} />
        <path d="M0,-44 C14,-24 16,-8 0,2 C-16,-8 -14,-24 0,-44 Z" fill="#ffe066" />
      </g>
    ) : null}
  </g>
);
const Crumbs: React.FC<{ x: number; y: number; frame: number; n?: number; w?: number; col?: string }> = ({ x, y, frame, n = 8, w = 200, col = PINK }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((frame * 2.4 + i * 17) % 50) / 50;
      return <rect key={i} x={x + (i - n / 2) * (w / n) + Math.sin(i * 3) * 20} y={y + p * 220} width={18 + (i % 3) * 6} height={16 + (i % 2) * 6} rx={4} fill={i % 3 === 0 ? CHOC : col} stroke={INK} strokeWidth={3} transform={`rotate(${p * 200 + i * 40} ${x + (i - n / 2) * (w / n)} ${y + p * 220})`} opacity={1 - p * 0.6} />;
    })}
  </g>
);
const Confetti: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) =>
  p <= 0 || p >= 1 ? null : (
    <g>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2 + i;
        const d = 60 + p * (260 + (i % 4) * 40);
        return <rect key={i} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d + p * p * 160} width={18} height={12} fill={["#ff6b6b", "#ffd43b", "#4dabf7", "#63e6be", "#f783ac"][i % 5]} stroke={INK} strokeWidth={3} transform={`rotate(${i * 50 + p * 400} ${x + Math.cos(a) * d} ${y + Math.sin(a) * d})`} opacity={1 - p * 0.5} />;
      })}
    </g>
  );
const Sofa: React.FC<{ x: number; y: number; s?: number; rot?: number; squash?: number }> = ({ x, y, s = 1, rot = 0, squash = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + squash * 0.18)} ${s * (1 - squash * 0.2)})`}>
    {[-230, 230].map((lx) => <rect key={lx} x={lx - 16} y={-50} width={32} height={50} rx={6} fill="#6b4226" {...st} strokeWidth={6} />)}
    <rect x={-300} y={-330} width={600} height={190} rx={50} fill="#37b24d" {...st} strokeWidth={8} />
    <rect x={-330} y={-230} width={110} height={190} rx={40} fill="#2f9e44" {...st} strokeWidth={8} />
    <rect x={220} y={-230} width={110} height={190} rx={40} fill="#2f9e44" {...st} strokeWidth={8} />
    <rect x={-230} y={-180} width={460} height={130} rx={34} fill="#51cf66" {...st} strokeWidth={8} />
    <path d="M0,-176 V-54" stroke={INK} strokeWidth={5} opacity={0.5} />
    <circle cx={-110} cy={-240} r={9} fill="#2f9e44" stroke={INK} strokeWidth={4} />
    <circle cx={110} cy={-240} r={9} fill="#2f9e44" stroke={INK} strokeWidth={4} />
    <path d="M-300,-100 l-42,-14 l42,-14 l-42,-14 l42,-14" fill="none" stroke="#868e96" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Spring: React.FC<{ x: number; y: number; len?: number; s?: number; rot?: number; wob?: number }> = ({ x, y, len = 120, s = 1, rot = 0, wob = 0 }) => {
  const n = 6;
  let d = `M0,0`;
  for (let i = 0; i < n; i++) d += ` q${26 + wob * 6},${len / n / 2} 0,${len / n / 2} q-${26 + wob * 6},${len / n / 2} 0,${len / n / 2}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={d} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#adb5bd" strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};
const Loaf: React.FC<{ x: number; y: number; w?: number; rot?: number }> = ({ x, y, w = 240, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={-46} width={w} height={92} rx={46} fill="#e0a04a" {...st} strokeWidth={6} />
    <path d={`M${-w / 4},-30 l22,-22 M0,-36 l22,-22 M${w / 4},-30 l22,-22`} stroke="#f8dc9a" strokeWidth={9} strokeLinecap="round" />
  </g>
);
const CheeseWheel: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number }> = ({ x, y, w = 620, h = 150, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={h / 2.4} fill="#ffd43b" {...st} strokeWidth={7} />
    <ellipse cx={-w / 2 + h * 0.6} cy={-h * 0.55} rx={22} ry={18} fill="#f59f00" stroke={INK} strokeWidth={4} />
    <ellipse cx={-w * 0.08} cy={-h * 0.4} rx={30} ry={22} fill="#f59f00" stroke={INK} strokeWidth={4} />
    <ellipse cx={w * 0.2} cy={-h * 0.62} rx={20} ry={16} fill="#f59f00" stroke={INK} strokeWidth={4} />
    <ellipse cx={w / 2 - h * 0.6} cy={-h * 0.36} rx={26} ry={20} fill="#f59f00" stroke={INK} strokeWidth={4} />
  </g>
);
// The real cake: a ten-foot house made of cake. Origin at the middle of its foot. w/d/r = how much of the window, door and roof is eaten (0..1).
const CakeHouse: React.FC<{ x: number; w?: number; d?: number; r?: number; frame: number; card?: boolean }> = ({ x, w = 0, d = 0, r = 0, frame, card = true }) => {
  const f = 1 - r;
  return (
    <g transform={`translate(${x} ${G})`}>
      {/* roof, left half and the right half that gets eaten */}
      <path d="M-500,-640 L0,-1040 L0,-640 Z" fill={CHOC} {...st} strokeWidth={8} />
      <path d="M-380,-640 L-300,-720 M-260,-640 L-160,-740 M-140,-640 L-50,-730 M-330,-720 L-240,-800 M-200,-760 L-120,-830" stroke="#c98a4b" strokeWidth={9} strokeLinecap="round" />
      {r > 0.02 ? <path d="M0,-1040 L0,-640" stroke="#ffe2a0" strokeWidth={34} /> : null}
      {f > 0.02 ? (
        <g>
          <path d={`M0,-1040 L${500 * f},${-1040 + 400 * f} L${500 * f},-640 L0,-640 Z`} fill={CHOC} {...st} strokeWidth={8} />
          <path d="M100,-640 L190,-730 M220,-640 L310,-740 M340,-640 L420,-720 M150,-760 L230,-840" stroke="#c98a4b" strokeWidth={9} strokeLinecap="round" />
          {r > 0.05 ? [0, 1, 2].map((k) => <circle key={k} cx={500 * f} cy={-1040 + 400 * f + 100 + k * 90} r={48} fill={SPONGE} stroke={INK} strokeWidth={5} />) : null}
        </g>
      ) : null}
      {/* walls */}
      <rect x={-450} y={-640} width={900} height={640} fill={PINK} {...st} strokeWidth={9} />
      {[-160, -320, -480].map((yy) => <path key={yy} d={`M-450,${yy} q56,-24 112,0 t112,0 t112,0 t112,0 t112,0 t112,0 t112,0 t112,0`} fill="none" stroke={PINK2} strokeWidth={10} />)}
      {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={-400 + i * 100} cy={-8} r={50} fill={CREAM} {...st} strokeWidth={6} />)}
      {/* windows: left one stays, right one is eaten */}
      <g transform="translate(-250 -430)">
        <rect x={-80} y={-90} width={160} height={180} rx={20} fill="#74c0fc" {...st} strokeWidth={8} />
        <path d="M0,-90 V90 M-80,0 H80" stroke={CREAM} strokeWidth={10} />
      </g>
      {w < 0.05 ? (
        <g transform="translate(250 -430)">
          <rect x={-80} y={-90} width={160} height={180} rx={20} fill="#74c0fc" {...st} strokeWidth={8} />
          <path d="M0,-90 V90 M-80,0 H80" stroke={CREAM} strokeWidth={10} />
        </g>
      ) : (
        <g transform={`translate(250 -430) scale(${0.5 + 0.5 * w})`}>
          {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={Math.cos((i / 10) * 6.283) * 118} cy={Math.sin((i / 10) * 6.283) * 128} r={34} fill={CREAM} stroke={INK} strokeWidth={5} />)}
          <ellipse cx={0} cy={0} rx={116} ry={126} fill={SPONGE} {...st} strokeWidth={7} />
          <ellipse cx={-10} cy={6} rx={80} ry={90} fill="#d9a35a" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {/* the door: chocolate, eaten to an arch */}
      {d < 0.05 ? (
        <g>
          <rect x={-95} y={-340} width={190} height={340} rx={20} fill={CHOC} {...st} strokeWidth={8} />
          <rect x={-70} y={-310} width={60} height={120} rx={8} fill="#a8682f" stroke={INK} strokeWidth={4} />
          <rect x={10} y={-310} width={60} height={120} rx={8} fill="#a8682f" stroke={INK} strokeWidth={4} />
          <circle cx={65} cy={-150} r={14} fill="#ffd43b" stroke={INK} strokeWidth={4} />
        </g>
      ) : (
        <g>
          <path d="M-150,0 V-250 Q-150,-400 0,-400 Q150,-400 150,-250 V0 Z" fill={SPONGE} {...st} strokeWidth={8} />
          <path d="M-112,0 V-250 Q-112,-360 0,-360 Q112,-360 112,-250 V0 Z" fill="#c98a4b" stroke={INK} strokeWidth={5} />
          {[-110, -70, -20, 40, 100].map((a, i) => <circle key={i} cx={a * 1.2} cy={-330 + Math.abs(a) * 0.5} r={24} fill={CREAM} stroke={INK} strokeWidth={4} />)}
        </g>
      )}
      {card ? (
        <g transform="translate(340 -200) rotate(8)">
          <path d="M0,0 V60" stroke={INK} strokeWidth={6} />
          <rect x={-46} y={-62} width={92} height={66} rx={6} fill="#fff" {...st} strokeWidth={5} />
          <path d="M0,-38 c-14,-18 -28,0 0,22 c28,-22 14,-40 0,-22 Z" fill="#e5383b" />
        </g>
      ) : null}
      <Candle x={0} y={-1040} frame={frame} s={1.1} />
    </g>
  );
};
// The fake cake: bread, cheese, a sofa, all under cream. stage 0..3 stacks them; cream 0..1 covers them.
const FakeCake: React.FC<{ x: number; y?: number; stage: number; cream?: number; candle?: number; frame: number; s?: number; cut?: number }> = ({ x, y = G, stage, cream = 0, candle = 0, frame, s = 1, cut = 0 }) => {
  const pb = cl(stage);
  const pc = cl(stage - 1);
  const ps = cl(stage - 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {pb > 0 ? (
        <g transform={`translate(0 ${-(1 - pb) * 700})`}>
          {[-180, 0, 180].map((lx, i) => <Loaf key={i} x={lx + (i % 2) * 24} y={-46} w={250} rot={i - 1} />)}
          {[-100, 100].map((lx, i) => <Loaf key={i} x={lx} y={-134} w={250} rot={(i ? 3 : -3)} />)}
        </g>
      ) : null}
      {pc > 0 ? <g transform={`translate(0 ${-(1 - pc) * 700})`}><CheeseWheel x={0} y={-180} w={650} h={160} /></g> : null}
      {ps > 0 ? <g transform={`translate(0 ${-(1 - ps) * 800})`}><Sofa x={0} y={-340} s={1} squash={Math.max(0, 1 - ps) * 0} /></g> : null}
      {cream > 0 ? (
        <g opacity={cream > 0.98 ? 1 : 0.35 + cream * 0.65}>
          <path d={`M-360,0 V-300 Q-380,-360 -330,-380 Q-330,-560 -310,-640 Q-280,-700 0,-700 Q280,-700 310,-640 Q330,-560 330,-380 Q380,-360 360,-300 V0 Z`} fill={CREAM} opacity={cream} {...st} strokeWidth={8} />
          {[-300, -200, -100, 0, 100, 200, 300].map((lx, i) => <path key={lx} d={`M${lx - 30},-${260 + (i % 3) * 30} q30,${80 + (i % 2) * 40} 60,0`} fill={CREAM} stroke={INK} strokeWidth={5} opacity={cream} />)}
          {[-250, -90, 80, 240].map((lx, i) => <ellipse key={lx} cx={lx} cy={-690 - (i % 2) * 20} rx={70} ry={42} fill={CREAM} stroke={INK} strokeWidth={5} opacity={cream} />)}
          {[-200, 200].map((lx) => <circle key={lx} cx={lx} cy={-730} r={26} fill="#e5383b" stroke={INK} strokeWidth={5} opacity={cream} />)}
          {cream > 0.8 ? <rect x={-372} y={-640} width={70} height={52} rx={22} fill="#2f9e44" {...st} strokeWidth={6} transform="rotate(-14 -340 -614)" /> : null}
          {cream > 0.8 ? <Spring x={352} y={-140} len={80} s={0.9} rot={-90} /> : null}
        </g>
      ) : null}
      {cut > 0 ? <path d={`M${60},-700 L${60 + 120 * cut},${-700 + 360 * cut} L60,-330 Z`} fill="#fff" opacity={0} /> : null}
      {candle > 0 ? <Candle x={0} y={-720} frame={frame} s={1.1} lit={candle} /> : null}
    </g>
  );
};
const Tower: React.FC<{ x: number; hr: number; mn: number }> = ({ x, hr, mn }) => (
  <g transform={`translate(${x} ${G})`}>
    <rect x={-95} y={-1500} width={190} height={1500} fill="#e8b48a" {...st} strokeWidth={8} />
    <path d="M-120,-1500 L0,-1680 L120,-1500 Z" fill="#c2523f" {...st} strokeWidth={8} />
    <g transform="translate(0 -1320)">
      <circle r={120} fill="#fff8e7" {...st} strokeWidth={9} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d="M0,-104 v18" stroke={INK} strokeWidth={i % 3 === 0 ? 8 : 5} transform={`rotate(${i * 30})`} strokeLinecap="round" />)}
      <path d="M0,0 V-60" stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${hr})`} />
      <path d="M0,0 V-92" stroke={RED} strokeWidth={8} strokeLinecap="round" transform={`rotate(${mn})`} />
      <circle r={10} fill={INK} />
    </g>
  </g>
);

// ---------- the street: Pip's house, the cake doorstep, the bakery, the clock tower ----------
const Street: React.FC<{ frame: number; hr?: number; mn?: number; sofa?: boolean; tilt?: number }> = ({ frame, hr = 300, mn = 0, sofa = true }) => (
  <g>
    <defs>
      <linearGradient id="skyS" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5fb8ff" />
        <stop offset="0.6" stopColor="#a6dcff" />
        <stop offset="1" stopColor="#ffe9b8" />
      </linearGradient>
    </defs>
    <rect x={-600} y={-700} width={3800} height={G + 700} fill="url(#skyS)" />
    <circle cx={500} cy={G - 1650} r={110} fill="#fff4c2" />
    {[0, 1, 2].map((k) => {
      const cx = ((k * 1000 + frame * (0.8 + k * 0.3)) % 3000) - 300;
      return (
        <g key={k} transform={`translate(${cx} ${G - 1750 + k * 130})`} fill="#fff" opacity={0.9}>
          <ellipse cx={0} cy={0} rx={150} ry={50} />
          <ellipse cx={80} cy={-30} rx={100} ry={54} />
        </g>
      );
    })}
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-200 + i * 260} y={G - 700 - ((i * 97) % 220)} width={220} height={900} fill="#b9cdea" />)}
    <path d={`M300,${G - 1000} Q1000,${G - 840} 1700,${G - 1120}`} fill="none" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 10 }).map((_, i) => {
      const t = (i + 0.5) / 10;
      const bx = 300 + t * 1400;
      const by = (1 - t) * (1 - t) * (G - 1000) + 2 * (1 - t) * t * (G - 840) + t * t * (G - 1120);
      return <path key={i} d={`M${bx - 30},${by} l60,0 l-30,76 Z`} fill={["#ff6b6b", "#ffd43b", "#4dabf7", "#63e6be", "#f783ac"][i % 5]} stroke={INK} strokeWidth={4} />;
    })}
    {[0, 1, 2].map((k) => {
      const bx = ((frame * 5 + k * 700) % 3000) - 300;
      return <path key={k} d="M-40,0 q20,-28 40,0 q20,-28 40,0" transform={`translate(${bx} ${G - 1500 + k * 90 + Math.sin(frame / 5 + k) * 20})`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />;
    })}
    <Tower x={1780} hr={hr} mn={mn} />
    {/* the neighbour's house, with faces at the windows */}
    <g>
      <rect x={-260} y={G - 820} width={760} height={820} fill="#c8e3c4" {...st} strokeWidth={8} />
      <path d="M-300,-820 L120,-1040 L540,-820 Z" transform={`translate(0 ${G})`} fill="#b5483a" {...st} strokeWidth={8} />
      {[-60, 260].map((wx, i) => (
        <g key={wx}>
          <rect x={wx} y={G - 660} width={170} height={200} rx={10} fill="#ffe08a" {...st} strokeWidth={7} />
          <ellipse cx={wx + 85} cy={G - 540 + Math.sin(frame / 9 + i) * 6} rx={52} ry={62} fill={i ? "#f783ac" : "#ffd43b"} {...st} strokeWidth={5} />
          <circle cx={wx + 64} cy={G - 556 + Math.sin(frame / 9 + i) * 6} r={9} fill={INK} />
          <circle cx={wx + 106} cy={G - 556 + Math.sin(frame / 9 + i) * 6} r={9} fill={INK} />
          <ellipse cx={wx + 85} cy={G - 516 + Math.sin(frame / 9 + i) * 6} rx={14} ry={18} fill="#3a0d12" />
        </g>
      ))}
      <rect x={100} y={G - 340} width={130} height={340} rx={10} fill="#8a4b2f" {...st} strokeWidth={7} />
    </g>
    {/* Pip's house */}
    <g>
      <rect x={520} y={G - 820} width={800} height={820} fill="#f9d58a" {...st} strokeWidth={8} />
      <path d="M480,0 L920,-230 L1360,0 Z" transform={`translate(0 ${G - 820})`} fill="#6a8fd8" {...st} strokeWidth={8} />
      <rect x={600} y={G - 650} width={270} height={250} rx={12} fill="#bfe6ff" {...st} strokeWidth={8} />
      {sofa ? <Sofa x={735} y={G - 408} s={0.34} /> : <path d="M735,-650 v250" transform={`translate(0 ${G})`} stroke={INK} strokeWidth={0} />}
      <path d="M735,-650 V-400 M600,-525 H870" transform={`translate(0 ${G})`} stroke={INK} strokeWidth={7} opacity={0.0} />
      <rect x={585} y={G - 410} width={300} height={34} rx={8} fill="#8a4b2f" {...st} strokeWidth={6} />
      {[620, 700, 780, 850].map((fx, i) => <circle key={fx} cx={fx} cy={G - 428} r={16} fill={["#ff6b6b", "#ffd43b", "#f783ac", "#ff922b"][i]} stroke={INK} strokeWidth={4} />)}
      <rect x={1030} y={G - 340} width={140} height={340} rx={12} fill="#3a7bd5" {...st} strokeWidth={8} />
      <circle cx={1145} cy={G - 160} r={12} fill="#ffd43b" stroke={INK} strokeWidth={4} />
      <rect x={1190} y={G - 520} width={80} height={60} rx={6} fill="#fff" {...st} strokeWidth={5} />
      <text x={1230} y={G - 476} fontSize={36} fontWeight={900} textAnchor="middle" fill={INK} fontFamily={FONT}>PIP</text>
    </g>
    {/* the bakery front */}
    <g>
      <rect x={1700} y={G - 780} width={760} height={780} fill="#f3d9b1" {...st} strokeWidth={8} />
      <rect x={1740} y={G - 760} width={680} height={110} rx={16} fill="#7a3e2b" {...st} strokeWidth={6} />
      <text x={2080} y={G - 680} fontSize={84} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily={FONT}>BAKERY</text>
      {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${1720 + i * 92},${G - 640} h92 v80 q-46,34 -92,0 Z`} fill={i % 2 ? "#fff" : "#e63946"} {...st} strokeWidth={5} />)}
      <rect x={1760} y={G - 520} width={330} height={260} rx={10} fill="#bfe3f2" {...st} strokeWidth={7} />
      {[0, 1, 2].map((k) => <Loaf key={k} x={1850 + k * 110} y={G - 290} w={110} />)}
      <rect x={2190} y={G - 540} width={200} height={540} rx={14} fill="#8a4b2f" {...st} strokeWidth={8} />
      <circle cx={2230} cy={G - 260} r={13} fill="#ffd43b" stroke={INK} strokeWidth={4} />
    </g>
    {/* ground and the doorstep slab */}
    <rect x={-600} y={G - 30} width={3800} height={900} fill="#c9b79c" />
    {Array.from({ length: 40 }).map((_, i) => <ellipse key={i} cx={(i % 14) * 190 + (Math.floor(i / 14) % 2) * 95 - 100} cy={G + 40 + Math.floor(i / 14) * 90} rx={70} ry={22} fill="#b8a487" />)}
    <rect x={860} y={G - 18} width={780} height={46} rx={10} fill="#d9d4cc" {...st} strokeWidth={6} />
  </g>
);

// ---------- the bakery inside ----------
const BakeryIn: React.FC<{ frame: number; flour?: number }> = ({ frame, flour = 0 }) => (
  <g>
    <rect x={-400} y={G - 2100} width={3600} height={2200} fill="#f6c177" />
    <rect x={-400} y={G - 330} width={3600} height={340} fill="#d9902f" />
    <path d={`M-400,${G - 330} H3200`} stroke={INK} strokeWidth={8} />
    {/* sign and clock */}
    <rect x={1000} y={G - 1500} width={700} height={130} rx={18} fill="#7a3e2b" {...st} strokeWidth={8} />
    <text x={1350} y={G - 1405} fontSize={96} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily={FONT}>BAKERY</text>
    <g transform={`translate(1900 ${G - 1300})`}>
      <circle r={120} fill="#fff8e7" {...st} strokeWidth={9} />
      <path d="M0,0 V-60" stroke={INK} strokeWidth={12} strokeLinecap="round" transform="rotate(300)" />
      <path d="M0,0 V-92" stroke={RED} strokeWidth={8} strokeLinecap="round" transform="rotate(30)" />
      <circle r={10} fill={INK} />
    </g>
    {/* shelves of bread */}
    {[G - 1150, G - 850, G - 590].map((sy, r) => (
      <g key={sy}>
        <rect x={500} y={sy} width={2000} height={26} fill="#8a4b2f" {...st} strokeWidth={6} />
        {Array.from({ length: 7 }).map((_, i) => <Loaf key={i} x={640 + i * 260} y={sy - 46} w={r === 1 ? 150 : 220} rot={(i % 2) * 4 - 2} />)}
      </g>
    ))}
    {/* oven with fire */}
    <g transform={`translate(260 ${G})`}>
      <rect x={-230} y={-760} width={460} height={760} rx={30} fill="#868e96" {...st} strokeWidth={9} />
      <rect x={-150} y={-560} width={300} height={260} rx={20} fill="#2b1b1b" {...st} strokeWidth={8} />
      <path d={`M-90,-300 C-110,-380 -30,-380 -50,-470 C-20,-420 40,-410 20,-340 C70,-380 90,-340 70,-300 Z`} fill="#ff922b" transform={`scale(1 ${1 + Math.sin(frame / 3) * 0.08})`} {...st} strokeWidth={5} />
      <rect x={-60} y={-900} width={120} height={150} fill="#adb5bd" {...st} strokeWidth={8} />
    </g>
    {/* hanging baguettes */}
    {[700, 1200, 2000, 2400].map((hx, i) => (
      <g key={hx}>
        <path d={`M${hx},${G - 2000} V${G - 1700}`} stroke={INK} strokeWidth={6} />
        <Loaf x={hx} y={G - 1640} w={260} rot={90 + (i % 2) * 6} />
      </g>
    ))}
    <rect x={-400} y={G - 30} width={3600} height={500} fill="#d9902f" />
    {flour > 0 ? <Dust x={1850} y={G - 340} frame={frame} n={7} r={60} /> : null}
  </g>
);
const Counter: React.FC<{ x: number; w?: number }> = ({ x, w = 1300 }) => (
  <g>
    <rect x={x - w / 2} y={G - 330} width={w} height={340} rx={14} fill="#a8682f" {...st} strokeWidth={9} />
    <rect x={x - w / 2 - 30} y={G - 360} width={w + 60} height={44} rx={10} fill="#ffe8b8" {...st} strokeWidth={8} />
    {Array.from({ length: Math.floor(w / 160) }).map((_, i) => <rect key={i} x={x - w / 2 + 30 + i * 160} y={G - 270} width={120} height={200} rx={8} fill="#8a4b2f" stroke={INK} strokeWidth={5} />)}
  </g>
);

// ---------- the palace hall at noon ----------
const Palace: React.FC<{ frame: number; bong?: number }> = ({ frame, bong = 0 }) => (
  <g>
    <rect x={-400} y={G - 2100} width={3600} height={2200} fill="#4d78a8" />
    <rect x={-400} y={G - 330} width={3600} height={340} fill="#37587f" />
    <path d={`M-400,${G - 330} H3200`} stroke={INK} strokeWidth={8} />
    {[300, 1000, 2200].map((wx) => (
      <g key={wx}>
        <path d={`M${wx - 130},${G - 620} V${G - 1300} Q${wx - 130},${G - 1500} ${wx},${G - 1500} Q${wx + 130},${G - 1500} ${wx + 130},${G - 1300} V${G - 620} Z`} fill="#bfe6ff" {...st} strokeWidth={10} />
        <path d={`M${wx},${G - 1500} V${G - 620}`} stroke={INK} strokeWidth={8} />
      </g>
    ))}
    {[-100, 700, 1700, 2600].map((cx) => (
      <g key={cx}>
        <rect x={cx - 60} y={G - 1800} width={120} height={1800} fill="#e9dcc4" {...st} strokeWidth={8} />
        <rect x={cx - 86} y={G - 1800} width={172} height={46} fill="#d4c3a0" {...st} strokeWidth={7} />
      </g>
    ))}
    {/* bunting across the top */}
    <path d={`M-200,${G - 1560} Q1200,${G - 1380} 2600,${G - 1560}`} fill="none" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 16 }).map((_, i) => {
      const bx = -100 + i * 170;
      const by = G - 1540 + Math.sin((i / 16) * Math.PI) * 150;
      return <path key={i} d={`M${bx},${by} l60,0 l-30,70 Z`} fill={["#ff6b6b", "#ffd43b", "#4dabf7", "#63e6be"][i % 4]} stroke={INK} strokeWidth={4} />;
    })}
    {/* the big clock at noon */}
    <g transform={`translate(1400 ${G - 1250}) rotate(${Math.sin(frame * 1.6) * bong * 4})`}>
      <circle r={190} fill="#ffd166" {...st} strokeWidth={11} />
      <circle r={166} fill="#fff8e7" {...st} strokeWidth={7} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M0,${-154} v${i % 3 === 0 ? 40 : 22}`} stroke={INK} strokeWidth={i % 3 === 0 ? 11 : 6} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
      <path d="M0,0 V-90" stroke={INK} strokeWidth={16} strokeLinecap="round" />
      <path d="M0,0 V-136" stroke={RED} strokeWidth={10} strokeLinecap="round" />
      <circle r={14} fill={INK} />
    </g>
    <g>
      <rect x={1000} y={G - 1130} width={1500} height={150} rx={16} fill="#ffd43b" {...st} strokeWidth={8} />
      <text x={1750} y={G - 1020} fontSize={100} fontWeight={900} textAnchor="middle" fill="#e5383b" fontFamily={FONT}>HAPPY BIRTHDAY</text>
    </g>
    {[1250, 2250].map((px2) => (
      <g key={px2} transform={`translate(${px2} ${G - 880})`}>
        <rect x={-120} y={-150} width={240} height={300} fill="#ffc31f" {...st} strokeWidth={9} />
        <rect x={-96} y={-126} width={192} height={252} fill="#ffe08a" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={10} rx={58} ry={66} fill="#9775fa" {...st} strokeWidth={6} />
        <path d="M-50,-46 L-40,-100 L-14,-72 L0,-108 L14,-72 L40,-100 L50,-46 Z" fill="#ffc31f" {...st} strokeWidth={5} />
      </g>
    ))}
    {/* balloons */}
    {[[500, 1250, "#ff6b6b"], [640, 1150, "#ffd43b"], [2250, 1220, "#4dabf7"], [2380, 1100, "#f783ac"]].map(([bx, by, col], i) => (
      <g key={i} transform={`translate(${bx} ${(G - (by as number)) + Math.sin(frame / 20 + i) * 12})`}>
        <path d="M0,0 V300" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={-10} rx={64} ry={80} fill={col as string} {...st} strokeWidth={6} />
      </g>
    ))}
    <rect x={-400} y={G - 30} width={3600} height={700} fill="#d9c9a3" />
    <rect x={-400} y={G - 36} width={3600} height={12} fill="#8a6f3c" />
    <path d={`M-400,${G + 90} H3200`} stroke={INK} strokeWidth={112} />
    <path d={`M-400,${G + 90} H3200`} stroke="#c1121f" strokeWidth={96} />
  </g>
);
const Table: React.FC<{ x: number; w?: number }> = ({ x, w = 1300 }) => (
  <g transform={`translate(${x} ${G})`}>
    <rect x={-w / 2} y={-210} width={w} height={34} rx={8} fill="#fff" {...st} strokeWidth={8} />
    <path d={`M${-w / 2},-176 H${w / 2} L${w / 2 - 40},-40 H${-w / 2 + 40} Z`} fill="#fff" {...st} strokeWidth={7} />
    {Array.from({ length: Math.floor(w / 110) }).map((_, i) => <path key={i} d={`M${-w / 2 + 70 + i * 110},-176 V-60`} stroke="#e5383b" strokeWidth={9} />)}
  </g>
);
// A slice of the fake cake seen from the side: cream, bread, cheese, a green cushion and a coiled spring.
const Slice: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-150} y={-60} width={300} height={70} rx={14} fill="#e0a04a" {...st} strokeWidth={7} />
    <rect x={-150} y={-130} width={300} height={70} rx={14} fill="#ffd43b" {...st} strokeWidth={7} />
    <circle cx={-80} cy={-96} r={12} fill="#f59f00" stroke={INK} strokeWidth={3} />
    <circle cx={60} cy={-92} r={14} fill="#f59f00" stroke={INK} strokeWidth={3} />
    <rect x={-150} y={-200} width={300} height={70} rx={14} fill="#51cf66" {...st} strokeWidth={7} />
    <path d="M-150,-250 q150,-60 300,0 v50 h-300 Z" fill={CREAM} {...st} strokeWidth={7} />
    <Spring x={100} y={-200} len={170} s={1.1} rot={0} />
  </g>
);


// ---------- the shots ----------
const shots: Record<string, (c: Ctx) => Shot> = {
  // First frame: Pip with cream all over his face beside a house made of cake; the camera pulls back to show the ten-foot cake.
  cake: (c) => {
    const z = ease(c.t, 0.05, c.dur - 0.1);
    const chew = Math.abs(Math.sin(c.frame / 2.4));
    const gx = num(2250, 1900, ease(c.t, 0, c.dur));
    const th = c.at("ten-foot", 0.5);
    const px = 930;
    const [sx, sy] = body(c, "pip", px, G, 1.8, false, 0, 0.3, 0.45);
    const mx = px + 46;
    const my = G - 0.53 * 450;
    return {
      cam: lerpCam({ x: 1040 + (1 - ease(c.t, 0, 0.7)) * 40, y: G - 390, z: 1.45 + (1 - ease(c.t, 0, 0.7)) * 0.25 }, { x: 1250, y: G - 740, z: 0.78 }, z),
      set: (
        <>
          <Street frame={c.frame} />
          <CakeHouse x={CAKEX} frame={c.frame} />
        </>
      ),
      actors: (
        <>
          {guard(c, gx, G, { s: 1.0, step: c.frame / 7, flip: true })}
          <Arm x1={sx} y1={sy} x2={mx - 6} y2={my + 28 - chew * 16} col={PIPCOL} hand={false} />
          <g transform={`translate(${mx - 8} ${my + 34 - chew * 16})`}>
            <path d="M-46,-14 Q0,-50 50,-14 L40,30 Q0,50 -40,30 Z" fill={PINK} {...st} strokeWidth={6} />
            <path d="M-40,-8 q20,-22 40,0 q20,-22 40,0" fill="none" stroke={CREAM} strokeWidth={14} strokeLinecap="round" />
          </g>
          <Hand x={mx - 6} y={my + 28 - chew * 16} col={PIPCOL} />
          {pip(c, px, G - Math.abs(Math.sin(c.frame / 3)) * 10, { s: 1.8, mood: "happy", talk: true, rot: -3 + Math.sin(c.frame / 2) * 2 })}
          {/* cream on the whole face */}
          {[[-64, 244], [62, 236], [-40, 340], [50, 330], [6, 290]].map(([ox, oy], i) => <ellipse key={i} cx={px + ox} cy={G - oy} rx={24 + (i % 2) * 8} ry={16 + (i % 3) * 5} fill={CREAM} stroke={INK} strokeWidth={4} />)}
          <Crumbs x={px + 60} y={my + 30} frame={c.frame} n={6} w={160} />
          {c.t > th ? <g><path d="M1700,-1060 V-20" transform={`translate(0 ${G})`} stroke="#fff" strokeWidth={9} strokeDasharray="30 18" /><Word x={1560} y={G - 700} text="10 FEET" s={0.95} rot={-8} col="#fff3bf" /></g> : null}
        </>
      ),
    };
  },
  // Close-up: Pip holds the card up, "HAPPY BIRTHDAY", and points a thumb at himself.
  card: (c) => {
    const ts = c.at("said", c.dur * 0.2);
    const tp = c.at("personally", c.dur * 0.7);
    const open = ease(c.t, ts - 0.2, ts + 0.35);
    const me = ease(c.t, tp - 0.25, tp + 0.1);
    const px = 1040;
    const [sx, sy] = body(c, "pip", px, G, 1.8, false, 0, 0.3, 0.42);
    const bounce = Math.abs(Math.sin(c.frame / 4)) * 5 * me;
    return {
      cam: lerpCam({ x: 1180, y: G - 420, z: 1.5 }, { x: 1170, y: G - 400, z: 1.7 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Street frame={c.frame} />
          <CakeHouse x={CAKEX + 40} frame={c.frame} card={false} />
        </>
      ),
      actors: (
        <>
          <Arm x1={sx} y1={sy} x2={px + 230} y2={G - 330} col={PIPCOL} hand={false} />
          <Arm x1={sx - 30} y1={sy + 30} x2={px - 10 + me * 20} y2={G - 190 - bounce} col={PIPCOL} hand={false} />
          {pip(c, px, G - bounce, { s: 1.8, mood: me > 0.3 ? "smug" : "happy", talk: c.t < tp - 0.1 })}
          {[[-64, 244], [62, 236], [6, 300]].map(([ox, oy], i) => <ellipse key={i} cx={px + ox} cy={G - oy} rx={22} ry={15} fill={CREAM} stroke={INK} strokeWidth={4} />)}
          <g transform={`translate(${px + 330} ${G - 400}) rotate(-6) scale(${Math.max(0.05, open)} 1)`}>
            <rect x={-200} y={-140} width={400} height={280} rx={16} fill="#fff" {...st} strokeWidth={9} />
            <rect x={-176} y={-116} width={352} height={232} rx={10} fill="none" stroke="#e5383b" strokeWidth={6} strokeDasharray="14 10" />
            <text x={0} y={-30} fontSize={68} fontWeight={900} textAnchor="middle" fill="#e5383b" fontFamily={FONT}>HAPPY</text>
            <text x={0} y={50} fontSize={62} fontWeight={900} textAnchor="middle" fill="#e5383b" fontFamily={FONT}>BIRTHDAY</text>
            <path d="M-130,95 c-14,-18 -28,0 0,22 c28,-22 14,-40 0,-22 Z" fill="#e5383b" />
          </g>
          <Hand x={px + 230} y={G - 330} col={PIPCOL} />
          <Hand x={px - 10 + me * 20} y={G - 190 - bounce} col={PIPCOL} />
          <Confetti x={px + 330} y={G - 440} p={ease(c.t, ts - 0.1, ts + 1.2)} />
          {me > 0.4 ? <Word x={px - 130} y={G - 560} text="ME?" s={0.8} rot={-8} col="#fff" /> : null}
        </>
      ),
    };
  },
  // Three quick cuts: the window, the door, half the roof. Pip gets rounder every time.
  ate: (c) => {
    const tw = c.at("window", c.dur * 0.2);
    const td = c.at("door", c.dur * 0.5);
    const tr = c.at("roof", c.dur * 0.78);
    const w = ease(c.t, tw - 0.1, tw + 0.3);
    const d = ease(c.t, td - 0.1, td + 0.3);
    const r = ease(c.t, tr - 0.1, tr + 0.9);
    const A = c.t < td - 0.3 ? 0 : c.t < tr - 0.35 ? 1 : 2;
    const cams = [{ x: CAKEX + 250, y: G - 470, z: 1.3 }, { x: CAKEX, y: G - 330, z: 1.2 }, { x: CAKEX + 230, y: G - 850, z: 1.0 }];
    const cam = lerpCam(cams[A], cams[Math.min(2, A + 1)], A === 2 ? 0 : ease(c.t, [td - 0.3, tr - 0.35, 99][A] - 0.01, 99) * 0);
    const fat = -0.05 - 0.14 * w - 0.14 * d - 0.16 * r;
    const bite = Math.abs(Math.sin(c.frame / 2));
    const jump = Math.sin(ease(c.t, tw - 0.45, tw + 0.1) * Math.PI) * 220;
    let px = CAKEX + 350;
    let py = G - 150 - jump;
    let rot = 22;
    let flip = true;
    if (A === 1) { px = CAKEX + 50; py = G; rot = 10; flip = false; }
    if (A === 2) { px = CAKEX + 320; py = G - 640 - Math.max(0, 1 - ease(c.t, tr - 0.5, tr - 0.1)) * 300; rot = -8; flip = true; }
    return {
      cam,
      set: (
        <>
          <Street frame={c.frame} />
          <CakeHouse x={CAKEX} w={w} d={d} r={r} frame={c.frame} card />
        </>
      ),
      actors: (
        <>
          {pip(c, px, py, { s: 1.8, mood: "happy", talk: bite > 0.3, flip, rot, sq: fat })}
          {[[-64, 244], [62, 236], [6, 300]].map(([ox, oy], i) => <ellipse key={i} cx={px + (flip ? -ox : ox)} cy={py - oy * 1} rx={22} ry={15} fill={CREAM} stroke={INK} strokeWidth={4} transform={`rotate(${rot} ${px} ${py})`} />)}
          {A === 0 ? <Crumbs x={CAKEX + 250} y={G - 420} frame={c.frame} n={8} w={220} /> : null}
          {A === 1 ? <Crumbs x={CAKEX} y={G - 320} frame={c.frame} n={9} w={260} /> : null}
          {A === 2 ? <Crumbs x={CAKEX + 200} y={G - 800} frame={c.frame} n={9} w={300} /> : null}
          {A === 0 && c.t > tw ? <Word x={CAKEX + 240} y={G - 720} text="CHOMP!" s={0.9} rot={-8} col="#ffd8a8" /> : null}
          {A === 1 ? <Word x={CAKEX - 40} y={G - 520} text="NOM!" s={0.9} rot={6} col="#ffd8a8" /> : null}
          {A === 2 ? <Word x={CAKEX + 120} y={G - 1250} text="GULP!" s={0.9} rot={-6} col="#fff3bf" /> : null}
        </>
      ),
    };
  },
  // A guard knocks on what is left of the cake and holds up the king's notice.
  guard: (c) => {
    const tk = c.at("knocked", c.dur * 0.22);
    const tn = c.at("noon", c.dur - 0.5);
    const walk = ease(c.t, 0, tk - 0.1);
    const gx = num(2250, CAKEX + 560, walk);
    const knock = c.t > tk - 0.05 ? Math.abs(Math.sin((c.t - tk) * 11)) * (c.t < tk + 0.9 ? 1 : 0) : 0;
    const show = ease(c.t, tk + 0.7, tk + 1.1);
    const px = CAKEX;
    const [gsx, gsy] = body(c, "guard", gx, G, 1.7, true, 0, 0.0, 0.45);
    const up = ease(c.t, tn - 0.7, tn);
    return {
      cam: lerpCam({ x: 1600, y: G - 540, z: 0.95 }, { x: 1540, y: G - 580, z: 1.12 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Street frame={c.frame} hr={300 + up * 60} />
          <CakeHouse x={CAKEX} w={1} d={1} r={1} frame={c.frame} />
        </>
      ),
      actors: (
        <>
          {pip(c, px, G, { s: 1.8, mood: c.t < tk ? "happy" : "shock", sq: -0.4, talk: c.t < tk - 0.1, rot: knock * 3 })}
          {[[-64, 244], [62, 236], [6, 300], [-40, 330]].map(([ox, oy], i) => <ellipse key={i} cx={px + ox} cy={G - oy} rx={22} ry={15} fill={CREAM} stroke={INK} strokeWidth={4} />)}
          {guard(c, gx, G, { flip: true, mood: "angry", step: walk < 1 ? c.frame / 7 : undefined, talk: c.t > tk + 0.6 && c.t < tn })}
          {/* knocking fist on the cake wall */}
          {c.t > tk - 0.3 ? <Arm x1={gsx - 20} y1={gsy} x2={CAKEX + 430 + knock * 26 + (1 - show) * 0 - show * 0} y2={G - 270} col="#4dabf7" hand /> : null}
          {knock > 0.5 ? <Word x={CAKEX + 420} y={G - 480} text="KNOCK!" s={0.8} rot={-8} col="#ffd8a8" /> : null}
          {knock > 0.2 ? <Crumbs x={CAKEX + 400} y={G - 260} frame={c.frame} n={5} w={120} /> : null}
          {show > 0 ? (
            <g transform={`translate(${gx - 40} ${G - 610}) rotate(-6) scale(${show})`}>
              <rect x={-180} y={-150} width={360} height={260} rx={14} fill="#f3e2b8" {...st} strokeWidth={8} />
              <text x={0} y={-70} fontSize={54} fontWeight={900} textAnchor="middle" fill={INK} fontFamily={FONT}>THE KING'S</text>
              <text x={0} y={0} fontSize={76} fontWeight={900} textAnchor="middle" fill="#e5383b" fontFamily={FONT}>CAKE!</text>
              <text x={0} y={70} fontSize={52} fontWeight={900} textAnchor="middle" fill={INK} fontFamily={FONT}>NOON</text>
            </g>
          ) : null}
          {c.t > tn - 0.7 ? <Word x={1780} y={G - 1560} text="NOON!" s={1.0} rot={6} col="#ff8787" /> : null}
        </>
      ),
    };
  },
  // The doorstep is empty. Pip, round as a ball, stares at it, then runs to the bakery.
  bakery: (c) => {
    const tr = c.at("ran", c.dur * 0.72);
    const run = ease(c.t, tr - 0.05, c.dur - 0.05);
    const px = num(CAKEX, 2100, run);
    const sad = c.t < tr;
    const burp = Math.sin(c.frame / 5) * 0.03;
    const doorOpen = ease(c.t, c.dur - 0.5, c.dur - 0.15);
    return {
      cam: lerpCam(lerpCam({ x: 1450, y: G - 480, z: 1.0 }, { x: 1400, y: G - 470, z: 1.15 }, ease(c.t, 0, tr)), { x: 1900, y: G - 470, z: 1.05 }, run),
      set: (
        <>
          <Street frame={c.frame} hr={300 + ease(c.t, 0.4, tr) * 15} mn={ease(c.t, 0.4, tr) * 200} />
          {/* the empty plate, crumbs and a candle stub */}
          <ellipse cx={CAKEX} cy={G + 2} rx={340} ry={36} fill="#fff" {...st} strokeWidth={7} />
          {[-220, -120, 40, 150, 250].map((cx, i) => <rect key={i} x={CAKEX + cx} y={G - 16 + (i % 2) * 6} width={26} height={18} rx={4} fill={i % 2 ? PINK : CHOC} stroke={INK} strokeWidth={3} />)}
          <g transform={`translate(${CAKEX + 130} ${G - 20}) rotate(24)`}><rect x={-12} y={-46} width={24} height={46} rx={5} fill="#fff" {...st} strokeWidth={5} /></g>
          <rect x={2190} y={G - 540} width={200} height={540} rx={14} fill="#8a4b2f" opacity={doorOpen > 0 ? 0 : 0} />
        </>
      ),
      actors: (
        <>
          {pip(c, px, G, { s: 1.8, mood: sad ? "sad" : "shock", flip: !sad ? false : true, sq: -0.42 + burp, step: !sad ? c.frame / 6 : undefined, talk: false, tears: sad && c.t > 0.8 })}
          {sad ? [[-64, 244], [62, 236]].map(([ox, oy], i) => <ellipse key={i} cx={px - ox} cy={G - oy} rx={18} ry={12} fill={CREAM} stroke={INK} strokeWidth={4} />) : null}
          {sad && c.t > 0.4 ? <Word x={CAKEX} y={G - 760} text="2 HOURS" s={0.9} rot={-5} col="#fff3bf" /> : null}
          {!sad ? <Dust x={px - 100} y={G} frame={c.frame} n={5} r={50} /> : null}
          {!sad && doorOpen > 0.5 ? <Word x={2250} y={G - 720} text="BANG!" s={0.8} rot={6} /> : null}
        </>
      ),
    };
  },
  // Inside the bakery: the baker is bent double laughing, Pip holds his arms ten feet wide.
  laughed: (c) => {
    const tl = c.at("laughed", 0.7);
    const tt = c.at("inches", c.dur - 0.7);
    const shake = Math.sin(c.frame * 1.9);
    const slam = c.t > tl ? Math.abs(Math.sin((c.t - tl) * 9)) * (c.t < tl + 1.2 ? 1 : 0.4) : 0;
    const show = ease(c.t, tt - 0.6, tt - 0.1);
    const px = 850;
    const [sx, sy] = body(c, "pip", px, G, 1.8, false, -4, 0.0, 0.34);
    return {
      cam: lerpCam({ x: 1200, y: G - 600, z: 0.95 }, { x: 1420, y: G - 560, z: 1.15 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <BakeryIn frame={c.frame} flour={slam > 0.5 ? 1 : 0} />
        </>
      ),
      actors: (
        <>
          {baker(c, 1650, G - 200, { s: 1.5, flip: true, mood: "happy", talk: true, rot: 8 + shake * 4, tears: true })}
          <Counter x={1500} w={1300} />
          {/* the tiny cake and its ruler */}
          <g transform={`translate(${1400 + show * 0} ${G - 360 - slam * 10})`}>
            <rect x={-60} y={-54} width={120} height={54} rx={10} fill={PINK} {...st} strokeWidth={5} />
            <path d="M-60,-54 q20,-18 40,0 q20,-18 40,0 q20,-18 40,0" fill={CREAM} stroke={INK} strokeWidth={4} />
            <Candle x={0} y={-58} frame={c.frame} s={0.32} />
          </g>
          <g transform={`translate(1290 ${G - 352})`}>
            <rect x={-10} y={-14} width={190} height={26} fill="#ffd43b" {...st} strokeWidth={4} />
            {[20, 60, 100, 140].map((rx) => <path key={rx} d={`M${rx},-14 v12`} stroke={INK} strokeWidth={3} />)}
            <text x={90} y={-22} fontSize={34} fontWeight={900} textAnchor="middle" fill={INK} fontFamily={FONT}>10 INCHES</text>
          </g>
          <Arm x1={sx} y1={sy} x2={px - 340} y2={G - 380} col={PIPCOL} />
          <Arm x1={sx} y1={sy} x2={px + 340} y2={G - 360} col={PIPCOL} />
          {pip(c, px, G, { s: 1.8, mood: "shock", rot: -4, talk: c.t > tt - 0.2 })}
          <path d={`M${px - 340},${G - 600} H${px + 340} M${px - 340},${G - 620} v40 M${px + 340},${G - 620} v40`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <Word x={px} y={G - 650} text="10 FEET?" s={0.75} rot={-3} col="#fff" />
          {c.t > tl ? <Word x={1650} y={G - 760} text="HA HA HA" s={0.8} rot={6} col="#fff3bf" /> : null}
          {sweat(c, px - 20, G - 760)}
        </>
      ),
    };
  },
  // Back at the doorstep: bread drops, the cheese rolls in, and the sofa flies out of the window onto the pile.
  built: (c) => {
    const tb = c.at("bread", c.dur * 0.18);
    const tc = c.at("cheese", c.dur * 0.4);
    const ts = c.at("sofa", c.dur * 0.78);
    const stage = ease(c.t, tb - 0.35, tb + 0.15) + ease(c.t, tc - 0.5, tc + 0.1) + 0;
    const fly = ease(c.t, ts - 0.9, ts + 0.05);
    const land = ease(c.t, ts + 0.05, ts + 0.3);
    const sx0 = 735, sy0 = G - 420;
    const sx1 = CAKEX, sy1 = G - 340;
    const sofaX = num(sx0, sx1, fly);
    const sofaY = num(sy0, sy1, fly) - Math.sin(fly * Math.PI) * 520;
    const sofaGone = fly > 0.02;
    const cheeseX = num(2200, CAKEX, ease(c.t, tc - 0.9, tc - 0.15));
    const cheeseRoll = c.t > tc - 0.9 && c.t < tc - 0.1;
    const px = 880;
    const run = Math.sin(c.frame / 5);
    return {
      cam: lerpCam({ x: 1200, y: G - 520, z: 1.0 }, { x: 1170, y: G - 640, z: 0.95 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Street frame={c.frame} sofa={!sofaGone} />
          <FakeCake x={CAKEX} stage={cl(stage, 0, 2)} frame={c.frame} />
        </>
      ),
      actors: (
        <>
          {cheeseRoll ? <g transform={`translate(${cheeseX} ${G - 170}) rotate(${(cheeseX - CAKEX) * -0.5})`}><circle r={150} fill="#ffd43b" {...st} strokeWidth={8} /><circle cx={-50} cy={-30} r={22} fill="#f59f00" stroke={INK} strokeWidth={4} /><circle cx={60} cy={40} r={28} fill="#f59f00" stroke={INK} strokeWidth={4} /><path d="M0,0 L150,0" stroke={INK} strokeWidth={5} /></g> : null}
          {sofaGone && land < 1 ? <Sofa x={sofaX} y={sofaY} s={0.6} rot={fly * 340} /> : null}
          {land >= 1 ? <Sofa x={CAKEX} y={G - 340 + 0} s={0.6} squash={Math.max(0, Math.sin((c.t - ts - 0.3) * 14) * Math.exp(-(c.t - ts - 0.3) * 3))} /> : null}
          {pip(c, px + run * 6, G, { s: 1.8, mood: "angry", step: c.frame / 7, talk: true, rot: c.t > ts - 0.9 ? -8 : 6 })}
          <Dust x={px + 90} y={G} frame={c.frame} n={4} r={36} />
          {c.t > tb - 0.3 && c.t < tb + 0.45 ? <Word x={CAKEX - 40} y={G - 620} text="BREAD" s={0.8} rot={-6} col="#ffd8a8" /> : null}
          {c.t > tc - 0.3 && c.t < tc + 0.45 ? <Word x={CAKEX - 40} y={G - 680} text="CHEESE" s={0.8} rot={6} col="#ffe066" /> : null}
          {c.t > ts + 0.1 ? <Word x={CAKEX} y={G - 760} text="BOING!" s={0.95} rot={-6} col="#8ce99a" /> : null}
          {sofaGone ? <g><rect x={596} y={G - 646} width={278} height={246} fill="#bfe6ff" opacity={0} /></g> : null}
        </>
      ),
    };
  },
  // Cream everywhere, then the candle on top.
  cream: (c) => {
    const tcan = c.at("candle", c.dur - 0.6);
    const cr = ease(c.t, 0.25, tcan - 0.5);
    const can = ease(c.t, tcan - 0.3, tcan + 0.2);
    const px = CAKEX + 520;
    const [sx, sy] = body(c, "pip", px, G, 1.8, true, -6, 0.0, 0.42);
    const squeeze = Math.sin(c.frame / 2);
    const tipX = CAKEX + 330;
    const tipY = G - 480 + Math.sin(c.frame / 5) * 70;
    return {
      cam: lerpCam({ x: 1400, y: G - 420, z: 1.15 }, { x: 1300, y: G - 620, z: 1.15 }, ease(c.t, tcan - 1.0, tcan)),
      set: (
        <>
          <Street frame={c.frame} sofa={false} hr={300 + 40} />
          <FakeCake x={CAKEX} stage={3} cream={cr} candle={can} frame={c.frame} />
        </>
      ),
      actors: (
        <>
          <Arm x1={sx} y1={sy} x2={px - 160} y2={G - 300} col={PIPCOL} hand={false} />
          {pip(c, px, G, { s: 1.8, mood: "angry", flip: true, talk: true, sq: -0.05 })}
          {/* piping bag */}
          <g transform={`translate(${px - 150} ${G - 310}) rotate(${-64 + squeeze * 2})`}>
            <path d="M-20,-70 L140,-40 L-20,70 Z" fill="#fff" {...st} strokeWidth={6} />
            <path d="M-20,-70 L-80,-100 L-80,100 L-20,70 Z" fill="#fffdf6" {...st} strokeWidth={6} />
            <circle cx={140} cy={-40} r={10} fill={CREAM} />
          </g>
          <Hand x={px - 160} y={G - 300} col={PIPCOL} />
          {cr < 1 && c.t > 0.3 ? <path d={`M${px - 280},${G - 400} Q${(px + tipX) / 2 - 60},${G - 620} ${tipX},${tipY}`} stroke={CREAM} strokeWidth={26} fill="none" strokeLinecap="round" /> : null}
          {cr > 0.3 && cr < 1 ? <Word x={CAKEX} y={G - 840} text="SPLAT!" s={0.9} rot={-6} col="#fff" /> : null}
          {can > 0.3 ? <Word x={CAKEX + 30} y={G - 980} text="☆" s={1.4} rot={0} col="#ffe066" /> : null}
          {sweat(c, px + 20, G - 760)}
        </>
      ),
    };
  },
  // Noon: the bells, the whole hall, the king takes one big bite.
  noon: (c) => {
    const tb = c.at("bite", c.dur * 0.36);
    const tch = c.at("chewed", c.dur * 0.62);
    const ts = c.at("swallowed", c.dur - 0.5);
    const kx = 1760;
    const bite = ease(c.t, tb - 0.5, tb + 0.05);
    const chew = c.t > tb && c.t < ts - 0.15 ? Math.abs(Math.sin(c.frame / 2.6)) : 0;
    const close = ease(c.t, tb - 0.7, tb - 0.2);
    const gulp = ease(c.t, ts - 0.3, ts + 0.1);
    const away = ease(c.t, tb + 0.05, tb + 0.4);
    return {
      cam: lerpCam(lerpCam({ x: 1250, y: G - 700, z: 0.78 }, { x: 1400, y: G - 640, z: 0.9 }, ease(c.t, 0, tb - 0.7)), { x: 1620, y: G - 420, z: 1.55 }, close),
      set: (
        <>
          <Palace frame={c.frame} bong={c.t < tb - 0.5 ? 1 : 0} />
          {extra(c, "dame", 620, G - 10, { s: 1.5, flip: false, mood: "happy", talk: false, rot: Math.sin(c.frame / 5) * 3 })}
          {extra(c, "lord", 2380, G - 10, { s: 1.5, flip: true, mood: "happy", talk: false, rot: Math.sin(c.frame / 5 + 2) * 3 })}
          {baker(c, 900, G - 10, { s: 1.45, mood: "shock", talk: false })}
          <Table x={1400} w={1700} />
        </>
      ),
      actors: (
        <>
          <FakeCake x={1250} y={G - 200} stage={3} cream={1} candle={1} frame={c.frame} s={0.62} />
          {king(c, kx, G - 10, { flip: true, mood: "happy", talk: false, sq: -chew * 0.08 + gulp * 0.05 })}
          {/* fork with a big lump of cake */}
          <g>
            <Arm x1={kx - 120} y1={G - 230} x2={num(1440, kx - 40, bite) - away * 60} y2={num(G - 480, G - 262, bite) + away * 140} col={KINGCOL} w={28} />
            <g transform={`translate(${num(1440, kx - 50, bite) - away * 60} ${num(G - 480, G - 262, bite) + away * 140})`}>
              <path d="M-50,-20 Q0,-60 50,-20 L44,26 Q0,44 -44,26 Z" fill={CREAM} {...st} strokeWidth={6} opacity={away < 0.3 ? 1 : 0} />
            </g>
          </g>
          {c.t > tb + 0.1 && c.t < ts ? <Word x={kx - 40} y={G - 780} text={c.t < tch ? "CHOMP!" : "MUNCH"} s={0.7} rot={-6} col="#ffd8a8" /> : null}
          {guard(c, 2050, G - 10, { s: 1.5, flip: true, mood: "shock" })}
          <Arm x1={2020} y1={G - 330} x2={2020} y2={G - 440} col="#4dabf7" />
          <Arm x1={2076} y1={G - 330} x2={2050} y2={G - 440} col="#4dabf7" />
          {pip(c, 1040, G - 6, { s: 1.9, mood: "shock", talk: false, rot: 3 })}
          {sweat(c, 1040, G - 900)}
          <Crumbs x={kx - 60} y={G - 330} frame={c.frame} n={4} w={100} col={CREAM} />
        </>
      ),
    };
  },
  // The king: "Delicious." Then the fork holds up a slice with a coiled spring in it.
  crunchy: (c) => {
    const tw = c.at("What", c.dur * 0.5);
    const up = ease(c.t, tw - 0.4, tw + 0.15);
    const kx = 1760;
    const chew = Math.abs(Math.sin(c.frame / 2.4));
    return {
      cam: lerpCam({ x: 1600, y: G - 420, z: 1.5 }, { x: 1560, y: G - 470, z: 1.7 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Palace frame={c.frame} />
          {extra(c, "dame", 620, G - 10, { s: 1.5, mood: "shock" })}
          {baker(c, 1000, G - 10, { s: 1.45, mood: "shock" })}
          <Table x={1400} w={1700} />
        </>
      ),
      actors: (
        <>
          <FakeCake x={1250} y={G - 200} stage={3} cream={1} candle={1} frame={c.frame} s={0.62} />
          {king(c, kx, G - 10, { flip: true, mood: up > 0.3 ? "angry" : "happy", talk: c.t < tw - 0.3 && chew > 0.3, sq: 0 })}
          <Arm x1={kx - 100} y1={G - 230} x2={num(kx - 160, 1560, up)} y2={num(G - 150, G - 520, up)} col={KINGCOL} w={28} />
          {up > 0.02 ? <Slice x={num(kx - 160, 1560, up) - 0} y={num(G - 150, G - 520, up) + 40} s={0.9 + up * 0.5} rot={-8} /> : null}
          {c.t < tw - 0.3 ? <Crumbs x={kx - 60} y={G - 330} frame={c.frame} n={5} w={120} col={CREAM} /> : null}
          {c.t < tw - 0.3 && chew > 0.7 ? <Word x={kx - 20} y={G - 800} text="CRUNCH!" s={0.7} rot={-6} col="#ffd8a8" /> : null}
          {c.t > tw ? <Word x={1600} y={G - 930} text="?!" s={1.4} rot={-8} col="#fff" /> : null}
          {pip(c, 1030, G - 6, { s: 1.9, mood: "shock", talk: false })}
          {sweat(c, 1030, G - 900)}
        </>
      ),
    };
  },
  // Pip: "Spring." The king eats another slice, a spring sticking out of his mouth.
  spring: (c) => {
    const ts = c.at("ate", c.dur * 0.55);
    const kx = 1760;
    const pic = ease(c.t, ts - 0.4, ts);
    const bob = Math.sin(c.frame / 3);
    const eat = ease(c.t, ts - 0.1, ts + 0.5);
    const wob = Math.sin(c.frame * 0.9) * (eat > 0.5 ? 1 : 0);
    const clap = eat > 0.5 ? Math.abs(Math.sin(c.frame / 3)) : 0;
    return {
      cam: lerpCam({ x: 1250, y: G - 460, z: 1.7 }, { x: 1500, y: G - 470, z: 1.0 }, pic),
      set: (
        <>
          <Palace frame={c.frame} />
          {extra(c, "dame", 620, G - 10 - clap * 24, { s: 1.5, mood: "happy", talk: eat > 0.5 })}
          {extra(c, "lord", 2380, G - 10 - clap * 20, { s: 1.5, flip: true, mood: "happy" })}
          {baker(c, 1000, G - 10 - clap * 20, { s: 1.45, mood: eat > 0.5 ? "happy" : "shock" })}
          <Table x={1400} w={1700} />
        </>
      ),
      actors: (
        <>
          <FakeCake x={1250} y={G - 200} stage={3} cream={1} candle={1} frame={c.frame} s={0.62} />
          {king(c, kx, G - 10, { flip: true, mood: "happy", talk: eat > 0.6, sq: -0.05 * Math.abs(bob) * eat })}
          {eat > 0.3 ? <Spring x={kx - 88} y={G - 268} len={110} s={0.7} rot={-70 + wob * 6} wob={wob} /> : null}
          <Arm x1={kx - 70} y1={G - 330} x2={num(1480, kx - 100, eat)} y2={num(G - 420, G - 280, eat)} col={KINGCOL} w={28} />
          {eat < 0.9 ? <Slice x={num(1480, kx - 100, eat)} y={num(G - 420, G - 280, eat) + 30} s={0.7} rot={-8} /> : null}
          {guard(c, 2050, G - 10, { s: 1.5, flip: true, mood: "shock" })}
          <Arm x1={2020} y1={G - 330} x2={2020} y2={G - 440} col="#4dabf7" />
          <Arm x1={2076} y1={G - 330} x2={2050} y2={G - 440} col="#4dabf7" />
          {pip(c, 1030 + (pic > 0.5 ? 0 : 0), G - 6 + (eat > 0.5 ? 0 : 0), { s: 1.9, mood: eat > 0.5 ? "shock" : "smug", talk: c.t < ts - 0.5, rot: 2 })}
          {c.t < ts - 0.3 ? sweat(c, 1030, G - 900) : null}
          {eat > 0.6 ? <Word x={kx - 20} y={G - 800} text="BOING" s={0.8} rot={-6} col="#8ce99a" /> : null}
        </>
      ),
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "cake", word: "appeared", sound: "boing", volume: 0.5 },
    { scene: "card", word: "said", sound: "pop", volume: 0.5 },
    { scene: "card", word: "personally", sound: "ding", volume: 0.5 },
    { scene: "ate", word: "window", sound: "pop", volume: 0.6 },
    { scene: "ate", word: "door", sound: "thud", volume: 0.5 },
    { scene: "ate", word: "roof", sound: "boing", volume: 0.5 },
    { scene: "guard", word: "knocked", sound: "thud", volume: 0.7 },
    { scene: "guard", word: "noon", sound: "dramaticBoomer", volume: 0.4 },
    { scene: "bakery", word: "ran", sound: "whoosh", volume: 0.6 },
    { scene: "laughed", word: "laughed", sound: "bruh", volume: 0.5 },
    { scene: "built", word: "bread", sound: "thud", volume: 0.5 },
    { scene: "built", word: "cheese", sound: "thud", volume: 0.5 },
    { scene: "built", word: "sofa", sound: "whoosh", volume: 0.5 },
    { scene: "cream", word: "candle", sound: "sparkle", volume: 0.5 },
    { scene: "noon", word: "noon", sound: "dramaticBoomer", volume: 0.4 },
    { scene: "noon", word: "bite", sound: "pop", volume: 0.6 },
    { scene: "noon", word: "swallowed", sound: "thud", volume: 0.5 },
    { scene: "crunchy", word: "crunchy", sound: "recordScratch", volume: 0.4 },
    { scene: "spring", word: "Spring", sound: "boing", volume: 0.6 },
    { scene: "spring", word: "another", sound: "yippee", volume: 0.4 },
  ],
};
