import React from "react";
import { random } from "remotion";
import { CharacterView } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Bubble, Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { GROUND } from "../sets";

// 2026-12-28: Ninth Floor. Pip's bedroom at night, the bathroom, the outside of a tall building.
const INK = "#15121c";
const G = GROUND;
const FONT = "Montserrat";
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type PO = WhoOptions & { sq?: number; mouth?: number };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
// A little overlay drawn in a character's own space (same transform as CharacterView).
const Ov: React.FC<{ x: number; y: number; s: number; flip?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, s, flip, rot = 0, children }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`}>{children}</g>
);
// Pip in pyjamas: PIP on his chest, and optional tired bags under his eyes.
const pip = (c: Ctx, x: number, y: number, o: PO & { bags?: boolean } = {}) => {
  const s = o.s ?? 1.5;
  return (
    <g key="pip">
      <P c={c} ch={c.cast.pip} x={x} y={y} o={{ hat: "🧢", ...o }} />
      <Ov x={x} y={y} s={s} flip={o.flip} rot={o.rot}>
        <rect x={-58} y={-104} width={116} height={52} rx={12} fill="#fff" stroke={INK} strokeWidth={4} />
        <text x={0} y={-62} fontSize={42} fontWeight={900} textAnchor="middle" fill="#e63946" fontFamily={FONT}>PIP</text>
        {o.bags ? <path d="M-48,-153 q23,20 46,0 M8,-153 q23,20 46,0" fill="none" stroke="#6741a8" strokeWidth={9} strokeLinecap="round" /> : null}
      </Ov>
    </g>
  );
};

// ---------- props ----------
const Pan: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={70} y={-16} width={200} height={32} rx={14} fill="#8a5a3a" {...st} strokeWidth={6} />
    <circle r={110} fill="#4a4e5a" {...st} />
    <circle r={80} fill="#2d3038" stroke={INK} strokeWidth={5} />
    <path d="M-60,-40 Q-40,-62 -10,-66" stroke="#9aa0b0" strokeWidth={9} fill="none" strokeLinecap="round" />
  </g>
);
const Hammer: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-14} y={-20} width={28} height={300} rx={10} fill="#a8682f" {...st} strokeWidth={6} />
    <rect x={-70} y={-70} width={150} height={56} rx={10} fill="#868e96" {...st} strokeWidth={6} />
    <path d="M-70,-62 Q-130,-70 -150,-20 L-96,-40 Z" fill="#868e96" {...st} strokeWidth={6} />
  </g>
);
const Nail: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-5} y={0} width={10} height={44} fill="#adb5bd" stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={0} rx={19} ry={11} fill="#ced4da" {...st} strokeWidth={4} />
    <ellipse cx={-5} cy={-3} rx={7} ry={3} fill="#fff" />
  </g>
);
const Squeegee: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-8} y={-190} width={16} height={190} rx={6} fill="#e8590c" {...st} strokeWidth={5} />
    <rect x={-80} y={-232} width={160} height={42} rx={8} fill="#343a40" {...st} strokeWidth={5} />
    <rect x={-76} y={-196} width={152} height={9} fill="#74c0fc" />
  </g>
);
// A rubber glove hand pressed on the glass (dark in the night, yellow when lit).
const Hand: React.FC<{ x: number; y: number; s?: number; tap?: number; col?: string }> = ({ x, y, s = 1, tap = 0, col = "#1d1d33" }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + tap * 0.22)})`}>
    {tap > 0.05 ? (
      <g stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.85 * tap}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${Math.cos((i * Math.PI) / 4) * 150},${Math.sin((i * Math.PI) / 4) * 150} l${Math.cos((i * Math.PI) / 4) * 40},${Math.sin((i * Math.PI) / 4) * 40}`} />)}
      </g>
    ) : null}
    {[-62, -22, 20, 60].map((a, i) => <rect key={a} x={a - 17} y={-150 - (i === 1 || i === 2 ? 22 : 0)} width={34} height={120} rx={17} fill={col} {...st} strokeWidth={5} />)}
    <rect x={-16} y={-44} width={160} height={34} rx={17} fill={col} {...st} strokeWidth={5} transform="rotate(-36 -16 -44) translate(-130 20)" />
    <ellipse cx={0} cy={0} rx={84} ry={78} fill={col} {...st} strokeWidth={6} />
    <path d="M-50,-20 Q-30,-50 -10,-52" stroke="#fff" strokeWidth={7} fill="none" opacity={0.35} strokeLinecap="round" />
  </g>
);
const pulse = (t: number, ts: number[], w = 0.16) => ts.reduce((m, k) => Math.max(m, t >= k && t < k + w ? Math.sin(((t - k) / w) * Math.PI) : 0), 0);
const hopper = (t: number, ts: number[]) => pulse(t, ts, 0.2);

// Foam on the window cleaner: f 0 = covered, 1 = slid off.
const FOAM: [number, number, number][] = [[-62, -150, 34], [62, -150, 34], [0, -238, 40], [-48, -222, 32], [48, -222, 32], [0, -100, 40], [-58, -108, 30], [58, -108, 30], [-18, -214, 26], [26, -212, 26], [-62, -62, 38], [44, -58, 36], [0, -50, 34], [-70, -190, 26], [70, -190, 26], [-4, -196, 20]];
const Foam: React.FC<{ x: number; y: number; s: number; f: number; flip?: boolean }> = ({ x, y, s, f, flip }) => (
  <Ov x={x} y={y} s={s} flip={flip}>
    {FOAM.map(([bx, by, r], i) => (
      <circle key={i} cx={bx} cy={by + f * (110 + (i % 4) * 22)} r={r * (1 - f * 0.25)} fill="#fff" stroke="#ced4da" strokeWidth={4} opacity={Math.max(0, 1 - f * 1.05)} />
    ))}
  </Ov>
);
// The window cleaner: light blue bean, yellow hard hat, orange vest. foam f: 0 covered .. 1 clean.
const Cleaner: React.FC<{ c: Ctx; x: number; y: number; s: number; f?: number; mood?: PO["mood"]; talk?: boolean; rot?: number; flip?: boolean; squeegee?: boolean }> = ({ c, x, y, s, f = 1, mood = "happy", talk, rot = 0, flip, squeegee }) => (
  <g>
    <P c={c} ch={c.cast.cleaner} x={x} y={y} o={{ s, mood, talk, rot, flip }} />
    <Ov x={x} y={y} s={s} rot={rot} flip={flip}>
      <path d="M-74,-150 L-74,-34 L-34,-34 L-34,-150 Z M74,-150 L74,-34 L34,-34 L34,-150 Z" fill="#ff922b" stroke={INK} strokeWidth={4} opacity={f > 0.2 ? 1 : 0} />
      <path d="M-60,-262 Q0,-322 60,-262 Z" fill="#ffd43b" stroke={INK} strokeWidth={5} />
      <rect x={-72} y={-266} width={144} height={14} rx={6} fill="#fab005" stroke={INK} strokeWidth={4} />
    </Ov>
    {squeegee ? <Squeegee x={x + (flip ? -1 : 1) * 130 * s * 0.8} y={y - 90 * s} s={s * 0.8} rot={(flip ? -1 : 1) * 14} /> : null}
    <Foam x={x} y={y} s={s} f={f} flip={flip} />
  </g>
);

// ---------- the bedroom ----------
const WX = 760;
const WW = 680;
const WT = G - 1250;
const WB = G - 330;
const NAIL_SPOTS: [number, number, number][] = [];
for (let i = 0; i < 30; i++) {
  const side = i % 4;
  const k = Math.floor(i / 4);
  if (side === 0) NAIL_SPOTS.push([WX - 12 + (random(`na${i}`) - 0.5) * 18, WT + 90 + k * 118, 8 * (random(`nr${i}`) - 0.5)]);
  else if (side === 1) NAIL_SPOTS.push([WX + WW + 12 + (random(`nb${i}`) - 0.5) * 18, WT + 140 + k * 118, 8 * (random(`ns${i}`) - 0.5)]);
  else if (side === 2) NAIL_SPOTS.push([WX + 80 + k * 84, WT - 14 + (random(`nc${i}`) - 0.5) * 10, 6]);
  else NAIL_SPOTS.push([WX + 40 + k * 90, WB + 8, -6]);
}
const Nails: React.FC<{ n: number }> = ({ n }) => (
  <g>
    {NAIL_SPOTS.slice(0, Math.round(n)).map(([x, y, r], i) => <Nail key={i} x={x} y={y} s={1.5} rot={r} />)}
  </g>
);

const Night: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <defs>
      <linearGradient id="nightg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1030" />
        <stop offset="1" stopColor="#3b3f8c" />
      </linearGradient>
    </defs>
    <rect x={WX} y={WT} width={WW} height={WB - WT} fill="url(#nightg)" />
    <circle cx={WX + 520} cy={WT + 190} r={92} fill="#fff4c2" />
    <circle cx={WX + 556} cy={WT + 170} r={80} fill="#0b1030" opacity={0.18} />
    {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={WX + 30 + random(`st${i}`) * (WW - 60)} cy={WT + 30 + random(`sy${i}`) * 520} r={2.5 + random(`sr${i}`) * 3} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(frame / 20 + i))} />)}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i}>
        <rect x={WX - 20 + i * 130} y={WB - 120 - ((i * 53) % 90)} width={120} height={400} fill="#181c47" />
        {[0, 1, 2].map((j) => <rect key={j} x={WX + i * 130 + 6 + (j % 2) * 40} y={WB - 100 - ((i * 53) % 90) + j * 36} width={20} height={16} fill={(i + j) % 2 ? "#ffd166" : "#fff3bf"} />)}
      </g>
    ))}
  </g>
);

type RoomProps = {
  frame: number;
  outside?: React.ReactNode;
  curtain?: number; // 0 closed .. 1 open
  shadow?: number; // 0..1 a tall shadow on the closed curtain
  shadowTap?: number;
  nails?: number;
  cal?: string;
  stand?: boolean; // Pip standing on the mattress
  glass?: boolean;
};
const Room: React.FC<RoomProps> = ({ frame, outside, curtain = 1, shadow = 0, shadowTap = 0, nails = 0, cal = "MON", stand, glass = true }) => {
  const w = 70 + 390 * (1 - curtain);
  const fold = (x0: number, dir: number) => Array.from({ length: Math.max(1, Math.floor(w / 46)) }).map((_, i) => <path key={i} d={`M${x0 + dir * i * 46},${G - 1330} V${G - 300}`} stroke="#8c2f45" strokeWidth={6} opacity={0.6} />);
  return (
    <>
      <defs>
        <clipPath id="winclip"><rect x={WX} y={WT} width={WW} height={WB - WT} /></clipPath>
        <radialGradient id="lampglow"><stop offset="0" stopColor="#ffd166" stopOpacity={0.7} /><stop offset="1" stopColor="#ffd166" stopOpacity={0} /></radialGradient>
      </defs>
      <g clipPath="url(#winclip)">
        <Night frame={frame} />
        {outside}
      </g>
      {/* wall with a window hole */}
      <path fillRule="evenodd" d={`M-700,-900 H3100 V${G + 1300} H-700 Z M${WX},${WT} H${WX + WW} V${WB} H${WX} Z`} fill="#3f3a78" />
      {Array.from({ length: 18 }).map((_, i) => <rect key={i} x={-700 + i * 210} y={-900} width={70} height={G + 900} fill="#4a4590" opacity={0.55} clipPath="none" style={{ mixBlendMode: "normal" }} />)}
      <path fillRule="evenodd" d={`M-700,-900 H3100 V${G + 1300} H-700 Z M${WX - 20},${WT - 20} H${WX + WW + 20} V${WB + 20} H${WX - 20} Z`} fill="#3f3a78" />
      {/* floor and skirting */}
      <rect x={-700} y={G + 130} width={3800} height={1200} fill="#5b3a2e" />
      <rect x={-700} y={G + 100} width={3800} height={34} fill="#8a5a44" {...st} strokeWidth={5} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${-600 + i * 330},${G + 134} L${-720 + i * 380},${G + 700}`} stroke={INK} strokeWidth={4} opacity={0.3} />)}
      {/* fairy lights across the top */}
      <path d={`M-100,${G - 1420} Q500,${G - 1240} 1100,${G - 1400} T2500,${G - 1380}`} fill="none" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 16 }).map((_, i) => {
        const x = -60 + i * 170;
        return <circle key={i} cx={x} cy={G - 1370 + Math.sin(i * 0.9) * 40 + (i % 2) * 22} r={18} fill={["#ff6b6b", "#ffd43b", "#69db7c", "#74c0fc"][i % 4]} stroke={INK} strokeWidth={4} opacity={0.6 + 0.4 * Math.abs(Math.sin(frame / 10 + i))} />;
      })}
      {/* calendar */}
      <g transform={`translate(500 ${G - 1180})`}>
        <rect width={220} height={290} rx={14} fill="#fffaf0" {...st} strokeWidth={7} />
        <rect width={220} height={84} rx={14} fill="#e63946" {...st} strokeWidth={7} />
        <text x={110} y={62} fontSize={54} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily={FONT}>{cal}</text>
        {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={34 + (i % 4) * 51} cy={150 + Math.floor(i / 4) * 60} r={14} fill="none" stroke={INK} strokeWidth={4} opacity={0.45} />)}
      </g>
      {/* shelf with a clock */}
      <rect x={1580} y={G - 1000} width={440} height={26} fill="#8a4b2f" {...st} strokeWidth={6} />
      <g transform={`translate(1700 ${G - 1130})`}>
        <circle r={86} fill="#fff8e7" {...st} strokeWidth={7} />
        <path d="M0,0 V-52 M0,0 L40,18" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      </g>
      <rect x={1830} y={G - 1130} width={44} height={130} fill="#f4a261" {...st} strokeWidth={5} />
      <rect x={1884} y={G - 1100} width={44} height={100} fill="#74c0fc" {...st} strokeWidth={5} />
      {/* wardrobe */}
      <rect x={1740} y={G - 860} width={560} height={960} rx={14} fill="#7a4a2a" {...st} strokeWidth={8} />
      <path d={`M2020,${G - 860} V${G + 100}`} stroke={INK} strokeWidth={8} />
      <circle cx={1990} cy={G - 360} r={13} fill="#ffd43b" stroke={INK} strokeWidth={4} />
      <circle cx={2050} cy={G - 360} r={13} fill="#ffd43b" stroke={INK} strokeWidth={4} />
      {/* nightstand + lamp */}
      <circle cx={520} cy={G - 280} r={300} fill="url(#lampglow)" />
      <rect x={400} y={G - 260} width={240} height={360} rx={12} fill="#8a4b2f" {...st} strokeWidth={7} />
      <rect x={420} y={G - 160} width={200} height={90} rx={8} fill="#a8682f" {...st} strokeWidth={5} />
      <rect x={514} y={G - 430} width={14} height={170} fill="#868e96" {...st} strokeWidth={5} />
      <path d={`M440,${G - 430} L600,${G - 430} L560,${G - 540} L480,${G - 540} Z`} fill="#ffe08a" {...st} strokeWidth={6} />
      {/* window frame */}
      <rect x={WX - 20} y={WT - 20} width={WW + 40} height={WB - WT + 40} fill="none" stroke="#a8682f" strokeWidth={34} />
      <rect x={WX - 38} y={WT - 38} width={WW + 76} height={WB - WT + 76} fill="none" stroke={INK} strokeWidth={6} />
      <rect x={WX - 52} y={WB + 4} width={WW + 104} height={34} rx={8} fill="#c98a4b" {...st} strokeWidth={6} />
      {glass ? (
        <g clipPath="url(#winclip)" opacity={0.2}>
          <path d={`M${WX + 60},${WT} L${WX + 240},${WT} L${WX - 20},${WT + 520} L${WX - 20},${WT + 340} Z`} fill="#fff" />
          <path d={`M${WX + 300},${WT} L${WX + 360},${WT} L${WX + 80},${WT + 700} L${WX + 20},${WT + 700} Z`} fill="#fff" />
        </g>
      ) : null}
      {/* tall shadow on the curtain, drawn before the curtain is opened */}
      <g>
        {/* rod */}
        <rect x={WX - 190} y={G - 1350} width={WW + 380} height={20} rx={10} fill="#d9a441" {...st} strokeWidth={5} />
        <circle cx={WX - 190} cy={G - 1340} r={22} fill="#ffd43b" {...st} strokeWidth={5} />
        <circle cx={WX + WW + 190} cy={G - 1340} r={22} fill="#ffd43b" {...st} strokeWidth={5} />
        <path d={`M${WX - 110},${G - 1330} h${w} V${G - 300} q${-w / 2},30 ${-w},0 Z`} fill="#d6456a" {...st} strokeWidth={7} />
        {fold(WX - 90, 1)}
        <path d={`M${WX + WW + 110},${G - 1330} h${-w} V${G - 300} q${w / 2},30 ${w},0 Z`} fill="#d6456a" {...st} strokeWidth={7} />
        {fold(WX + WW + 90, -1)}
        {shadow > 0 && curtain < 0.1 ? (
          <g opacity={0.5 * shadow} fill={INK}>
            <circle cx={1100} cy={G - 900} r={130} />
            <path d={`M880,${G - 300} Q880,${G - 720} 1100,${G - 740} Q1320,${G - 720} 1320,${G - 300} Z`} />
            <path d={`M1280,${G - 640} Q1380,${G - 700} 1400,${G - 780 - shadowTap * 14}`} stroke={INK} strokeWidth={60} strokeLinecap="round" fill="none" />
          </g>
        ) : null}
      </g>
      <Nails n={nails} />
      {/* bed head */}
      <path d={`M640,${G + 110} V${G - 330} Q640,${G - 372} 690,${G - 372} H1510 Q1560,${G - 372} 1560,${G - 330} V${G + 110} Z`} fill="#8a4b2f" {...st} strokeWidth={8} />
      <circle cx={640} cy={G - 376} r={26} fill="#d9a441" {...st} strokeWidth={5} />
      <circle cx={1560} cy={G - 376} r={26} fill="#d9a441" {...st} strokeWidth={5} />
      {stand ? (
        <>
          <rect x={660} y={G - 200} width={880} height={330} rx={26} fill="#e9ecef" {...st} strokeWidth={7} />
          <path d={`M1180,${G - 200} Q1360,${G - 300} 1530,${G - 190} V${G + 50} Q1360,${G - 60} 1180,${G + 50} Z`} fill="#4dabf7" {...st} strokeWidth={6} />
        </>
      ) : null}
    </>
  );
};
// The blanket in front of Pip when he is lying or sitting in bed.
const Blanket: React.FC<{ jump?: number; stars?: boolean }> = ({ jump = 0 }) => (
  <g transform={`translate(0 ${-jump})`}>
    <path d={`M650,${G - 262} Q800,${G - 312} 1000,${G - 272} T1400,${G - 280} Q1500,${G - 296} 1550,${G - 262} V${G + 140} H650 Z`} fill="#4dabf7" {...st} strokeWidth={8} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${760 + i * 170},${G - 200} l16,-34 l16,34 l-32,-22 h32 Z`} fill="#ffe066" stroke={INK} strokeWidth={3} />)}
    <path d={`M660,${G - 90} H1540`} stroke="#1c7ed6" strokeWidth={10} opacity={0.5} />
  </g>
);

// ---------- the bathroom ----------
const Bathroom: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <rect x={-700} y={-900} width={3800} height={G + 1100} fill="#bfe3f5" />
    {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M${-700 + i * 160},-900 V${G + 130}`} stroke="#8dc3de" strokeWidth={5} />)}
    {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M-700,${-900 + i * 160} H3100`} stroke="#8dc3de" strokeWidth={5} />)}
    <rect x={-700} y={G + 90} width={3800} height={1300} fill="#7d8fa3" />
    <rect x={-700} y={G + 80} width={3800} height={26} fill="#5a6b7d" {...st} strokeWidth={5} />
    {/* mirror */}
    <rect x={1330} y={G - 1330} width={340} height={480} rx={26} fill="#e7f5ff" {...st} strokeWidth={9} />
    <path d={`M1380,${G - 1000} L1460,${G - 1190} M1520,${G - 960} L1620,${G - 1160}`} stroke="#fff" strokeWidth={14} opacity={0.8} />
    {/* towel rail */}
    <path d={`M560,${G - 1000} H960`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <path d={`M610,${G - 1000} v300 q40,30 80,0 v-300 Z`} fill="#ff8787" {...st} strokeWidth={6} />
    <path d={`M800,${G - 1000} v250 q40,30 80,0 v-250 Z`} fill="#ffd43b" {...st} strokeWidth={6} />
    {/* shower head + drip */}
    <path d={`M1100,-900 V${G - 1240}`} stroke="#868e96" strokeWidth={22} />
    <path d={`M1100,${G - 1240} h-120`} stroke="#868e96" strokeWidth={22} strokeLinecap="round" />
    <ellipse cx={990} cy={G - 1220} rx={74} ry={26} fill="#adb5bd" {...st} strokeWidth={6} />
    {[0, 1].map((k) => {
      const p = ((frame + k * 15) % 30) / 30;
      return <circle key={k} cx={990} cy={G - 1190 + p * 520} r={11} fill="#4dabf7" stroke={INK} strokeWidth={3} opacity={1 - p * 0.4} />;
    })}
    {/* clock: 3 a.m. */}
    <g transform={`translate(2200 ${G - 1180})`}>
      <circle r={96} fill="#fff8e7" {...st} strokeWidth={8} />
      <path d="M0,0 L-60,-30 M0,0 V-70" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    </g>
  </>
);
const TubBack: React.FC = () => (
  <>
    <rect x={730} y={G - 340} width={940} height={90} rx={30} fill="#f1f3f5" {...st} strokeWidth={8} />
    <ellipse cx={1200} cy={G - 290} rx={440} ry={36} fill="#adb5bd" opacity={0.6} />
  </>
);
const TubFront: React.FC<{ jump?: number }> = ({ jump = 0 }) => (
  <g transform={`translate(0 ${-jump})`}>
    <path d={`M730,${G - 300} H1670 V${G - 40} Q1670,${G + 60} 1560,${G + 60} H840 Q730,${G + 60} 730,${G - 40} Z`} fill="#f8f9fa" {...st} strokeWidth={9} />
    <rect x={730} y={G - 322} width={940} height={50} rx={24} fill="#e9ecef" {...st} strokeWidth={8} />
    <path d={`M800,${G - 180} Q900,${G - 150} 1000,${G - 180}`} stroke="#fff" strokeWidth={12} opacity={0.7} fill="none" strokeLinecap="round" />
    <rect x={800} y={G + 60} width={50} height={60} rx={10} fill="#adb5bd" {...st} strokeWidth={5} />
    <rect x={1550} y={G + 60} width={50} height={60} rx={10} fill="#adb5bd" {...st} strokeWidth={5} />
    {/* duck */}
    <g transform={`translate(1590 ${G - 345})`}>
      <ellipse cx={0} cy={0} rx={52} ry={34} fill="#ffd43b" {...st} strokeWidth={5} />
      <circle cx={30} cy={-36} r={28} fill="#ffd43b" {...st} strokeWidth={5} />
      <path d="M52,-34 l34,6 l-34,10 Z" fill="#ff922b" {...st} strokeWidth={4} />
      <circle cx={38} cy={-44} r={9} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={40} cy={-44} r={4} fill={INK} />
    </g>
  </g>
);

// ---------- the outside of the building ----------
const Y9 = G - 1000;
const ROW = 340;
const COLS = [800, 1250, 1700];
const Facade: React.FC<{ frame: number; pulse9?: number; extra?: React.ReactNode }> = ({ frame, pulse9 = 0, extra }) => (
  <>
    <defs>
      <linearGradient id="nightf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1030" /><stop offset="1" stopColor="#2f3480" /></linearGradient>
    </defs>
    <rect x={-1200} y={Y9 - 3200} width={4800} height={9000} fill="url(#nightf)" />
    <circle cx={2000} cy={Y9 - 1180} r={110} fill="#fff4c2" />
    {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={-200 + random(`fx${i}`) * 2800} cy={Y9 - 2400 + random(`fy${i}`) * 1700} r={2.5 + random(`fr${i}`) * 3.5} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(frame / 20 + i))} />)}
    {/* the building */}
    <rect x={380} y={Y9 - 520} width={1850} height={ROW * 9 + 640} fill="#575a96" {...st} strokeWidth={9} />
    <rect x={340} y={Y9 - 580} width={1930} height={80} fill="#3b3e72" {...st} strokeWidth={8} />
    <rect x={1850} y={Y9 - 780} width={160} height={200} fill="#3b3e72" {...st} strokeWidth={8} />
    {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M380,${Y9 - 480 + i * 140} H2230`} stroke="#4a4d85" strokeWidth={4} />)}
    {Array.from({ length: 9 }).map((_, k) => {
      const y = Y9 + k * ROW;
      const floor = 9 - k;
      return (
        <g key={k}>
          <rect x={430} y={y - 70} width={140} height={140} rx={70} fill={floor === 9 ? "#e63946" : "#3b3e72"} {...st} strokeWidth={6} transform={floor === 9 ? `translate(500 ${y}) scale(${1 + pulse9 * 0.25}) translate(-500 ${-y})` : undefined} />
          <text x={500} y={y + 28} fontSize={floor === 9 ? 92 : 72} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily={FONT}>{floor}</text>
          {COLS.map((x, j) => {
            const lit = floor === 9 && j === 0 ? true : (k * 7 + j * 3) % 5 === 0;
            return (
              <g key={j}>
                <rect x={x - 150} y={y - 190} width={300} height={380} rx={10} fill={lit ? "#ffd166" : "#1b1f55"} {...st} strokeWidth={7} />
                <rect x={x - 150} y={y + 190} width={340} height={28} rx={6} fill="#3b3e72" {...st} strokeWidth={5} />
                {lit ? <path d={`M${x - 140},${y - 180} h90 v360 h-90 Z`} fill="#e64980" opacity={0.85} /> : <path d={`M${x - 130},${y - 170} L${x - 40},${y - 170} L${x - 130},${y - 80} Z`} fill="#fff" opacity={0.12} />}
              </g>
            );
          })}
        </g>
      );
    })}
    {extra}
  </>
);

// The window cleaner's lift: hangs by ONE rope, tilted, with a bucket and a sleeping pigeon.
const Lift: React.FC<{ c: Ctx; x: number; y: number; tilt: number; swing: number }> = ({ c, x, y, tilt, swing }) => {
  const pz = c.frame / 14;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt + swing})`}>
      <path d={`M0,0 V-2800`} stroke="#e9d8a6" strokeWidth={14} />
      <path d="M0,0 V-2800" stroke={INK} strokeWidth={3} strokeDasharray="10 14" />
      <rect x={-20} y={-8} width={640} height={44} rx={8} fill="#868e96" {...st} strokeWidth={8} />
      <path d="M-12,-8 V-150 M620,-8 V-150 M-12,-150 H620" stroke={INK} strokeWidth={10} fill="none" />
      <path d="M620,-8 V-60 l24,60 l-20,34 l-26,-20" stroke="#e9d8a6" strokeWidth={13} fill="none" transform="translate(0 20)" />
      <g transform={`translate(520 -30)`}>
        <path d="M-40,-62 L40,-62 L30,0 L-30,0 Z" fill="#74c0fc" {...st} strokeWidth={5} />
        <ellipse cx={0} cy={-62} rx={40} ry={9} fill="#e7f5ff" stroke={INK} strokeWidth={4} />
      </g>
      {/* sleeping pigeon on the rail */}
      <g transform={`translate(560 -152)`}>
        <ellipse cx={0} cy={0} rx={50} ry={36} fill="#8d93a6" {...st} strokeWidth={5} />
        <circle cx={34} cy={-26} r={24} fill="#8d93a6" {...st} strokeWidth={5} />
        <path d="M24,-28 q10,8 20,0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M54,-22 l22,4 l-22,8 Z" fill="#ff922b" {...st} strokeWidth={3} />
        <text x={80} y={-52 - (pz % 1) * 30} fontSize={34} fontWeight={900} fill="#fff" fontFamily={FONT} opacity={1 - (pz % 1) * 0.7}>Z</text>
        <text x={104} y={-82 - ((pz + 0.5) % 1) * 30} fontSize={26} fontWeight={900} fill="#fff" fontFamily={FONT} opacity={1 - ((pz + 0.5) % 1) * 0.7}>z</text>
      </g>
    </g>
  );
};

// cleaner standing outside the window, in window-hole coordinates
const OutCleaner = (c: Ctx, x: number, faceY: number, s: number, o: { f?: number; mood?: PO["mood"]; talk?: boolean; rot?: number; squeegee?: boolean } = {}) => (
  <g>
    <path d={`M${x + 250},${WT - 100} V${G}`} stroke="#e9d8a6" strokeWidth={14} />
    <Cleaner c={c} x={x} y={faceY + 175 * s} s={s} flip f={o.f ?? 1} mood={o.mood} talk={o.talk} rot={o.rot} squeegee={o.squeegee} />
  </g>
);

const GLOVE_Y = G - 640;

const shots: Record<string, (c: Ctx) => Shot> = {
  // First frame: Pip's scared face, the blanket at his chin, a dark hand flat on the glass right behind his head.
  knock: (c) => {
    const tk = c.at("knocking", 0.9);
    const ks = [0.3, tk + 0.2, tk + 0.95];
    const tap = pulse(c.t, ks);
    const hop = hopper(c.t, ks);
    return {
      cam: lerpCam({ x: 1180, y: G - 540, z: 1.55 }, { x: 1150, y: G - 600, z: 1.3 }, ease(c.t, 0.3, c.dur)),
      shake: tap > 0.1 ? 4 : 0,
      set: <Room frame={c.frame} curtain={1} nails={0} cal="MON" outside={<Hand x={1318} y={GLOVE_Y} s={1.8} tap={tap} />} />,
      actors: (
        <>
          {pip(c, 1090, G - 60 - hop * 40, { s: 2.1, mood: "shock", talk: c.t > 0.4, rot: Math.sin(c.frame / 2) * 2.5 })}
          <Blanket jump={hop * 36} />
        </>
      ),
    };
  },
  // Drop down the outside of the tall building to the lit ninth-floor window.
  ninth: (c) => {
    const w9 = c.at("ninth", 1.2);
    return {
      cam: lerpCam({ x: 1250, y: Y9 - 330, z: 1.0 }, { x: 1120, y: Y9 + 380, z: 0.72 }, ease(c.t, 0, c.dur)),
      set: <Facade frame={c.frame} pulse9={Math.abs(Math.sin(Math.max(0, c.t - w9) * 9)) * (c.t > w9 ? 1 : 0)} />,
      actors: (
        <>
          <g transform={`translate(${1750 - c.t * 120} ${Y9 - 420 + Math.sin(c.frame / 5) * 20})`}>
            <ellipse cx={0} cy={0} rx={44} ry={28} fill="#8d93a6" {...st} strokeWidth={5} />
            <path d={`M-10,-10 q-40,${-40 + Math.sin(c.frame / 2) * 30} -80,-6`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
            <circle cx={36} cy={-16} r={20} fill="#8d93a6" {...st} strokeWidth={5} />
          </g>
        </>
      ),
    };
  },
  // Monday once, Tuesday twice: the calendar flips, the blanket jumps with each knock.
  days: (c) => {
    const o1 = c.at("once", 1.2);
    const tw = c.at("twice", 3.0);
    const tu = c.at("Tuesday", 2.3);
    const ks = [o1 - 0.25, tw - 0.45, tw - 0.1];
    const tap = pulse(c.t, ks);
    const hop = hopper(c.t, ks);
    return {
      cam: lerpCam({ x: 1060, y: G - 600, z: 1.0 }, { x: 1120, y: G - 560, z: 1.12 }, ease(c.t, 0, c.dur)),
      shake: tap > 0.1 ? 3 : 0,
      set: <Room frame={c.frame} curtain={1} cal={c.t < tu ? "MON" : "TUE"} outside={<Hand x={1318} y={GLOVE_Y} s={1.8} tap={tap} />} />,
      actors: (
        <>
          {pip(c, 1090, G - 60 - hop * 36, { s: 1.9, mood: "shock", talk: false, rot: hop * 3 })}
          <Blanket jump={hop * 32} />
          {c.t > o1 - 0.2 && c.t < o1 + 0.5 ? <text x={1130} y={G - 1010} fontSize={96} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" fontFamily={FONT}>TOK</text> : null}
          {c.t > tw - 0.45 && c.t < tw + 0.3 ? <text x={1000} y={G - 1010} fontSize={96} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" fontFamily={FONT}>TOK TOK</text> : null}
        </>
      ),
    };
  },
  // Wednesday three knocks, then Pip hammers in far too many nails.
  nails: (c) => {
    const th = c.at("three", 0.8);
    const nw = c.at("nailed", 2.4);
    const ks = [th - 0.1, th + 0.3, th + 0.7];
    const tap = pulse(c.t, ks);
    const swing = c.t > nw - 0.3 ? Math.abs(Math.sin((c.t - nw + 0.3) * 13)) : 0;
    const n = Math.min(30, Math.max(0, (c.t - nw + 0.3) * 14));
    const rot = 105 - swing * 95;
    // Pip stands on the mattress at the left of the window; the hammer arm reaches the frame.
    return {
      cam: lerpCam({ x: 1100, y: G - 600, z: 1.1 }, { x: 1000, y: G - 600, z: 1.35 }, ease(c.t, nw - 0.8, nw + 0.4)),
      shake: swing > 0.8 ? 5 : 0,
      set: <Room frame={c.frame} curtain={1} nails={n} cal="WED" stand outside={<Hand x={1318} y={GLOVE_Y} s={1.8} tap={tap} />} />,
      actors: (
        <>
          {pip(c, 850, G - 200, { s: 1.9, mood: c.t > nw - 0.3 ? "angry" : "shock", talk: false, rot: -6 })}
          <Hammer x={955} y={G - 470 + swing * 10} s={0.9} rot={-rot * 0.25 - 50 + swing * 40} />
          {Array.from({ length: 5 }).map((_, i) => <Nail key={i} x={740 + i * 36} y={G - 190} s={1.3} rot={80 + i * 18} />)}
          {c.t > nw ? <g>{[0, 1, 2].map((i) => <path key={i} d={`M${790 + i * 20},${G - 520 + i * 30} l-40,-30`} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={swing} />)}</g> : null}
        </>
      ),
    };
  },
  // Thursday: four knocks through the wall; Pip sleeps in the bath hugging a frying pan.
  bath: (c) => {
    const th = c.at("Thursday", 0.4) + 0.5;
    const ks = [th, th + 0.3, th + 0.6, th + 0.9];
    const tap = pulse(c.t, ks, 0.2);
    const tpan = c.at("frying", c.dur - 2.0);
    const up = ease(c.t, tpan - 0.2, tpan + 0.4);
    const hop = hopper(c.t, ks);
    const label = ks.findIndex((k) => c.t >= k && c.t < k + 0.28);
    return {
      cam: lerpCam({ x: 1180, y: G - 560, z: 1.25 }, { x: 1180, y: G - 600, z: 1.5 }, ease(c.t, 0.2, c.dur)),
      shake: tap > 0.2 ? 3 : 0,
      set: <Bathroom frame={c.frame} />,
      actors: (
        <>
          <TubBack />
          {pip(c, 1180, G - 210 - hop * 24, { s: 1.95, mood: up > 0.5 ? "angry" : "shock", talk: c.t > tpan - 0.2, bags: true, rot: Math.sin(c.frame / 2) * 2 })}
          <Pan x={1280 + up * 40} y={G - 350 - up * 190} s={0.85} rot={-18 - up * 40} />
          <TubFront jump={hop * 10} />
          {label >= 0 ? <text x={500 + label * 90} y={G - 760 - label * 60} fontSize={110} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke" fontFamily={FONT}>TOK</text> : null}
          <g transform={`translate(1580 ${G - 1130})`}>{Array.from({ length: 4 }).map((_, i) => <circle key={i} cx={i * 46} cy={0} r={15} fill={c.t >= ks[i] ? "#e63946" : "#ffffff55"} stroke={INK} strokeWidth={4} />)}</g>
        </>
      ),
    };
  },
  // Tonight, five knocks; a shadow fills the curtain and whispers; PIP is on his pyjamas.
  name: (c) => {
    const ks = [0.25, 0.55, 0.85, 1.15, 1.45];
    const tap = pulse(c.t, ks, 0.14);
    const wh = c.at("whisper", 2.4);
    const kn = c.at("knew", c.dur - 1.0);
    const zoom = ease(c.t, kn - 0.2, kn + 0.5);
    const sh = ease(c.t, 0.2, 0.9);
    const hop = hopper(c.t, ks);
    return {
      cam: lerpCam(lerpCam({ x: 1100, y: G - 700, z: 1.05 }, { x: 1100, y: G - 780, z: 1.2 }, ease(c.t, 0, wh)), { x: 1110, y: G - 330, z: 2.2 }, zoom),
      shake: tap > 0.2 ? 4 : 0,
      set: <Room frame={c.frame} curtain={0} shadow={sh} shadowTap={tap} nails={28} cal="THU" />,
      actors: (
        <>
          {pip(c, 1090, G - 60 - hop * 30, { s: 1.9, mood: "shock", talk: false, bags: true, rot: hop * 3 })}
          <Pan x={1360} y={G - 300 - hop * 20} s={0.6} rot={-30} />
          <Blanket jump={hop * 24} />
          {c.t > wh ? <g transform={`translate(1100 ${G - 1180})`} opacity={ease(c.t, wh, wh + 0.2)}><rect x={-230} y={-48} width={460} height={86} rx={40} fill="#fff" stroke={INK} strokeWidth={6} /><text x={0} y={14} fontSize={46} fontWeight={800} textAnchor="middle" fill="#6741a8" fontFamily={FONT} fontStyle="italic">Pip, let me in.</text></g> : null}
        </>
      ),
    };
  },
  // Pip lifts the pan and rips back the curtain.
  curtain: (c) => {
    const tc = c.at("ripped", c.dur - 1.6) + 0.35;
    const open = ease(c.t, tc - 0.15, tc + 0.3);
    const lift = ease(c.t, 0.2, 0.9);
    const stand = ease(c.t, 0, 0.5);
    return {
      cam: lerpCam({ x: 1100, y: G - 600, z: 1.1 }, { x: 1100, y: G - 700, z: 1.55 }, ease(c.t, 0, c.dur)),
      shake: open > 0 && open < 1 ? 6 : 0,
      set: <Room frame={c.frame} curtain={open} shadow={1 - open} nails={30} cal="THU" stand={stand > 0.3} />,
      actors: (
        <>
          {stand < 0.3 ? pip(c, 1090, G - 60, { s: 1.9, mood: "shock", bags: true }) : pip(c, 1100, G - 200 - (1 - stand) * 40, { s: 1.95, mood: "angry", talk: c.t > 0.3, bags: true, rot: -4 + open * -6 })}
          <Pan x={1230 + lift * 30} y={G - 340 - lift * 360} s={0.8} rot={-10 - lift * 60 - open * 20} />
          {stand < 0.3 ? <Blanket /> : null}
        </>
      ),
    };
  },
  // Two screaming faces, nose to nose through the glass.
  scream: (c) => {
    const ts = c.at("screamed", 1.1);
    const tb = c.at("back", c.dur - 0.6);
    const shake = Math.sin(c.frame * 1.7) * 3;
    return {
      cam: lerpCam({ x: 1060, y: G - 600, z: 1.3 }, { x: 1080, y: G - 580, z: 1.6 }, ease(c.t, 0, c.dur)),
      shake: c.t > ts - 0.2 ? 5 : 0,
      set: <Room frame={c.frame} curtain={1} nails={30} cal="THU" stand outside={OutCleaner(c, 1235, G - 560, 2.5, { f: 0, mood: "shock", talk: c.t > ts - 0.2, rot: shake })} />,
      actors: (
        <>
          {pip(c, 990, G - 200, { s: 2.0, mood: "shock", talk: c.t > tb - 0.2, bags: true, rot: -shake })}
          <Pan x={870} y={G - 520 - Math.max(0, 40 - c.t * 60)} s={0.7} rot={-50} />
          {c.t > ts && c.t < ts + 0.7 ? <Bubble x={1330} y={G - 1100} p={ease(c.t, ts, ts + 0.15)} text="AAA!" /> : null}
          {c.t > tb && c.t < tb + 0.9 ? <Bubble x={780} y={G - 1100} p={ease(c.t, tb, tb + 0.15)} text="AAA!" /> : null}
        </>
      ),
    };
  },
  // Foam slides off and it is the window cleaner.
  foam: (c) => {
    const tf = c.at("foam", c.dur - 0.8);
    const tc = c.at("cleaner", tf - 0.8);
    const slide = ease(c.t, tc - 0.2, tc + 0.9);
    return {
      cam: lerpCam({ x: 1170, y: G - 600, z: 1.7 }, { x: 1180, y: G - 590, z: 2.1 }, ease(c.t, 0, c.dur)),
      set: <Room frame={c.frame} curtain={1} nails={30} cal="THU" stand outside={OutCleaner(c, 1235, G - 560, 2.5, { f: slide, mood: slide > 0.6 ? "happy" : "shock", talk: false, squeegee: slide > 0.5, rot: slide > 0.3 ? 0 : 4 })} />,
      actors: (
        <>
          {pip(c, 940, G - 200, { s: 2.1, mood: "shock", talk: c.t > 0.3 && c.t < tc, bags: true, rot: -5 + slide * 4 })}
          <Pan x={800} y={G - 420 + slide * 150} s={0.7} rot={-60 + slide * 90} />
          {slide > 0.3 ? <g>{[0, 1, 2].map((i) => <path key={i} d={`M${860 + i * 30},${G - 1020 + i * 12} q20,${-30 - i * 6} 40,0`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />)}</g> : null}
        </>
      ),
    };
  },
  // The lift hangs by one rope, with a pigeon asleep on it.
  lift: (c) => {
    const tl = c.at("lift", 0.8);
    const swing = Math.sin(c.frame / 17) * 3.2;
    const shrug = ease(c.t, c.at("broke", tl + 0.4) - 0.2, c.at("broke", tl + 0.4) + 0.3);
    return {
      cam: lerpCam({ x: 1120, y: Y9 + 20, z: 1.0 }, { x: 1100, y: Y9 + 150, z: 1.2 }, ease(c.t, 0, c.dur)),
      set: (
        <Facade
          frame={c.frame}
          extra={
            <g>
              {/* Pip's own window, nailed shut, with his lamp on and his face peeking */}
              {NAIL_SPOTS.slice(0, 30).map(([x, y, r], i) => <Nail key={i} x={800 + (x - (WX + WW / 2)) * 0.43} y={Y9 + (y - (WT + (WB - WT) / 2)) * 0.43} s={0.55} rot={r} />)}
            </g>
          }
        />
      ),
      actors: (
        <>
          <g transform={`translate(920 ${Y9 + 330}) rotate(${15 + swing}) translate(-920 ${-Y9 - 330})`}>
            <Lift c={c} x={920} y={Y9 + 330} tilt={0} swing={0} />
            <Cleaner c={c} x={1060} y={Y9 + 296} s={1.35} f={1} mood={shrug > 0.4 ? "sad" : "happy"} talk={c.t > tl && c.t < tl + 1.9} squeegee />
          </g>
        </>
      ),
    };
  },
  // Pip, bags under his eyes; the polite cleaner outside.
  shout: (c) => {
    const tsh = c.at("shout", 1.3);
    const wk = c.at("want", c.dur - 1.2);
    const lean = ease(c.t, tsh - 0.5, tsh) - ease(c.t, tsh + 0.4, tsh + 0.8);
    const shr = Math.max(0, Math.sin(((c.t - wk) / 0.7) * Math.PI)) * (c.t > wk && c.t < wk + 0.7 ? 1 : 0);
    return {
      cam: lerpCam({ x: 1080, y: G - 600, z: 1.35 }, { x: 1120, y: G - 590, z: 1.5 }, ease(c.t, 0, c.dur)),
      set: <Room frame={c.frame} curtain={1} nails={30} cal="THU" stand outside={OutCleaner(c, 1250, G - 560, 2.2, { f: 1, mood: "happy", talk: c.t > wk - 0.1, squeegee: true, rot: shr * 6 })} />,
      actors: (
        <>
          {pip(c, 930, G - 200, { s: 2.1, mood: "smug", talk: c.t > 0.2 && c.t < tsh + 0.8, bags: true, rot: lean * 7 })}
          <Pan x={800} y={G - 330} s={0.62} rot={-80} />
          {c.t > tsh + 0.1 && c.t < tsh + 0.9 ? <Bubble x={1080} y={G - 1070} p={ease(c.t, tsh + 0.1, tsh + 0.35)} text="?!" /> : null}
        </>
      ),
    };
  },
  // Pip tries to pull a nail with the hammer; it will not move; he falls backwards.
  stuck: (c) => {
    const tr = c.at("tried", 0.3);
    const mv = c.at("move", c.dur - 0.6);
    const strain = ease(c.t, tr + 0.2, mv - 0.2);
    const fall = ease(c.t, mv - 0.05, mv + 0.55);
    const th = -22 * strain - 70 * fall;
    const px = 690 - fall * 80;
    const py = G - 200 + fall * 80;
    const sc = 1.9;
    const r = (th * Math.PI) / 180;
    const hx = px + sc * (92 * Math.cos(r) + 110 * Math.sin(r));
    const hy = py + sc * (92 * Math.sin(r) - 110 * Math.cos(r));
    const fly = Math.max(0, c.t - mv);
    return {
      cam: lerpCam({ x: 930, y: G - 590, z: 1.25 }, { x: 900, y: G - 560, z: 1.2 }, ease(c.t, 0, c.dur)),
      shake: strain > 0.3 && fall < 0.1 ? Math.sin(c.frame) * 2 + 3 : 0,
      set: <Room frame={c.frame} curtain={1} nails={30} cal="THU" stand outside={OutCleaner(c, 1250, G - 560, 2.2, { f: 1, mood: "sad", talk: false, squeegee: true, rot: Math.sin(c.frame / 12) * 2 })} />,
      actors: (
        <>
          {pip(c, px, py, { s: sc, mood: fall > 0.1 ? "shock" : "angry", talk: false, bags: true, rot: th })}
          <Hammer x={hx + fly * 260} y={hy - fly * 300 + fly * fly * 420} s={0.8} rot={-150 - fly * 400} />
          {/* a big nail in the foreground that does not move */}
          <g transform="translate(830 1000)"><Nail x={0} y={0} s={2.4} rot={-4} /></g>
          {strain > 0.2 && fall < 0.1 ? sweatDrops(c, px + 40, py - 520) : null}
        </>
      ),
    };
  },
  // Pip flat on the bed; one small, polite knock.
  same: (c) => {
    const tt = c.at("tomorrow", c.dur - 1.4);
    const kn = [tt + 0.55];
    const tap = pulse(c.t, kn, 0.2);
    return {
      cam: lerpCam({ x: 1130, y: G - 700, z: 1.5 }, { x: 1150, y: G - 700, z: 1.65 }, ease(c.t, 0, c.dur)),
      set: <Room frame={c.frame} curtain={1} nails={30} cal="THU" stand outside={<g>{OutCleaner(c, 1190, G - 580, 2.3, { f: 1, mood: "happy", talk: c.t < tt + 0.5 && c.t > 0.5, squeegee: false, rot: c.t < 0.5 ? 6 : 0 })}<Hand x={1010 + tap * 4} y={G - 470} s={0.7} tap={tap} col="#ffd43b" /></g>} />,
      actors: (
        <>
          <g transform={`translate(0 0)`}>{pip(c, 1480, G - 270, { s: 1.5, mood: "shock", rot: -90, bags: true })}</g>
          <Pan x={850} y={G - 290} s={0.5} rot={20} />
          {c.t > 0.3 ? <g transform={`translate(900 ${G - 400})`} opacity={0.9}>{[0, 1, 2].map((i) => <text key={i} x={i * 50} y={-i * 40 - ((c.frame / 3) % 30)} fontSize={50} fontWeight={900} fill="#ffd43b" stroke={INK} strokeWidth={4} paintOrder="stroke" fontFamily={FONT}>★</text>)}</g> : null}
        </>
      ),
    };
  },
};
function sweatDrops(c: Ctx, x: number, y: number) {
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const p = ((c.frame + k * 9) % 27) / 27;
        return <path key={k} d="M0,-18 C9,-4 13,3 13,9 A13,13 0 1 1 -13,9 C-13,3 -9,-4 0,-18 Z" fill="#7fd3ff" stroke={INK} strokeWidth={3} transform={`translate(${x + (k - 1) * 70} ${y + p * 90})`} opacity={1 - p * 0.7} />;
      })}
    </g>
  );
}

export const film: Film = {
  shots,
  beats: [
    { scene: "knock", word: "knocking", sound: "thud", volume: 0.35 },
    { scene: "ninth", word: "ninth", sound: "whoosh", volume: 0.4 },
    { scene: "days", word: "once", sound: "thud", volume: 0.3 },
    { scene: "days", word: "twice", sound: "thud", volume: 0.3 },
    { scene: "nails", word: "three", sound: "thud", volume: 0.3 },
    { scene: "nails", word: "nailed", sound: "thud", volume: 0.5 },
    { scene: "bath", word: "four", sound: "thud", volume: 0.3 },
    { scene: "bath", word: "frying", sound: "boing", volume: 0.4 },
    { scene: "name", word: "five", sound: "thud", volume: 0.3 },
    { scene: "name", word: "name", sound: "recordScratch", volume: 0.45 },
    { scene: "curtain", word: "curtain", sound: "swish", volume: 0.6 },
    { scene: "scream", word: "screamed", sound: "vineBoom", volume: 0.5 },
    { scene: "scream", word: "back", sound: "boing", volume: 0.5 },
    { scene: "foam", word: "foam", sound: "slideDown", volume: 0.5 },
    { scene: "lift", word: "broke", sound: "pop", volume: 0.5 },
    { scene: "shout", word: "want", sound: "tick", volume: 0.3 },
    { scene: "stuck", word: "move", sound: "thud", volume: 0.6 },
    { scene: "same", word: "tomorrow", sound: "tick", volume: 0.25 },
  ],
};
