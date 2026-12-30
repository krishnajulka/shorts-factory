import React from "react";
import { CharacterView } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Bubble, Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { Cobbles, GROUND, Sky, Skyline } from "../sets";

// 2026-12-30: Love Letter. One busy market: the fountain (left), Pip's crate, the baker's pie bench, the cheese stall (right).
const INK = "#15121c";
const G = GROUND;
const RED = "#e5383b";
const PINK = "#ff8fc0";
const BLUE = "#4dabf7";
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FONT = "Montserrat";

const PX = 860; // Pip's crate
const BX = 1480; // the baker
const BENCH = 1210; // centre of the pie bench
const KX = 1730; // the king's hiding place
const CT = G - 340; // top of the cheese counter
const FX = 430; // the fountain

type PO = WhoOptions & { sq?: number; mouth?: number; tears?: boolean; color?: string };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={o.color ? ({ ...ch, color: o.color } as Character) : ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} tears={o.tears} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} ch={c.cast.pip} x={x} y={y} o={{ hat: "🧢", ...o }} />;
const king = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="king" c={c} ch={c.cast.king} x={x} y={y} o={{ hat: "crown", ...o }} />;
const baker = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="baker" c={c} ch={c.cast.baker} x={x} y={y} o={{ hat: "chefhat", ...o }} />;

// An arm: a thick line from a shoulder to a hand.
const Arm: React.FC<{ x1: number; y1: number; x2: number; y2: number; col: string }> = ({ x1, y1, x2, y2, col }) => (
  <g>
    <path d={`M${x1},${y1} L${x2},${y2}`} stroke={INK} strokeWidth={34} strokeLinecap="round" />
    <path d={`M${x1},${y1} L${x2},${y2}`} stroke={col} strokeWidth={22} strokeLinecap="round" />
    <circle cx={x2} cy={y2} r={18} fill={col} {...st} strokeWidth={5} />
  </g>
);
const PIPCOL = "#69db7c";
const BAKCOL = "#ff922b";

const Heart: React.FC<{ x: number; y: number; s?: number; col?: string; rot?: number }> = ({ x, y, s = 1, col = RED, rot = 0 }) => (
  <path d="M0,-14 C-34,-56 -80,-8 0,50 C80,-8 34,-56 0,-14 Z" fill={col} {...st} strokeWidth={6} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />
);
const hearts = (c: Ctx, x: number, y: number, n = 4, rise = 300) => (
  <g>
    {Array.from({ length: n }).map((_, k) => {
      const p = ((c.frame * 2 + k * 23) % 70) / 70;
      return <Heart key={k} x={x + (k - (n - 1) / 2) * 70 + Math.sin(c.frame / 6 + k) * 18} y={y - p * rise} s={0.5 + (k % 2) * 0.2} col={k % 2 ? PINK : RED} rot={Math.sin(c.frame / 8 + k) * 14} />;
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

// ---------- props ----------
// The letter: pink paper, a red heart seal. x,y = top centre. len = how far it hangs down.
const Letter: React.FC<{ x: number; y: number; len?: number; s?: number; rot?: number; items?: boolean }> = ({ x, y, len = 230, s = 1, rot = 0, items }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M-120,0 H120 V${len} Q60,${len + 26} 0,${len} Q-60,${len - 26} -120,${len} Z`} fill="#ffd1e6" {...st} strokeWidth={7} />
    <rect x={-132} y={-18} width={264} height={30} rx={15} fill="#ffb3d4" {...st} strokeWidth={6} />
    <text x={0} y={52} fontSize={34} fontWeight={900} textAnchor="middle" fill="#7a1f4d" fontFamily={FONT}>DEAR BRENDA,</text>
    {items
      ? [["EGGS", 0], ["MILK", 1], ["CHEESE", 2], ["BREAD", 3], ["BRENDA", 4]].map(([w, i]) => (
          <g key={String(w)} transform={`translate(0 ${96 + Number(i) * 62})`}>
            {Number(i) * 62 + 96 < len - 20 ? (
              <>
                <rect x={-96} y={-26} width={30} height={30} fill="#fff" {...st} strokeWidth={4} />
                <path d="M-90,-10 l8,10 l16,-26" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" />
                <text x={-46} y={0} fontSize={34} fontWeight={800} fill="#7a1f4d" fontFamily={FONT}>{String(w)}</text>
                {w === "BRENDA" ? <Heart x={92} y={-12} s={0.34} /> : null}
              </>
            ) : null}
          </g>
        ))
      : [0, 1, 2].map((k) => <path key={k} d={`M-92,${96 + k * 40} H${80 - k * 30}`} stroke="#c0568b" strokeWidth={7} strokeLinecap="round" />)}
    <g transform="translate(70 18)">
      <circle r={30} fill={RED} {...st} strokeWidth={5} />
      <path d="M0,-6 C-12,-22 -26,-4 0,16 C26,-4 12,-22 0,-6 Z" fill="#ff8f94" />
    </g>
  </g>
);
// A big blue pie on the bench: x,y = plate centre.
const Pie: React.FC<{ x: number; y: number; s?: number; rot?: number; dent?: boolean }> = ({ x, y, s = 1, rot = 0, dent }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={170} ry={26} fill="#eef2f7" {...st} strokeWidth={6} />
    <path d="M-140,-6 Q-150,-150 0,-156 Q150,-150 140,-6 Z" fill={BLUE} {...st} />
    <path d="M-140,-6 Q-146,-36 -130,-50 Q-100,-30 -70,-50 Q-40,-30 -10,-50 Q20,-30 50,-50 Q80,-30 110,-50 Q146,-36 140,-6 Z" fill="#fff" {...st} strokeWidth={5} />
    <circle cx={-50} cy={-110} r={16} fill="#fff" {...st} strokeWidth={4} />
    <circle cx={30} cy={-124} r={16} fill="#fff" {...st} strokeWidth={4} />
    <circle cx={70} cy={-96} r={16} fill="#fff" {...st} strokeWidth={4} />
    <circle cx={0} cy={-148} r={20} fill={RED} {...st} strokeWidth={5} />
    {dent ? <ellipse cx={-30} cy={-90} rx={70} ry={50} fill="#2a85d6" {...st} strokeWidth={5} /> : null}
  </g>
);
// Blue cream on a character's face, attached with the same transform as CharacterView.
const Cream: React.FC<{ x: number; y: number; s: number; flip?: boolean; rot?: number; amt?: number }> = ({ x, y, s, flip, rot = 0, amt = 1 }) =>
  amt <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`}>
      {[[34, -96, 38], [66, -112, 30], [2, -112, 32], [48, -78, 34], [74, -86, 26], [14, -86, 28], [-6, -140, 26], [60, -168, 22]].map(([a, b, r], i) => (
        <circle key={i} cx={a} cy={b} r={Number(r) * amt} fill="#fff" {...st} strokeWidth={4} />
      ))}
      <circle cx={80} cy={-124} r={20 * amt} fill={BLUE} {...st} strokeWidth={4} />
    </g>
  );
// A goose, side view facing right, with an optional pink bow on the neck.
const Goose: React.FC<{ x: number; y: number; s?: number; flip?: boolean; frame: number; bow?: boolean; open?: number; walk?: number; rot?: number }> = ({ x, y, s = 1, flip, frame, bow = true, open = 0, walk = 0, rot = 0 }) => {
  const w = Math.sin(frame / 3) * walk;
  const bx = 120, by = -190, hxx = 176, hyy = -396;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M-30,-60 l${-14 + w * 10},60 h-50 Z`} fill="#ff9d2e" {...st} strokeWidth={5} />
      <path d={`M40,-60 l${-14 - w * 10},60 h-50 Z`} fill="#ff9d2e" {...st} strokeWidth={5} />
      <path d="M-180,-120 Q-250,-200 -210,-250 Q-120,-170 -60,-230 Q120,-290 190,-170 Q150,-80 40,-60 Q-80,-50 -180,-120 Z" fill="#fff" {...st} />
      <path d="M-90,-150 Q-20,-200 70,-150" fill="none" stroke="#c9d3de" strokeWidth={8} strokeLinecap="round" />
      <path d={`M${bx},${by} Q${(bx + hxx) / 2 - 40},${(by + hyy) / 2} ${hxx},${hyy}`} fill="none" stroke={INK} strokeWidth={66} strokeLinecap="round" />
      <path d={`M${bx},${by} Q${(bx + hxx) / 2 - 40},${(by + hyy) / 2} ${hxx},${hyy}`} fill="none" stroke="#fff" strokeWidth={52} strokeLinecap="round" />
      {bow ? (
        <g transform="translate(138 -262)">
          <path d="M0,0 L-52,-34 L-52,34 Z M0,0 L52,-34 L52,34 Z" fill={PINK} {...st} strokeWidth={5} />
          <circle r={14} fill="#ff4f9a" {...st} strokeWidth={4} />
        </g>
      ) : null}
      <ellipse cx={hxx} cy={hyy} rx={50} ry={40} fill="#fff" {...st} />
      <path d={`M${hxx + 32},${hyy - 14 - open * 18} L${hxx + 116},${hyy - 4 - open * 26} L${hxx + 36},${hyy + 2} Z M${hxx + 36},${hyy + 4} L${hxx + 112},${hyy + 8 + open * 26} L${hxx + 30},${hyy + 24 + open * 10} Z`} fill="#ff9d2e" {...st} strokeWidth={5} />
      <circle cx={hxx + 10} cy={hyy - 14} r={8} fill={INK} />
    </g>
  );
};
const Folk: React.FC<{ x: number; y?: number; s?: number; col: string; frame: number; i: number; mouth?: "o" | "smile" | "flat"; arms?: boolean }> = ({ x, y = G, s = 1, col, frame, i, mouth = "smile", arms }) => {
  const bob = Math.abs(Math.sin(frame / 5 + i)) * (arms ? 22 : 6);
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`}>
      {arms ? <path d={`M-48,-90 L-80,${-170 - bob} M48,-90 L80,${-170 - bob}`} stroke={INK} strokeWidth={14} strokeLinecap="round" /> : null}
      <ellipse cx={0} cy={-80} rx={58} ry={82} fill={col} {...st} strokeWidth={6} />
      <circle cx={-20} cy={-104} r={9} fill={INK} />
      <circle cx={20} cy={-104} r={9} fill={INK} />
      {mouth === "o" ? <ellipse cx={0} cy={-64} rx={13} ry={18} fill="#3a0d12" /> : mouth === "flat" ? <path d="M-14,-64 h28" stroke={INK} strokeWidth={6} strokeLinecap="round" /> : <path d="M-18,-70 q18,22 36,0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};
const FOLK_COLS = ["#ffd166", "#4dabf7", "#f783ac", "#63e6be", "#b197fc", "#ffa8a8", "#a9e34b", "#74c0fc"];
const Crowd: React.FC<{ frame: number; from: number; to: number; step?: number; y?: number; s?: number; mouth?: "o" | "smile" | "flat"; arms?: boolean; seed?: number }> = ({ frame, from, to, step = 150, y = G, s = 1, mouth = "smile", arms, seed = 0 }) => (
  <g>
    {Array.from({ length: Math.floor((to - from) / step) + 1 }).map((_, i) => (
      <Folk key={i} x={from + i * step + ((i * 37 + seed) % 40)} y={y} s={s * (0.95 + ((i * 7 + seed) % 5) * 0.04)} col={FOLK_COLS[(i + seed) % FOLK_COLS.length]} frame={frame} i={i + seed} mouth={mouth} arms={arms} />
    ))}
  </g>
);
const StopWatch: React.FC<{ x: number; y: number; r: number; left: number }> = ({ x, y, r, left }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-22} y={-r - 46} width={44} height={40} rx={8} fill="#8d93a6" {...st} strokeWidth={6} />
    <circle r={r + 14} fill="#e63946" {...st} strokeWidth={9} />
    <circle r={r} fill="#fff8e7" {...st} strokeWidth={6} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M0,${-r + 10} v16`} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
    <path d={`M0,0 V${-r * 0.78}`} stroke={RED} strokeWidth={10} strokeLinecap="round" transform={`rotate(${(10 - left) * 36})`} />
    <circle r={12} fill={INK} />
    <text x={0} y={r * 0.62} fontSize={r * 0.62} fontWeight={900} textAnchor="middle" fill={INK} fontFamily={FONT}>{Math.max(0, Math.ceil(left))}</text>
  </g>
);

// ---------- the market ----------
const Facades: React.FC<{ frame: number; mouth?: "o" | "smile" }> = ({ frame, mouth = "smile" }) => {
  const cols = ["#f4b6a1", "#ffe08a", "#a6d8f0", "#c9a0e8", "#9ee0b7", "#ffc9a3"];
  return (
    <g>
      {Array.from({ length: 11 }).map((_, i) => {
        const x = -420 + i * 330;
        const h = 1050 + (i % 3) * 140;
        const col = cols[i % cols.length];
        return (
          <g key={i}>
            <rect x={x} y={G - h - 60} width={316} height={h + 60} fill={col} {...st} strokeWidth={8} />
            <path d={`M${x - 14},${G - h - 60} L${x + 158},${G - h - 190} L${x + 330},${G - h - 60} Z`} fill={i % 2 ? "#b5483a" : "#7a4a8f"} {...st} strokeWidth={8} />
            {[0, 1, 2].map((r) =>
              [0, 1].map((k) => {
                const wx = x + 40 + k * 140;
                const wy = G - h + 20 + r * 250;
                const who = (i * 3 + r * 2 + k) % 3 === 0;
                return (
                  <g key={`${r}${k}`}>
                    <rect x={wx} y={wy} width={110} height={150} rx={10} fill="#ffeab0" {...st} strokeWidth={6} />
                    {who ? <g transform={`translate(${wx + 55} ${wy + 165})`}><Folk x={0} y={0} s={0.62} col={FOLK_COLS[(i + r + k) % 8]} frame={frame} i={i + r + k} mouth={mouth} arms={mouth === "o"} /></g> : null}
                    <rect x={wx - 12} y={wy + 148} width={134} height={22} rx={6} fill="#6d4429" {...st} strokeWidth={5} />
                    <rect x={wx - 26} y={wy} width={22} height={150} fill="#2a9d8f" {...st} strokeWidth={4} />
                    <rect x={wx + 114} y={wy} width={22} height={150} fill="#2a9d8f" {...st} strokeWidth={4} />
                  </g>
                );
              }),
            )}
          </g>
        );
      })}
    </g>
  );
};
const Bunting: React.FC<{ frame: number; y: number }> = ({ frame, y }) => (
  <g>
    {[0, 1].map((row) => (
      <g key={row}>
        <path d={`M-400,${y + row * 120} Q400,${y + 160 + row * 120} 1200,${y + row * 120} Q2000,${y + 160 + row * 120} 2800,${y + row * 120}`} fill="none" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 22 }).map((_, i) => {
          const px = -300 + i * 150;
          const t = ((px + 400) % 1600) / 1600;
          const py = y + row * 120 + Math.sin(t * Math.PI) * 150 * 0.98;
          return <path key={i} d="M-30,0 L30,0 L0,72 Z" fill={["#ff6b6b", "#ffd166", "#4dabf7", "#63e6be", "#f783ac"][(i + row) % 5]} {...st} strokeWidth={4} transform={`translate(${px} ${py}) rotate(${Math.sin(frame / 8 + i) * 7})`} />;
        })}
      </g>
    ))}
  </g>
);
const Banner: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-420,-80 H420 L380,0 L420,80 H-420 L-380,0 Z" fill="#fffaf0" {...st} strokeWidth={9} />
    <text x={0} y={34} fontSize={104} fontWeight={900} textAnchor="middle" fill={RED} fontFamily={FONT}>MARKET DAY</text>
  </g>
);
const BackStall: React.FC<{ x: number; col: string; goods: string; frame: number }> = ({ x, col, goods, frame }) => (
  <g transform={`translate(${x} ${G - 30})`}>
    <rect x={-170} y={-320} width={340} height={320} fill="#a8682f" {...st} strokeWidth={7} />
    <rect x={-190} y={-340} width={380} height={34} rx={8} fill="#fffaf0" {...st} strokeWidth={6} />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-180 + i * 60},-340 h60 l-6,70 q-24,22 -48,0 Z`} fill={i % 2 ? "#fffaf0" : col} {...st} strokeWidth={4} />)}
    <rect x={-14} y={-560} width={28} height={230} fill="#6d4429" {...st} strokeWidth={5} />
    {[0, 1, 2, 3].map((k) => <circle key={k} cx={-110 + k * 74} cy={-366 + Math.sin(frame / 10 + k) * 2} r={30} fill={goods} {...st} strokeWidth={5} />)}
  </g>
);
const Market: React.FC<{ frame: number; mouth?: "o" | "smile"; arms?: boolean }> = ({ frame, mouth = "smile", arms }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Facades frame={frame} mouth={mouth} />
    <Bunting frame={frame} y={G - 1330} />
    <Banner x={1150} y={G - 1010} />
    <Cobbles mood="day" />
    <BackStall x={380} col="#4dabf7" goods="#e63946" frame={frame} />
    <BackStall x={1030} col="#ffd166" goods="#ff922b" frame={frame} />
    <Crowd frame={frame} from={-200} to={2500} step={130} y={G - 10} s={1.1} mouth={mouth} arms={arms} seed={3} />
  </>
);
// Pie bench in front of the baker (a low table with a striped cloth).
const Bench: React.FC = () => (
  <g>
    <rect x={BENCH - 250} y={G - 235} width={500} height={34} rx={8} fill="#fffaf0" {...st} strokeWidth={7} />
    <rect x={BENCH - 226} y={G - 201} width={452} height={201} fill="#d9902f" {...st} strokeWidth={7} />
    {Array.from({ length: 5 }).map((_, i) => <rect key={i} x={BENCH - 226 + i * 90.4} y={G - 201} width={45} height={201} fill="#e8a94a" opacity={0.8} />)}
    <rect x={BENCH + 20} y={G - 380} width={240} height={150} rx={14} fill="#fffaf0" {...st} strokeWidth={6} opacity={0} />
  </g>
);
// The cheese stall: back (awning, shelves of cheese) in the set, the counter in front of the king.
const CheeseBack: React.FC = () => (
  <g>
    <rect x={1600} y={G - 1000} width={900} height={1000} fill="#8a4b2f" {...st} strokeWidth={9} />
    {[0, 1, 2].map((r) => (
      <g key={r}>
        <rect x={1640} y={G - 900 + r * 170} width={820} height={22} fill="#5a3320" {...st} strokeWidth={5} />
        {Array.from({ length: 5 }).map((_, k) => <g key={k} transform={`translate(${1720 + k * 170} ${G - 902 + r * 170})`}><ellipse cx={0} cy={-34} rx={66} ry={36} fill={["#ffd23f", "#ffc933", "#f9b233"][(k + r) % 3]} {...st} strokeWidth={5} /><circle cx={-16} cy={-40} r={8} fill="#e0a800" /><circle cx={20} cy={-30} r={6} fill="#e0a800" /></g>)}
      </g>
    ))}
    <rect x={1580} y={G - 1100} width={940} height={160} rx={16} fill="#fff8e7" {...st} strokeWidth={9} />
    <text x={2050} y={G - 985} fontSize={118} fontWeight={900} textAnchor="middle" fill="#8a4b2f" fontFamily={FONT}>CHEESE</text>
    {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${1580 + i * 105},${G - 960} h105 l-10,70 q-42,24 -84,0 Z`} fill={i % 2 ? "#fffaf0" : "#ffc933"} {...st} strokeWidth={5} />)}
  </g>
);
const CheeseFront: React.FC = () => (
  <g>
    <rect x={1620} y={CT} width={880} height={50} rx={8} fill="#fffaf0" {...st} strokeWidth={7} />
    <rect x={1650} y={CT + 50} width={820} height={400} fill="#c98a4b" {...st} strokeWidth={7} />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={1650 + i * 136.6} y={CT + 50} width={68} height={400} fill="#d99d5c" opacity={0.7} />)}
    {[0, 1, 2].map((k) => <g key={k} transform={`translate(${2150 + k * 120} ${CT})`}><ellipse cx={0} cy={-34} rx={56} ry={32} fill="#ffd23f" {...st} strokeWidth={5} /></g>)}
  </g>
);
const FountainBack: React.FC<{ frame: number; spray?: number }> = ({ frame, spray = 1 }) => (
  <g transform={`translate(${FX} 0)`}>
    <ellipse cx={0} cy={G - 30} rx={330} ry={90} fill="#8fb3c9" {...st} strokeWidth={8} />
    <ellipse cx={0} cy={G - 50} rx={290} ry={70} fill="#7fd0f0" {...st} strokeWidth={6} />
    <rect x={-46} y={G - 560} width={92} height={510} fill="#d8d2c4" {...st} strokeWidth={8} />
    <ellipse cx={0} cy={G - 410} rx={170} ry={40} fill="#d8d2c4" {...st} strokeWidth={8} />
    <ellipse cx={0} cy={G - 418} rx={140} ry={28} fill="#7fd0f0" {...st} strokeWidth={5} />
    <ellipse cx={0} cy={G - 600} rx={90} ry={26} fill="#d8d2c4" {...st} strokeWidth={8} />
    {[-1, 0, 1].map((k) => <path key={k} d={`M0,${G - 626} Q${k * 120 * spray},${G - 860 - Math.sin(frame / 5) * 30} ${k * 250 * spray},${G - 430}`} fill="none" stroke="#bfeaff" strokeWidth={22} strokeLinecap="round" opacity={0.9} />)}
  </g>
);
// Barrels near the lens, so every wide shot has something in front.
const Near: React.FC = () => (
  <g>
    <g transform={`translate(760 ${G + 250})`}>
      <ellipse cx={0} cy={0} rx={130} ry={150} fill="#a8682f" {...st} strokeWidth={8} />
      <path d="M-128,-60 H128 M-130,50 H130" stroke={INK} strokeWidth={9} />
      {[0, 1, 2].map((k) => <circle key={k} cx={-60 + k * 60} cy={-150 - (k % 2) * 16} r={36} fill="#e63946" {...st} strokeWidth={6} />)}
    </g>
    <g transform={`translate(2000 ${G + 260})`}>
      <rect x={-170} y={-120} width={340} height={220} rx={10} fill="#c98a4b" {...st} strokeWidth={8} />
      {[0, 1, 2].map((k) => <circle key={k} cx={-90 + k * 90} cy={-150 - (k % 2) * 14} r={52} fill="#69b84d" {...st} strokeWidth={6} />)}
    </g>
  </g>
);
const Crate: React.FC<{ y?: number }> = ({ y = G - 150 }) => (
  <g>
    <rect x={PX - 190} y={y} width={380} height={G - y + 20} rx={10} fill="#c98a4b" {...st} strokeWidth={8} />
    <path d={`M${PX - 190},${y + 46} H${PX + 190} M${PX - 190},${y + 92} H${PX + 190}`} stroke={INK} strokeWidth={6} opacity={0.5} />
  </g>
);

// Pip holding the letter at his chest, both hands on it. s = Pip's scale.
const pipLetter = (x: number, y: number, s: number, o: { len?: number; items?: boolean; rot?: number; lift?: number } = {}) => {
  const lift = o.lift ?? 0;
  const lx = x + 120 * s;
  const ly = y - 150 * s - lift;
  const w = 120 * s * 0.72;
  return (
    <g key="pl">
      <Arm x1={x + 22 * s} y1={y - 105 * s} x2={lx + w - 10} y2={ly + 60 * s * 0.72} col={PIPCOL} />
      <Letter x={lx} y={ly} len={o.len ?? 190} s={s * 0.72} rot={o.rot ?? 0} items={o.items} />
      <Arm x1={x + 22 * s} y1={y - 105 * s} x2={lx - w + 10} y2={ly + 70 * s * 0.72} col={PIPCOL} />
    </g>
  );
};
const shots: Record<string, (c: Ctx) => Shot> = {
  // First frame: Pip on a crate reading a huge pink letter, the whole market staring, baker swaying over her pie, crown over the cheese stall.
  read: (c) => {
    const tl = c.at("loud", c.dur - 0.6);
    const push = ease(c.t, 0.9, c.dur - 0.2);
    return {
      cam: lerpCam({ x: 1210, y: G - 600, z: 1.0 }, { x: 1060, y: G - 540, z: 1.3 }, push),
      set: (
        <>
          <Market frame={c.frame} mouth="o" />
          <CheeseBack />
          <Crate />
          <Bench />
          <Pie x={BENCH} y={G - 235} s={0.95} />
        </>
      ),
      actors: (
        <>
          {king(c, KX, G - 55, { s: 1.8, mood: "shock", flip: true })}
          <Goose x={1650} y={CT} s={0.5} frame={c.frame} />
          {baker(c, BX, G, { s: 1.9, mood: "shock", flip: true, rot: Math.sin(c.frame / 5) * 6 + 6 })}
          {pip(c, PX, G - 150, { s: 2.0, mood: "happy", talk: true })}
          {pipLetter(PX, G - 150, 2.0, { lift: c.t > tl ? 24 : 0 })}
          {c.t > tl - 0.2 ? [0, 1, 2].map((k) => {
            const p = ((c.t - tl + 0.2) * 1.2 + k * 0.3) % 1;
            return <path key={k} d="M-60,-70 Q0,-110 60,-70" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={1 - p} transform={`translate(${PX + 140 + p * 120} ${G - 150 - 340}) scale(${0.6 + p * 1.6})`} />;
          }) : null}
        </>
      ),
      fx: (
        <>
          <CheeseFront />
          <Near />
        </>
      ),
    };
  },
  // The letter unrolls to the ground: it is a shopping list.
  list: (c) => {
    const ts = c.at("shopping", c.dur * 0.5);
    const len = 190 + ease(c.t, ts - 0.5, ts + 0.5) * 520;
    return {
      cam: lerpCam({ x: 1010, y: G - 300, z: 1.45 }, { x: 1010, y: G - 90, z: 1.4 }, ease(c.t, 0.2, c.dur)),
      set: (
        <>
          <Market frame={c.frame} mouth="smile" />
          <Crate />
        </>
      ),
      actors: (
        <>
          {pip(c, PX, G - 150, { s: 2.0, mood: c.t < ts - 0.4 ? "shock" : "smug", talk: false })}
          {pipLetter(PX, G - 150, 2.0, { len, items: true })}
          {c.t > ts ? sweat(c, PX + 40, G - 700) : null}
          {c.t > ts + 0.2 ? <Bubble x={PX + 420} y={G - 760} p={ease(c.t, ts + 0.2, ts + 0.5)} text="?!" /> : null}
        </>
      ),
      fx: <Near />,
    };
  },
  // "Dear Brenda": the name flies out of Pip's mouth; the crowd gasps, the baker swoons, hearts.
  dear: (c) => {
    const tb = c.at("Brenda", c.dur * 0.3);
    const te = c.at("every", c.dur * 0.7);
    const fly = ease(c.t, tb, tb + 0.9);
    const turn = ease(c.t, tb + 0.2, tb + 1.0);
    return {
      cam: lerpCam({ x: 1120, y: G - 520, z: 1.35 }, { x: 1330, y: G - 500, z: 1.5 }, turn),
      set: (
        <>
          <Market frame={c.frame} mouth={c.t > tb ? "o" : "smile"} arms={c.t > tb + 0.3} />
          <Crate />
          <Bench />
          <Pie x={BENCH} y={G - 235} s={0.95} />
        </>
      ),
      actors: (
        <>
          {pip(c, PX, G - 150, { s: 2.0, mood: "happy", talk: true })}
          {pipLetter(PX, G - 150, 2.0, { items: false })}
          {baker(c, BX, G, { s: 1.9, mood: c.t > tb + 0.7 ? "happy" : "shock", flip: true, rot: 4 + turn * 6 + Math.sin(c.frame / 4) * 3 })}
          {c.t > tb ? (
            <g opacity={1 - Math.max(0, fly - 0.9) * 10}>
              <text x={PX + 160 + fly * 560} y={G - 500 - Math.sin(fly * Math.PI) * 120} fontSize={92} fontWeight={900} fill={PINK} stroke={INK} strokeWidth={8} paintOrder="stroke" fontFamily={FONT} transform={`rotate(${-8 + fly * 10} ${PX + 160 + fly * 560} ${G - 500})`}>BRENDA</text>
            </g>
          ) : null}
          {c.t > te - 0.6 ? hearts(c, BX - 20, G - 700, 4, 320) : null}
        </>
      ),
      fx: <Near />,
    };
  },
  // The market gasps (arms up), the baker keels over and her face lands in the pie.
  faint: (c) => {
    const tg = c.at("gasped", 0.8);
    const tf = c.at("fainted", c.dur * 0.6);
    const tp = c.at("pie", c.dur - 0.5);
    const fall = ease(c.t, tf - 0.1, tf + 0.5);
    const splat = ease(c.t, tf + 0.35, tf + 0.6);
    const rot = fall * 40;
    const bx = BX - fall * 0;
    return {
      cam: lerpCam({ x: 1250, y: G - 520, z: 1.1 }, { x: 1250, y: G - 380, z: 1.3 }, ease(c.t, tf - 0.2, tf + 0.6)),
      shake: splat > 0.2 && splat < 0.9 ? 8 : 0,
      set: (
        <>
          <Market frame={c.frame} mouth={c.t > tg - 0.1 ? "o" : "smile"} arms={c.t > tg} />
          <Crate />
          <Bench />
          <Pie x={BENCH} y={G - 235} s={0.95} />
        </>
      ),
      actors: (
        <>
          {pip(c, 800, G, { s: 1.7, mood: "shock", flip: false })}
          {baker(c, bx, G, { s: 1.9, mood: c.t > tf ? "shock" : "happy", flip: true, rot })}
          {splat > 0 ? <Cream x={bx} y={G} s={1.9} flip rot={rot} amt={splat} /> : null}
          {splat > 0 ? (
            <g>
              {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={BENCH - 100 - k * 14 + Math.sin(k * 2) * 30} cy={G - 420 - splat * (90 + k * 26) + (1 - splat) * 100} r={26 - k * 2} fill="#fff" {...st} strokeWidth={4} opacity={Math.max(0, 1.1 - (c.t - tp) * 0.6)} />)}
            </g>
          ) : null}
          {sweat(c, 800, G - 520)}
        </>
      ),
      fx: <Near />,
    };
  },
  // A man in the crowd points at the baker and yells; everyone turns.
  yell: (c) => {
    const tb = c.at("baker", c.dur * 0.4);
    const jump = Math.abs(Math.sin(Math.max(0, c.t - tb + 0.1) * 6)) * 40 * (c.t > tb - 0.1 ? 1 : 0);
    return {
      cam: lerpCam({ x: 1180, y: G - 470, z: 1.1 }, { x: 1170, y: G - 440, z: 1.25 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Market frame={c.frame} mouth="o" arms />
          <Crate />
          <Bench />
          <Pie x={BENCH} y={G - 235} s={0.95} dent />
        </>
      ),
      actors: (
        <>
          {pip(c, 680, G, { s: 1.7, mood: "shock", flip: false })}
          <g transform={`translate(930 ${G - jump}) scale(1.9)`}>
            <ellipse cx={0} cy={-80} rx={58} ry={82} fill="#4dabf7" {...st} strokeWidth={6} />
            <path d="M-48,-90 L-70,-170 M48,-90 L150,-150" stroke={INK} strokeWidth={14} strokeLinecap="round" />
            <circle cx={150} cy={-150} r={14} fill="#4dabf7" {...st} strokeWidth={4} />
            <circle cx={-20} cy={-104} r={9} fill={INK} />
            <circle cx={20} cy={-104} r={9} fill={INK} />
            <ellipse cx={0} cy={-60} rx={18} ry={24} fill="#3a0d12" />
            <path d="M-50,-140 q50,-50 100,0 z" fill="#8d6e63" {...st} strokeWidth={5} />
          </g>
          {c.t > tb - 0.1 ? <Bubble x={930} y={G - 760} p={ease(c.t, tb - 0.1, tb + 0.2)} text="!!" /> : null}
          {baker(c, BX, G, { s: 1.9, mood: "shock", flip: true, rot: 40 })}
          <Cream x={BX} y={G} s={1.9} flip rot={40} amt={1} />
          {hearts(c, BX - 240, G - 520, 3, 220)}
        </>
      ),
      fx: <Near />,
    };
  },
  // The king dashes along behind the cheese counter (only his crown shows), then peeks over it.
  hide: (c) => {
    const ta = c.at("arrived", c.dur * 0.3);
    const th = c.at("hiding", c.dur * 0.6);
    const run = ease(c.t, 0.1, ta + 0.5);
    const kx = 2380 - run * (2380 - KX);
    const peek = ease(c.t, th - 0.3, th + 0.3);
    return {
      cam: lerpCam({ x: 1850, y: G - 520, z: 1.2 }, { x: 1790, y: G - 560, z: 1.5 }, ease(c.t, 0.2, c.dur - 0.2)),
      set: (
        <>
          <Market frame={c.frame} mouth="smile" />
          <CheeseBack />
        </>
      ),
      actors: (
        <>
          {king(c, kx, G - 25 - peek * 40, { s: 1.8, mood: peek > 0.5 ? "shock" : "angry", flip: true, step: run < 1 ? c.frame / 3 : undefined, rot: run < 1 ? -4 : 0 })}
          <Goose x={2040} y={CT} s={0.55} frame={c.frame} flip={true} walk={0} />
          {peek > 0.5 ? sweat(c, KX, G - 520) : null}
        </>
      ),
      fx: (
        <>
          <CheeseFront />
          <Near />
        </>
      ),
    };
  },
  // Ten-second stopwatch over Pip's head; he leaps onto the crate and shouts.
  shout: (c) => {
    const ts = c.at("shouted", c.dur * 0.5);
    const left = Math.max(0, 10 - ease(c.t, 0.2, ts + 0.9) * 8.5);
    const jump = Math.sin(Math.min(1, ease(c.t, ts - 0.2, ts + 0.5)) * Math.PI) * 90;
    return {
      cam: lerpCam({ x: 1130, y: G - 760, z: 1.1 }, { x: 1060, y: G - 700, z: 1.25 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Market frame={c.frame} mouth="smile" />
          <CheeseBack />
          <Crate />
          <Bench />
          <Pie x={BENCH} y={G - 235} s={0.95} dent />
        </>
      ),
      actors: (
        <>
          <StopWatch x={PX + 360} y={G - 1260} r={150} left={left} />
          {king(c, KX, G - 70, { s: 1.8, mood: "shock", flip: true })}
          {baker(c, BX, G, { s: 1.9, mood: "shock", flip: true, rot: 40 })}
          <Cream x={BX} y={G} s={1.9} flip rot={40} amt={1} />
          {pip(c, PX, G - 150 - jump, { s: 2.0, mood: "angry", talk: c.t > ts - 0.2 })}
          <Arm x1={PX + 44} y1={G - 150 - jump - 210} x2={PX + 270} y2={G - 150 - jump - 400 - Math.sin(c.frame / 2) * 10} col={PIPCOL} />
          {c.t > ts ? <Bubble x={PX + 330} y={G - 880} p={ease(c.t, ts, ts + 0.25)} text="MINE!" /> : null}
          {sweat(c, PX, G - 800)}
        </>
      ),
      fx: (
        <>
          <CheeseFront />
          <Near />
        </>
      ),
    };
  },
  // The baker sits up out of the pie, blue to the ears, and opens her arms to Pip.
  woke: (c) => {
    const tw = c.at("woke", 0.8);
    const sit = ease(c.t, tw - 0.2, tw + 0.5);
    const rot = 40 * (1 - sit);
    const tl = c.at("love", c.dur * 0.6);
    const open = ease(c.t, tl - 0.4, tl);
    return {
      cam: lerpCam({ x: 1230, y: G - 480, z: 1.2 }, { x: 1250, y: G - 450, z: 1.4 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Market frame={c.frame} mouth="smile" />
          <Crate />
          <Bench />
          <Pie x={BENCH} y={G - 235} s={0.95} dent />
        </>
      ),
      actors: (
        <>
          {pip(c, 880, G, { s: 1.7, mood: "shock", flip: false, rot: -open * 6 })}
          {sweat(c, 880, G - 500)}
          {baker(c, BX, G, { s: 1.9, mood: c.t > tw ? "happy" : "shock", flip: true, rot, talk: c.t > tl - 0.4 })}
          <Cream x={BX} y={G} s={1.9} flip rot={rot} amt={1} />
          {open > 0 ? <Arm x1={BX - 22 * 1.9} y1={G - 105 * 1.9} x2={BX - 22 * 1.9 - 260 * open} y2={G - 105 * 1.9 + 70 * open} col={BAKCOL} /> : null}
          {open > 0 ? <Arm x1={BX - 22 * 1.9} y1={G - 105 * 1.9} x2={BX - 22 * 1.9 - 210 * open} y2={G - 105 * 1.9 + 110 * open} col={BAKCOL} /> : null}
          {c.t > tl - 0.3 ? hearts(c, BX - 40, G - 640, 5, 380) : null}
        </>
      ),
      fx: <Near />,
    };
  },
  // Pip runs round the fountain, the baker after him with a rolling pin.
  chase: (c) => {
    const spd = 0.19;
    const a0 = 0.5 + c.frame * spd * 0.3;
    const R = 400;
    const mk = (a: number) => {
      const d = Math.sin(a);
      return { x: FX + R * Math.cos(a), d, y: G + d * 55, s: 1.75 + d * 0.28, flip: Math.sin(a) > 0 };
    };
    const pp = mk(a0);
    const bp = mk(a0 - 1.6);
    const pipBehind = pp.d < 0;
    const bakBehind = bp.d < 0;
    const draw = (behind: boolean) => (
      <>
        {behind === pipBehind ? pip(c, pp.x, pp.y, { s: pp.s, mood: "shock", flip: pp.flip, step: c.frame / 3, talk: false }) : null}
        {behind === bakBehind ? baker(c, bp.x, bp.y, { s: bp.s, mood: "angry", flip: bp.flip, step: c.frame / 3.1, talk: true }) : null}
        {behind === bakBehind ? (
          <g transform={`translate(${bp.x + (bp.flip ? -1 : 1) * 60 * bp.s} ${bp.y - 330 * bp.s * 0.62}) rotate(${Math.sin(c.frame / 2.2) * 24 + (bp.flip ? -20 : 20)})`}>
            <path d={`M0,0 V${-190 * bp.s * 0.7}`} stroke={INK} strokeWidth={34} strokeLinecap="round" />
            <path d={`M0,0 V${-190 * bp.s * 0.7}`} stroke="#ff7a00" strokeWidth={22} strokeLinecap="round" />
            <circle cx={0} cy={0} r={15} fill="#ff7a00" {...st} strokeWidth={5} />
            <circle cx={0} cy={-190 * bp.s * 0.7} r={15} fill="#ff7a00" {...st} strokeWidth={5} />
          </g>
        ) : null}
      </>
    );
    return {
      cam: lerpCam({ x: 600, y: G - 500, z: 1.0 }, { x: 520, y: G - 520, z: 1.06 }, ease(c.t, 0, c.dur)),
      shake: 2,
      set: (
        <>
          <Market frame={c.frame} mouth="smile" arms />
          {draw(true)}
          <FountainBack frame={c.frame} />
        </>
      ),
      actors: draw(false),
      fx: <Near />,
    };
  },
  // The king steps out from behind the stall; the goose waddles to him.
  king: (c) => {
    const tk = c.at("stepped", 0.6);
    const tg = c.at("goose", c.dur - 0.6);
    const step = ease(c.t, tk - 0.2, tk + 0.9);
    const kx = KX - step * 280;
    const gx = 1800 - ease(c.t, tg - 0.8, tg) * 330;
    const cool = ease(c.t, tg - 0.2, tg + 0.4);
    return {
      cam: lerpCam({ x: 1300, y: G - 540, z: 0.98 }, { x: 1360, y: G - 520, z: 1.12 }, ease(c.t, 0.5, c.dur - 0.2)),
      set: (
        <>
          <Market frame={c.frame} mouth="o" arms />
          <CheeseBack />
          <Crate />
          <Bench />
          <Pie x={BENCH} y={G - 235} s={0.95} dent />
        </>
      ),
      actors: (
        <>
          {pip(c, 820, G, { s: 1.8, mood: "shock", flip: false, rot: -8 })}
          {baker(c, 1150, G, { s: 1.9, mood: cool > 0.5 ? "shock" : "angry", flip: false, rot: -cool * 4 })}
          <Cream x={1150} y={G} s={1.9} amt={1} />
          <g transform={`translate(${1150 + 120} ${G - 560 + cool * 90}) rotate(${-60 + cool * 40})`}>
            <path d="M0,0 V-210" stroke={INK} strokeWidth={34} strokeLinecap="round" />
            <path d="M0,0 V-210" stroke="#ff7a00" strokeWidth={22} strokeLinecap="round" />
          </g>
          {king(c, kx, G - 25 + step * 25, { s: 1.9, mood: c.t > tg - 0.4 ? "smug" : "angry", flip: true, step: step > 0 && step < 1 ? c.frame / 3 : undefined, talk: c.t > tk + 0.7 })}
          <Goose x={gx} y={G + 10} s={0.62} frame={c.frame} flip walk={ease(c.t, tg - 0.8, tg) > 0 && ease(c.t, tg - 0.8, tg) < 1 ? 1 : 0} />
          {c.t > tg ? hearts(c, gx - 40, G - 400, 3, 200) : null}
          {sweat(c, 820, G - 560)}
        </>
      ),
      fx: (
        <>
          <CheeseFront />
          <Near />
        </>
      ),
    };
  },
  // The goose honks; the baker slams the pie into Pip's face anyway.
  honk: (c) => {
    const th = c.at("honked", 0.7);
    const tp = c.at("pie", c.dur - 0.8);
    const throwP = ease(c.t, tp - 0.4, tp + 0.05);
    const hit = ease(c.t, tp + 0.05, tp + 0.2);
    const drip = ease(c.t, tp + 0.2, tp + 1.2);
    const px = 980;
    const bx = 1500;
    return {
      cam: lerpCam({ x: 1240, y: G - 480, z: 1.1 }, { x: 1250, y: G - 450, z: 1.3 }, ease(c.t, 0, c.dur)),
      shake: hit > 0.5 && c.t < tp + 0.5 ? 10 : 0,
      set: (
        <>
          <Market frame={c.frame} mouth="smile" arms />
          <Crate />
        </>
      ),
      actors: (
        <>
          {king(c, 1760, G - 25, { s: 1.5, mood: "happy", flip: true, rot: Math.sin(c.frame / 2.4) * 4 })}
          <Goose x={1220} y={G + 6} s={0.6} frame={c.frame} flip open={c.t > th - 0.1 && c.t < th + 0.5 ? 1 : 0} />
          {c.t > th - 0.1 ? <Bubble x={1290} y={G - 520} p={ease(c.t, th - 0.1, th + 0.2)} text="HONK" /> : null}
          {pip(c, px, G, { s: 1.9, mood: hit > 0.3 ? "shock" : "happy", rot: -hit * 10, sq: -hit * 0.2 })}
          {baker(c, bx, G, { s: 1.9, mood: "angry", flip: true, rot: -throwP * 8 + 4 })}
          {c.t < tp + 0.05 ? <Pie x={bx - 130 - throwP * (bx - 130 - (px + 60))} y={G - 330 - Math.sin(throwP * Math.PI) * 70 + throwP * 90} s={0.62} rot={-throwP * 500} /> : null}
          {hit > 0 ? <Cream x={px} y={G} s={1.9} amt={0.4 + hit * 0.8 + drip * 0.2} /> : null}
          {hit > 0.1 ? [0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={px + 80 + Math.cos(k * 1.1) * (140 + hit * 120) * (k % 2 ? 1 : -0.6)} cy={G - 330 - Math.sin(k * 1.7) * 120 + drip * (60 + k * 24)} r={22 + (k % 3) * 8} fill="#fff" {...st} strokeWidth={4} opacity={Math.max(0, 1 - drip * 0.5)} />) : null}
          {hit > 0.1 ? <Bubble x={px + 40} y={G - 780} p={ease(c.t, tp + 0.15, tp + 0.4)} text="SPLAT" /> : null}
        </>
      ),
      fx: <Near />,
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "read", word: "loud", sound: "swish", volume: 0.5 },
    { scene: "list", word: "shopping", sound: "whoosh", volume: 0.5 },
    { scene: "dear", word: "Brenda", sound: "pop", volume: 0.6 },
    { scene: "faint", word: "gasped", sound: "animeWow", volume: 0.4 },
    { scene: "faint", word: "fainted", sound: "thud", volume: 0.7 },
    { scene: "faint", word: "pie", sound: "spongebobFail", volume: 0.5 },
    { scene: "yell", word: "yelled", sound: "whip", volume: 0.5 },
    { scene: "hide", word: "arrived", sound: "boing", volume: 0.5 },
    { scene: "shout", word: "seconds", sound: "tick", volume: 0.6 },
    { scene: "shout", word: "shouted", sound: "vineBoom", volume: 0.5 },
    { scene: "woke", word: "woke", sound: "sparkle", volume: 0.5 },
    { scene: "chase", word: "chased", sound: "whoosh", volume: 0.5 },
    { scene: "king", word: "stepped", sound: "dramaticBoomer", volume: 0.4 },
    { scene: "honk", word: "honked", sound: "boing", volume: 0.6 },
    { scene: "honk", word: "pie", sound: "thud", volume: 0.8 },
  ],
};
