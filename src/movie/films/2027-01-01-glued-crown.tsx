import React from "react";
import { CharacterView, characterHeight } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { GROUND } from "../sets";

// 2027-01-01: Glued Crown. One long palace hall: the throne (left), the big clock and the baker's table with the chef hat (middle), the tall doors (right).
const INK = "#15121c";
const G = GROUND;
const RED = "#e5383b";
const GLUEC = "#ffd43b";
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FONT = "Montserrat";

// ---------- layout ----------
const TX0 = 1000; // the throne starts here
const CLOCKX = 1650;
const TABLEX = 1860;
const DOORX = 2350;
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

// ---------- props ----------
const Crown: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-62,0 L-72,-78 L-34,-40 L0,-92 L34,-40 L72,-78 L62,0 Z" fill="#ffc31f" {...st} strokeWidth={7} />
    <rect x={-64} y={-12} width={128} height={24} rx={6} fill="#f59f00" {...st} strokeWidth={6} />
    <circle cx={0} cy={-2} r={9} fill="#e5383b" stroke={INK} strokeWidth={3} />
    <circle cx={-34} cy={-2} r={7} fill="#4dabf7" stroke={INK} strokeWidth={3} />
    <circle cx={34} cy={-2} r={7} fill="#4dabf7" stroke={INK} strokeWidth={3} />
    {[-72, 0, 72].map((px, i) => <circle key={i} cx={px} cy={i === 1 ? -92 : -78} r={9} fill="#fff8e7" stroke={INK} strokeWidth={4} />)}
  </g>
);
const ChefHat: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-60,0 L-54,-62 Q-104,-80 -84,-130 Q-76,-176 -30,-160 Q0,-206 40,-166 Q92,-170 88,-122 Q112,-78 58,-62 L62,0 Z" fill="#fffdf6" {...st} strokeWidth={7} />
    <rect x={-62} y={-28} width={124} height={28} rx={6} fill="#e9ecef" {...st} strokeWidth={6} />
    <path d="M-30,-60 V-120 M10,-60 V-130 M44,-62 V-112" stroke="#ced4da" strokeWidth={5} strokeLinecap="round" />
  </g>
);
const GluePot: React.FC<{ x: number; y: number; rot?: number; s?: number; spill?: number; frame: number }> = ({ x, y, rot = 0, s = 1, spill = 0, frame }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {spill > 0 ? (
      <g>
        <ellipse cx={-40 - spill * 90} cy={-4} rx={60 + spill * 150} ry={14 + spill * 8} fill={GLUEC} {...st} strokeWidth={5} />
        <path d={`M-60,-50 Q-100,-${20 + spill * 10} -${110 + spill * 30},-8`} fill="none" stroke={GLUEC} strokeWidth={22} strokeLinecap="round" />
      </g>
    ) : null}
    <g transform={`rotate(${rot} 0 0)`}>
      <rect x={-56} y={-130} width={112} height={130} rx={18} fill={GLUEC} {...st} strokeWidth={7} />
      <rect x={-64} y={-150} width={128} height={30} rx={8} fill="#f08c00" {...st} strokeWidth={6} />
      <rect x={-44} y={-100} width={88} height={50} rx={6} fill="#fffdf3" stroke={INK} strokeWidth={4} />
      <text x={0} y={-64} fontSize={34} fontWeight={900} textAnchor="middle" fill={INK} fontFamily={FONT}>GLUE</text>
      <path d={`M0,-2 q${Math.sin(frame / 5) * 4},26 0,50`} stroke={GLUEC} strokeWidth={12} strokeLinecap="round" fill="none" />
    </g>
  </g>
);
const Table: React.FC<{ x: number; hat?: boolean; pot?: boolean; glow?: number; frame: number }> = ({ x, hat = true, pot = true, glow = 0, frame }) => (
  <g transform={`translate(${x} ${G})`}>
    <rect x={-150} y={-330} width={300} height={34} rx={8} fill="#a8682f" {...st} strokeWidth={8} />
    {[-120, 100].map((lx) => <rect key={lx} x={lx} y={-296} width={30} height={296} fill="#8a4b2f" {...st} strokeWidth={7} />)}
    <path d="M-150,-296 H150 L120,-200 H-120 Z" fill="#fff8e7" {...st} strokeWidth={6} opacity={0.0} />
    {hat ? (
      <g>
        {glow > 0 ? <circle cx={0} cy={-430} r={110 + Math.sin(frame / 3) * 8} fill="none" stroke="#fff3bf" strokeWidth={12} opacity={glow} strokeDasharray="22 14" /> : null}
        <ChefHat x={0} y={-330} s={1.05} />
      </g>
    ) : null}
    {pot ? <GluePot x={100} y={-330} s={0.55} frame={frame} /> : null}
  </g>
);
// The throne: layer "back" is drawn before the person in it, layer "front" (seat block, arms, crown) after. Pivot at the left foot when tilted.
const THRONE_CROWN: [number, number] = [212, -430];
const thronePt = (x: number, lift: number, tilt: number, px: number, py: number): [number, number] => {
  const r = (tilt * Math.PI) / 180;
  const ax = px + 150;
  return [x - 150 + ax * Math.cos(r) - py * Math.sin(r), G - lift + ax * Math.sin(r) + py * Math.cos(r)];
};
const Throne: React.FC<{ x: number; lift?: number; tilt?: number; layer: "back" | "front"; crown?: number; cap?: number; frame: number; gluey?: number; glow?: number }> = ({ x, lift = 0, tilt = 0, layer, crown = 1, cap = 0, frame, gluey = 1, glow = 0 }) => (
  <g>
    {layer === "back" ? <ellipse cx={x} cy={G + 6} rx={260 - lift * 0.6} ry={34} fill="#000" opacity={0.28 - lift * 0.001} /> : null}
    <g transform={`translate(${x - 150} ${G - lift}) rotate(${tilt}) translate(150 0)`}>
      {layer === "back" ? (
        <g>
          <path d="M-175,-280 V-760 Q-175,-900 0,-900 Q175,-900 175,-760 V-280 Z" fill="#f2b705" {...st} strokeWidth={9} />
          <path d="M-128,-300 V-750 Q-128,-850 0,-850 Q128,-850 128,-750 V-300 Z" fill="#c1121f" {...st} strokeWidth={7} />
          {[-80, 0, 80].map((bx) => <circle key={bx} cx={bx} cy={-540} r={14} fill="#ffd166" stroke={INK} strokeWidth={4} />)}
          <path d="M-40,-900 L-50,-960 L-20,-930 L0,-990 L20,-930 L50,-960 L40,-900 Z" fill="#ffd166" {...st} strokeWidth={6} />
        </g>
      ) : (
        <g>
          <rect x={-200} y={-300} width={400} height={300} rx={12} fill="#f2b705" {...st} strokeWidth={9} />
          <rect x={-160} y={-250} width={320} height={200} rx={10} fill="#c1121f" {...st} strokeWidth={6} />
          {[-110, 0, 110].map((bx) => <circle key={bx} cx={bx} cy={-150} r={14} fill="#ffd166" stroke={INK} strokeWidth={4} />)}
          <path d="M-200,-300 Q0,-340 200,-300" fill="#c1121f" {...st} strokeWidth={8} />
          <rect x={-255} y={-400} width={85} height={210} rx={18} fill="#f2b705" {...st} strokeWidth={8} />
          <rect x={170} y={-400} width={85} height={210} rx={18} fill="#f2b705" {...st} strokeWidth={8} />
          {gluey > 0 ? <ellipse cx={212} cy={-402} rx={62} ry={14} fill={GLUEC} {...st} strokeWidth={5} /> : null}
          {glow > 0 ? <circle cx={THRONE_CROWN[0]} cy={THRONE_CROWN[1] + 6} r={100 + Math.sin(frame / 3) * 8} fill="none" stroke="#fff3bf" strokeWidth={12} opacity={glow} strokeDasharray="22 14" /> : null}
          {crown > 0 ? <Crown x={THRONE_CROWN[0]} y={THRONE_CROWN[1] + 2} s={0.95} /> : null}
          {cap > 0 ? <text x={THRONE_CROWN[0] - 4} y={THRONE_CROWN[1] + 40} fontSize={250} textAnchor="middle" transform={`rotate(-6 ${THRONE_CROWN[0]} ${THRONE_CROWN[1]})`}>🧢</text> : null}
        </g>
      )}
    </g>
  </g>
);
// Goose facing right, feet at (x,y). The head is at (hx,hy) in the world; open = beak open 0..1.
const Goose: React.FC<{ x: number; y: number; s?: number; flip?: boolean; hx?: number; hy?: number; open?: number; flap?: number; frame: number; dizzy?: boolean }> = ({ x, y, s = 1, flip, hx, hy, open = 0, flap = 0, frame, dizzy }) => {
  const d = flip ? -1 : 1;
  const bx = x + d * 30 * s;
  const by = y - 190 * s;
  const px = hx ?? x + d * 110 * s;
  const py = hy ?? y - 330 * s;
  const ang = Math.atan2(py - by, px - bx);
  const bl = 80 * s;
  const ex = px + Math.cos(ang < -1.2 || ang > 1.2 ? (d > 0 ? 0 : Math.PI) : ang) * bl;
  const dir = ex >= px ? 1 : -1;
  return (
    <g>
      {[-30, 40].map((lx) => <path key={lx} d={`M${x + d * lx * s},${y - 100 * s} V${y} h${28 * s * d}`} stroke="#f08c00" strokeWidth={14 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      <path d={`M${bx},${by} Q${bx + (px - bx) * 0.2 + d * 30 * s},${(by + py) / 2 - 20 * s} ${px},${py}`} fill="none" stroke={INK} strokeWidth={50 * s} strokeLinecap="round" />
      <path d={`M${bx},${by} Q${bx + (px - bx) * 0.2 + d * 30 * s},${(by + py) / 2 - 20 * s} ${px},${py}`} fill="none" stroke="#fff" strokeWidth={38 * s} strokeLinecap="round" />
      <g transform={`translate(${x} ${y - 170 * s}) scale(${d * s} ${s})`}>
        <ellipse cx={0} cy={0} rx={130} ry={88} fill="#fff" {...st} strokeWidth={7} />
        <g transform={`rotate(${-flap * 40} -20 -30)`}><path d="M-40,-20 Q-130,-40 -150,20 Q-110,70 -20,50 Z" fill="#ecebe6" {...st} strokeWidth={6} /></g>
        <path d="M-125,-10 l-40,-20 l8,50 Z" fill="#fff" {...st} strokeWidth={6} />
      </g>
      <circle cx={px} cy={py} r={38 * s} fill="#fff" {...st} strokeWidth={6} />
      <path d={`M${px + dir * 30 * s},${py - 4 * s - open * 16 * s} L${px + dir * (30 + 66) * s},${py + 2 * s - open * 20 * s} L${px + dir * 30 * s},${py + 12 * s - open * 6 * s} Z`} fill="#ff922b" {...st} strokeWidth={5} />
      <path d={`M${px + dir * 30 * s},${py + 12 * s + open * 6 * s} L${px + dir * (30 + 58) * s},${py + 14 * s + open * 18 * s} L${px + dir * 30 * s},${py + 24 * s + open * 6 * s} Z`} fill="#f76707" {...st} strokeWidth={5} />
      <circle cx={px + dir * 8 * s} cy={py - 10 * s} r={7 * s} fill={INK} />
      {dizzy ? (
        <g>{[0, 1, 2].map((k) => <text key={k} x={px + Math.cos(frame / 4 + k * 2.1) * 60 * s} y={py - 56 * s + Math.sin(frame / 4 + k * 2.1) * 14 * s} fontSize={36 * s} textAnchor="middle" fill="#ffd43b" stroke={INK} strokeWidth={3} fontFamily={FONT}>★</text>)}</g>
      ) : null}
    </g>
  );
};
const Urn: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-90,0 Q-140,-130 -70,-240 L-40,-290 H40 L70,-240 Q140,-130 90,0 Z" fill="#4dabf7" {...st} strokeWidth={9} />
    <path d="M-100,-150 Q0,-110 100,-150" fill="none" stroke="#fff8e7" strokeWidth={14} strokeLinecap="round" />
    <path d="M-70,-50 q30,-40 60,0 q30,-40 60,0" fill="none" stroke="#1c7ed6" strokeWidth={10} strokeLinecap="round" />
    <rect x={-60} y={-312} width={120} height={30} rx={8} fill="#1c7ed6" {...st} strokeWidth={7} />
    <path d="M-12,-312 C-50,-420 -90,-380 -70,-470 M12,-312 C30,-420 90,-400 70,-480" fill="none" stroke="#37b24d" strokeWidth={14} strokeLinecap="round" />
  </g>
);
const Armor: React.FC<{ x: number; rot: number }> = ({ x, rot }) => (
  <g transform={`translate(${x} ${G}) rotate(${rot})`}>
    <path d="M-50,0 V-130 H50 V0 Z" fill="#adb5bd" {...st} strokeWidth={7} />
    <path d="M-70,-130 H70 V-330 H-70 Z" fill="#ced4da" {...st} strokeWidth={8} />
    <circle cx={0} cy={-230} r={20} fill="#fa5252" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-390} r={62} fill="#ced4da" {...st} strokeWidth={8} />
    <rect x={-46} y={-410} width={92} height={18} fill={INK} />
    <path d="M0,-450 q-40,-60 0,-90 q40,30 0,90" fill="#fa5252" {...st} strokeWidth={5} />
    <path d="M100,0 V-560" stroke={INK} strokeWidth={12} />
    <path d="M100,-560 l-18,-46 l18,-40 l18,40 Z" fill="#dfe6ee" {...st} strokeWidth={5} />
  </g>
);
const Clock: React.FC<{ x: number; y: number; r: number; min: number }> = ({ x, y, r, min }) => {
  const hr = 9 * 30 + 29.5; // a minute before ten
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 24} fill="#ffd166" {...st} strokeWidth={11} />
      <circle r={r} fill="#fff8e7" {...st} strokeWidth={7} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M0,${-r + 12} v${i % 3 === 0 ? 36 : 20}`} stroke={INK} strokeWidth={i % 3 === 0 ? 11 : 6} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
      <path d={`M0,0 V${-r * 0.5}`} stroke={INK} strokeWidth={16} strokeLinecap="round" transform={`rotate(${hr})`} />
      <path d={`M0,0 V${-r * 0.82}`} stroke={RED} strokeWidth={10} strokeLinecap="round" transform={`rotate(${min})`} />
      <circle r={14} fill={INK} />
    </g>
  );
};

// ---------- the hall ----------
const Hall: React.FC<{ frame: number; open?: number; min?: number; shake?: number; glare?: number }> = ({ frame, open = 0, min = 354, shake = 0, glare = 0 }) => {
  const DW = 460;
  const leaf = (side: -1 | 1) => {
    const w = (DW / 2) * (1 - open * 0.82);
    const x0 = DOORX + side * (DW / 2);
    return (
      <g key={side}>
        <path d={`M${x0},${G} V${G - 930} H${x0 - side * w} V${G} Z`} fill="#8a4b2f" {...st} strokeWidth={9} />
        <path d={`M${x0 - side * 16},${G - 40} V${G - 890} H${x0 - side * (w - 16)} V${G - 40} Z`} fill="#a8682f" stroke={INK} strokeWidth={5} opacity={0.9} />
        <circle cx={x0 - side * (w - 34)} cy={G - 440} r={14} fill="#ffd166" stroke={INK} strokeWidth={4} />
      </g>
    );
  };
  return (
    <g>
      <rect x={-400} y={G - 2100} width={3600} height={2200} fill="#4d78a8" />
      <rect x={-400} y={G - 330} width={3600} height={340} fill="#37587f" />
      <path d={`M-400,${G - 330} H3200`} stroke={INK} strokeWidth={8} />
      {[300, 950, 1950].map((wx) => (
        <g key={wx}>
          <path d={`M${wx - 130},${G - 620} V${G - 1300} Q${wx - 130},${G - 1500} ${wx},${G - 1500} Q${wx + 130},${G - 1500} ${wx + 130},${G - 1300} V${G - 620} Z`} fill="#bfe6ff" {...st} strokeWidth={10} />
          <path d={`M${wx},${G - 1500} V${G - 620} M${wx - 130},${G - 1060} H${wx + 130}`} stroke={INK} strokeWidth={8} />
          <path d={`M${wx - 90},${G - 1180} q40,-60 90,0 q50,-60 90,0`} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.85} />
        </g>
      ))}
      {[620, 1300, 2750].map((px, i) => (
        <g key={px} transform={`translate(${px} ${G - 1030})`}>
          <rect x={-95} y={-130} width={190} height={250} fill="#ffe08a" {...st} strokeWidth={9} />
          <ellipse cx={0} cy={-5} rx={58} ry={70} fill={["#f783ac", "#ffa94d", "#63e6be"][i]} {...st} strokeWidth={6} />
          <circle cx={-20} cy={-18} r={8} fill={INK} />
          <circle cx={20} cy={-18} r={8} fill={INK} />
          <path d="M-22,14 q22,-16 44,0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M-46,-70 L-36,-122 L-10,-96 L0,-130 L10,-96 L36,-122 L46,-70 Z" fill="#ffc31f" {...st} strokeWidth={5} />
        </g>
      ))}
      {[-100, 640, 1400, 2080, 2800].map((cx) => (
        <g key={cx}>
          <rect x={cx - 60} y={G - 1700} width={120} height={1700} fill="#e9dcc4" {...st} strokeWidth={8} />
          <rect x={cx - 86} y={G - 1700} width={172} height={46} fill="#d4c3a0" {...st} strokeWidth={7} />
          <rect x={cx - 86} y={G - 50} width={172} height={50} fill="#d4c3a0" {...st} strokeWidth={7} />
        </g>
      ))}
      {/* the doors */}
      <path d={`M${DOORX - DW / 2 - 24},${G} V${G - 930} Q${DOORX - DW / 2 - 24},${G - 1130} ${DOORX},${G - 1130} Q${DOORX + DW / 2 + 24},${G - 1130} ${DOORX + DW / 2 + 24},${G - 930} V${G} Z`} fill={open > 0 ? "#fff6c9" : "#2b2140"} {...st} strokeWidth={10} />
      {open > 0 ? <path d={`M${DOORX - DW / 2},${G} L${DOORX - 700},${G + 300} H${DOORX + 700} L${DOORX + DW / 2},${G} Z`} fill="#fff6c9" opacity={0.55} /> : null}
      <g transform={`translate(${Math.sin(frame * 2.1) * shake} 0)`}>{leaf(-1)}{leaf(1)}</g>
      {open === 0 ? <rect x={DOORX - DW / 2} y={G - 16} width={DW} height={16} fill="#fff6c9" /> : null}
      <Clock x={CLOCKX} y={G - 1400} r={170} min={min} />
      <rect x={-400} y={G - 30} width={3600} height={700} fill="#d9c9a3" />
      {Array.from({ length: 32 }).map((_, i) => <rect key={i} x={-400 + i * 120} y={G - 30 + (i % 2) * 90} width={120} height={90} fill={i % 4 < 2 ? "#cdb98d" : "#e3d5b3"} opacity={0.8} />)}
      <rect x={-400} y={G - 36} width={3600} height={12} fill="#8a6f3c" />
      <path d={`M-400,${G + 90} H3200`} stroke={INK} strokeWidth={112} />
      <path d={`M-400,${G + 90} H3200`} stroke="#c1121f" strokeWidth={96} />
      <path d={`M-400,${G + 90} H3200`} stroke="#ffd166" strokeWidth={6} strokeDasharray="34 24" transform="translate(0 -30)" />
      {glare > 0 ? <rect x={-400} y={G - 2100} width={3600} height={2300} fill="#fffbe6" opacity={glare} /> : null}
    </g>
  );
};

const clockMin = (c: Ctx) => 354 + 6 * ease(c.t, Math.max(0.2, c.dur - 0.8), c.dur - 0.5);

// ---------- the shots ----------
const shots: Record<string, (c: Ctx) => Shot> = {
  // First frame: Pip bent over the crown, the throne tipped up with it, glue everywhere, one minute to ten.
  glued: (c) => {
    const wob = Math.sin(c.frame / 2.3);
    const tilt = -10 + wob * 3;
    const lift = 34 + wob * 12;
    const tg = c.at("glued", 0.8);
    const tm = c.at("mistake", c.dur - 0.7);
    const [cx, cy] = thronePt(TX0, lift, tilt, THRONE_CROWN[0], THRONE_CROWN[1]);
    const px = 1430 + wob * 6;
    const rot = 20 + wob * 3;
    const [sx, sy] = body(c, "pip", px, G, 1.8, true, rot, 0, 0.45);
    const stretch = 22 + wob * 8;
    return {
      cam: lerpCam({ x: 1400, y: G - 720, z: 1.05 }, { x: 1440, y: G - 700, z: 1.0 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} min={354} />
          <Table x={TABLEX} hat pot={false} frame={c.frame} />
          <Throne x={TX0} lift={lift} tilt={tilt} layer="back" frame={c.frame} crown={0} />
        </>
      ),
      actors: (
        <>
          <Goose x={1560} y={G} s={0.8} hx={1520} hy={G - 290} frame={c.frame} open={0} />
          <GluePot x={1470} y={G + 8} rot={-78} s={1.2} spill={ease(c.t, 0, 1.4)} frame={c.frame} />
          <Arm x1={sx} y1={sy} x2={cx + 30} y2={cy - 6} col={PIPCOL} hand={false} />
          <Arm x1={sx - 16} y1={sy + 26} x2={cx + 52} y2={cy + 14} col={PIPCOL} hand={false} />
          {pip(c, px, G, { s: 1.8, flip: true, rot, mood: "shock", talk: c.t > tm - 0.2 })}
          <Throne x={TX0} lift={lift} tilt={tilt} layer="front" frame={c.frame} crown={0} gluey={1} />
          <path d={`M${cx - 40},${cy + stretch + 6} Q${cx - 50},${cy + stretch / 2} ${cx - 34},${cy} M${cx + 10},${cy + stretch + 8} Q${cx + 6},${cy + stretch / 2} ${cx + 12},${cy} M${cx + 44},${cy + stretch + 6} Q${cx + 52},${cy + stretch / 2} ${cx + 36},${cy}`} stroke={GLUEC} strokeWidth={12} fill="none" strokeLinecap="round" />
          <Crown x={cx} y={cy - 12} s={0.95} rot={tilt} />
          <Hand x={cx + 30} y={cy - 6} col={PIPCOL} />
          <Hand x={cx + 52} y={cy + 14} col={PIPCOL} />
          {c.t > tg ? <Word x={cx + 20} y={cy - 190} text="STUCK!" s={0.75} rot={-8} col="#fff3bf" /> : null}
          {c.t > 0.5 ? sweat(c, px - 30, G - 760) : null}
        </>
      ),
      fx: <Urn x={900} y={G + 240} s={1.5} />,
    };
  },
  // The dark: the baker's hat on the table, the crown by the throne, Pip's brush goes to the wrong one.
  dark: (c) => {
    const td = c.at("dark", c.dur * 0.5);
    const tr = c.at("round", c.dur * 0.78);
    const dark = ease(c.t, td - 0.1, td + 0.4);
    const turn = c.t > td;
    const hop = Math.abs(Math.sin(c.frame / 4)) * 8;
    const px = 1470;
    const rot = turn ? -14 : 12;
    const [sx, sy] = body(c, "pip", px, G, 1.8, turn, rot, 0, 0.36);
    const bx = turn ? px - 230 : px + 230;
    const by = turn ? G - 250 : G - 250;
    const ring = ease(c.t, tr - 0.1, tr + 0.3);
    return {
      cam: lerpCam({ x: 1420, y: G - 560, z: 0.85 }, { x: 1440, y: G - 560, z: 1.0 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} min={354} />
          <Throne x={TX0} layer="back" frame={c.frame} crown={1} />
        </>
      ),
      actors: (
        <>
          <Table x={TABLEX} hat pot={false} glow={ring} frame={c.frame} />
          <Goose x={1720} y={G} s={0.8} hx={1700} hy={G - 300} frame={c.frame} open={0} />
          {pip(c, px, G - hop, { s: 1.8, flip: turn, rot, mood: turn ? "shock" : "smug", talk: true })}
          <Throne x={TX0} layer="front" frame={c.frame} crown={1} glow={ring} />
          <Arm x1={sx} y1={sy} x2={bx} y2={by} col={PIPCOL} />
          <g transform={`translate(${bx} ${by}) rotate(${turn ? -35 : 35})`}>
            <rect x={-10} y={-8} width={86 * (turn ? -1 : 1)} height={16} fill="#8a4b2f" {...st} strokeWidth={4} />
            <ellipse cx={turn ? -98 : 98} cy={0} rx={26} ry={16} fill={GLUEC} {...st} strokeWidth={5} />
          </g>
          {!turn ? <path d={`M${bx + 120},${by - 10} Q${bx + 200},${by - 40} ${TABLEX - 90},${G - 400}`} stroke={GLUEC} strokeWidth={8} fill="none" strokeDasharray="14 14" /> : null}
          {turn ? <Word x={1190} y={G - 700} text="?" s={1.4} rot={-10} col="#fff" /> : null}
          {c.t > tr ? <Word x={1470} y={G - 880} text="ROUND!" s={0.6} rot={6} col="#fff3bf" /> : null}
        </>
      ),
      fx: (
        <>
          <rect x={-400} y={G - 2100} width={3600} height={2400} fill="#0b0a26" opacity={dark * 0.55} />
          <Urn x={1080} y={G + 250} s={1.4} />
        </>
      ),
    };
  },
  // One minute to ten; the clock jumps; the door shakes; huge shadow-feet stomp under it.
  minute: (c) => {
    const step = Math.floor(c.frame / 8) % 2;
    const thump = (c.frame % 16) < 3 ? 1 : 0;
    return {
      cam: lerpCam({ x: 2000, y: G - 820, z: 0.95 }, { x: 2060, y: G - 780, z: 1.08 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} min={clockMin(c)} shake={4 + thump * 5} />
          <Table x={TABLEX} hat pot frame={c.frame} />
        </>
      ),
      actors: (
        <>
          {/* shadow feet stomping in the light under the doors */}
          <g opacity={0.85}>
            <ellipse cx={DOORX - 70 + step * 6} cy={G - 6} rx={70} ry={20} fill={INK} />
            <ellipse cx={DOORX + 70 - step * 6} cy={G - 6} rx={70} ry={20} fill={INK} />
          </g>
          <Word x={DOORX} y={G - 1230} text="STOMP" s={0.9} rot={thump ? 4 : -4} col="#ff8787" />
          {pip(c, 1760, G, { s: 1.7, mood: "shock", rot: -6, flip: false })}
          <Goose x={1980} y={G} s={0.75} hx={2020} hy={G - 270} frame={c.frame} open={0} flip />
          {sweat(c, 1740, G - 720)}
        </>
      ),
      fx: <Urn x={1500} y={G + 260} s={1.5} />,
    };
  },
  // Pip heaves; the throne comes up off the floor.
  pull: (c) => {
    const tl = c.at("throne", c.dur * 0.4);
    const up = ease(c.t, tl, tl + 0.5);
    const lift = up * 120;
    const tilt = -4 * Math.sin(c.frame / 2) * (1 - up) - up * 14;
    const [cx, cy] = thronePt(TX0, lift, tilt, THRONE_CROWN[0], THRONE_CROWN[1]);
    const strain = Math.sin(c.frame * 1.7) * 3;
    const px = 1320 + (1 - up) * 20 + strain;
    const rot = -18 - up * 10;
    const [sx, sy] = body(c, "pip", px, G, 1.8, true, rot, 0, 0.45);
    return {
      cam: lerpCam({ x: 1180, y: G - 560, z: 1.25 }, { x: 1170, y: G - 640, z: 1.12 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} min={357} />
          <Throne x={TX0} lift={lift} tilt={tilt} layer="back" frame={c.frame} crown={0} />
        </>
      ),
      actors: (
        <>
          <Goose x={780} y={G} s={0.85} hx={740} hy={G - 300 - up * 60} frame={c.frame} open={up} flap={up * Math.sin(c.frame)} flip />
          <Arm x1={sx} y1={sy} x2={cx + 36} y2={cy - 2} col={PIPCOL} hand={false} />
          <Arm x1={sx - 14} y1={sy + 26} x2={cx + 58} y2={cy + 14} col={PIPCOL} hand={false} />
          {pip(c, px, G, { s: 1.8, flip: true, rot, mood: "angry", talk: c.t > 0.3 && c.t < tl - 0.3, sq: -0.08 * up })}
          <Throne x={TX0} lift={lift} tilt={tilt} layer="front" frame={c.frame} crown={0} />
          <path d={`M${cx - 30},${cy + 24 + up * 40} V${cy} M${cx + 20},${cy + 30 + up * 50} V${cy}`} stroke={GLUEC} strokeWidth={12} strokeLinecap="round" />
          <Crown x={cx} y={cy - 12} s={0.95} rot={tilt} />
          <Hand x={cx + 36} y={cy - 2} col={PIPCOL} />
          <Hand x={cx + 58} y={cy + 14} col={PIPCOL} />
          <Dust x={TX0 - 100} y={G} frame={c.frame} n={5} r={50} />
          <Dust x={TX0 + 200} y={G} frame={c.frame + 7} n={5} r={50} />
          {up > 0.6 ? <Word x={TX0 + 40} y={G - 1100} text="UP!" s={1.1} rot={-8} /> : null}
          {sweat(c, px - 30, G - 760)}
        </>
      ),
      fx: <Urn x={850} y={G + 260} s={1.5} />,
    };
  },
  // Pip runs backwards down the hall, the throne comes after him, knocking over the knight.
  harder: (c) => {
    const p = ease(c.t, 0.15, c.dur - 0.1);
    const tx = num(TX0, 1370, p);
    const px = tx + 330;
    const lift = 30 + Math.abs(Math.sin(c.frame / 3)) * 24;
    const tilt = -9 - Math.sin(c.frame / 3) * 3;
    const [cx, cy] = thronePt(tx, lift, tilt, THRONE_CROWN[0], THRONE_CROWN[1]);
    const rot = -22;
    const [sx, sy] = body(c, "pip", px, G, 1.8, true, rot, 0, 0.45);
    const hit = ease(c.t, 0.9, 1.35);
    return {
      cam: lerpCam({ x: 1250, y: G - 560, z: 1.05 }, { x: 1620, y: G - 560, z: 1.05 }, p),
      set: (
        <>
          <Hall frame={c.frame} min={358} />
          <Armor x={1230} rot={-hit * 96} />
          <Throne x={tx} lift={lift} tilt={tilt} layer="back" frame={c.frame} crown={0} />
        </>
      ),
      actors: (
        <>
          <Goose x={tx - 330} y={G} s={0.8} hx={tx - 290} hy={G - 290} frame={c.frame} open={0.4} flap={Math.sin(c.frame / 2)} flip />
          <Arm x1={sx} y1={sy} x2={cx + 36} y2={cy - 2} col={PIPCOL} hand={false} />
          <Arm x1={sx - 14} y1={sy + 26} x2={cx + 58} y2={cy + 14} col={PIPCOL} hand={false} />
          {pip(c, px, G, { s: 1.8, flip: true, rot, mood: "angry", step: c.frame / 7, talk: true })}
          <Throne x={tx} lift={lift} tilt={tilt} layer="front" frame={c.frame} crown={0} />
          <path d={`M${cx - 30},${cy + 30} V${cy} M${cx + 20},${cy + 34} V${cy}`} stroke={GLUEC} strokeWidth={12} strokeLinecap="round" />
          <Crown x={cx} y={cy - 12} s={0.95} rot={tilt} />
          <Hand x={cx + 36} y={cy - 2} col={PIPCOL} />
          <Hand x={cx + 58} y={cy + 14} col={PIPCOL} />
          <Dust x={tx - 150} y={G} frame={c.frame} n={5} r={55} />
          {[0, 1, 2].map((k) => <path key={k} d={`M${tx - 330 - k * 50},${G - 420 - k * 150} h-${150 + ((c.frame * 9 + k * 40) % 90)}`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.8} />)}
          {hit > 0.1 && hit < 0.9 ? <Word x={1240} y={G - 800} text="CLANG!" s={0.85} rot={-8} col="#ced4da" /> : null}
          {sweat(c, px - 20, G - 760)}
        </>
      ),
      fx: <Urn x={tx + 700} y={G + 260} s={1.4} />,
    };
  },
  // Four tries at the crown, close up: butter, soap, the goose, and the goose again.
  butter: (c) => {
    const ts = c.at("soap", c.dur * 0.3);
    const tg = c.at("goose", c.dur * 0.6);
    const te = c.at("either", c.dur - 0.5);
    const tx = 1370;
    const [cx, cy] = thronePt(tx, 0, 0, THRONE_CROWN[0], THRONE_CROWN[1]);
    const px = 1712;
    const rub = Math.sin(c.frame * 1.4);
    const phase = c.t < ts ? 0 : c.t < tg ? 1 : c.t < te ? 2 : 3;
    const rot = -8;
    const [sx, sy] = body(c, "pip", px, G, 1.9, true, rot, 0, 0.45);
    const handX = cx + 46 + (phase < 2 ? rub * 22 : 0);
    const handY = cy - 2 + (phase < 2 ? rub * 6 : 0);
    const failT = phase === 0 ? ts - 0.25 : phase === 1 ? tg - 0.25 : phase === 2 ? te - 0.25 : te + 0.2;
    const fail = c.t > failT && c.t < failT + 0.6;
    const gooseHx = phase < 2 ? tx + 110 : phase === 2 ? num(tx + 110, cx - 30, ease(c.t, tg, tg + 0.18)) : num(cx - 30, tx + 110, ease(c.t, te, te + 0.35));
    const gooseHy = phase < 2 ? G - 540 : phase === 2 ? num(G - 540, cy - 25, ease(c.t, tg, tg + 0.18)) : num(cy - 25, G - 540, ease(c.t, te, te + 0.35));
    const bite = phase === 2 ? Math.abs(Math.sin(c.frame * 1.2)) : phase === 3 ? 0 : 0.2;
    return {
      cam: lerpCam({ x: 1600, y: G - 430, z: 1.35 }, { x: 1590, y: G - 450, z: 1.42 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} min={359} />
          <Throne x={tx} layer="back" frame={c.frame} crown={0} />
        </>
      ),
      actors: (
        <>
          <Arm x1={sx} y1={sy} x2={handX} y2={handY} col={PIPCOL} hand={false} />
          <Arm x1={sx - 14} y1={sy + 30} x2={cx + 64} y2={cy + 24} col={PIPCOL} hand={false} />
          {pip(c, px, G, { s: 1.9, flip: true, rot, mood: phase === 3 ? "sad" : "angry", talk: false })}
          <Throne x={tx} layer="front" frame={c.frame} crown={1} gluey={1} />
          <Goose x={tx + 30} y={G - 300} s={0.7} hx={gooseHx} hy={gooseHy} frame={c.frame} open={bite} flap={phase === 3 ? Math.sin(c.frame * 1.6) * 0.8 : 0} dizzy={phase === 3 && c.t > te + 0.3} />
          {phase === 0 ? (
            <g>
              <path d={`M${cx - 70},${cy + 10} q30,-20 70,0 q40,20 80,-4`} stroke="#fff3a6" strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.9} />
              <rect x={handX - 10} y={handY - 44} width={140} height={78} rx={10} fill="#ffe97a" {...st} strokeWidth={6} transform={`rotate(-8 ${handX} ${handY})`} />
            </g>
          ) : null}
          {phase === 1 ? (
            <g>
              <rect x={handX - 10} y={handY - 44} width={130} height={76} rx={16} fill="#ffb3d1" {...st} strokeWidth={6} transform={`rotate(-8 ${handX} ${handY})`} />
              {[0, 1, 2, 3, 4].map((k) => {
                const pp = ((c.frame * 2 + k * 17) % 60) / 60;
                return <circle key={k} cx={cx - 70 + k * 40 + Math.sin(c.frame / 5 + k) * 10} cy={cy - 20 - pp * 200} r={22 + (k % 3) * 8} fill="#e7f5ff" stroke={INK} strokeWidth={4} opacity={0.9 - pp * 0.6} />;
              })}
            </g>
          ) : null}
          <Hand x={handX} y={handY} col={PIPCOL} />
          <Hand x={cx + 64} y={cy + 24} col={PIPCOL} />
          {fail ? <Word x={cx + 20} y={cy - 190} text="✗" s={1.6} rot={-10} col="#fa5252" /> : null}
          {phase === 0 ? <Word x={cx + 60} y={cy - 300} text="BUTTER" s={0.6} rot={-6} col="#fff3a6" /> : null}
          {phase === 1 ? <Word x={cx + 60} y={cy - 300} text="SOAP" s={0.6} rot={6} col="#ffb3d1" /> : null}
          {phase === 2 ? <Word x={cx - 60} y={cy - 300} text="CHOMP" s={0.7} rot={-8} col="#ffd8a8" /> : null}
          {sweat(c, px - 10, G - 780)}
        </>
      ),
      fx: <Urn x={1200} y={G + 270} s={1.4} />,
    };
  },
  // The doors burst open. Pip leaps onto the throne and slaps his cap over the crown.
  doors: (c) => {
    const tf = c.at("flew", 0.6);
    const ts = c.at("sat", c.dur * 0.42);
    const tc = c.at("cap", c.dur * 0.78);
    const open = ease(c.t, tf - 0.05, tf + 0.35);
    const tx = 1370;
    const jump = ease(c.t, ts - 0.55, ts + 0.05);
    const px = num(1712, tx, jump);
    const py = G - 230 * jump - Math.sin(jump * Math.PI) * 200;
    const seated = c.t > ts + 0.05;
    const [cx, cy] = thronePt(tx, 0, 0, THRONE_CROWN[0], THRONE_CROWN[1]);
    const capP = ease(c.t, tc - 0.35, tc);
    const headY = py - characterHeight(c.cast.pip as Character) * 1.8 * 0.98;
    const capX = num(px, cx, capP);
    const capY = num(headY + 60, cy + 30, capP) - Math.sin(capP * Math.PI) * 120;
    const flash = Math.max(0, 0.7 - Math.abs(c.t - tf - 0.1) * 3);
    return {
      cam: c.t < ts - 0.4 ? lerpCam({ x: 2000, y: G - 650, z: 0.95 }, { x: 1990, y: G - 650, z: 0.9 }, ease(c.t, 0, ts - 0.4)) : lerpCam({ x: 1990, y: G - 650, z: 0.9 }, { x: 1520, y: G - 480, z: 1.6 }, ease(c.t, ts - 0.4, ts + 0.5)),
      set: (
        <>
          <Hall frame={c.frame} open={open} min={359.6} glare={flash * 0.5} shake={open < 1 ? 6 * open : 0} />
          <Table x={TABLEX} hat pot frame={c.frame} />
          <Throne x={tx} layer="back" frame={c.frame} crown={0} />
        </>
      ),
      actors: (
        <>
          {seated ? null : <Goose x={1560} y={G} s={0.8} hx={1600} hy={G - 270} frame={c.frame} dizzy />}
          {pip(c, px, py + (seated ? 40 : 0), { s: 1.8, flip: !seated, mood: "shock", rot: seated ? 0 : jump > 0 ? -10 : 0, hat: capP > 0 ? undefined : "🧢", sq: seated ? 0.12 : 0 })}
          <Throne x={tx} layer="front" frame={c.frame} crown={1} cap={capP >= 1 ? 1 : 0} />
          {capP > 0 && capP < 1 ? <text x={capX} y={capY} fontSize={150} textAnchor="middle">🧢</text> : null}
          {open > 0.2 && open < 0.95 ? <Word x={DOORX} y={G - 1250} text="BANG!" s={1.2} rot={5} col="#ffd166" /> : null}
          {seated ? sweat(c, px - 10, G - 800) : null}
        </>
      ),
      fx: <Urn x={1150} y={G + 270} s={1.4} />,
    };
  },
  // The king walks in with the baker's chef hat on his head; the baker peeks round the door with a glue pot.
  walked: (c) => {
    const tc = c.at("chef", c.dur * 0.55);
    const w = ease(c.t, 0, tc + 0.3);
    const kx = num(2330, 2010, w);
    const hatZoom = ease(c.t, tc - 0.3, tc + 0.3);
    const kh = characterHeight(c.cast.king as Character) * 2.1;
    return {
      cam: lerpCam(lerpCam({ x: 1850, y: G - 600, z: 0.95 }, { x: 1900, y: G - 600, z: 1.0 }, ease(c.t, 0, tc - 0.3)), { x: kx, y: G - kh * 0.78, z: 1.7 }, hatZoom),
      set: (
        <>
          <Hall frame={c.frame} open={1} min={360} />
          <Throne x={1370} layer="back" frame={c.frame} crown={0} />
        </>
      ),
      actors: (
        <>
          {pip(c, 1370, G - 190, { s: 1.8, mood: "shock", sq: 0.12, hat: undefined })}
          <Throne x={1370} layer="front" frame={c.frame} crown={1} cap={1} />
          {c.t > tc ? baker(c, 2480, G, { mood: "smug", flip: true, talk: false }) : null}
          {c.t > tc ? <GluePot x={2395} y={G} s={0.55} frame={c.frame} /> : null}
          {king(c, kx, G, { flip: true, mood: "angry", hat: "chefhat", step: w < 1 ? c.frame / 7 : undefined, rot: Math.sin(c.frame / 3) * 1.5 })}
          {hatZoom > 0.4 ? [0, 1, 2].map((k) => <path key={k} d={`M${kx - 50 + k * 50},${G - kh * 0.9} q6,30 0,50`} stroke={GLUEC} strokeWidth={10} strokeLinecap="round" fill="none" />) : null}
        </>
      ),
      fx: null,
    };
  },
  // The king yanks his own hat; it won't come; he leans into Pip's face.
  sticky: (c) => {
    const tg = c.at("glued", c.dur * 0.42);
    const tq = c.at("glue?", c.dur * 0.85);
    const yank = ease(c.t, tg - 0.1, tg + 0.35);
    const lean = ease(c.t, tq - 0.5, tq);
    const kx = num(1880, 1700, lean);
    const kh = characterHeight(c.cast.king as Character) * 2.1;
    const rel = c.t > tg + 0.6 ? 1 : 0;
    const [, ksy] = body(c, "king", kx, G - yank * 40, 2.1, true, 0, 0, 0.42);
    const headY = G - yank * 40 - kh * 0.96;
    return {
      cam: lerpCam({ x: 1700, y: G - 580, z: 0.98 }, { x: 1640, y: G - 580, z: 1.15 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} open={1} min={360} />
          <Throne x={1370} layer="back" frame={c.frame} crown={0} />
        </>
      ),
      actors: (
        <>
          {baker(c, 2190, G, { mood: "smug", flip: true, s: 1.1, rot: Math.sin(c.frame * 1.3) * 6, talk: true })}
          <GluePot x={2100} y={G} s={0.5} frame={c.frame} />
          {pip(c, 1370, G - 190 + Math.sin(c.frame * 2.5) * 3, { s: 1.8, mood: "shock", sq: 0.12 + lean * 0.05, hat: undefined })}
          <Throne x={1370} layer="front" frame={c.frame} crown={1} cap={1} />
          {king(c, kx, G - yank * 40, { flip: true, mood: "angry", hat: "chefhat", talk: c.t < tq + 0.3, sq: yank * 0.3 * (1 - rel) })}
          {/* both hands yank the hat; it does not move, the king does */}
          <Arm x1={kx - 125} y1={ksy + 60} x2={kx - 80} y2={headY - 40 - yank * 10} col={KINGCOL} w={28} />
          <Arm x1={kx + 125} y1={ksy + 60} x2={kx + 80} y2={headY - 40 - yank * 10} col={KINGCOL} w={28} />
          {yank > 0.2 && yank < 0.95 ? <Word x={kx} y={headY - 200} text="TUG!" s={0.8} rot={6} col="#fff" /> : null}
          {sweat(c, 1360, G - 780, 4)}
        </>
      ),
      fx: null,
    };
  },
  // Pip gulps; "only that it works" - and the throne is stuck to him too.
  works: (c) => {
    const tw = c.at("works", c.dur * 0.7);
    const up = ease(c.t, tw, tw + 0.35);
    const gulp = Math.abs(Math.sin(c.frame / 4)) * 0.08 * (c.t < tw ? 1 : 0);
    const tx = 1370;
    const lift = up * 240;
    return {
      cam: lerpCam({ x: 1540, y: G - 500, z: 1.35 }, { x: 1560, y: G - 700, z: 1.0 }, ease(c.t, tw - 0.2, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} open={1} min={360} />
          <Throne x={tx} lift={lift} layer="back" frame={c.frame} crown={0} />
        </>
      ),
      actors: (
        <>
          {king(c, 1790, G, { flip: true, mood: c.t > tw ? "shock" : "angry", hat: "chefhat", talk: false, rot: 4 })}
          {pip(c, tx, G - 190 - lift - up * 30, { s: 1.8, mood: "shock", sq: 0.12 - up * 0.3 + gulp, talk: c.t >= tw - 0.6 && c.t < tw + 0.3, hat: undefined })}
          <Throne x={tx} lift={lift} layer="front" frame={c.frame} crown={1} cap={1} />
          {up > 0.05 ? <path d={`M${tx - 60},${G - lift - 290} q4,${40 + up * 50} -4,${80 + up * 90} M${tx + 50},${G - lift - 290} q-6,${40 + up * 40} 4,${70 + up * 90}`} stroke={GLUEC} strokeWidth={12} strokeLinecap="round" fill="none" /> : null}
          {c.t < tw ? sweat(c, tx - 20, G - 760, 4) : null}
          {up > 0.6 ? <Word x={tx + 200} y={G - 1300} text="STUCK!" s={0.85} rot={-6} col="#fff3bf" /> : null}
        </>
      ),
      fx: null,
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "glued", word: "glued", sound: "boing", volume: 0.6 },
    { scene: "dark", word: "dark", sound: "whoosh", volume: 0.4 },
    { scene: "dark", word: "round", sound: "pop", volume: 0.5 },
    { scene: "minute", word: "minute", sound: "tick", volume: 0.7 },
    { scene: "minute", word: "king", sound: "thud", volume: 0.6 },
    { scene: "pull", word: "pulled", sound: "swish", volume: 0.5 },
    { scene: "pull", word: "throne", sound: "boing", volume: 0.6 },
    { scene: "harder", word: "harder", sound: "whoosh", volume: 0.5 },
    { scene: "harder", word: "followed", sound: "thud", volume: 0.6 },
    { scene: "butter", word: "butter", sound: "slideDown", volume: 0.4 },
    { scene: "butter", word: "soap", sound: "pop", volume: 0.5 },
    { scene: "butter", word: "goose", sound: "thud", volume: 0.5 },
    { scene: "butter", word: "either", sound: "bruh", volume: 0.5 },
    { scene: "doors", word: "flew", sound: "vineBoom", volume: 0.5 },
    { scene: "doors", word: "sat", sound: "boing", volume: 0.5 },
    { scene: "walked", word: "walked", sound: "thud", volume: 0.5 },
    { scene: "walked", word: "chef", sound: "dramaticBoomer", volume: 0.4 },
    { scene: "sticky", word: "glued", sound: "swish", volume: 0.5 },
    { scene: "works", word: "swallowed", sound: "pop", volume: 0.5 },
    { scene: "works", word: "works", sound: "recordScratch", volume: 0.5 },
  ],
};
