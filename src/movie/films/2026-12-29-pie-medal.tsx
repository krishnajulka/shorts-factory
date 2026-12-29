import React from "react";
import { CharacterView } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Bubble, Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { Cobbles, GROUND, Sky, Skyline } from "../sets";

// 2026-12-29: Pie Medal. The contest tent (stage, tables, crowd), the bakery front, the bakery kitchen.
const INK = "#15121c";
const G = GROUND;
const RED = "#e5383b";
const GOLD = "#ffc933";
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FONT = "Montserrat";

type PO = WhoOptions & { sq?: number; mouth?: number; tears?: boolean; color?: string };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={o.color ? { ...ch, color: o.color } as Character : ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} tears={o.tears} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} ch={c.cast.pip} x={x} y={y} o={{ hat: "🧢", ...o }} />;
const king = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="king" c={c} ch={c.cast.king} x={x} y={y} o={{ hat: "crown", ...o }} />;
const baker = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="baker" c={c} ch={c.cast.baker} x={x} y={y} o={{ hat: "chefhat", ...o }} />;

// ---------- props ----------
// A pie. x,y = the plate's bottom centre. bite 0..1 takes a wedge out; black = the burnt flat pie.
const Pie: React.FC<{ id: string; x: number; y: number; s?: number; rot?: number; bite?: number; black?: boolean; tag?: boolean; steam?: number }> = ({ id, x, y, s = 1, rot = 0, bite = 0, black, tag, steam = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <defs>
      <mask id={`pm-${id}`}>
        <rect x={-300} y={-300} width={600} height={400} fill="#fff" />
        {bite > 0 ? <circle cx={82} cy={-66} r={58 * bite} fill="#000" /> : null}
      </mask>
    </defs>
    <ellipse cx={0} cy={0} rx={150} ry={22} fill="#e9eef5" {...st} strokeWidth={6} />
    {black ? (
      <g>
        <path d="M-124,-6 Q-120,-46 0,-48 Q120,-46 124,-6 Z" fill="#1d1a1f" {...st} strokeWidth={6} />
        <path d="M-90,-30 Q-40,-44 0,-34 M10,-30 Q50,-42 92,-28" stroke="#4a4550" strokeWidth={7} fill="none" strokeLinecap="round" />
        {[0, 1, 2].map((k) => <circle key={k} cx={-50 + k * 50} cy={-70 - ((k * 31) % 50) - steam * 40} r={16 + k * 3} fill="#6b6672" opacity={0.7 - steam * 0.3} />)}
      </g>
    ) : (
      <g mask={`url(#pm-${id})`}>
        <path d="M-120,-4 Q-124,-124 0,-128 Q124,-124 120,-4 Z" fill="#e6a040" {...st} strokeWidth={7} />
        <path d="M-120,-4 Q-124,-30 -112,-40 Q-90,-26 -66,-40 Q-44,-26 -20,-40 Q4,-26 28,-40 Q52,-26 76,-40 Q100,-26 112,-40 Q124,-30 120,-4 Z" fill="#c97b24" {...st} strokeWidth={5} />
        <path d="M-70,-60 L-10,-112 M-10,-60 L50,-112 M40,-60 L96,-104 M-84,-100 L-36,-52 M-24,-116 L28,-60 M34,-120 L86,-56" stroke="#8a4b16" strokeWidth={6} strokeLinecap="round" />
        <circle cx={-34} cy={-100} r={12} fill="#c1121f" {...st} strokeWidth={4} />
        <circle cx={44} cy={-86} r={12} fill="#c1121f" {...st} strokeWidth={4} />
      </g>
    )}
    {tag ? (
      <g transform="translate(-70 -26) rotate(-10)">
        <rect x={-74} y={-30} width={148} height={56} rx={6} fill="#fffaf0" {...st} strokeWidth={5} />
        <text x={0} y={10} fontSize={34} fontWeight={900} textAnchor="middle" fill={RED} fontFamily={FONT}>FOR MUM</text>
        <circle cx={-58} cy={-18} r={6} fill={INK} />
      </g>
    ) : null}
  </g>
);
const Medal: React.FC<{ x: number; y: number; s?: number; rot?: number; ribbon?: number }> = ({ x, y, s = 1, rot = 0, ribbon = 150 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M-30,0 L-46,${-ribbon} M30,0 L46,${-ribbon}`} stroke="#2563eb" strokeWidth={22} strokeLinecap="round" />
    <circle cx={0} cy={36} r={58} fill={GOLD} {...st} />
    <circle cx={0} cy={36} r={40} fill="#ffe27a" {...st} strokeWidth={4} />
    <path d="M0,10 L8,30 L30,30 L12,44 L19,66 L0,52 L-19,66 L-12,44 L-30,30 L-8,30 Z" fill="#e0a800" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);
// Pip's medal sits on his chest, under the mouth. x = Pip's x, s = Pip's scale.
const pipMedal = (x: number, s: number, rot = 0, flip = false) => <Medal key="pm" x={x + (flip ? -1 : 1) * 6 * s} y={G - 78 * s - 36 * s * 0.5} s={s * 0.5} ribbon={22} rot={rot} />;
// A goose, side view facing right. Head can reach: hx,hy in local coordinates (default 176,-396).
const Goose: React.FC<{ x: number; y: number; s?: number; flip?: boolean; frame: number; hx?: number; hy?: number; medal?: boolean; bow?: number; open?: number; walk?: number; rot?: number }> = ({ x, y, s = 1, flip, frame, hx = 176, hy = -396, medal, bow = 0, open = 0, walk = 0, rot = 0 }) => {
  const w = Math.sin(frame / 3) * walk;
  const bx = 120, by = -190;
  const hxx = hx + bow * 60, hyy = hy + bow * 210;
  const mx = (bx + hxx) / 2 - 40, my = (by + hyy) / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M-30,-60 l${-14 + w * 10},60 h-50 Z`} fill="#ff9d2e" {...st} strokeWidth={5} />
      <path d={`M40,-60 l${-14 - w * 10},60 h-50 Z`} fill="#ff9d2e" {...st} strokeWidth={5} />
      <path d="M-180,-120 Q-250,-200 -210,-250 Q-120,-170 -60,-230 Q120,-290 190,-170 Q150,-80 40,-60 Q-80,-50 -180,-120 Z" fill="#fff" {...st} />
      <path d="M-90,-150 Q-20,-200 70,-150" fill="none" stroke="#c9d3de" strokeWidth={8} strokeLinecap="round" />
      <path d={`M${bx},${by} Q${mx},${my} ${hxx},${hyy}`} fill="none" stroke={INK} strokeWidth={66} strokeLinecap="round" />
      <path d={`M${bx},${by} Q${mx},${my} ${hxx},${hyy}`} fill="none" stroke="#fff" strokeWidth={52} strokeLinecap="round" />
      {medal ? <Medal x={bx + 36} y={by - 10} s={0.62} ribbon={0} /> : null}
      <ellipse cx={hxx} cy={hyy} rx={50} ry={40} fill="#fff" {...st} />
      <path d={`M${hxx + 32},${hyy - 14 - open * 18} L${hxx + 116},${hyy - 4 - open * 26} L${hxx + 36},${hyy + 2} Z M${hxx + 36},${hyy + 4} L${hxx + 112},${hyy + 8 + open * 26} L${hxx + 30},${hyy + 24 + open * 10} Z`} fill="#ff9d2e" {...st} strokeWidth={5} />
      <circle cx={hxx + 10} cy={hyy - 14} r={8} fill={INK} />
      <path d={`M${hxx - 6},${hyy - 36} l24,10`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
// Front view goose bowing is not needed: the side view bows by bow=1.
const Folk: React.FC<{ x: number; y?: number; s?: number; col: string; frame: number; i: number; mouth?: "o" | "smile" | "flat"; arms?: boolean }> = ({ x, y = G, s = 1, col, frame, i, mouth = "smile", arms }) => {
  const bob = Math.abs(Math.sin(frame / 5 + i)) * (arms ? 22 : 6);
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`}>
      {arms ? <path d={`M-48,-90 L-80,${-170 - bob} M48,-90 L80,${-170 - bob}`} stroke={INK} strokeWidth={14} strokeLinecap="round" /> : null}
      <ellipse cx={0} cy={-80} rx={58} ry={82} fill={col} {...st} strokeWidth={6} />
      <circle cx={-20} cy={-104} r={9} fill={INK} /><circle cx={20} cy={-104} r={9} fill={INK} />
      {mouth === "o" ? <ellipse cx={0} cy={-64} rx={13} ry={18} fill="#3a0d12" /> : mouth === "flat" ? <path d="M-14,-64 h28" stroke={INK} strokeWidth={6} strokeLinecap="round" /> : <path d="M-18,-70 q18,22 36,0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};
const FOLK_COLS = ["#ffd166", "#4dabf7", "#f783ac", "#ff922b", "#63e6be", "#b197fc", "#ffa8a8", "#a9e34b"];
const Crowd: React.FC<{ frame: number; from: number; to: number; step?: number; y?: number; s?: number; mouth?: "o" | "smile" | "flat"; arms?: boolean; seed?: number }> = ({ frame, from, to, step = 150, y = G, s = 1, mouth = "smile", arms, seed = 0 }) => (
  <g>
    {Array.from({ length: Math.floor((to - from) / step) + 1 }).map((_, i) => (
      <Folk key={i} x={from + i * step + ((i * 37 + seed) % 40)} y={y} s={s * (0.95 + ((i * 7 + seed) % 5) * 0.04)} col={FOLK_COLS[(i + seed) % FOLK_COLS.length]} frame={frame} i={i + seed} mouth={mouth} arms={arms} />
    ))}
  </g>
);
const Confetti: React.FC<{ frame: number; n?: number; x0: number; x1: number; y0: number; fall?: number }> = ({ frame, n = 26, x0, x1, y0, fall = 900 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((frame * (5 + (i % 4)) + i * 41) % fall) / fall;
      return <rect key={i} x={x0 + ((i * 97) % (x1 - x0)) + Math.sin(frame / 9 + i) * 30} y={y0 + p * fall} width={18} height={26} fill={["#ff6b6b", "#ffd166", "#4dabf7", "#63e6be", "#f783ac"][i % 5]} transform={`rotate(${frame * 6 + i * 40} ${x0 + ((i * 97) % (x1 - x0))} ${y0 + p * fall})`} />;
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
const Clock: React.FC<{ x: number; y: number; r: number; hour: number; min: number }> = ({ x, y, r, hour, min }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 16} fill="#8a4b2f" {...st} strokeWidth={9} />
    <circle r={r} fill="#fff8e7" {...st} strokeWidth={7} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M0,${-r + 12} v${i % 3 === 0 ? 30 : 16}`} stroke={INK} strokeWidth={i % 3 === 0 ? 9 : 5} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
    <path d={`M0,0 V${-r * 0.5}`} stroke={RED} strokeWidth={14} strokeLinecap="round" transform={`rotate(${(hour % 12) * 30 + min * 0.5})`} />
    <path d={`M0,0 V${-r * 0.8}`} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${min * 6})`} />
    <circle r={10} fill={INK} />
  </g>
);

// ---------- sets ----------
// The contest tent. Stage on the left (x 80-1180, top at G-240), tables and crowd on the right.
const Tent: React.FC<{ frame: number; hour?: number; min?: number; crowd?: "flat" | "smile" | "o" | "cheer"; pies?: boolean; tablePies?: number }> = ({ frame, hour = 11, min = 0, crowd = "smile", pies = true }) => (
  <>
    <rect x={-600} y={-900} width={3600} height={G + 1400} fill="#fff1cc" />
    {Array.from({ length: 18 }).map((_, i) => <rect key={i} x={-600 + i * 200} y={-900} width={100} height={G + 800} fill={i % 2 ? "#ffd9a0" : "#ffe9ba"} />)}
    <path d={`M-600,${G - 1250} H3000 V${G - 1100} Q${2700},${G - 1000} 2400,${G - 1100} Q2100,${G - 1000} 1800,${G - 1100} Q1500,${G - 1000} 1200,${G - 1100} Q900,${G - 1000} 600,${G - 1100} Q300,${G - 1000} 0,${G - 1100} Q-300,${G - 1000} -600,${G - 1100} Z`} fill={RED} {...st} strokeWidth={8} />
    {/* stage */}
    <rect x={80} y={G - 1030} width={1100} height={790} fill="#7a1f3d" {...st} strokeWidth={8} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${200 + i * 170},${G - 1030} Q${170 + i * 170},${G - 640} ${200 + i * 170},${G - 240}`} stroke="#5a1330" strokeWidth={16} fill="none" />)}
    <rect x={60} y={G - 1060} width={1140} height={44} rx={14} fill={GOLD} {...st} strokeWidth={7} />
    <rect x={60} y={G - 240} width={1140} height={250} fill="#c98a4b" {...st} strokeWidth={8} />
    {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${60 + i * 114},${G - 240} V${G + 10}`} stroke={INK} strokeWidth={4} opacity={0.35} />)}
    <rect x={60} y={G - 262} width={1140} height={30} fill="#a8682f" {...st} strokeWidth={6} />
    {[260, 1000].map((a) => (
      <g key={a} transform={`translate(${a} ${G - 700})`}>
        <circle r={120} fill="#fffaf0" {...st} strokeWidth={9} />
        <circle r={96} fill="#ffe9ba" stroke={GOLD} strokeWidth={10} />
        <Pie id={`em${a}`} x={0} y={50} s={0.5} />
        <path d="M-60,-130 L-40,-190 L0,-150 L40,-190 L60,-130" fill={GOLD} {...st} strokeWidth={6} />
      </g>
    ))}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i} transform={`translate(${160 + i * 150} ${G - 980 + Math.sin(i) * 12})`}><path d="M0,0 V40" stroke={INK} strokeWidth={5} /><circle cy={70} r={30} fill={["#ffd166", "#ff6b6b", "#63e6be"][i % 3]} {...st} strokeWidth={5} /></g>)}
    {/* banner */}
    <g transform={`translate(1450 ${G - 840})`}>
      <path d="M-480,-70 H480 L440,0 L480,70 H-480 L-440,0 Z" fill="#fffaf0" {...st} strokeWidth={8} />
      <text x={0} y={32} fontSize={104} fontWeight={900} textAnchor="middle" fill={RED} fontFamily={FONT}>PIE CONTEST</text>
      <path d="M-420,-70 L-460,-250 M420,-70 L460,-250" stroke={INK} strokeWidth={6} />
    </g>
    <Clock x={1900} y={G - 1000} r={120} hour={hour} min={min} />
    {/* flags */}
    <path d={`M1180,${G - 1030} Q1700,${G - 880} 2300,${G - 1030}`} fill="none" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 12 }).map((_, i) => {
      const t = i / 11;
      const px = 1180 + t * 1120;
      const py = G - 1030 + 4 * 150 * t * (1 - t) * 0.5 * 2 - 0;
      return <path key={i} d="M-24,0 L24,0 L0,56 Z" fill={["#ff6b6b", "#ffd166", "#4dabf7", "#63e6be"][i % 4]} {...st} strokeWidth={4} transform={`translate(${px} ${py + 2}) rotate(${Math.sin(frame / 9 + i) * 6})`} />;
    })}
    {/* crowd behind the tables */}
    <Crowd frame={frame} from={1240} to={2380} step={150} y={G - 150} s={0.85} mouth={crowd === "cheer" ? "smile" : crowd === "o" ? "o" : crowd} arms={crowd === "cheer" || crowd === "o"} seed={2} />
    {/* long table with pies */}
    <rect x={1260} y={G - 190} width={1200} height={44} rx={8} fill="#fffaf0" {...st} strokeWidth={7} />
    <rect x={1300} y={G - 146} width={1120} height={146} fill="#2a9d8f" {...st} strokeWidth={7} />
    {pies ? [1380, 1620, 1860, 2100, 2340].map((a, i) => <Pie key={a} id={`t${i}`} x={a} y={G - 190} s={0.52} />) : null}
    <Crowd frame={frame} from={60} to={1180} step={190} y={G + 140} s={1.0} mouth={crowd === "cheer" ? "smile" : crowd === "o" ? "o" : crowd} arms={crowd === "cheer" || crowd === "o"} seed={5} />
  </>
);
const Front: React.FC<{ frame: number; door: number; closed: number; faceWin?: boolean }> = ({ frame, door, closed, faceWin }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Cobbles mood="day" />
    <g>
      <rect x={560} y={G - 1130} width={1300} height={1130} fill="#f1c27a" {...st} strokeWidth={9} />
      {Array.from({ length: 8 }).map((_, r) => Array.from({ length: 9 }).map((__, k) => <rect key={`${r}-${k}`} x={580 + k * 142 + (r % 2) * 70} y={G - 1110 + r * 52} width={120} height={36} rx={5} fill={r % 2 ? "#e7b066" : "#f7d49a"} opacity={0.5} />))}
      <path d={`M520,${G - 1130} L1210,${G - 1380} L1900,${G - 1130} Z`} fill="#b5483a" {...st} strokeWidth={9} />
      <rect x={1650} y={G - 1560} width={120} height={280} fill="#8a4b2f" {...st} strokeWidth={8} />
      {[0, 1, 2].map((k) => <circle key={k} cx={1710 + k * 30} cy={G - 1620 - k * 70 - ((frame * 2 + k * 30) % 60)} r={34 + k * 14} fill="#fff" opacity={0.7 - k * 0.15} />)}
      {/* sign */}
      <rect x={760} y={G - 1000} width={900} height={170} rx={20} fill="#fff8e7" {...st} strokeWidth={9} />
      <text x={1210} y={G - 880} fontSize={118} fontWeight={900} textAnchor="middle" fill="#8a4b2f" fontFamily={FONT}>BAKERY</text>
      {/* upstairs windows */}
      {[760, 1520].map((a) => <rect key={a} x={a} y={G - 790} width={150} height={120} rx={14} fill="#bfe6f7" {...st} strokeWidth={7} />)}
      {/* awning */}
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${600 + i * 120},${G - 640} h120 l-12,100 q-48,30 -96,0 Z`} fill={i % 2 ? "#fffaf0" : RED} {...st} strokeWidth={5} />)}
      {/* window with loaves */}
      <rect x={640} y={G - 520} width={360} height={380} rx={14} fill="#ffe9b8" {...st} strokeWidth={8} />
      {[0, 1, 2].map((k) => <ellipse key={k} cx={720 + k * 110} cy={G - 220} rx={50} ry={32} fill="#c97b24" {...st} strokeWidth={5} />)}
      {faceWin ? <rect x={640} y={G - 520} width={360} height={380} rx={14} fill="#bfe6f7" opacity={0.35} /> : null}
      {/* door frame */}
      <rect x={1070} y={G - 530} width={290} height={530} rx={16} fill="#2c1a14" {...st} strokeWidth={8} />
    </g>
  </>
);
const FrontDoor: React.FC<{ door: number; closed: number }> = ({ door, closed }) => {
  // door hinged at x=1080; door = 0 open (panel squashed), 1 shut
  const w = 270 * (0.12 + 0.88 * door);
  return (
    <g>
      <rect x={1080} y={G - 520} width={w} height={510} rx={10} fill="#8a4b2f" {...st} strokeWidth={8} />
      {door > 0.9 ? (
        <>
          <circle cx={1080 + w - 40} cy={G - 260} r={16} fill={GOLD} {...st} strokeWidth={5} />
          <rect x={1120} y={G - 440} width={190} height={120} rx={10} fill="#fffaf0" {...st} strokeWidth={6} transform={`rotate(${closed > 0 ? Math.sin(closed * 20) * 3 : 0} 1215 ${G - 380})`} />
          <text x={1215} y={G - 360} fontSize={46} fontWeight={900} textAnchor="middle" fill={RED} fontFamily={FONT}>CLOSED</text>
        </>
      ) : null}
    </g>
  );
};
const Kitchen: React.FC<{ frame: number; glow?: number; blast?: number; flour?: number }> = ({ frame, glow = 0, blast = 0, flour = 0 }) => (
  <>
    <rect x={-600} y={-900} width={3600} height={G + 1400} fill="#d8a56b" />
    {Array.from({ length: 12 }).map((_, r) => Array.from({ length: 22 }).map((__, k) => <rect key={`${r}-${k}`} x={-560 + k * 160 + (r % 2) * 80} y={G - 1250 + r * 90} width={140} height={70} rx={6} fill={(r + k) % 3 ? "#c98a4b" : "#b9783c"} opacity={0.55} />))}
    <rect x={-600} y={G - 40} width={3600} height={600} fill="#8a5a3a" />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M-600,${G + 20 + i * 70} H3000`} stroke="#6d4429" strokeWidth={5} />)}
    {/* shelf with jars */}
    <rect x={160} y={G - 900} width={800} height={26} fill="#6d4429" {...st} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((k) => <g key={k} transform={`translate(${230 + k * 150} ${G - 900})`}><rect x={-40} y={-120} width={80} height={120} rx={14} fill={["#ff8fab", "#ffd166", "#63e6be", "#4dabf7", "#f783ac"][k]} {...st} strokeWidth={5} /><rect x={-30} y={-142} width={60} height={26} rx={6} fill="#8a4b2f" {...st} strokeWidth={4} /></g>)}
    {/* pans on a rail */}
    <path d={`M1100,${G - 1100} H2300`} stroke={INK} strokeWidth={10} />
    {[1200, 1400, 1700, 2000].map((a, i) => <g key={a} transform={`translate(${a} ${G - 1100}) rotate(${Math.sin(frame / 7 + i) * 3 + blast * Math.sin(frame * 2) * 12})`}><path d="M0,0 V80" stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={130} rx={86 - i * 6} ry={40} fill="#8d93a6" {...st} strokeWidth={6} /></g>)}
    {/* window */}
    <rect x={1020} y={G - 940} width={260} height={280} rx={14} fill="#bfe6f7" {...st} strokeWidth={8} />
    <path d={`M1150,${G - 940} V${G - 660} M1020,${G - 800} H1280`} stroke={INK} strokeWidth={6} />
    {/* work table with bowl */}
    <rect x={260} y={G - 330} width={760} height={44} rx={8} fill="#fffaf0" {...st} strokeWidth={7} />
    <rect x={300} y={G - 288} width={680} height={288} fill="#a8682f" {...st} strokeWidth={7} />
    <path d={`M470,${G - 430} Q470,${G - 320} 640,${G - 320} Q810,${G - 320} 810,${G - 430} Z`} fill="#e9eef5" {...st} strokeWidth={7} />
    <ellipse cx={640} cy={G - 430} rx={170} ry={26} fill="#fffaf0" {...st} strokeWidth={6} />
    {flour > 0 ? [0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={560 + k * 36 + Math.sin(frame / 5 + k) * 20} cy={G - 470 - flour * (60 + k * 24) - ((frame * 3 + k * 20) % 60)} r={34 + (k % 3) * 8} fill="#fff" opacity={0.85 - flour * 0.2} />) : null}
    {/* the oven */}
    <g>
      <rect x={1500} y={G - 640} width={560} height={640} rx={26} fill="#2e3340" {...st} strokeWidth={9} />
      <rect x={1560} y={G - 520} width={440} height={330} rx={18} fill={blast > 0.05 ? "#1a1a1a" : "#171a22"} {...st} strokeWidth={8} />
      <rect x={1580} y={G - 500} width={400} height={290} rx={12} fill={`rgb(${Math.round(255)},${Math.round(150 - glow * 80)},${Math.round(40)})`} opacity={0.15 + glow * 0.85} />
      {[0, 1, 2].map((k) => <circle key={k} cx={1620 + k * 140} cy={G - 580} r={24} fill="#8d93a6" {...st} strokeWidth={5} />)}
      <rect x={1520} y={G - 700} width={520} height={60} rx={10} fill="#454b5c" {...st} strokeWidth={7} />
      <rect x={1740} y={G - 900} width={120} height={210} fill="#454b5c" {...st} strokeWidth={7} />
    </g>
  </>
);

const shots: Record<string, (c: Ctx) => Shot> = {
  // First frame: Pip wearing the medal, baker's furious face right behind him, the pie with its tag, confetti.
  win: (c) => {
    const ts = c.at("stolen", c.dur - 1.2);
    const lean = ease(c.t, ts - 0.3, ts + 0.3);
    return {
      cam: lerpCam({ x: 1330, y: G - 400, z: 1.85 }, { x: 1020, y: G - 600, z: 1.0 }, ease(c.t, 0.9, c.dur - 0.1)),
      set: <Tent frame={c.frame} crowd="cheer" />,
      actors: (
        <>
          {king(c, 640, G - 240, { s: 1.8, mood: "happy", tears: true, rot: Math.sin(c.frame / 4) * 3 })}
          <Goose x={880} y={G - 240} s={0.8} frame={c.frame} bow={0} />
          {baker(c, 1500 - lean * 90, G, { s: 2.5, mood: "angry", flip: true, talk: c.t > ts, rot: Math.sin(c.frame / 2.5) * (2 + lean * 5) })}
          {pip(c, 1290, G, { s: 2.0, mood: c.t < ts ? "happy" : "shock", talk: true })}
          {pipMedal(1290, 2.0, Math.sin(c.frame / 6) * 4)}
          {c.t > ts ? sweat(c, 1290, G - 520) : null}
          <Pie id="win" x={1640} y={G + 20} s={1.05} tag />
          <Confetti frame={c.frame} x0={900} x1={1750} y0={G - 1300} />
        </>
      ),
    };
  },
  // The king tastes the pie, wipes a tear. Pip winks below the stage.
  weep: (c) => {
    const tb = c.at("bite", 0.9);
    const tw = c.at("wept", 1.7);
    const chew = ease(c.t, tb, tb + 0.3);
    const lean = Math.sin(Math.min(1, ease(c.t, tb - 0.4, tb + 0.1)) * Math.PI) * 10;
    return {
      cam: lerpCam({ x: 800, y: G - 540, z: 1.35 }, { x: 800, y: G - 560, z: 1.6 }, ease(c.t, 0, c.dur)),
      set: <Tent frame={c.frame} crowd="cheer" />,
      actors: (
        <>
          <Goose x={1040} y={G - 240} s={0.8} frame={c.frame} bow={0} />
          {king(c, 600, G - 240, { s: 2.0, mood: c.t < tw ? "happy" : "sad", tears: c.t > tw, rot: lean, talk: c.t > tb && c.t < tb + 0.8 })}
          <Pie id="weep" x={800} y={G - 236} s={1.3} bite={chew} />
          {pip(c, 1010, G, { s: 1.6, mood: "smug", talk: false, flip: true })}
          {c.t > tw ? [0, 1, 2, 3].map((k) => <circle key={k} cx={560 + ((c.frame * 4 + k * 40) % 120) * (k % 2 ? 1 : -1) * 0.7} cy={G - 520 + ((c.frame * 6 + k * 30) % 160)} r={12} fill="#7fd3ff" stroke={INK} strokeWidth={3} />) : null}
          <Confetti frame={c.frame} x0={300} x1={1150} y0={G - 1300} n={14} />
        </>
      ),
    };
  },
  // Baker's huge face behind Pip's shoulder; then the tag on the pie.
  mum: (c) => {
    const tm = c.at("mum's", c.dur * 0.55);
    const cut = ease(c.t, tm - 0.15, tm + 0.15);
    return {
      cam: lerpCam({ x: 1090, y: G - 400, z: 1.75 }, { x: 1560, y: G - 330, z: 1.9 }, cut),
      set: <Tent frame={c.frame} crowd="cheer" />,
      actors: (
        <>
          {baker(c, 1180 + cut * 330, G, { s: 2.9, mood: "angry", flip: true, talk: true, rot: Math.sin(c.frame / 2) * 3 })}
          {pip(c, 1000, G, { s: 2.1, mood: "shock", talk: false })}
          {pipMedal(1000, 2.1)}
          {sweat(c, 1000, G - 540)}
          <Pie id="mum" x={1640} y={G + 20} s={1.2} tag />
          <Bubble x={1330} y={G - 800} p={ease(c.t, 0.5, 0.8)} text="..." />
        </>
      ),
    };
  },
  // The king stands: "Who made this?" Pip points at the goose; the goose bows.
  goose: (c) => {
    const tp = c.at("pointed", c.dur * 0.45);
    const tb = c.at("bowed", c.dur - 0.9);
    const point = ease(c.t, tp - 0.2, tp + 0.2);
    const bow = ease(c.t, tb - 0.1, tb + 0.35);
    const stand = ease(c.t, 0.1, 0.5);
    return {
      cam: lerpCam({ x: 860, y: G - 500, z: 1.2 }, { x: 1000, y: G - 440, z: 1.4 }, ease(c.t, tp - 0.4, tp + 0.4)),
      set: <Tent frame={c.frame} crowd="o" />,
      actors: (
        <>
          {king(c, 680, G - 240 - (1 - stand) * 0, { s: 1.8 + stand * 0.3, mood: "angry", talk: c.t < tp, rot: 0 })}
          <Goose x={1000} y={G - 240} s={0.95} frame={c.frame} bow={bow} hy={-396} />
          {baker(c, 1480, G, { s: 2.0, mood: "angry", flip: true })}
          {pip(c, 1260, G, { s: 1.9, mood: c.t < tp ? "shock" : "smug", flip: true, talk: c.t > tp })}
          {point > 0 ? <g><path d={`M${1210},${G - 220} L${1210 - 150 * point},${G - 270 - 80 * point}`} stroke="#69db7c" strokeWidth={26} strokeLinecap="round" /><circle cx={1210 - 150 * point} cy={G - 270 - 80 * point} r={20} fill="#69db7c" {...st} strokeWidth={5} /></g> : null}
          {bow > 0.5 ? <Bubble x={1000} y={G - 760} p={ease(c.t, tb + 0.1, tb + 0.4)} text="HONK" /> : null}
        </>
      ),
    };
  },
  // The king hangs the medal on the goose.
  medal: (c) => {
    const tg = c.at("gold", c.dur * 0.5);
    const drop = ease(c.t, tg - 0.2, tg + 0.45);
    return {
      cam: lerpCam({ x: 840, y: G - 560, z: 1.35 }, { x: 900, y: G - 480, z: 1.6 }, ease(c.t, 0, c.dur)),
      set: <Tent frame={c.frame} crowd="cheer" />,
      actors: (
        <>
          {king(c, 640, G - 240, { s: 2.1, mood: "happy", flip: false, talk: true })}
          {drop < 0.95 ? <Medal x={800 + drop * 330} y={G - 560 + drop * 130 - Math.sin(drop * Math.PI) * 120} s={1.2} ribbon={60} rot={drop * -10} /> : null}
          <Goose x={1000} y={G - 240} s={0.95} frame={c.frame} medal={drop > 0.95} bow={0} open={0} />
          {baker(c, 1330, G, { s: 1.9, mood: "angry", flip: true, rot: Math.sin(c.frame / 2.2) * 4 })}
          {pip(c, 1130, G, { s: 1.5, mood: "shock", flip: true })}
          {drop > 0.95 ? [0, 1, 2, 3, 4].map((k) => <path key={k} d="M0,-22 L6,-6 L22,0 L6,6 L0,22 L-6,6 L-22,0 L-6,-6 Z" fill="#fff" stroke={GOLD} strokeWidth={4} transform={`translate(${1060 + Math.cos(k * 1.3 + c.frame / 10) * 160} ${G - 420 + Math.sin(k * 1.9) * 120}) scale(${1 + Math.sin(c.frame / 4 + k) * 0.4})`} />) : null}
          <Confetti frame={c.frame} x0={400} x1={1500} y0={G - 1200} />
        </>
      ),
    };
  },
  // "Everyone bake another by noon": the clock jumps to twelve.
  noon: (c) => {
    const tn = c.at("noon", c.dur - 0.9);
    const hand = ease(c.t, tn - 0.5, tn + 0.1);
    return {
      cam: lerpCam({ x: 1050, y: G - 760, z: 1.1 }, { x: 1750, y: G - 560, z: 1.5 }, ease(c.t, 1.0, c.dur - 0.2)),
      set: <Tent frame={c.frame} crowd="o" hour={11} min={hand * 60} />,
      actors: (
        <>
          {king(c, 640, G - 240, { s: 2.1, mood: "angry", talk: true, rot: Math.sin(c.frame / 3) * 3 })}
          <Goose x={1000} y={G - 240} s={0.95} frame={c.frame} medal />
          {baker(c, 1680, G, { s: 2.0, mood: "smug", flip: true })}
          {pip(c, 1380, G, { s: 1.9, mood: "shock", talk: false, flip: true })}
          {sweat(c, 1380, G - 520)}
          {c.t > tn ? <Bubble x={1900} y={G - 500} p={ease(c.t, tn, tn + 0.3)} text="12:00" /> : null}
        </>
      ),
    };
  },
  // Pip runs to the bakery and the baker locks the door in his face.
  locked: (c) => {
    const tb = c.at("bakery", c.dur * 0.4);
    const tl = c.at("locked", c.dur - 1.0);
    const run = ease(c.t, 0, tb + 0.4);
    const door = ease(c.t, tl - 0.35, tl + 0.05);
    const bump = ease(c.t, tl + 0.05, tl + 0.2) * (1 - ease(c.t, tl + 0.3, tl + 0.8));
    const px = 120 + run * 780 - bump * 120;
    const running = run < 1;
    return {
      cam: lerpCam({ x: 560, y: G - 520, z: 1.2 }, { x: 1080, y: G - 470, z: 1.4 }, ease(c.t, 0, tl)),
      shake: bump > 0.3 ? 10 : 0,
      set: (
        <>
          <Front frame={c.frame} door={door} closed={door} />
          {baker(c, 1210, G - 20, { s: 1.9, mood: c.t < tl ? "smug" : "angry", flip: true, talk: c.t > tl })}
          <FrontDoor door={door} closed={Math.max(0, c.t - tl)} />
        </>
      ),
      actors: (
        <>
          {pip(c, px, G, { s: 1.9, mood: c.t < tl ? "angry" : "shock", step: running ? c.frame / 3 : undefined, sq: -bump * 0.7, rot: bump * -8 })}
          {c.t > tl + 0.2 ? <Bubble x={px + 40} y={G - 700} p={ease(c.t, tl + 0.2, tl + 0.5)} text="!?" /> : null}
        </>
      ),
    };
  },
  // Kitchen: flour flies, the oven glows, then it explodes.
  oven: (c) => {
    const tb = c.at("baked", 1.0);
    const te = c.at("exploded", c.dur - 0.8);
    const glow = ease(c.t, tb + 0.4, te);
    const boom = ease(c.t, te, te + 0.25) * (1 - ease(c.t, te + 0.5, te + 1.2));
    const after = ease(c.t, te, te + 0.15);
    const flour = ease(c.t, tb - 0.2, tb + 0.4) * (1 - ease(c.t, tb + 0.6, tb + 1.4));
    const shake = c.t > tb + 0.4 && c.t < te ? 4 : after > 0 && c.t < te + 0.6 ? 14 : 0;
    return {
      cam: lerpCam({ x: 760, y: G - 460, z: 1.5 }, { x: 1480, y: G - 480, z: 1.12 }, ease(c.t, tb + 0.3, tb + 1.1)),
      shake,
      set: <Kitchen frame={c.frame} glow={glow} blast={after} flour={flour} />,
      actors: (
        <>
          {pip(c, c.t < tb + 0.5 ? 640 : 1250, G, { s: 1.9, mood: c.t < te ? "angry" : "shock", color: after > 0.5 ? "#3d3a42" : undefined, hat: after > 0.1 ? undefined : "🧢", step: c.t > tb + 0.5 && c.t < tb + 1.0 ? c.frame / 3 : undefined, talk: false })}
          {after > 0 ? (
            <g>
              <circle cx={1780} cy={G - 330} r={200 + boom * 340} fill="#fff6c2" opacity={Math.max(0, 1 - boom * 1.3)} />
              {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <circle key={k} cx={1700 + Math.cos(k * 0.8) * 260 * after + Math.sin(c.frame / 6 + k) * 20} cy={G - 400 - Math.sin(k * 1.1 + 1) * 220 * after - k * 18} r={80 + (k % 3) * 24} fill="#2b2530" opacity={0.85} />)}
              <g transform={`translate(${1800 + boom * 80} ${G - 340 - Math.sin(Math.min(1, after + c.t * 0.1) * Math.PI) * 400}) rotate(${c.frame * 8})`}><rect x={-180} y={-120} width={360} height={240} rx={18} fill="#171a22" {...st} /></g>
              <text x={1250 + (c.t - te) * 140} y={G - 520 - Math.sin(Math.min(1, (c.t - te) * 1.1) * Math.PI) * 420} fontSize={120} textAnchor="middle" transform={`rotate(${(c.t - te) * 400} ${1250 + (c.t - te) * 140} ${G - 560})`}>🧢</text>
              <g transform={`translate(${900 + after * 150} ${G - 1100 + after * 380}) rotate(${c.frame * 10})`}><ellipse cx={0} cy={0} rx={80} ry={38} fill="#8d93a6" {...st} strokeWidth={6} /></g>
            </g>
          ) : null}
        </>
      ),
    };
  },
  // Noon: Pip, covered in soot, carries the flat black pie to the king; the king bites; "Disgusting".
  black: (c) => {
    const tt = c.at("took", c.dur * 0.5);
    const td = c.at("disgusting", c.dur - 1.4);
    const walk = ease(c.t, 0, tt - 0.1);
    const px = 330 + walk * 700;
    const walking = walk < 1;
    const spit = ease(c.t, td, td + 0.2);
    const wide = c.t < tt - 0.1;
    return {
      cam: wide ? lerpCam({ x: 560, y: G - 470, z: 1.35 }, { x: 780, y: G - 450, z: 1.5 }, walk) : lerpCam({ x: 760, y: G - 600, z: 1.6 }, { x: 700, y: G - 620, z: 1.95 }, ease(c.t, tt, c.dur)),
      set: <Tent frame={c.frame} crowd="flat" hour={12} min={0} />,
      actors: (
        <>
          {king(c, 640, G - 240, { s: 2.1, mood: c.t < td ? "smug" : "angry", talk: c.t > td, rot: c.t > tt && c.t < td ? 6 : 0 })}
          <Goose x={1090} y={G - 240} s={0.95} frame={c.frame} medal />
          {baker(c, 1260, G, { s: 1.9, mood: "smug", flip: true })}
          {pip(c, px, G, { s: 1.8, mood: "sad", color: "#3d3a42", step: walking ? c.frame / 3.2 : undefined, hat: undefined })}
          {/* arms holding the pie */}
          <path d={`M${px + 40},${G - 190} L${px + 120},${G - 300} M${px + 60},${G - 150} L${px + 150},${G - 290}`} stroke="#3d3a42" strokeWidth={22} strokeLinecap="round" />
          {c.t < tt ? <Pie id="blk" x={px + 150} y={G - 290} s={0.8} black steam={Math.sin(c.frame / 8)} /> : <Pie id="blk2" x={640 + 190} y={G - 240 + 4} s={0.9} black steam={0} />}
          {spit > 0 ? [0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={760 + spit * (100 + k * 50)} cy={G - 560 + k * 14 - Math.sin(spit * Math.PI) * 60} r={12 + (k % 2) * 6} fill="#1d1a1f" />) : null}
          {c.t > td ? <Bubble x={880} y={G - 880} p={ease(c.t, td + 0.2, td + 0.5)} text="BLEH!" /> : null}
        </>
      ),
    };
  },
  // Pip's shaking hand and the king looming over him.
  hand: (c) => {
    const th = c.at("did", c.dur - 0.7);
    const shake = Math.sin(c.frame * 1.7) * 6 * (1 - ease(c.t, th, th + 0.2));
    return {
      cam: lerpCam({ x: 700, y: G - 470, z: 1.6 }, { x: 700, y: G - 430, z: 2.1 }, ease(c.t, 0, c.dur)),
      set: <Tent frame={c.frame} crowd="o" hour={12} min={0} />,
      actors: (
        <>
          {king(c, 640, G - 240, { s: 2.9, mood: "angry", flip: false })}
          <Goose x={1160} y={G - 130} s={1.3} frame={c.frame} medal />
          {baker(c, 1180, G, { s: 2.0, mood: "shock", flip: true })}
          {pip(c, 700 + shake, G, { s: 2.3, mood: c.t < th ? "shock" : "sad", color: "#3d3a42", hat: undefined, talk: c.t > th - 0.2 })}
          <path d={`M${700 + 100 + shake},${G - 280} L${700 + 170 + shake},${G - 520 - shake * 2}`} stroke="#3d3a42" strokeWidth={26} strokeLinecap="round" />
          <circle cx={700 + 170 + shake} cy={G - 540 - shake * 2} r={26} fill="#3d3a42" {...st} strokeWidth={5} />
          {sweat(c, 700, G - 620)}
        </>
      ),
    };
  },
  // The king gives Pip the goose's medal.
  honest: (c) => {
    const tm = c.at("me", c.dur * 0.35);
    const mv = ease(c.t, tm - 0.1, tm + 0.55);
    const gx = 1000;
    return {
      cam: lerpCam({ x: 900, y: G - 470, z: 1.45 }, { x: 1000, y: G - 450, z: 1.75 }, ease(c.t, 0, c.dur)),
      set: <Tent frame={c.frame} crowd="cheer" hour={12} min={0} />,
      actors: (
        <>
          {king(c, 640, G - 240, { s: 2.0, mood: "happy", talk: true })}
          <Goose x={gx} y={G - 240} s={1.0} frame={c.frame} medal={mv < 0.1} bow={0} open={0} rot={mv > 0.1 ? Math.sin(c.frame / 2) * 3 : 0} />
          {baker(c, 1620, G, { s: 1.9, mood: "shock", flip: true })}
          {pip(c, 1220, G, { s: 2.0, mood: "shock", flip: true, talk: false, color: "#3d3a42", hat: undefined })}
          {mv >= 0.1 && mv < 0.97 ? <Medal x={gx + 100 + (1220 - gx - 100) * mv} y={G - 420 + mv * 100 - Math.sin(mv * Math.PI) * 220} s={1.0} ribbon={30} rot={mv * 12} /> : null}
          {mv >= 0.97 ? pipMedal(1220, 2.0, 0, true) : null}
          {mv > 0.95 ? [0, 1, 2, 3, 4].map((k) => <path key={k} d="M0,-22 L6,-6 L22,0 L6,6 L0,22 L-6,6 L-22,0 L-6,-6 Z" fill="#fff" stroke={GOLD} strokeWidth={4} transform={`translate(${1220 + Math.cos(k * 1.3 + c.frame / 10) * 180} ${G - 380 + Math.sin(k * 1.9) * 160}) scale(${1 + Math.sin(c.frame / 4 + k) * 0.4})`} />) : null}
          <Confetti frame={c.frame} x0={500} x1={1700} y0={G - 1250} />
        </>
      ),
    };
  },
  // The goose bites Pip's head; his cap flies; everybody laughs.
  bit: (c) => {
    const tb = c.at("bit", c.dur - 0.6);
    const b = ease(c.t, tb - 0.25, tb + 0.05);
    const hit = ease(c.t, tb, tb + 0.15) * (1 - ease(c.t, tb + 0.5, tb + 1.0));
    const px = 1180;
    const gx = 690;
    const gs = 1.5;
    // head target in goose-local coordinates
    const tx = (px - 50 - gx) / gs;
    const ty = (-420) / gs;
    const hx = 176 + (tx - 176) * b;
    const hy = -396 + (ty + 396) * b;
    return {
      cam: lerpCam({ x: 900, y: G - 470, z: 1.5 }, { x: 960, y: G - 440, z: 1.75 }, ease(c.t, 0, c.dur)),
      shake: hit > 0.3 ? 8 : 0,
      set: <Tent frame={c.frame} crowd="cheer" hour={12} min={0} />,
      actors: (
        <>
          {king(c, 520, G - 240, { s: 1.9, mood: "happy", talk: false, rot: Math.sin(c.frame / 2.4) * 4 })}
          {baker(c, 1700, G, { s: 1.9, mood: "happy", flip: true, rot: Math.sin(c.frame / 2) * 3 })}
          {pip(c, px, G - hit * 60, { s: 2.0, mood: b > 0.6 ? "shock" : "happy", hat: undefined, color: "#3d3a42", flip: true, rot: hit * 10, talk: false })}
          {pipMedal(px, 2.0, hit * 10, true)}
          <Goose x={gx} y={G - 120 + 0} s={gs} frame={c.frame} hx={hx} hy={hy} open={1 - b} />
          {hit > 0.1 ? <Bubble x={px + 40} y={G - 800} p={ease(c.t, tb, tb + 0.2)} text="OW!" /> : null}
          {hit > 0.1 ? [0, 1, 2, 3, 4].map((k) => <path key={k} d="M0,0 q10,-30 24,-6 q-6,20 -24,6" fill="#fff" stroke={INK} strokeWidth={3} transform={`translate(${px - 40 + k * 26 + (c.t - tb) * 60} ${G - 580 - k * 30 - (c.t - tb) * 80}) rotate(${k * 60 + c.frame * 5})`} />) : null}
          <Confetti frame={c.frame} x0={300} x1={1500} y0={G - 1250} n={14} />
        </>
      ),
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "win", word: "stolen", sound: "dramaticBoomer", volume: 0.5 },
    { scene: "weep", word: "bite", sound: "pop", volume: 0.6 },
    { scene: "weep", word: "wept", sound: "sparkle", volume: 0.5 },
    { scene: "mum", word: "whispered", sound: "swish", volume: 0.5 },
    { scene: "mum", word: "pie", sound: "vineBoom", volume: 0.5 },
    { scene: "goose", word: "pointed", sound: "whip", volume: 0.5 },
    { scene: "goose", word: "bowed", sound: "boing", volume: 0.6 },
    { scene: "medal", word: "gold", sound: "ding", volume: 0.7 },
    { scene: "noon", word: "noon", sound: "recordScratch", volume: 0.5 },
    { scene: "locked", word: "ran", sound: "whoosh", volume: 0.5 },
    { scene: "locked", word: "locked", sound: "thud", volume: 0.8 },
    { scene: "oven", word: "baked", sound: "pop", volume: 0.5 },
    { scene: "oven", word: "exploded", sound: "vineBoom", volume: 0.9 },
    { scene: "black", word: "disgusting", sound: "bruh", volume: 0.6 },
    { scene: "hand", word: "did", sound: "tick", volume: 0.6 },
    { scene: "honest", word: "honesty", sound: "sparkle", volume: 0.6 },
    { scene: "bit", word: "bit", sound: "spongebobFail", volume: 0.7 },
  ],
};
