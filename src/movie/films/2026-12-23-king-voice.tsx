import React from "react";
import { interpolate, random } from "remotion";
import { CharacterView } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { Cobbles, GROUND, Sky, Skyline } from "../sets";

// Preview for the owner (2026-12-22): the king loses his voice, Pip does his speech.
const INK = "#15121c";
const G = GROUND;
const RED = "#d8263c";
const GOLD = "#ffd23f";
const COL = ["#ff7eb6", "#5cc8e8", "#ffa94d", "#9b8cff", "#ffd166", "#4fd1a5", "#ff8a7a", "#7ea6ff"];
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type PO = WhoOptions & { sq?: number; mouth?: number; tears?: boolean; plain?: boolean };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} tears={o.tears} plain={o.plain} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} ch={c.cast.pip} x={x} y={y} o={{ hat: "🧢", ...o }} />;
const king = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="king" c={c} ch={c.cast.king} x={x} y={y} o={{ hat: "crown", ...o }} />;

const Bunting: React.FC<{ x1: number; x2: number; y: number; sag?: number; frame: number; n?: number }> = ({ x1, x2, y, sag = 110, frame, n = 14 }) => (
  <g>
    <path d={`M${x1},${y} Q${(x1 + x2) / 2},${y + sag * 2} ${x2},${y}`} fill="none" stroke={INK} strokeWidth={7} />
    {Array.from({ length: n }).map((_, i) => {
      const p = (i + 0.5) / n;
      return (
        <g key={i} transform={`translate(${x1 + (x2 - x1) * p} ${y + 4 * sag * p * (1 - p)}) rotate(${Math.sin(frame / 7 + i) * 12})`}>
          <polygon points="-34,0 34,0 0,74" fill={COL[i % COL.length]} {...st} strokeWidth={5} />
        </g>
      );
    })}
  </g>
);
const Balloon: React.FC<{ x: number; y: number; color: string; frame: number; s?: number }> = ({ x, y, color, frame, s = 1 }) => (
  <g transform={`translate(${x + Math.sin(frame / 14 + x) * 14} ${y + Math.cos(frame / 17 + x) * 12}) scale(${s})`}>
    <path d="M0,70 q18,60 -6,150" fill="none" stroke={INK} strokeWidth={5} />
    <ellipse rx={56} ry={70} fill={color} {...st} />
    <ellipse cx={-18} cy={-26} rx={12} ry={20} fill="#fff" opacity={0.6} />
  </g>
);
const Banner: React.FC<{ x: number; y: number; frame: number; w?: number }> = ({ x, y, frame, w = 860 }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame / 20) * 1.5})`}>
    <path d={`M${-w / 2},-60 Q0,-20 ${w / 2},-60 V60 Q0,100 ${-w / 2},60 Z`} fill="#fff6d9" {...st} />
    <text y={36} fontSize={w / 13.5} fontWeight={900} textAnchor="middle" fill={RED} fontFamily="Montserrat">HAPPY BIRTHDAY KING</text>
  </g>
);
const Confetti: React.FC<{ frame: number; x: number; w: number; y: number; h: number; n?: number }> = ({ frame, x, w, y, h, n = 90 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <rect key={i} x={-9} y={-14} width={18} height={28} rx={3} fill={COL[i % COL.length]} transform={`translate(${x + random(`cx${i}`) * w + Math.sin(frame / 9 + i) * 26} ${y + ((random(`cy${i}`) * h + frame * (7 + (i % 5))) % h)}) rotate(${frame * 9 + i * 40})`} />
    ))}
  </g>
);
// Sound rings leaving a mouth. dir -1 = to the left.
const Rings: React.FC<{ x: number; y: number; frame: number; dir?: number; s?: number }> = ({ x, y, frame, dir = 1, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`} fill="none" strokeLinecap="round">
    {[0, 1, 2, 3].map((k) => {
      const p = ((frame + k * 5) % 20) / 20;
      const r = 50 + p * 330;
      return <path key={k} d={`M${r * 0.75},${-r * 0.62} Q${r * 1.25},0 ${r * 0.75},${r * 0.62}`} stroke={GOLD} strokeWidth={24 * (1 - p) + 5} opacity={1 - p} />;
    })}
  </g>
);

// The birthday market below the palace.
const Market: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Cobbles mood="day" />
    {[560, 1720].map((x, k) => (
      <g key={x} transform={`translate(${x} ${G - 30})`}>
        <rect x={-230} y={-560} width={22} height={560} fill="#8a4b2f" {...st} />
        <rect x={208} y={-560} width={22} height={560} fill="#8a4b2f" {...st} />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-260 + i * 87},-640 h87 v110 q-43,46 -87,0 Z`} fill={i % 2 ? "#fff" : k ? "#3f86f2" : RED} {...st} />)}
        <rect x={-250} y={-210} width={500} height={210} fill="#c98a4b" {...st} />
        {[0, 1, 2, 3, 4].map((i) => <g key={i}><circle cx={-190 + i * 95} cy={-240} r={44} fill={COL[(i + k * 3) % 8]} {...st} /><path d={`M${-210 + i * 95},-262 q20,-14 40,0`} stroke="#fff" strokeWidth={8} fill="none" /></g>)}
      </g>
    ))}
    <Bunting x1={300} x2={2100} y={G - 1010} frame={frame} n={18} />
    <Bunting x1={500} x2={1900} y={G - 1230} frame={frame + 9} sag={70} />
    {[720, 860, 1540, 1690, 1100].map((x, i) => <Balloon key={x} x={x} y={G - 820 - (i % 3) * 130} color={COL[i + 1]} frame={frame} s={1.15} />)}
  </>
);

// The mailbag: letters and whoever is inside go between back and front.
const Bag: React.FC<{ x: number; y: number; s?: number; frame: number; shake?: number; children?: React.ReactNode }> = ({ x, y, s = 1, frame, shake = 0, children }) => (
  <g transform={`translate(${x + Math.sin(frame * 1.7) * shake} ${y}) scale(${s}) rotate(${Math.sin(frame * 1.3) * shake * 0.25})`}>
    <path d="M-250,-330 Q0,-400 250,-330 L240,-230 H-240 Z" fill="#5a2f1c" {...st} />
    {[[-190, -24], [190, 20], [-120, 14], [130, -12]].map(([lx, r], i) => (
      <g key={i} transform={`translate(${lx} ${-350 - (i % 2) * 34}) rotate(${r + Math.sin(frame / 3 + i) * 5})`}>
        <rect x={-66} y={-46} width={132} height={110} fill="#fffaf0" {...st} />
        <path d="M-66,-46 L0,14 L66,-46" fill="none" stroke={INK} strokeWidth={5} />
      </g>
    ))}
    {children}
    <path d="M-255,-300 Q0,-240 255,-300 L230,0 Q0,40 -230,0 Z" fill="#a5623a" {...st} strokeWidth={9} />
    <path d="M-225,-250 Q0,-196 225,-250 M-208,-30 Q0,6 208,-30" fill="none" stroke="#f0c48e" strokeWidth={6} strokeDasharray="20 14" />
    <rect x={-92} y={-190} width={184} height={104} rx={14} fill="#3f86f2" {...st} />
    <text y={-116} fontSize={62} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Montserrat">MAIL</text>
  </g>
);

// The palace front. The balcony floor is at y 960; the crowd stands below it.
const BX = 1200;
const Curtain: React.FC<{ x: number; y: number; w: number; h: number; frame: number; blow?: number }> = ({ x, y, w, h, frame, blow = 0 }) => {
  const n = 7;
  const f = Array.from({ length: n + 1 }).map((_, i) => ({ x: (w * i) / n + Math.sin(frame / 9 + i) * (6 + blow * 40), y: h + Math.sin(frame / 6 + i * 1.4) * (8 + blow * 60) }));
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0,0 H${w} L${f[n].x},${f[n].y} ${[...f].reverse().slice(1).map((p, i) => `Q${p.x + w / n / 2},${p.y + (i % 2 ? 26 : -8)} ${p.x},${p.y}`).join(" ")} Z`} fill={RED} {...st} strokeWidth={9} />
      {f.slice(1, n).map((p, i) => <path key={i} d={`M${(w * (i + 1)) / n},8 Q${(w * (i + 1)) / n + 12},${h / 2} ${p.x},${p.y - 12}`} fill="none" stroke={i % 2 ? "#8f1226" : "#ff6b78"} strokeWidth={12} opacity={0.75} />)}
      <path d={`M0,14 H${w}`} stroke={GOLD} strokeWidth={22} />
    </g>
  );
};
const Head: React.FC<{ x: number; y: number; s: number; i: number; up: number }> = ({ x, y, s, i, up }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {up > 0 ? <path d={`M-66,-110 L${-100 - up * 10},${-110 - up * 120} M66,-110 L${100 + up * 10},${-110 - up * 120}`} stroke={INK} strokeWidth={36} strokeLinecap="round" /> : null}
    {up > 0 ? <path d={`M-66,-110 L${-100 - up * 10},${-110 - up * 120} M66,-110 L${100 + up * 10},${-110 - up * 120}`} stroke={COL[i % 8]} strokeWidth={23} strokeLinecap="round" /> : null}
    <rect x={-75} y={-220} width={150} height={420} rx={75} fill={COL[i % 8]} {...st} />
    {i % 4 === 1 ? <path d="M-84,-168 Q0,-196 84,-168 L56,-186 Q50,-262 0,-262 Q-50,-262 -56,-186 Z" fill="#e9c46a" {...st} /> : null}
    {i % 4 === 3 ? <g><polygon points="-52,-196 52,-196 0,-320" fill={COL[(i + 3) % 8]} {...st} /><circle cy={-322} r={16} fill="#fff" {...st} strokeWidth={5} /></g> : null}
  </g>
);
const Crowd: React.FC<{ frame: number; jump?: number; up?: number; dy?: number }> = ({ frame, jump = 0.2, up = 0, dy = 0 }) => (
  <g>
    {[0, 1, 2].map((r) =>
      Array.from({ length: 11 - r * 2 }).map((_, i) => {
        const k = r * 5 + i;
        const w = [150, 190, 250][r];
        const x = BX + (i - (10 - r * 2) / 2) * w;
        return <Head key={`${r}${i}`} x={x} y={[1390, 1500, 1690][r] + dy - Math.abs(Math.sin(frame / 5 + k * 1.3)) * 60 * jump} s={[0.8, 1, 1.35][r]} i={k} up={up} />;
      }),
    )}
  </g>
);
const Palace: React.FC<{ frame: number; children?: React.ReactNode; curtain?: number; blow?: number }> = ({ frame, children, curtain = 1, blow = 0 }) => {
  const fly = 1 - curtain;
  return (
    <>
      <Sky mood="day" frame={frame} />
      <rect x={-400} y={1100} width={3200} height={1200} fill="#8cc084" />
      {[330, 2070].map((x) => (
        <g key={x}>
          <rect x={x - 170} y={260} width={340} height={1100} fill="#d9c7ec" {...st} strokeWidth={9} />
          <polygon points={`${x - 210},260 ${x},-90 ${x + 210},260`} fill="#6b57b8" {...st} strokeWidth={9} />
          <path d={`M${x},-90 v-130`} {...st} strokeWidth={10} />
          <path d={`M${x},-220 q70,${Math.sin(frame / 6) * 26} 150,10 v80 q-80,${-Math.sin(frame / 6) * 26} -150,0 Z`} fill={RED} {...st} />
          {[420, 760].map((y) => <path key={y} d={`M${x - 60},${y + 170} v-110 a60,60 0 0 1 120,0 v110 Z`} fill="#fff0b8" {...st} />)}
        </g>
      ))}
      <rect x={480} y={120} width={1440} height={1300} fill="#efe2f7" {...st} strokeWidth={9} />
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={480 + i * 164} y={50} width={100} height={90} fill="#efe2f7" {...st} strokeWidth={9} />)}
      {Array.from({ length: 46 }).map((_, i) => <rect key={i} x={510 + random(`bx${i}`) * 1290} y={190 + Math.floor(random(`by${i}`) * 17) * 66} width={92} height={36} rx={8} fill="#d6c2e8" />)}
      {[640, 1760].map((x) => (
        <g key={x}>
          <path d={`M${x - 80},640 v-190 a80,80 0 0 1 160,0 v190 Z`} fill="#9adcf5" {...st} strokeWidth={9} />
          <path d={`M${x},370 V640 M${x - 80},500 h160`} {...st} strokeWidth={6} />
          <rect x={x - 98} y={634} width={196} height={34} fill="#8a4b2f" {...st} />
          <path d={`M${x - 60},720 h120 v330 l-60,-54 l-60,54 Z`} fill={RED} {...st} />
          <polygon points={`${x - 36},850 ${x - 40},790 ${x - 18},818 ${x},776 ${x + 18},818 ${x + 40},790 ${x + 36},850`} fill={GOLD} {...st} strokeWidth={5} />
        </g>
      ))}
      <path d="M890,960 V480 a310,310 0 0 1 620,0 V960 Z" fill="#4a2b57" {...st} strokeWidth={12} />
      <path d="M940,960 V500 a260,260 0 0 1 520,0 V960 Z" fill="#6d3f73" />
      <g>{children && Array.isArray(children) ? children[0] : null}</g>
      {curtain > 0.02 || fly < 0.98 ? (
        <g transform={`translate(${fly * 900} ${-fly * 720}) rotate(${fly * 50} 1200 480)`}>
          <Curtain x={925} y={330} w={550} h={620} frame={frame} blow={blow} />
        </g>
      ) : null}
      <g>{children && Array.isArray(children) ? children[1] : null}</g>
      <rect x={760} y={940} width={880} height={64} rx={10} fill="#cdb4e2" {...st} strokeWidth={10} />
      {Array.from({ length: 11 }).map((_, i) => <rect key={i} x={786 + i * 80} y={800} width={28} height={142} rx={14} fill="#fff" {...st} />)}
      <rect x={750} y={772} width={900} height={42} rx={20} fill={GOLD} {...st} strokeWidth={9} />
      <path d="M800,1004 q70,100 0,170 M1600,1004 q-70,100 0,170" fill="none" {...st} strokeWidth={22} />
      <Bunting x1={480} x2={1920} y={190} frame={frame} n={16} sag={60} />
    </>
  );
};

// Side view, cut open: the balcony on the left, the room behind the curtain on the right.
const Cut: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Sky mood="day" frame={frame} />
    <g transform="translate(-700 120)"><Skyline mood="day" /></g>
    <Bunting x1={300} x2={1190} y={500} frame={frame} n={9} />
    {[520, 700, 930].map((x, i) => <Balloon key={x} x={x} y={820 - i * 90} color={COL[i + 2]} frame={frame} />)}
    <rect x={1200} y={-400} width={1500} height={G + 400} fill="#7b3f78" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={1240 + i * 120} y={-400} width={52} height={G + 400} fill="#8f5089" />)}
    <rect x={1200} y={G - 210} width={1500} height={190} fill="#a86b45" {...st} />
    <g transform="translate(1600 700)">
      <rect x={-150} y={-190} width={300} height={360} fill={GOLD} {...st} strokeWidth={10} />
      <rect x={-112} y={-152} width={224} height={284} fill="#9adcf5" {...st} />
      <rect x={-62} y={-60} width={124} height={192} rx={60} fill="#7a5cff" {...st} />
      <circle cx={-20} cy={-6} r={15} fill="#fff" {...st} strokeWidth={4} /><circle cx={24} cy={-6} r={15} fill="#fff" {...st} strokeWidth={4} /><circle cx={-18} cy={-6} r={6} fill={INK} /><circle cx={26} cy={-6} r={6} fill={INK} />
      <path d="M-20,34 q22,18 44,0" fill="none" {...st} strokeWidth={6} />
      <polygon points="-48,-56 -52,-112 -22,-82 0,-122 22,-82 52,-112 48,-56" fill={GOLD} {...st} strokeWidth={5} />
    </g>
    <g transform={`translate(1390 470) rotate(${Math.sin(frame / 16) * 4})`}>
      <path d="M0,-400 V40 M-120,60 Q0,130 120,60" fill="none" stroke={GOLD} strokeWidth={16} />
      {[-120, -40, 40, 120].map((x) => <g key={x}><rect x={x - 12} y={10} width={24} height={62} fill="#fff" {...st} strokeWidth={5} /><path d={`M${x},-34 q18,24 0,42 q-18,-18 0,-42`} fill="#ffb02e" stroke={INK} strokeWidth={4} /></g>)}
    </g>
    <rect x={-400} y={G + 60} width={3400} height={900} fill="#8cc084" />
    <rect x={620} y={G - 20} width={2100} height={90} fill="#cdb4e2" {...st} strokeWidth={10} />
    {[640, 715].map((x) => <rect key={x} x={x} y={G - 230} width={30} height={214} rx={14} fill="#fff" {...st} />)}
    <rect x={610} y={G - 262} width={170} height={42} rx={20} fill={GOLD} {...st} strokeWidth={9} />
    {Array.from({ length: 9 }).map((_, i) => <Head key={i} x={330 + i * 190} y={G + 330 - Math.abs(Math.sin(frame / 5 + i)) * 40} s={1.15} i={i} up={0} />)}
  </>
);
const SideCurtain: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Curtain x={1140} y={430} w={130} h={G - 460} frame={frame} />
    <rect x={1080} y={404} width={260} height={34} rx={16} fill={GOLD} {...st} />
  </>
);
const Megaphone: React.FC<{ x: number; y: number; s?: number; flip?: boolean; rot?: number }> = ({ x, y, s = 1, flip, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`}>
    <path d="M0,-24 L150,-92 V92 L0,24 Z" fill="#ff7a2f" {...st} strokeWidth={9} />
    <ellipse cx={150} rx={26} ry={92} fill="#ffb27f" {...st} strokeWidth={9} />
    <rect x={-34} y={-28} width={40} height={56} rx={10} fill="#fff" {...st} />
    <path d="M40,40 v56" {...st} strokeWidth={18} />
  </g>
);
const Horse: React.FC<{ x: number; y: number; s?: number; frame: number; run?: number; flip?: boolean }> = ({ x, y, s = 1, frame, run = 0, flip }) => {
  const l = (k: number) => Math.sin(frame / 3 + k) * 46 * run;
  return (
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(frame / 3)) * 26 * run}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M-200,-270 q-110,${20 + Math.sin(frame / 5) * 30} -90,170`} fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" />
      <path d={`M-200,-270 q-110,${20 + Math.sin(frame / 5) * 30} -90,170`} fill="none" stroke="#5b3420" strokeWidth={36} strokeLinecap="round" />
      {[-150, -80, 90, 150].map((lx, k) => <g key={k}><path d={`M${lx},-160 L${lx + l(k * 1.7)},-6`} {...st} strokeWidth={52} /><path d={`M${lx},-160 L${lx + l(k * 1.7)},-6`} stroke="#fff" strokeWidth={38} strokeLinecap="round" /></g>)}
      <ellipse cx={0} cy={-230} rx={225} ry={112} fill="#fff" {...st} strokeWidth={9} />
      <path d="M110,-270 L190,-500 L300,-450 L210,-190 Z" fill="#fff" {...st} strokeWidth={9} />
      <path d="M160,-540 Q200,-590 270,-560 L390,-450 Q410,-390 340,-390 L240,-420 Z" fill="#fff" {...st} strokeWidth={9} />
      <path d="M190,-556 l4,-66 l44,54 Z" fill="#fff" {...st} />
      <path d="M170,-560 Q90,-470 90,-300 Q140,-330 190,-460 Z" fill="#5b3420" {...st} />
      <circle cx={274} cy={-500} r={19} fill="#fff" {...st} strokeWidth={5} /><circle cx={280} cy={-500} r={9} fill={INK} />
      <path d="M330,-420 q30,2 48,-14" fill="none" {...st} strokeWidth={6} />
      <path d="M-90,-335 Q0,-300 90,-335 V-250 Q0,-210 -90,-250 Z" fill={RED} {...st} />
      <polygon points="-34,-262 -38,-306 -14,-284 0,-316 14,-284 38,-306 34,-262" fill={GOLD} {...st} strokeWidth={4} />
    </g>
  );
};
const Boat: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <path d="M0,-120 V-560" {...st} strokeWidth={22} />
    <path d="M18,-550 Q240,-370 220,-170 H18 Z" fill="#fff" {...st} strokeWidth={9} />
    <path d="M-18,-520 Q-190,-340 -180,-170 H-18 Z" fill="#ffe0e4" {...st} strokeWidth={9} />
    <polygon points="70,-230 62,-310 96,-272 118,-330 140,-272 174,-310 166,-230" fill={GOLD} {...st} strokeWidth={5} />
    <path d="M-270,-130 H270 Q230,20 120,20 H-130 Q-240,10 -270,-130 Z" fill="#3f86f2" {...st} strokeWidth={10} />
    <path d="M-250,-84 H254" stroke="#fff" strokeWidth={16} />
  </g>
);
const Lines: React.FC<{ frame: number; x: number; y: number }> = ({ frame, x, y }) => (
  <g stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.85}>
    {Array.from({ length: 16 }).map((_, i) => {
      const p = (random(`w${i}`) + frame / 16) % 1;
      return <path key={i} fill="none" d={`M${x - 700 + p * 1500},${y - 500 + i * 70} q80,-26 170,0 t170,0`} />;
    })}
  </g>
);
const Ha: React.FC<{ x: number; y: number; t: number; i: number }> = ({ x, y, t, i }) =>
  t < 0 ? null : (
    <text x={x} y={y - t * 90} fontSize={120} fontFamily="Luckiest Guy" textAnchor="middle" fill={i % 2 ? GOLD : "#fff"} stroke={INK} strokeWidth={18} paintOrder="stroke" transform={`rotate(${i % 2 ? 10 : -12} ${x} ${y})`} opacity={interpolate(t, [0, 0.08, 1.1, 1.4], [0, 1, 1, 0], { extrapolateRight: "clamp" })}>
      HA!
    </text>
  );
const people: Character[] = COL.map((color) => ({ species: "bean", color }));

const film_shots: Record<string, (c: Ctx) => Shot> = {
  // The bag shivers from frame 0; the king pops up; pull back to Pip wearing it.
  bag: (c) => {
    const up = ease(c.t, 0, 0.3);
    const pull = ease(c.t, 0.75, 1.9);
    return {
      cam: lerpCam({ x: 1260, y: G - 330, z: 1.75 }, { x: 1180, y: G - 520, z: 1.12 }, pull),
      set: <Market frame={c.frame} />,
      actors: (
        <>
          {pip(c, 1010, G, { s: 3.5, mood: "shock" })}
          <path d={`M770,${G - 330} Q900,${G - 290} 1040,${G - 330}`} fill="none" stroke={INK} strokeWidth={48} />
          <path d={`M770,${G - 330} Q900,${G - 290} 1040,${G - 330}`} fill="none" stroke="#7a4326" strokeWidth={32} />
          <Bag x={1260} y={G - 40} s={1.05} frame={c.frame} shake={7}>{king(c, 34, -100 - up * 90 + Math.sin(c.frame / 2) * 4, { s: 1.45, mood: "shock" })}</Bag>
        </>
      ),
    };
  },
  // The waiting town and the clock, then the king with no voice.
  voice: (c) => {
    const cut = c.at("and", 2.2) - 0.05;
    if (c.t < cut)
      return {
        cam: lerpCam({ x: BX, y: 760, z: 0.82 }, { x: BX, y: 800, z: 0.98 }, ease(c.t, 0, cut)),
        set: <Palace frame={c.frame}>{[null, null]}</Palace>,
        actors: (
          <>
            <Banner x={BX} y={360} frame={c.frame} w={900} />
            <g transform="translate(1200 640)">
              <circle r={150} fill="#fffaf0" {...st} strokeWidth={14} />
              {Array.from({ length: 12 }).map((_, i) => <path key={i} d="M0,-126 v20" {...st} transform={`rotate(${i * 30})`} />)}
              <path d="M-7,0 L-3,-122 A122,122 0 0 0 -106,-61 Z" fill={RED} opacity={0.75} />
              <path d="M0,0 L-88,-51" {...st} strokeWidth={14} transform={`rotate(${Math.floor(c.t * 3) * 3})`} />
              <path d="M0,0 V-70" {...st} strokeWidth={18} /><circle r={12} fill={INK} />
            </g>
            <Crowd frame={c.frame} jump={0.5} />
          </>
        ),
      };
    const t = c.t - cut;
    return {
      cam: lerpCam({ x: 1200, y: G - 560, z: 1.25 }, { x: 1200, y: G - 540, z: 1.5 }, ease(t, 0, 1.5)),
      set: <Market frame={c.frame} />,
      actors: (
        <>
          {pip(c, 1560, G, { s: 2.6, mood: "shock", flip: true })}
          <Bag x={1130} y={G - 60} s={1.25} frame={c.frame} shake={3}>{king(c, 0, -170, { s: 1.9, mood: "sad", tears: true, mouth: 0.35 + 0.6 * Math.abs(Math.sin(c.frame / 5)) })}</Bag>
          <g transform={`translate(1010 ${G - 1010}) scale(${ease(t, 0.35, 0.6)})`}>
            <path d="M-170,-90 H170 V70 H70 L110,150 L-10,70 H-170 Z" fill="#fff" {...st} strokeWidth={9} />
            <text y={14} fontSize={64} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">*squeak*</text>
          </g>
        </>
      ),
    };
  },
  // Pip shouts; the king, the letters and the crown get blown back.
  loud: (c) => {
    const on = c.at("loudest", 0.4);
    const b = ease(c.t, on, on + 0.35);
    return {
      cam: lerpCam({ x: 1140, y: G - 500, z: 1.15 }, { x: 1290, y: G - 500, z: 1.12 }, b),
      shake: b > 0 ? 9 : 0,
      set: <Market frame={c.frame} />,
      actors: (
        <>
          {pip(c, 960, G, { s: 3.1, mood: b > 0 ? "happy" : "smug", mouth: b > 0 ? 0.95 : 0, rot: b * 7, sq: b * 0.2 })}
          {b > 0 ? <Rings x={1090} y={G - 420} frame={c.frame} s={1.5} /> : null}
          <P c={c} ch={c.cast.king} x={1500 + b * 60} y={G} o={{ s: 2, mood: "shock", rot: b * 24, flip: true }} />
          <g transform={`translate(${1500 + b * 150} ${G - 505 - b * 250}) rotate(${b * 60 + c.frame * b * 5}) scale(2)`}><polygon points="-40,0 -32,-44 -14,-16 0,-54 14,-16 32,-44 40,0" fill={GOLD} {...st} strokeWidth={4} /></g>
          {b > 0 ? Array.from({ length: 9 }).map((_, i) => { const p = (c.t - on) * (1 + random(`l${i}`)); return <g key={i} transform={`translate(${1130 + random(`q${i}`) * 220 + p * 480} ${G - 220 - i * 95 - p * 120}) rotate(${c.frame * 8 + i * 50})`}><rect x={-46} y={-30} width={92} height={60} fill="#fffaf0" {...st} /><path d="M-46,-30 L0,8 L46,-30" fill="none" stroke={INK} strokeWidth={4} /></g>; }) : null}
        </>
      ),
    };
  },
  // The king steps out and moves his lips.
  lips: (c) => {
    const lip = c.at("moved", 2) - 0.1;
    const p = ease(c.t, lip - 0.2, lip + 0.4);
    const out = ease(c.t, 0, 0.9);
    return {
      cam: lerpCam({ x: BX, y: 830, z: 0.95 }, { x: BX, y: 760, z: 1.75 }, p),
      set: <Palace frame={c.frame}>{[null, king(c, BX, 985 - out * 60, { s: 1.75, mood: c.t > lip ? "happy" : "shock", mouth: c.t > lip ? 0.2 + 0.7 * Math.abs(Math.sin(c.frame / 4)) : 0, sq: Math.sin(c.frame / 5) * 0.1 })]}</Palace>,
      actors: <Crowd frame={c.frame} jump={0.8} up={0.6 + 0.4 * Math.sin(c.frame / 6)} dy={p * 40} />,
    };
  },
  // Cut the wall open: Pip yelling behind the curtain.
  yell: (c) => {
    const y = c.at("yelled", 1.4) - 0.1;
    const on = c.t > y;
    return {
      cam: lerpCam({ x: 1440, y: G - 420, z: 1.35 }, { x: 1190, y: G - 420, z: 1.0 }, ease(c.t, y - 0.45, y + 0.1)),
      shake: on ? 5 : 0,
      set: <Cut frame={c.frame} />,
      actors: (
        <>
          {king(c, 930, G - 15, { s: 1.9, flip: true, mood: "happy", mouth: on ? 0.2 + 0.7 * Math.abs(Math.sin(c.frame / 3)) : 0 })}
          <SideCurtain frame={c.frame} />
          {pip(c, 1530, G - 15, { s: 2, flip: true, mood: on ? "happy" : "smug", mouth: on ? 0.95 : 0, rot: on ? -7 : 0, sq: on ? Math.sin(c.frame / 2) * 0.12 : -0.35 * (1 - ease(c.t, 0, 0.8)) })}
          <Megaphone x={1465} y={G - 275} s={0.85} flip rot={on ? Math.sin(c.frame) * 3 : 18} />
          {on ? <Rings x={1330} y={G - 280} frame={c.frame} dir={-1} s={1.35} /> : null}
        </>
      ),
    };
  },
  // The town goes wild.
  cheer: (c) => ({
    cam: lerpCam({ x: 1200, y: G - 430, z: 1.05 }, { x: 1200, y: G - 470, z: 1.2 }, ease(c.t, 0, 1.6)),
    set: <Market frame={c.frame} />,
    actors: (
      <>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <P key={`b${i}`} c={c} ch={people[i]} x={720 + i * 160} y={G - 190 - Math.abs(Math.sin(c.frame / 4 + i)) * 110} o={{ s: 1.5, mood: "happy", mouth: 0.7, hat: i % 2 ? "🎩" : undefined, flip: i > 3 }} />)}
        {[0, 1, 2, 3].map((i) => (i === 1 ? <P key="bk" c={c} ch={c.cast.baker} x={1090} y={G - Math.abs(Math.sin(c.frame / 4 + 2)) * 170} o={{ s: 2.1, mood: "happy", mouth: 0.95, hat: "chefhat", rot: Math.sin(c.frame / 4) * 9 }} /> : <P key={`f${i}`} c={c} ch={people[(i * 3 + 2) % 8]} x={800 + i * 280} y={G + 10 - Math.abs(Math.sin(c.frame / 4 + i * 1.8)) * 150} o={{ s: 2, mood: "happy", mouth: 0.9, flip: i > 1, rot: Math.sin(c.frame / 5 + i) * 8 }} />))}
      </>
    ),
    fx: <Confetti frame={c.frame} x={600} w={1200} y={-60} h={1500} n={130} />,
  }),
  // Pip is enjoying himself; the king isn't.
  going: (c) => ({
    cam: lerpCam({ x: 1330, y: G - 400, z: 1.2 }, { x: 1290, y: G - 400, z: 1.4 }, ease(c.t, 0, 1.4)),
    set: <Cut frame={c.frame} />,
    actors: (
      <>
        {king(c, 1050, G - 15, { s: 1.75, mood: "shock", rot: Math.sin(c.frame / 2) * 2 })}
        <SideCurtain frame={c.frame} />
        {pip(c, 1500, G - 15, { s: 2.1, flip: true, mood: "smug", mouth: 0.2 + 0.75 * Math.abs(Math.sin(c.frame / 3)), rot: Math.sin(c.frame / 4) * 8, sq: Math.sin(c.frame / 3) * 0.15 })}
        <Megaphone x={1420} y={G - 290} s={0.85} flip rot={Math.sin(c.frame / 3) * 10} />
      </>
    ),
  }),
  // Two gifts, the king watching from above.
  gifts: (c) => {
    const cut = c.at("horse", 1.1) + 0.55;
    const boat = c.t > cut;
    const t = boat ? c.t - cut : c.t;
    const k = ease(t, 0.1, 0.55);
    return {
      cam: lerpCam({ x: BX, y: 930, z: 1.05 }, { x: BX, y: 960, z: 1.2 }, ease(t, 0, 1.6)),
      set: <Palace frame={c.frame}>{[null, king(c, BX, 925, { s: 1.75, mood: boat ? "sad" : "shock", rot: Math.sin(c.frame / 2) * 3, mouth: 0.5, tears: boat })]}</Palace>,
      actors: (
        <>
          <Crowd frame={c.frame} jump={0.7} up={0.5} dy={-20} />
          {boat ? (
            <g transform={`translate(0 ${-(1 - k) * 900 - Math.abs(Math.sin(c.frame / 5)) * 26})`}>
              <Boat x={BX} y={1500} s={1.15} rot={Math.sin(c.frame / 7) * 5} />
              <P c={c} ch={people[1]} x={BX - 160} y={1440} o={{ s: 1.35, mood: "happy", mouth: 0.8, hat: "🎩" }} />
            </g>
          ) : (
            <g transform={`translate(${-(1 - k) * 1100} 0)`}>
              <P c={c} ch={c.cast.baker} x={BX - 60} y={1290 - Math.abs(Math.sin(c.frame / 3)) * 30} o={{ s: 1.35, mood: "happy", mouth: 0.9, hat: "chefhat", rot: 6 }} />
              <Horse x={BX - 40} y={1600} frame={c.frame} run={1 - k * 0.7} s={1.12} />
            </g>
          )}
        </>
      ),
      fx: <Confetti frame={c.frame} x={650} w={1100} y={300} h={1300} n={50} />,
    };
  },
  // The curtain goes, and there is Pip.
  wind: (c) => {
    const w = c.at("took", 1) - 0.05;
    const p = ease(c.t, w, w + 0.6);
    return {
      cam: lerpCam({ x: BX, y: 700, z: 1.15 }, { x: BX + 20, y: 730, z: 1.55 }, ease(c.t, w + 0.3, w + 0.9)),
      shake: c.t > w && p < 1 ? 8 : 0,
      set: (
        <Palace frame={c.frame} curtain={1 - p} blow={ease(c.t, 0, w)}>
          {[
            <g key="p">
              {pip(c, BX + 125, 925, { s: 1.75, flip: true, mood: p > 0.95 ? "shock" : "happy", mouth: p > 0.95 ? 0.15 : 0.9 })}
              <Megaphone x={BX + 60} y={690} s={0.7} flip rot={p > 0.95 ? 22 : 0} />
            </g>,
            king(c, BX - 130, 925, { s: 1.75, mood: "shock", rot: -4 * ease(c.t, 0, w), flip: p < 0.9 }),
          ]}
        </Palace>
      ),
      actors: <Crowd frame={c.frame} jump={0.05} />,
      fx: <Lines frame={c.frame} x={BX} y={700} />,
    };
  },
  // A long stare. Then he cracks.
  laugh: (c) => {
    const l = c.at("laughed", 2.2) - 0.15;
    const on = c.t > l;
    const t = c.t - l;
    return {
      cam: on ? lerpCam({ x: BX, y: 720, z: 1.5 }, { x: BX, y: 690, z: 1.35 }, ease(t, 0, 1.5)) : lerpCam({ x: BX - 20, y: 700, z: 1.7 }, { x: BX - 20, y: 670, z: 2.15 }, ease(c.t, 0, l)),
      shake: on ? 4 : 0,
      set: (
        <Palace frame={c.frame} curtain={0}>
          {[
            null,
            <g key="k">
              {pip(c, BX + 130, 925, { s: 1.75, flip: true, mood: on && t > 0.7 ? "happy" : "shock", sq: on ? 0 : -0.25, rot: on ? 0 : Math.sin(c.frame * 1.4) * 1.6 })}
              {king(c, BX - 130, 925 - (on ? Math.abs(Math.sin(c.frame / 3)) * 46 : 0), { s: 1.75, mood: on ? "happy" : "angry", mouth: on ? 0.95 : 0, rot: on ? -12 + Math.sin(c.frame / 3) * 10 : 5, sq: on ? Math.sin(c.frame / 2) * 0.2 : 0 })}
            </g>,
          ]}
        </Palace>
      ),
      actors: (
        <>
          <Crowd frame={c.frame} jump={on && t > 0.8 ? 0.9 : 0.04} up={on && t > 0.8 ? 0.7 : 0} />
          {on ? [0, 1, 2, 3, 4, 5].map((i) => <Ha key={i} i={i} x={BX + [-250, 60, -90, 240, -230, 130][i]} y={[470, 400, 330, 480, 340, 300][i]} t={t - i * 0.32} />) : null}
        </>
      ),
    };
  },
  // The voice is back, and so is the bill. The baker gallops off.
  horse: (c) => {
    const w = c.at("want", 1.3) - 0.1;
    const on = c.t > w;
    const run = Math.max(0, c.t - w - 0.35);
    return {
      cam: on ? lerpCam({ x: BX, y: 880, z: 1.05 }, { x: BX, y: 930, z: 1.05 }, ease(c.t, w, w + 0.8)) : lerpCam({ x: BX - 60, y: 650, z: 2 }, { x: BX - 60, y: 650, z: 2.2 }, ease(c.t, 0, w)),
      shake: on && c.t < w + 0.7 ? 8 : 0,
      set: (
        <Palace frame={c.frame} curtain={0}>
          {[pip(c, BX + 150, 925, { s: 1.7, mood: "happy", mouth: on ? 0.7 : 0, sq: on ? Math.sin(c.frame / 3) * 0.12 : 0, flip: true }), king(c, BX - 90, 925, { s: 1.85, mood: on ? "angry" : "smug", mouth: on ? 0.95 : 0, rot: on ? 10 : 0 })]}
        </Palace>
      ),
      actors: (
        <>
          {on && run < 1.2 ? <Rings x={BX + 10} y={760} frame={c.frame} s={1.1} /> : null}
          <Crowd frame={c.frame} jump={0.5} dy={-20} />
          <g opacity={on ? 1 : 0} transform={`translate(${run * run * 330} 0)`}>
            <P c={c} ch={c.cast.baker} x={BX - 200} y={1290 - Math.abs(Math.sin(c.frame / 3)) * 26 * (run ? 1 : 0)} o={{ s: 1.35, mood: on ? "shock" : "happy", hat: "chefhat", rot: run ? 10 : 0 }} />
            <Horse x={BX - 180} y={1600} frame={c.frame} run={run ? 1 : 0} s={1.12} />
          </g>
        </>
      ),
    };
  },
};

export const film: Film = {
  shots: film_shots,
  beats: [
    { scene: "bag", word: "king", sound: "pop", volume: 0.6 },
    { scene: "voice", word: "lost", sound: "slideDown", volume: 0.4 },
    { scene: "loud", word: "loudest", sound: "boing", volume: 0.5 },
    { scene: "yell", word: "yelled", sound: "swish", volume: 0.6 },
    { scene: "cheer", word: "whole", sound: "yippee", volume: 0.35 },
    { scene: "gifts", word: "horse", sound: "pop", volume: 0.6 },
    { scene: "gifts", word: "boat", sound: "thud", volume: 0.6 },
    { scene: "wind", word: "took", sound: "whip", volume: 0.7 },
    { scene: "wind", word: "curtain", sound: "recordScratch", volume: 0.4 },
    { scene: "laugh", word: "laughed", sound: "boing", volume: 0.4 },
    { scene: "horse", word: "want", sound: "thud", volume: 0.5 },
  ],
};
