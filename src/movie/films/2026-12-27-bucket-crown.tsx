import React from "react";
import { CharacterView } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Bubble, Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { Cobbles, GROUND, LampPost, Sky, Skyline } from "../sets";

// 2026-12-27: Bucket Crown. The plaza with the big clock, the market, the clock tower, the parade street.
const INK = "#15121c";
const G = GROUND;
const RED = "#e5383b";
const GOLD = "#ffc933";
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FONT = "Montserrat";

type PO = WhoOptions & { sq?: number; mouth?: number };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} ch={c.cast.pip} x={x} y={y} o={{ hat: "🧢", ...o }} />;
const king = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="king" c={c} ch={c.cast.king} x={x} y={y} o={o} />;
const baker = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="baker" c={c} ch={c.cast.baker} x={x} y={y} o={{ hat: "chefhat", ...o }} />;

// ---------- props ----------
const CrownProp: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-62,0 L-74,-78 L-32,-40 L0,-98 L32,-40 L74,-78 L62,0 Z" fill={GOLD} {...st} />
    <rect x={-62} y={-16} width={124} height={18} rx={4} fill="#e0a800" {...st} strokeWidth={5} />
    {[-74, 0, 74].map((a, i) => <circle key={a} cx={a} cy={i === 1 ? -98 : -78} r={9} fill={i === 1 ? RED : "#3b82f6"} {...st} strokeWidth={4} />)}
  </g>
);
const Bucket: React.FC<{ x: number; y: number; s?: number; rot?: number; handle?: boolean }> = ({ x, y, s = 1, rot = 0, handle = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {handle ? <path d="M-58,-84 Q0,-170 58,-84" fill="none" {...st} strokeWidth={6} /> : null}
    <path d="M-62,-84 L62,-84 L48,0 L-48,0 Z" fill={RED} {...st} />
    <ellipse cx={0} cy={-84} rx={62} ry={12} fill="#9d1d20" {...st} strokeWidth={5} />
    <path d="M-55,-52 H55 M-50,-24 H50" stroke={INK} strokeWidth={5} opacity={0.5} />
    <path d="M-40,-70 L-34,-14" stroke="#ff9aa2" strokeWidth={8} strokeLinecap="round" />
  </g>
);
const Net: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-8} y={-380} width={16} height={400} rx={7} fill="#a8682f" {...st} strokeWidth={5} />
    <path d="M-80,-380 Q0,-250 80,-380" fill="#ffffff55" {...st} strokeWidth={6} />
    <ellipse cx={0} cy={-380} rx={80} ry={26} fill="#ffffff22" {...st} strokeWidth={6} />
    <path d="M-40,-376 L-24,-310 M0,-354 V-296 M40,-376 L24,-310" stroke={INK} strokeWidth={3} />
  </g>
);
const Sandwich: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-70,0 Q-70,-36 0,-36 Q70,-36 70,0 Z" fill="#e6b873" {...st} strokeWidth={5} />
    <path d="M-76,2 Q-50,16 -26,2 Q0,16 26,2 Q50,16 76,2 L72,14 H-72 Z" fill="#6fcf4a" {...st} strokeWidth={4} />
    <rect x={-70} y={12} width={140} height={14} fill="#ff8fab" {...st} strokeWidth={4} />
    <path d="M-70,26 Q-70,52 0,52 Q70,52 70,26 Z" fill="#e6b873" {...st} strokeWidth={5} />
  </g>
);
// A seagull. x,y = feet. Faces right unless flip. flap -1..1.
const Gull: React.FC<{ x: number; y: number; s?: number; flap?: number; flip?: boolean; crown?: boolean; rot?: number; perched?: boolean; chew?: number; wow?: boolean }> = ({ x, y, s = 1, flap = 0, flip, crown, rot = 0, perched, chew = 0, wow }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    {perched ? <path d="M-14,-24 V0 M-16,0 h-16 M-16,0 h16 M18,-24 V0 M16,0 h-16 M16,0 h16" stroke="#ff9a1f" strokeWidth={8} strokeLinecap="round" fill="none" /> : null}
    <path d="M-80,-70 L-150,-100 L-136,-54 Z" fill="#dfe6ee" {...st} strokeWidth={5} />
    <ellipse cx={0} cy={-62} rx={92} ry={56} fill="#fff" {...st} />
    <g transform={`translate(-10 -90) rotate(${-flap * 55 - 8})`}>
      <path d="M0,0 Q-40,-120 -150,-140 Q-90,-70 -60,-10 Z" fill="#c9d3de" {...st} strokeWidth={6} />
      <path d="M-110,-132 Q-150,-140 -150,-140 L-122,-100 Z" fill="#3d4655" />
    </g>
    <circle cx={70} cy={-128} r={40} fill="#fff" {...st} />
    <path d={`M100,${-134 + chew * 6} L162,${-124 + chew * 6} L102,${-114 - chew * 6} Z`} fill="#ffb81f" {...st} strokeWidth={5} />
    <circle cx={82} cy={-140} r={wow ? 13 : 9} fill={wow ? "#fff" : INK} stroke={INK} strokeWidth={4} />
    {wow ? <circle cx={84} cy={-140} r={4} fill={INK} /> : null}
    <path d="M62,-164 L100,-152" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    {crown ? <CrownProp x={64} y={-158} s={0.5} rot={14 + Math.sin(rot) * 4} /> : null}
  </g>
);
const BigClock: React.FC<{ x: number; y: number; r: number; hour: number; min: number }> = ({ x, y, r, hour, min }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 26} fill="#8a4b2f" {...st} strokeWidth={10} />
    <circle r={r} fill="#fff8e7" {...st} strokeWidth={9} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M0,${-r + 18} v${i % 3 === 0 ? 46 : 26}`} stroke={INK} strokeWidth={i % 3 === 0 ? 12 : 7} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
    <path d={`M0,0 V${-r * 0.5}`} stroke={RED} strokeWidth={22} strokeLinecap="round" transform={`rotate(${(hour % 12) * 30 + min * 0.5})`} />
    <path d={`M0,0 V${-r * 0.8}`} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${min * 6})`} />
    <circle r={16} fill={INK} />
  </g>
);
// the tip of the minute hand, in world coordinates
const tip = (x: number, y: number, r: number, min: number) => ({ x: x + Math.sin((min * 6 * Math.PI) / 180) * r * 0.8, y: y - Math.cos((min * 6 * Math.PI) / 180) * r * 0.8 });
const Folk: React.FC<{ x: number; y?: number; s?: number; col: string; frame: number; i: number; bucket?: boolean; mouth?: "o" | "smile" | "flat"; arms?: boolean; hat?: string }> = ({ x, y = G, s = 1, col, frame, i, bucket, mouth = "smile", arms }) => {
  const bob = Math.abs(Math.sin(frame / 5 + i)) * (arms ? 22 : 6);
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`}>
      {arms ? <path d={`M-48,-90 L-80,${-170 - bob} M48,-90 L80,${-170 - bob}`} stroke={INK} strokeWidth={14} strokeLinecap="round" /> : null}
      <ellipse cx={0} cy={-80} rx={58} ry={82} fill={col} {...st} strokeWidth={6} />
      <circle cx={-20} cy={-104} r={9} fill={INK} /><circle cx={20} cy={-104} r={9} fill={INK} />
      {mouth === "o" ? <ellipse cx={0} cy={-64} rx={13} ry={18} fill="#3a0d12" /> : mouth === "flat" ? <path d="M-14,-64 h28" stroke={INK} strokeWidth={6} strokeLinecap="round" /> : <path d="M-18,-70 q18,22 36,0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {bucket ? <Bucket x={0} y={-150} s={0.62} /> : null}
    </g>
  );
};
const FOLK_COLS = ["#ffd166", "#4dabf7", "#f783ac", "#ff922b", "#63e6be", "#b197fc", "#ffa8a8", "#a9e34b"];
const Crowd: React.FC<{ frame: number; from?: number; to?: number; step?: number; y?: number; s?: number; buckets?: boolean; gasp?: number; cheer?: boolean; seed?: number }> = ({ frame, from = 60, to = 2350, step = 150, y = G, s = 1, buckets, gasp = 0, cheer, seed = 0 }) => (
  <g>
    {Array.from({ length: Math.floor((to - from) / step) + 1 }).map((_, i) => (
      <Folk key={i} x={from + i * step + ((i * 37 + seed) % 40)} y={y} s={s * (0.95 + ((i * 7 + seed) % 5) * 0.04)} col={FOLK_COLS[(i + seed) % FOLK_COLS.length]} frame={frame} i={i + seed} bucket={buckets} mouth={gasp > 0.5 ? "o" : cheer ? "smile" : "flat"} arms={cheer || gasp > 0.5} />
    ))}
  </g>
);
const Bunting: React.FC<{ y: number; frame: number; x0?: number; x1?: number }> = ({ y, frame, x0 = -200, x1 = 2600 }) => (
  <g>
    <path d={`M${x0},${y} Q${(x0 + x1) / 2},${y + 150} ${x1},${y}`} fill="none" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 22 }).map((_, i) => {
      const t = i / 21;
      const px = x0 + (x1 - x0) * t;
      const py = y + 150 * 2 * t * (1 - t) * 0.5 * 2 * 0.5 * 2;
      return <path key={i} d="M-26,0 L26,0 L0,60 Z" fill={["#ff6b6b", "#ffd166", "#4dabf7", "#63e6be"][i % 4]} {...st} strokeWidth={4} transform={`translate(${px} ${py + 2}) rotate(${Math.sin(frame / 9 + i) * 6})`} />;
    })}
  </g>
);
const Trumpet: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,-12 H150 L230,-52 V52 L150,12 H0 Z" fill={GOLD} {...st} />
    <ellipse cx={230} cy={0} rx={18} ry={54} fill="#e0a800" {...st} strokeWidth={6} />
    <circle cx={60} cy={-30} r={14} fill="#e0a800" {...st} strokeWidth={5} />
  </g>
);
const Notes: React.FC<{ x: number; y: number; frame: number; n?: number; speed?: number; dir?: number }> = ({ x, y, frame, n = 5, speed = 6, dir = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((frame * speed + i * 55) % 280) / 280;
      return (
        <g key={i} transform={`translate(${x + dir * p * 520} ${y - p * 280 - (i % 2) * 40}) rotate(${Math.sin(frame / 6 + i) * 20}) scale(${0.7 + (i % 3) * 0.2})`} opacity={1 - p * 0.5}>
          <ellipse rx={24} ry={18} fill={["#ffb81f", "#ff4d6d", "#4dabf7"][i % 3]} {...st} strokeWidth={5} />
          <path d="M22,-4 V-96 q38,10 38,48" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);
const sweat = (c: Ctx, x: number, y: number) => (
  <g>
    {[0, 1, 2].map((k) => {
      const p = ((c.frame + k * 9) % 27) / 27;
      return <path key={k} d="M0,-18 C9,-4 13,3 13,9 A13,13 0 1 1 -13,9 C-13,3 -9,-4 0,-18 Z" fill="#7fd3ff" stroke={INK} strokeWidth={3} transform={`translate(${x + (k - 1) * 70} ${y + p * 90})`} opacity={1 - p * 0.7} />;
    })}
  </g>
);

// ---------- sets ----------
const Palace: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={0} y={G - 1000} width={560} height={1000} fill="#f1d7a8" {...st} strokeWidth={9} />
    <path d={`M-40,${G - 1000} L280,${G - 1240} L600,${G - 1000} Z`} fill="#b5483a" {...st} strokeWidth={9} />
    {[0, 1, 2].map((k) => <rect key={k} x={50 + k * 170} y={G - 900} width={100} height={150} rx={50} fill="#bfe6f7" {...st} strokeWidth={6} />)}
    <rect x={-30} y={G - 650} width={620} height={34} fill="#d9a441" {...st} strokeWidth={7} />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${i * 80},${G - 616} v-100`} stroke={INK} strokeWidth={10} />)}
    <path d={`M-30,${G - 716} H590`} stroke={INK} strokeWidth={10} />
        <rect x={190} y={G - 440} width={180} height={440} rx={90} fill="#5a3a2a" {...st} strokeWidth={8} />
  </g>
);
const Plaza: React.FC<{ frame: number; min?: number; hour?: number }> = ({ frame, min = 50, hour = 11 }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Cobbles mood="day" />
    <Palace x={150} />
    {/* clock tower the lamp stands in front of */}
    <rect x={1230} y={G - 1760} width={540} height={1760} fill="#e8b48a" {...st} strokeWidth={9} />
    <path d={`M1190,${G - 1760} L1500,${G - 1980} L1810,${G - 1760} Z`} fill="#c2523f" {...st} strokeWidth={9} />
    <rect x={1400} y={G - 460} width={200} height={460} rx={100} fill="#5a3a2a" {...st} strokeWidth={8} />
    <BigClock x={1500} y={G - 1250} r={290} hour={hour} min={min} />
    <LampPost x={1500} mood="day" frame={frame} />
    <Bunting y={G - 880} frame={frame} x0={900} x1={2100} />
  </>
);
const Stall: React.FC<{ x: number; col: string; goods: string; frame: number; fish?: boolean }> = ({ x, col, goods, frame, fish }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-210} y={G - 640} width={14} height={640} fill="#8a4b2f" {...st} strokeWidth={5} />
    <rect x={196} y={G - 640} width={14} height={640} fill="#8a4b2f" {...st} strokeWidth={5} />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-240 + i * 80},${G - 680} h80 l-6,110 h-68 Z`} fill={i % 2 ? "#fffaf0" : col} {...st} strokeWidth={5} />)}
    <path d={`M-246,${G - 680} L-190,${G - 760} H190 L246,${G - 680} Z`} fill={col} {...st} strokeWidth={6} />
    <rect x={-220} y={G - 300} width={440} height={300} rx={10} fill="#c98a4b" {...st} strokeWidth={7} />
    <rect x={-236} y={G - 330} width={472} height={36} rx={10} fill="#a8682f" {...st} strokeWidth={6} />
    {[-150, -70, 10, 90, 170].map((a, i) => (fish ? <path key={a} d={`M${a - 34},${G - 372} q34,-40 68,0 q-34,34 -68,0 M${a + 34},${G - 372} l22,-18 v36 Z`} fill={["#9bb7d4", "#c0cfe0", "#f4a261"][i % 3]} {...st} strokeWidth={4} /> : <circle key={a} cx={a} cy={G - 362} r={34} fill={goods} {...st} strokeWidth={5} />))}
    {fish ? <path d={`M-100,${G - 600} v90 M20,${G - 600} v110 M120,${G - 600} v80`} stroke={INK} strokeWidth={4} /> : null}
    {fish ? [-100, 20, 120].map((a, i) => <path key={a} d={`M${a - 30},${G - 520 - i * 16} q30,-34 60,0 q-30,30 -60,0`} fill="#9bb7d4" {...st} strokeWidth={4} />) : null}
  </g>
);
const Crate: React.FC<{ x: number; y: number; rot?: number; s?: number; fruit?: string }> = ({ x, y, rot = 0, s = 1, fruit = "#ff7b54" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-100} width={140} height={100} fill="#c98a4b" {...st} strokeWidth={6} />
    <path d="M-70,-66 H70 M-70,-33 H70" stroke={INK} strokeWidth={5} />
    {[-40, 0, 40].map((a) => <circle key={a} cx={a} cy={-112} r={22} fill={fruit} {...st} strokeWidth={4} />)}
  </g>
);
const Market: React.FC<{ frame: number; fallen?: number }> = ({ frame, fallen = 0 }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Cobbles mood="day" />
    <Stall x={420} col="#e63946" goods="#ff7b54" frame={frame} />
    <Stall x={1060} col="#2a9d8f" goods="#f4a261" frame={frame} fish />
    <Stall x={1700} col="#f4a261" goods="#e6b873" frame={frame} />
    <Stall x={2340} col="#7a3ff2" goods="#9be564" frame={frame} />
    <Bunting y={G - 1020} frame={frame} />
    {[300, 900, 1500, 2100].map((a, i) => <g key={a} transform={`translate(${a} ${G - 900 + (i % 2) * 40}) rotate(${Math.sin(frame / 12 + i) * 5})`}><path d="M0,-60 V0" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={40} rx={40} ry={52} fill={["#ff6b6b", "#ffd166", "#63e6be", "#4dabf7"][i]} {...st} strokeWidth={5} /></g>)}
    <Crate x={760} y={G + 50} s={1.1} />
    <Crate x={1360} y={G + 50 - fallen * 0} s={1} fruit="#9be564" />
  </>
);
const Street: React.FC<{ frame: number; gasp?: number; buckets?: boolean; cheer?: boolean; carpet?: boolean; sunday?: boolean }> = ({ frame, gasp = 0, buckets, cheer, carpet = true, sunday }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Cobbles mood="day" />
    <Palace x={1800} />
    <Crowd frame={frame} from={40} to={1780} step={140} y={G - 250} s={0.8} buckets={buckets} gasp={gasp} cheer={cheer} seed={3} />
    <Bunting y={G - 1010} frame={frame} />
    <g transform={`translate(1100 ${G - 930})`}>
      <rect x={-330} y={-70} width={660} height={140} rx={16} fill="#fffaf0" {...st} strokeWidth={8} />
      <text x={0} y={30} fontSize={sunday ? 76 : 88} fontWeight={900} textAnchor="middle" fill={RED} fontFamily={FONT}>{sunday ? "BUCKET SUNDAY" : "YAPTON PARADE"}</text>
    </g>
    {carpet ? <path d={`M-100,${G + 120} L2500,${G + 120} L2500,${G + 20} L-100,${G + 20} Z`} fill="#c1121f" {...st} strokeWidth={6} opacity={0.9} /> : null}
    <rect x={-100} y={G - 230} width={2600} height={26} rx={10} fill="#8a4b2f" {...st} strokeWidth={6} />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={20 + i * 190} y={G - 250} width={18} height={250} fill="#a8682f" {...st} strokeWidth={5} />)}
    <Crowd frame={frame} from={110} to={2300} step={190} y={G + 60} s={1.15} buckets={buckets} gasp={gasp} cheer={cheer} seed={1} />
  </>
);

const GULL_PERCH = { x: 1500, y: G - 748 };

const shots: Record<string, (c: Ctx) => Shot> = {
  // First frame: the seagull on the lamp post wearing the crown, Pip jumping with a net, the clock at ten to twelve.
  lost: (c) => {
    const jump = Math.abs(Math.sin(c.frame / 6)) * 70;
    const swing = Math.sin(c.frame / 4);
    return {
      cam: lerpCam({ x: 1340, y: G - 560, z: 1.35 }, { x: 1250, y: G - 520, z: 0.98 }, ease(c.t, 0.4, c.dur - 0.2)),
      set: <Plaza frame={c.frame} min={50 + c.t * 0.3} />,
      actors: (
        <>
          <Gull x={GULL_PERCH.x} y={GULL_PERCH.y} s={1.05} perched crown flap={Math.sin(c.frame / 3) * 0.12} rot={Math.sin(c.frame / 9) * 3} />
          {king(c, 330, G - 640, { s: 1.5, mood: "angry", talk: c.t > 1.2, rot: Math.sin(c.frame / 4) * 3 })}
          {pip(c, 1130, G - jump, { s: 2.0, mood: "shock", talk: true })}
          <Net x={1240} y={G - jump - 230} s={1.35} rot={28 + swing * 8} />
          {sweat(c, 1130, G - 560 - jump)}
        </>
      ),
    };
  },
  // Close-up: the gull in the crown, in front of the clock, preening; the net pokes in.
  gull: (c) => {
    const tw = c.at("wearing", 1.3);
    const slip = ease(c.t, tw - 0.1, tw + 0.5);
    const poke = ease(c.t, 0.2, 0.9) - ease(c.t, 1.3, 1.6);
    return {
      cam: lerpCam({ x: 1500, y: G - 800, z: 1.8 }, { x: 1500, y: G - 820, z: 2.2 }, ease(c.t, 0, c.dur)),
      set: <Plaza frame={c.frame} min={51} />,
      actors: (
        <>
          <Gull x={GULL_PERCH.x} y={GULL_PERCH.y} s={1.05} perched crown wow={slip > 0.3} flap={Math.sin(c.frame / 2) * 0.1} rot={slip * 10 + Math.sin(c.frame / 5) * 2} chew={Math.abs(Math.sin(c.frame / 3))} />
          <Net x={1150 + poke * 30} y={G - 40 - poke * 120 + (1 - poke) * 60} s={1.4} rot={30 - poke * 4 + Math.sin(c.frame / 3) * 3} />
          <CrownProp x={1560} y={G - 940} s={0} />
        </>
      ),
    };
  },
  // The chase through the market. The gull dives and eats Pip's lunch.
  market: (c) => {
    const tl = c.at("lunch", c.dur - 1.0);
    const run = ease(c.t, 0, tl);
    const px = 260 + run * 1250 + Math.max(0, c.t - tl) * 40;
    const running = c.t < tl + 0.2;
    const dive = ease(c.t, tl - 0.55, tl);
    const away = ease(c.t, tl + 0.1, tl + 0.9);
    const gx = c.t < tl ? px + 470 - dive * 330 : px + 140 + away * 700;
    const gy = c.t < tl ? G - 780 + Math.sin(c.frame / 5) * 40 + dive * 440 : G - 340 - away * 520;
    const sw = c.t < tl ? 0 : Math.min(1, (c.t - tl) / 0.25);
    const crateFall = ease(c.t, 0.9, 1.5);
    const crate2 = ease(c.t, 2.0, 2.5);
    return {
      cam: lerpCam({ x: 560, y: G - 520, z: 1.2 }, { x: Math.min(1700, px + 330), y: G - 500, z: 1.2 }, ease(c.t, 0, 0.8)),
      set: <Market frame={c.frame} />,
      actors: (
        <>
          {baker(c, 1170, G - 20, { s: 1.9, mood: "angry", flip: true, talk: true, rot: Math.sin(c.frame / 3) * 3 })}
          <Crate x={760 + crateFall * 260} y={G + 50 - Math.sin(Math.min(1, crateFall) * Math.PI) * 140} rot={crateFall * 160} s={1.1} />
          <Crate x={1360 + crate2 * 240} y={G + 50 - Math.sin(Math.min(1, crate2) * Math.PI) * 120} rot={crate2 * -140} s={1} fruit="#9be564" />
          {pip(c, px, G, { s: 1.9, mood: c.t < tl ? "angry" : "shock", step: running ? c.frame / 3.5 : undefined, talk: false })}
          <Net x={px + 110} y={G - 250} s={1.2} rot={55 + Math.sin(c.frame / 3) * 6} />
          {c.t < tl ? <Sandwich x={px + 170} y={G - 330} s={0.8} rot={-14} /> : <Sandwich x={gx + 140 - sw * 0} y={gy - 110} s={0.55} rot={-10 + sw * 20} />}
          <Gull x={gx} y={gy} s={0.95} crown flap={Math.sin(c.frame / 1.8)} chew={c.t > tl ? Math.abs(Math.sin(c.frame / 2)) : 0} rot={c.t < tl ? -6 : -14} />
          {c.t > tl ? <Bubble x={px + 40} y={G - 700} p={ease(c.t, tl + 0.1, tl + 0.4)} text="?!" /> : null}
          {/* foreground: a melon crate near the lens */}
          <Crate x={300 + 0} y={G + 330} s={2.2} fruit="#ff7b54" />
        </>
      ),
    };
  },
  // Up the clock tower; the gull sits on the minute hand.
  tower: (c) => {
    const th = c.at("hands", c.dur - 1.3);
    const climb = ease(c.t, 0, th - 0.2);
    const feet = G - 150 - climb * 800;
    const land = ease(c.t, th - 0.75, th);
    const sit = ease(c.t, th, th + 0.3);
    const min = 52 + sit * 4;
    const t0 = tip(1500, G - 1250, 290, 52);
    const t1 = tip(1500, G - 1250, 290, 56);
    const gx = c.t < th ? 1950 + (t0.x - 1950) * land + Math.sin(c.frame / 4) * (1 - land) * 60 : t1.x;
    const gy = c.t < th ? G - 1700 + (t0.y - 22 - (G - 1700)) * land + Math.cos(c.frame / 3) * (1 - land) * 50 : t1.y - 22;
    return {
      cam: lerpCam({ x: 1440, y: G - 520, z: 1.3 }, { x: 1470, y: Math.max(G - 1120, feet - 380), z: 1.3 }, ease(c.t, 0, th - 0.2)),
      shake: sit > 0 && sit < 1 ? 6 : 0,
      set: (
        <>
          <Sky mood="day" frame={c.frame} />
          <Skyline mood="day" />
          <Cobbles mood="day" />
          <rect x={1230} y={G - 2200} width={540} height={2200} fill="#e8b48a" {...st} strokeWidth={9} />
          {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M1230,${G - 160 - i * 200} H1770`} stroke={INK} strokeWidth={4} opacity={0.25} />)}
          <BigClock x={1500} y={G - 1250} r={290} hour={11} min={min} />
          <rect x={1196} y={G - 1250 - 210} width={14} height={1780} fill="#8a4b2f" {...st} strokeWidth={5} />
          <rect x={1264} y={G - 1250 - 210} width={14} height={1780} fill="#8a4b2f" {...st} strokeWidth={5} />
          {Array.from({ length: 18 }).map((_, i) => <path key={i} d={`M1196,${G + 100 - i * 100} H1278`} stroke="#8a4b2f" strokeWidth={12} strokeLinecap="round" />)}
          {/* pigeons on the ledge */}
          <rect x={1760} y={G - 1580} width={200} height={20} fill="#8a4b2f" {...st} strokeWidth={5} />
        </>
      ),
      actors: (
        <>
          {pip(c, 1166, feet, { s: 1.5, mood: c.t < th ? "angry" : "shock", step: climb > 0 && climb < 1 ? c.frame / 3 : undefined })}
          <Net x={1250} y={feet - 190} s={1.0} rot={20 + Math.sin(c.frame / 4) * 10 + sit * 12} />
          <Gull x={gx} y={gy} s={0.8} crown perched={c.t >= th} flap={c.t < th ? Math.sin(c.frame / 1.8) : 0.1} rot={c.t < th ? -8 : 0} chew={c.t >= th ? Math.abs(Math.sin(c.frame / 3)) : 0} />
          {sit > 0 && sit < 1 ? <g transform={`translate(${t1.x} ${t1.y})`}>{[-1, 0, 1].map((d) => <path key={d} d={`M${d * 70},-50 l${d * 36},-34`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}</g> : null}
        </>
      ),
    };
  },
  // The trumpets blow; Pip skids in.
  trumpets: (c) => {
    const tb = c.at("blew", c.dur - 0.7);
    const blow = ease(c.t, tb - 0.1, tb + 0.2);
    const run = ease(c.t, 0.2, tb);
    return {
      cam: lerpCam({ x: 1000, y: G - 480, z: 1.9 }, { x: 900, y: G - 480, z: 0.95 }, ease(c.t, 0.3, c.dur - 0.1)),
      shake: blow > 0 && blow < 1 ? 9 : 0,
      set: <Street frame={c.frame} cheer carpet />,
      actors: (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <Folk x={900 + i * 190} y={G + 40 + (i % 2) * 30} s={1.5} col={["#ff922b", "#4dabf7", "#f783ac"][i]} frame={c.frame} i={i} mouth="o" />
              <Trumpet x={900 + i * 190 + 30} y={G - 90 - (i % 2) * 0} s={0.9} rot={-18 + Math.sin(c.frame / 3 + i) * 3} />
            </g>
          ))}
          <Notes x={1160} y={G - 200} frame={c.frame} n={6} speed={blow > 0 ? 9 : 3} />
          {pip(c, 150 + run * 520, G, { s: 1.8, mood: "shock", step: run > 0 && run < 1 ? c.frame / 3 : undefined, rot: run >= 1 ? -6 : 0 })}
          <Net x={150 + run * 520 + 100} y={G - 240} s={1.1} rot={50} />
          {run > 0.9 ? sweat(c, 670, G - 540) : null}
          {king(c, 2000, G - 20, { s: 1.9, mood: "angry", flip: true })}
        </>
      ),
    };
  },
  // Pip grabs a bucket, puts it on his head and leads the parade.
  bucket: (c) => {
    const tb = c.at("bucket", 1.2);
    const th = c.at("head", 1.8);
    const tl = c.at("led", 2.4);
    const arrive = ease(c.t, 0, tb - 0.2);
    const lift = ease(c.t, tb, th);
    const march = ease(c.t, tl - 0.15, c.dur);
    const px = c.t < tb ? 120 + arrive * 340 : 460 + march * 1100;
    const walking = (c.t < tb - 0.2 && c.t > 0) || (march > 0 && march < 1);
    const hy = G - 250 * 1.8 + 8;
    const bx = c.t < tb ? 640 : 640 + (px - 640) * lift;
    const by = c.t < tb ? G : G + (hy - G) * lift - Math.sin(lift * Math.PI) * 120;
    return {
      cam: lerpCam({ x: 560, y: G - 480, z: 1.25 }, { x: px + 260, y: G - 500, z: 1.15 }, ease(c.t, 0.4, c.dur)),
      shake: lift > 0.95 && lift < 1 ? 5 : 0,
      set: <Street frame={c.frame} cheer carpet buckets={false} />,
      actors: (
        <>
          {/* the bucket by the mop, then on his head; the band marches behind him */}
          {c.t < th ? <><Bucket x={bx} y={by} s={1.4} rot={lift * 360} /><path d={`M740,${G} V${G - 330}`} stroke="#a8682f" strokeWidth={14} strokeLinecap="round" /></> : null}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <Folk x={px - 340 - i * 220} y={G + 40 + (i % 2) * 24} s={1.5} col={["#ff922b", "#4dabf7", "#f783ac"][i]} frame={c.frame} i={i + 4} mouth="o" />
              <Trumpet x={px - 340 - i * 220 + 30} y={G - 90} s={0.9} rot={-14} />
            </g>
          ))}
          {pip(c, px, G, { s: 1.8, mood: c.t > th ? "smug" : "angry", hat: c.t > th ? undefined : "🧢", step: walking ? c.frame / 4 : undefined, talk: c.t > tl && c.t < tl + 1.2 })}
          {c.t >= th ? <Bucket x={px} y={hy + Math.abs(Math.sin(c.frame / 4)) * (march > 0 ? 8 : 0)} s={1.5} /> : null}
          <Notes x={px - 300} y={G - 250} frame={c.frame} n={4} speed={5} />
          {king(c, 2020, G - 10, { s: 1.9, mood: "shock", flip: true })}
        </>
      ),
    };
  },
  // The king stares. "Where is my crown?" The gull flies over the top with it.
  stared: (c) => {
    const tc = c.at("crown", c.dur - 0.5);
    const fly = ease(c.t, 0.4, c.dur - 0.2);
    return {
      cam: lerpCam({ x: 1130, y: G - 500, z: 1.08 }, { x: 1180, y: G - 520, z: 1.4 }, ease(c.t, 0, c.dur)),
      set: <Street frame={c.frame} gasp={c.t > 0.3 ? 1 : 0} carpet />,
      actors: (
        <>
          {pip(c, 820, G, { s: 2.0, mood: "sad", hat: undefined, rot: Math.sin(c.frame / 6) * 2 })}
          <Bucket x={820} y={G - 250 * 2.0 + 8} s={1.7} />
          {sweat(c, 820, G - 520)}
          {king(c, 1500, G, { s: 2.3, mood: c.t > tc - 0.8 ? "angry" : "shock", flip: true, talk: c.t > tc - 0.9 && c.t < tc + 0.7, rot: Math.sin(c.frame / 5) * 2 })}
          <Gull x={450 + fly * 1500} y={G - 1130 + Math.sin(c.frame / 6) * 30} s={0.9} crown flap={Math.sin(c.frame / 1.8)} rot={-6} />
        </>
      ),
    };
  },
  // "Here, your majesty." Pip takes the bucket off his head and holds it out.
  here: (c) => {
    const tb = c.at("held", c.dur - 1.5);
    const off = ease(c.t, tb - 0.3, tb + 0.4);
    const px = 900;
    const bx = px + (px + 230 - px) * off;
    const by = G - 250 * 2.0 + 8 + off * 40 - Math.sin(off * Math.PI) * 120;
    return {
      cam: lerpCam({ x: 1180, y: G - 520, z: 1.3 }, { x: 1250, y: G - 500, z: 1.65 }, ease(c.t, 0, c.dur)),
      set: <Street frame={c.frame} carpet />,
      actors: (
        <>
          {pip(c, px, G, { s: 2.0, mood: c.t < tb ? "smug" : "sad", hat: c.t > tb ? "🧢" : undefined, talk: c.t < tb + 0.3, rot: off * 8 })}
          <Bucket x={bx} y={by} s={1.7 + off * 0.5} rot={off * -8} />
          {king(c, 1560, G, { s: 2.3, mood: c.t > tb ? "shock" : "angry", flip: true, rot: Math.sin(c.frame / 7) * 2 })}
          {c.t > tb + 0.3 ? sweat(c, px, G - 520) : null}
        </>
      ),
    };
  },
  // He puts it on. The crowd gasps.
  gasp: (c) => {
    const tp = c.at("put", 0.7);
    const tg = c.at("gasped", c.dur - 1.0);
    const on = ease(c.t, tp - 0.2, tp + 0.5);
    const g = c.t > tg - 0.1 ? 1 : 0;
    const kx = 1380;
    const hy = G - 250 * 2.3 + 8;
    return {
      cam: lerpCam({ x: 1200, y: G - 520, z: 1.2 }, { x: 1250, y: G - 580, z: 0.9 }, ease(c.t, 0.4, c.dur)),
      shake: g > 0 && c.t < tg + 0.4 ? 6 : 0,
      set: <Street frame={c.frame} gasp={g} carpet />,
      actors: (
        <>
          {pip(c, 960, G, { s: 2.0, mood: "shock", rot: -4 })}
          {king(c, kx, G, { s: 2.3, mood: g ? "smug" : on > 0.2 ? "shock" : "angry", flip: true })}
          <Bucket x={1130 + (kx - 1130) * on} y={G - 330 + (hy - (G - 330)) * on - Math.sin(on * Math.PI) * 160} s={1.8} rot={(1 - on) * -10} />
          {g ? [1, 2, 3, 4].map((i) => <Bubble key={i} x={300 + i * 420 - 200 + (i % 2) * 60} y={G - 640 + (i % 2) * 70} p={ease(c.t, tg - 0.1 + i * 0.05, tg + 0.2 + i * 0.05)} text="!" />) : null}
        </>
      ),
    };
  },
  // By Sunday everyone wears a bucket. Pull back from the gull, still in the crown.
  sunday: (c) => {
    const ts = c.at("everyone", 1.3);
    const back = ease(c.t, ts - 0.4, ts + 1.3);
    return {
      cam: lerpCam({ x: 1800, y: G - 820, z: 2.3 }, { x: 1420, y: G - 540, z: 0.84 }, back),
      set: (
        <>
          <Street frame={c.frame} buckets cheer carpet={false} sunday />
          <LampPost x={1800} mood="day" frame={c.frame} />
          <g transform={`translate(380 ${G + 160})`}>
            <rect x={-230} y={-250} width={460} height={250} rx={12} fill="#c98a4b" {...st} strokeWidth={8} />
            {[-130, -40, 50, 140].map((a, i) => <Bucket key={a} x={a} y={-250 - (i % 2) * 6} s={1.0} />)}
            <rect x={-200} y={-120} width={400} height={70} fill="#fffaf0" {...st} strokeWidth={6} />
            <text x={0} y={-68} fontSize={46} fontWeight={900} textAnchor="middle" fill={RED} fontFamily={FONT}>BUCKETS 2 COINS</text>
          </g>
        </>
      ),
      actors: (
        <>
          <Gull x={1800} y={G - 748} s={1.05} perched crown flap={Math.sin(c.frame / 3) * 0.1} rot={Math.sin(c.frame / 9) * 3} wow={c.t > ts} />
          {pip(c, 1000, G, { s: 1.9, mood: "happy", hat: undefined, talk: false, step: undefined })}
          <Bucket x={1000} y={G - 250 * 1.9 + 8} s={1.6} />
          {king(c, 1330, G, { s: 2.1, mood: "happy", flip: true })}
          <Bucket x={1330} y={G - 250 * 2.1 + 8} s={1.7} />
          {baker(c, 1580, G, { s: 1.8, mood: "happy", flip: true, hat: undefined })}
          <Bucket x={1580} y={G - 250 * 1.8 + 8} s={1.5} />
        </>
      ),
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "lost", word: "crown", sound: "vineBoom", volume: 0.6 },
    { scene: "gull", word: "wearing", sound: "pop", volume: 0.6 },
    { scene: "market", word: "market", sound: "whoosh", volume: 0.5 },
    { scene: "market", word: "lunch", sound: "boing", volume: 0.7 },
    { scene: "tower", word: "tower", sound: "swish", volume: 0.5 },
    { scene: "tower", word: "hands", sound: "ding", volume: 0.7 },
    { scene: "trumpets", word: "blew", sound: "vineBoom", volume: 0.7 },
    { scene: "bucket", word: "bucket", sound: "boing", volume: 0.6 },
    { scene: "bucket", word: "led", sound: "whoosh", volume: 0.5 },
    { scene: "stared", word: "crown", sound: "dramaticBoomer", volume: 0.4 },
    { scene: "here", word: "held", sound: "swish", volume: 0.5 },
    { scene: "gasp", word: "gasped", sound: "animeWow", volume: 0.6 },
    { scene: "sunday", word: "everyone", sound: "yippee", volume: 0.6 },
  ],
};
