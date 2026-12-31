import React from "react";
import { CharacterView } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Bubble, Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { Cobbles, GROUND, Sky, Skyline } from "../sets";

// 2026-12-31: Goat Prize. Market street with the palace clock tower, the palace steps, the throne room (dais, throne, bell).
const INK = "#15121c";
const G = GROUND;
const RED = "#e5383b";
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FONT = "Montserrat";
type PO = WhoOptions & { sq?: number; mouth?: number; tears?: boolean; color?: string };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={o.color ? ({ ...ch, color: o.color } as Character) : ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} tears={o.tears} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} ch={c.cast.pip} x={x} y={y} o={{ ...o }} />;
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

const sweat = (c: Ctx, x: number, y: number) => (
  <g>
    {[0, 1, 2].map((k) => {
      const p = ((c.frame + k * 9) % 27) / 27;
      return <path key={k} d="M0,-18 C9,-4 13,3 13,9 A13,13 0 1 1 -13,9 C-13,3 -9,-4 0,-18 Z" fill="#7fd3ff" stroke={INK} strokeWidth={3} transform={`translate(${x + (k - 1) * 70} ${y + p * 90})`} opacity={1 - p * 0.7} />;
    })}
  </g>
);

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

// ---------- numbers ----------
const DAIS = G - 130; // top of the throne-room dais (x >= 1250)
const DX = 1250; // left edge of the dais
const SEAT = DAIS - 150; // top of the throne seat
const CLX = 1560; // clock tower x in the street
const surf = (x: number) => G - Math.max(0, Math.min(480, (x - 500) * 0.4)); // the palace ramp

const num = (a: number, b: number, p: number) => a + (b - a) * p;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ---------- props ----------
// A goat, side view facing right, feet at (0,0). chew 0..1 works the jaw; sit folds the back legs; `mouth` is drawn at its lips.
const GOATC = "#f3ecd8";
const Goat: React.FC<{ x: number; y: number; s?: number; flip?: boolean; frame: number; chew?: number; sit?: boolean; rot?: number; walk?: number; mouth?: React.ReactNode; tag?: boolean; head?: number; wide?: boolean }> = ({ x, y, s = 1.1, flip, frame, chew = 0, sit, rot = 0, walk = 0, mouth, tag = true, head = 0, wide }) => {
  const jaw = Math.abs(Math.sin(frame / 2.2)) * chew * 16;
  const w = Math.sin(frame / 3) * walk;
  const lift = sit ? 40 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      {sit ? (
        <>
          <ellipse cx={-80} cy={-52} rx={104} ry={56} fill={GOATC} {...st} strokeWidth={6} />
          {[100, 150].map((lx) => <path key={lx} d={`M${lx - 14},-110 h28 v110 h-28 Z`} fill={GOATC} {...st} strokeWidth={5} />)}
        </>
      ) : (
        [-125, -80, 85, 128].map((lx, i) => (
          <g key={lx} transform={`translate(${lx} 0) rotate(${(i % 2 ? w : -w) * 14} 0 -80)`}>
            <path d="M-14,-80 h28 v70 h-28 Z" fill={GOATC} {...st} strokeWidth={5} />
            <path d="M-17,-14 h34 v14 h-34 Z" fill="#3b2d2a" {...st} strokeWidth={4} />
          </g>
        ))
      )}
      <path d="M-170,-190 Q-200,-210 -186,-236 Q-160,-214 -150,-196 Z" fill={GOATC} {...st} strokeWidth={5} transform={`translate(0 ${lift})`} />
      <ellipse cx={-5} cy={-150 + lift} rx={176} ry={86} fill={GOATC} {...st} />
      <path d={`M-100,${-170 + lift} Q-30,${-210 + lift} 50,${-176 + lift}`} fill="none" stroke="#d6cbb0" strokeWidth={9} strokeLinecap="round" />
      <path d={`M118,${-190 + lift} L190,-290`} stroke={INK} strokeWidth={100} strokeLinecap="round" />
      <path d={`M118,${-190 + lift} L190,-290`} stroke={GOATC} strokeWidth={86} strokeLinecap="round" />
      <g transform={`translate(214 -304) rotate(${head})`}>
        <path d="M-6,-42 Q-26,-130 -78,-124 Q-52,-92 -50,-40 Z" fill="#e1d2a8" {...st} strokeWidth={6} />
        <path d="M20,-46 Q16,-140 -22,-150 Q-14,-100 -2,-44 Z" fill="#e1d2a8" {...st} strokeWidth={6} />
        <ellipse cx={-30} cy={-6} rx={44} ry={19} fill="#e8dcc0" {...st} strokeWidth={5} transform="rotate(28 -30 -6)" />
        <ellipse cx={0} cy={0} rx={66} ry={54} fill={GOATC} {...st} />
        <path d={`M38,${34 + jaw * 0.2} Q92,${44 + jaw} 96,${52 + jaw} Q60,${70 + jaw} 20,${56 + jaw * 0.5} Z`} fill="#e8dcc0" {...st} strokeWidth={5} />
        <ellipse cx={58} cy={10} rx={46} ry={32} fill="#e8dcc0" {...st} strokeWidth={5} />
        <circle cx={92} cy={2} r={7} fill={INK} />
        <path d={`M22,${36} Q66,${34 + jaw * 0.6} 100,${32 + jaw * 0.9}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={14} cy={-14} r={wide ? 17 : 14} fill="#fff" {...st} strokeWidth={4} />
        <circle cx={19} cy={-12} r={wide ? 5 : 8} fill={INK} />
        {wide ? null : <path d="M-6,-30 L34,-24" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
        <path d={`M44,${52 + jaw} L52,${100 + jaw} L70,${54 + jaw} Z`} fill="#f0e6c8" {...st} strokeWidth={5} />
        <g transform={`translate(88 ${36 + jaw * 0.8}) scale(${flip ? -1 : 1} 1)`}>{mouth}</g>
      </g>
      {tag ? (
        <g transform={`translate(150 -214) scale(${flip ? -1 : 1} 1) rotate(${Math.sin(frame / 7) * 6})`}>
          <path d="M0,0 q10,40 0,70" fill="none" stroke="#b8860b" strokeWidth={6} />
          <rect x={-72} y={60} width={150} height={66} rx={10} fill={RED} {...st} strokeWidth={6} />
          <text x={3} y={108} fontSize={44} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily={FONT}>PRIZE</text>
        </g>
      ) : null}
    </g>
  );
};
// Pip's mailbag: a brown satchel. x,y = centre.
const Bag: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-80} y={-55} width={160} height={120} rx={14} fill="#b9772f" {...st} strokeWidth={7} />
    <path d="M-80,-55 H80 L60,-8 H-60 Z" fill="#cf8f45" {...st} strokeWidth={6} />
    <circle cx={0} cy={-6} r={11} fill="#ffd166" {...st} strokeWidth={4} />
    <text x={0} y={46} fontSize={34} fontWeight={900} textAnchor="middle" fill="#fff8e7" fontFamily={FONT}>POST</text>
  </g>
);
const Envelope: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-44} y={-30} width={88} height={60} rx={5} fill="#fff" {...st} strokeWidth={5} />
    <path d="M-44,-30 L0,6 L44,-30" fill="none" stroke={INK} strokeWidth={5} />
    <rect x={20} y={-24} width={18} height={18} fill={RED} />
  </g>
);
const Boot: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-26,-70 H20 V-26 Q70,-24 74,0 H-34 Z" fill="#7a4a24" {...st} strokeWidth={6} />
    <rect x={-36} y={-6} width={110} height={14} fill="#2b1d12" />
  </g>
);
const Cap: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <text x={x} y={y} fontSize={96 * s} textAnchor="middle" transform={`rotate(${rot} ${x} ${y})`}>🧢</text>
);
const Rope: React.FC<{ x1: number; y1: number; x2: number; y2: number; sag?: number }> = ({ x1, y1, x2, y2, sag = 0 }) => (
  <g>
    <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + sag} ${x2},${y2}`} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
    <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + sag} ${x2},${y2}`} fill="none" stroke="#d9b36c" strokeWidth={9} strokeLinecap="round" />
  </g>
);
const Confetti: React.FC<{ frame: number; x0: number; x1: number; y0: number; h?: number; n?: number }> = ({ frame, x0, x1, y0, h = 1500, n = 26 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((frame * (3 + (i % 3)) + i * 61) % h) / h;
      const px = x0 + ((i * 97) % 1000) / 1000 * (x1 - x0) + Math.sin(frame / 9 + i) * 40;
      return <rect key={i} x={-9} y={-5} width={18} height={10} fill={["#ff6b6b", "#ffd166", "#4dabf7", "#63e6be", "#f783ac"][i % 5]} transform={`translate(${px} ${y0 + p * h}) rotate(${frame * 6 + i * 40})`} />;
    })}
  </g>
);
// A round clock face: minute hand and hour hand shown for `m` minutes before twelve.
const Clock: React.FC<{ x: number; y: number; r: number; m: number; jitter?: number }> = ({ x, y, r, m, jitter = 0 }) => {
  const min = ((60 - m) % 60) * 6 + jitter;
  const hr = (11 + (60 - m) / 60) * 30;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 22} fill="#ffd166" {...st} strokeWidth={10} />
      <circle r={r} fill="#fff8e7" {...st} strokeWidth={7} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M0,${-r + 12} v${i % 3 === 0 ? 34 : 18}`} stroke={INK} strokeWidth={i % 3 === 0 ? 10 : 6} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
      <path d={`M0,0 V${-r * 0.5}`} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${hr})`} />
      <path d={`M0,0 V${-r * 0.82}`} stroke={RED} strokeWidth={9} strokeLinecap="round" transform={`rotate(${min})`} />
      <circle r={13} fill={INK} />
    </g>
  );
};

// ---------- the street ----------
const ClockTower: React.FC<{ m: number; jitter?: number }> = ({ m, jitter }) => (
  <g>
    <rect x={CLX - 190} y={G - 1560} width={380} height={1580} fill="#d9b38c" {...st} strokeWidth={9} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${CLX - 190},${G - 1500 + i * 120} h380`} stroke={INK} strokeWidth={4} opacity={0.35} />)}
    <path d={`M${CLX - 240},${G - 1560} L${CLX},${G - 1900} L${CLX + 240},${G - 1560} Z`} fill="#b5483a" {...st} strokeWidth={9} />
    <Clock x={CLX} y={G - 1330} r={150} m={m} jitter={jitter} />
    <rect x={CLX - 60} y={G - 760} width={120} height={200} rx={50} fill="#4a3b5c" {...st} strokeWidth={7} />
  </g>
);
const RaffleBanner: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-440,-80 H440 L400,0 L440,80 H-440 L-400,0 Z" fill="#fffaf0" {...st} strokeWidth={9} />
    <text x={0} y={34} fontSize={100} fontWeight={900} textAnchor="middle" fill={RED} fontFamily={FONT}>KING'S RAFFLE</text>
  </g>
);
const Street: React.FC<{ frame: number; m: number; mouth?: "o" | "smile"; arms?: boolean; jitter?: number; crowd?: boolean }> = ({ frame, m, mouth = "smile", arms, jitter, crowd = true }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Facades frame={frame} mouth={mouth} />
    <Bunting frame={frame} y={G - 1330} />
    <ClockTower m={m} jitter={jitter} />
    <RaffleBanner x={760} y={G - 1010} />
    <Cobbles mood="day" />
    {crowd ? <Crowd frame={frame} from={-200} to={2500} step={140} y={G - 10} s={1.1} mouth={mouth} arms={arms} seed={5} /> : null}
  </>
);
const BreadStall: React.FC<{ x: number; loaves: number }> = ({ x, loaves }) => (
  <g transform={`translate(${x} ${G})`}>
    <rect x={-250} y={-720} width={26} height={720} fill="#6d4429" {...st} strokeWidth={6} />
    <rect x={250} y={-720} width={26} height={720} fill="#6d4429" {...st} strokeWidth={6} />
    <path d="M-290,-690 H310 L330,-610 H-310 Z" fill="#fffaf0" {...st} strokeWidth={8} />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-310 + i * 103},-610 h103 l-8,60 q-44,22 -88,0 Z`} fill={i % 2 ? "#fffaf0" : RED} {...st} strokeWidth={5} />)}
    <rect x={-120} y={-860} width={260} height={110} rx={14} fill="#fff8e7" {...st} strokeWidth={7} />
    <text x={10} y={-780} fontSize={72} fontWeight={900} textAnchor="middle" fill="#8a4b2f" fontFamily={FONT}>BREAD</text>
    <rect x={-300} y={-300} width={600} height={34} rx={8} fill="#fffaf0" {...st} strokeWidth={7} />
    <rect x={-270} y={-266} width={540} height={266} fill="#d9902f" {...st} strokeWidth={7} />
    {Array.from({ length: 6 }).map((_, i) => (i < loaves ? <ellipse key={i} cx={-220 + i * 88} cy={-340 - (i % 2) * 8} rx={50} ry={34} fill="#e9a94f" {...st} strokeWidth={6} /> : null))}
  </g>
);
const Near: React.FC<{ a?: number; b?: number }> = ({ a = 560, b = 2200 }) => (
  <g>
    <g transform={`translate(${a} ${G + 250})`}>
      <ellipse cx={0} cy={0} rx={130} ry={150} fill="#a8682f" {...st} strokeWidth={8} />
      <path d="M-128,-60 H128 M-130,50 H130" stroke={INK} strokeWidth={9} />
      {[0, 1, 2].map((k) => <circle key={k} cx={-60 + k * 60} cy={-150 - (k % 2) * 16} r={36} fill="#e63946" {...st} strokeWidth={6} />)}
    </g>
    <g transform={`translate(${b} ${G + 260})`}>
      <rect x={-170} y={-120} width={340} height={220} rx={10} fill="#c98a4b" {...st} strokeWidth={8} />
      {[0, 1, 2].map((k) => <circle key={k} cx={-90 + k * 90} cy={-150 - (k % 2) * 14} r={52} fill="#69b84d" {...st} strokeWidth={6} />)}
    </g>
  </g>
);

// ---------- the palace steps ----------
const Guard: React.FC<{ x: number; y?: number; s?: number; col?: string; frame: number; i: number; mouth?: "o" | "smile" | "flat"; arms?: boolean }> = ({ x, y = G, s = 1.3, col = "#9aa5b8", frame, i, mouth = "flat", arms }) => (
  <g>
    <path d={`M${x + 70 * s},${y} V${y - 330 * s}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d={`M${x + 70 * s},${y - 330 * s} l-14,-34 l14,-30 l14,30 Z`} fill="#dfe6ee" {...st} strokeWidth={4} />
    <Folk x={x} y={y} s={s} col={col} frame={frame} i={i} mouth={mouth} arms={arms} />
    <path d={`M${x - 58 * s},${y - 150 * s} Q${x},${y - 250 * s} ${x + 58 * s},${y - 150 * s} Z`} fill="#c0c8d8" {...st} strokeWidth={5} />
  </g>
);
const PalaceSteps: React.FC<{ frame: number; m: number; carpetFrom: number; jitter?: number }> = ({ frame, m, carpetFrom, jitter }) => {
  const pts: string[] = [];
  for (let x = Math.max(560, carpetFrom); x <= 1700; x += 40) pts.push(`${x},${surf(x) - 6}`);
  const carpet = pts.length > 1 ? `M${pts.join(" L")} L2150,${G - 486}` : `M${Math.max(carpetFrom, 1700)},${G - 486} L2150,${G - 486}`;
  return (
    <>
      <Sky mood="day" frame={frame} />
      <rect x={-200} y={G - 1900} width={2800} height={1500} fill="#efe3c8" {...st} strokeWidth={8} />
      {[300, 700, 1700, 2350].map((px) => (
        <g key={px}>
          <rect x={px - 60} y={G - 1560} width={120} height={1080} fill="#fff8e7" {...st} strokeWidth={7} />
          <rect x={px - 84} y={G - 1590} width={168} height={40} fill="#fff8e7" {...st} strokeWidth={7} />
        </g>
      ))}
      <path d={`M200,${G - 1560} L1250,${G - 1900} L2300,${G - 1560} Z`} fill="#b5483a" {...st} strokeWidth={9} />
      <Clock x={1250} y={G - 1100} r={190} m={m} jitter={jitter} />
      {[500, 1000, 1500].map((bx) => (
        <g key={bx}>
          <path d={`M${bx - 62},${G - 1500} h124 v420 l-62,60 l-62,-60 Z`} fill="#c1121f" {...st} strokeWidth={7} />
          <path d={`M${bx - 32},${G - 1330} l-8,-40 l22,18 l18,-30 l18,30 l22,-18 l-8,40 Z`} fill="#ffd166" {...st} strokeWidth={4} />
        </g>
      ))}
      <rect x={1830} y={G - 960} width={420} height={500} rx={0} fill="#4a3b5c" {...st} strokeWidth={9} />
      <path d={`M1830,${G - 960} Q2040,${G - 1140} 2250,${G - 960}`} fill="#4a3b5c" {...st} strokeWidth={9} />
      <path d={`M2040,${G - 1010} V${G - 486}`} stroke={INK} strokeWidth={8} />
      <circle cx={1990} cy={G - 700} r={12} fill="#ffd166" />
      <circle cx={2090} cy={G - 700} r={12} fill="#ffd166" />
      <path d={`M500,${G} L1700,${G - 480} L2500,${G - 480} V${G + 500} H500 Z`} fill="#cfc6b4" {...st} strokeWidth={8} />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${500 + i * 150},${surf(500 + i * 150)} v${600}`} stroke={INK} strokeWidth={4} opacity={0.25} />)}
      <path d={carpet} fill="none" stroke={INK} strokeWidth={88} strokeLinecap="butt" strokeLinejoin="round" />
      <path d={carpet} fill="none" stroke={RED} strokeWidth={72} strokeLinecap="butt" strokeLinejoin="round" />
      <path d={carpet} fill="none" stroke="#ffd166" strokeWidth={8} strokeDasharray="30 22" transform="translate(0 -22)" />
      <Guard x={1790} y={G - 480} s={1.5} frame={frame} i={1} mouth="o" arms />
      <Guard x={2380} y={G - 480} s={1.5} frame={frame} i={2} mouth="o" />
    </>
  );
};

// ---------- the throne room ----------
const speechPts = (mx: number, my: number): [number, number][] => [[mx, my], [mx - 24, DAIS - 18], [DX + 40, DAIS - 18], [DX + 12, G + 14], [1000, G + 14]];
const polyTrim = (pts: [number, number][], have: number) => {
  const out: [number, number][] = [pts[0]];
  let left = have;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d >= left) {
      out.push([x0 + ((x1 - x0) * left) / d, y0 + ((y1 - y0) * left) / d]);
      return out;
    }
    out.push(pts[i]);
    left -= d;
  }
  return out;
};
const Strip: React.FC<{ pts: [number, number][]; have: number }> = ({ pts, have }) => {
  const p = polyTrim(pts, have);
  const d = `M${p.map((q) => q.join(",")).join(" L")}`;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={54} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#fffdf3" strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#7d869c" strokeWidth={7} strokeDasharray="30 12" strokeLinejoin="round" />
    </g>
  );
};
const Throne: React.FC = () => (
  <g>
    <path d={`M2040,${DAIS} V${DAIS - 700} Q2040,${DAIS - 800} 2120,${DAIS - 800} Q2200,${DAIS - 800} 2200,${DAIS - 700} V${DAIS} Z`} fill="#f2b705" {...st} strokeWidth={9} />
    <path d={`M2075,${DAIS - 30} V${DAIS - 690} Q2075,${DAIS - 760} 2120,${DAIS - 760} Q2165,${DAIS - 760} 2165,${DAIS - 690} V${DAIS - 30} Z`} fill="#c1121f" {...st} strokeWidth={6} />
    <g transform={`translate(2120 ${DAIS - 600})`}>
      <path d="M-50,30 L-62,-30 L-26,0 L0,-44 L26,0 L62,-30 L50,30 Z" fill="#ffd166" {...st} strokeWidth={6} />
    </g>
    <rect x={1700} y={SEAT} width={360} height={46} rx={10} fill="#c1121f" {...st} strokeWidth={8} />
    <rect x={1690} y={SEAT + 40} width={380} height={40} rx={8} fill="#f2b705" {...st} strokeWidth={8} />
    {[1720, 2020].map((lx) => <rect key={lx} x={lx} y={SEAT + 80} width={40} height={DAIS - SEAT - 80} fill="#f2b705" {...st} strokeWidth={7} />)}
  </g>
);
const Lectern: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${DAIS})`}>
    <rect x={-26} y={-340} width={52} height={340} fill="#8a4b2f" {...st} strokeWidth={7} />
    <path d="M-130,-340 L130,-340 L100,-440 L-100,-440 Z" fill="#a8682f" {...st} strokeWidth={7} />
    <rect x={-90} y={-432} width={180} height={12} fill="#fffaf0" opacity={0.0} />
  </g>
);
const Bell: React.FC<{ x: number; y: number; swing: number }> = ({ x, y, swing }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-170} y={-40} width={340} height={44} rx={10} fill="#6d4429" {...st} strokeWidth={8} />
    <g transform={`rotate(${swing} 0 0)`}>
      <path d="M0,0 V30" stroke={INK} strokeWidth={10} />
      <path d="M-100,230 Q-110,40 0,30 Q110,40 100,230 Q120,250 130,260 H-130 Q-120,250 -100,230 Z" fill="#ffc933" {...st} strokeWidth={9} />
      <circle cx={0} cy={288} r={26} fill="#a8742a" {...st} strokeWidth={7} transform={`translate(${swing * 1.4} 0)`} />
      <text x={0} y={190} fontSize={64} fontWeight={900} textAnchor="middle" fill="#8a5a00" fontFamily={FONT}>12</text>
    </g>
  </g>
);
const Chandelier: React.FC<{ x: number; frame: number }> = ({ x, frame }) => (
  <g transform={`translate(${x} ${G - 1800}) rotate(${Math.sin(frame / 20) * 2})`}>
    <path d="M0,0 V250" stroke={INK} strokeWidth={10} />
    <path d="M-170,300 Q0,380 170,300 L120,250 H-120 Z" fill="#ffd166" {...st} strokeWidth={8} />
    {[-130, -60, 0, 60, 130].map((cx) => <g key={cx}><rect x={cx - 9} y={210} width={18} height={44} fill="#fffaf0" {...st} strokeWidth={4} /><path d={`M${cx},${208} q-16,-22 0,-44 q16,22 0,44 Z`} fill="#ff9d2e" /></g>)}
  </g>
);
const Hall: React.FC<{ frame: number; guards?: "flat" | "o" | "smile"; arms?: boolean }> = ({ frame, guards = "flat", arms }) => (
  <>
    <rect x={-300} y={G - 2000} width={3000} height={2100} fill="#6b5a8e" />
    {[300, 900, 1500, 2100].map((wx) => (
      <g key={wx}>
        <path d={`M${wx - 150},${G - 700} V${G - 1350} Q${wx - 150},${G - 1550} ${wx},${G - 1550} Q${wx + 150},${G - 1550} ${wx + 150},${G - 1350} V${G - 700} Z`} fill="#8fd3ff" {...st} strokeWidth={10} />
        <path d={`M${wx},${G - 1550} V${G - 700} M${wx - 150},${G - 1100} H${wx + 150}`} stroke={INK} strokeWidth={8} />
        <path d={`M${wx - 90},${G - 1220} q40,-70 90,0 q50,-70 90,0`} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.85} />
      </g>
    ))}
    {[600, 1200, 1800, 2400].map((px) => (
      <g key={px}>
        <rect x={px - 55} y={G - 1650} width={110} height={1650} fill="#e9dcc4" {...st} strokeWidth={8} />
        <rect x={px - 80} y={G - 1650} width={160} height={46} fill="#d4c3a0" {...st} strokeWidth={7} />
        <path d={`M${px - 62},${G - 1560} h124 v360 l-62,60 l-62,-60 Z`} fill="#c1121f" {...st} strokeWidth={7} />
        <path d={`M${px - 30},${G - 1420} l-8,-40 l22,18 l16,-30 l16,30 l22,-18 l-8,40 Z`} fill="#ffd166" {...st} strokeWidth={4} />
      </g>
    ))}
    <Chandelier x={900} frame={frame} />
    <rect x={-300} y={G - 30} width={3000} height={700} fill="#d9c9a3" />
    {Array.from({ length: 28 }).map((_, i) => <rect key={i} x={-300 + i * 120} y={G - 30 + (i % 2) * 90} width={120} height={90} fill={i % 4 < 2 ? "#cdb98d" : "#e3d5b3"} opacity={0.8} />)}
    <rect x={-300} y={G - 36} width={3000} height={12} fill="#8a6f3c" />
    <path d={`M-300,${G + 70} H${DX}`} stroke="#c1121f" strokeWidth={96} />
    <rect x={DX} y={DAIS} width={1500} height={130 + 60} fill="#b9a67f" {...st} strokeWidth={8} />
    <rect x={DX} y={DAIS} width={1500} height={20} fill="#e8d9ae" {...st} strokeWidth={6} />
    <path d={`M${DX + 60},${DAIS + 70} H${DX + 1400}`} stroke="#c1121f" strokeWidth={46} opacity={0.0} />
    <Guard x={300} y={G} s={1.35} frame={frame} i={3} mouth={guards} arms={arms} />
    <Guard x={760} y={G} s={1.35} frame={frame} i={4} mouth={guards} arms={arms} col="#8aa0c8" />
    <Guard x={2250} y={DAIS} s={1.35} frame={frame} i={5} mouth={guards} arms={arms} />
  </>
);
const Urns: React.FC<{ a?: number; b?: number }> = ({ a = 540, b = 2150 }) => (
  <g>
    {[a, b].map((ux, k) => (
      <g key={k} transform={`translate(${ux} ${G + 270})`}>
        <path d="M-90,-170 Q-130,0 -60,120 H60 Q130,0 90,-170 Z" fill="#4dabf7" {...st} strokeWidth={8} />
        <rect x={-110} y={-190} width={220} height={40} rx={10} fill="#ffd166" {...st} strokeWidth={7} />
        {[-60, 0, 60].map((fx) => <path key={fx} d={`M${fx},-190 q-30,-150 ${fx > 0 ? 60 : -60},-210`} fill="none" stroke="#2f9e44" strokeWidth={22} strokeLinecap="round" />)}
      </g>
    ))}
  </g>
);
// King: arm pointing from his shoulder to a point.
const kingPoint = (x: number, y: number, s: number, tx: number, ty: number, flip = false) => <Arm key="kp" x1={x + (flip ? -26 : 26) * s} y1={y - 112 * s} x2={tx} y2={ty} col="#9775fa" />;

const shots: Record<string, (c: Ctx) => Shot> = {
  // First frame: the goat chews Pip's mailbag with his cap in its mouth, Pip hangs on the rope, the prize tag, the clock at ten to twelve.
  prize: (c) => {
    const tg = c.at("goat", c.dur * 0.7);
    const tr = c.at("raffle", c.dur * 0.35);
    const jerk = Math.max(ease(c.t, tg - 0.15, tg + 0.2) * (1 - ease(c.t, tg + 0.2, tg + 0.7)), 0.7 * ease(c.t, tr - 0.1, tr + 0.2) * (1 - ease(c.t, tr + 0.2, tr + 0.6)));
    const gx = 950 + jerk * 70;
    const px = 1400 + jerk * 40;
    return {
      cam: lerpCam({ x: 1250, y: G - 330, z: 1.45 }, { x: 1100, y: G - 520, z: 0.98 }, ease(c.t, 0.3, c.dur - 0.2)),
      set: (
        <>
          <Street frame={c.frame} m={10} mouth="o" arms />
          <Confetti frame={c.frame} x0={500} x1={1800} y0={G - 1500} h={1900} />
        </>
      ),
      actors: (
        <>
          <Goat x={gx} y={G} s={1.1} frame={c.frame} chew={1} mouth={<Cap x={34} y={34} s={0.95} rot={20} />} walk={jerk} />
          <Rope x1={gx + 170} y1={G - 232} x2={px - 80} y2={G - 250} sag={40 - jerk * 40} />
          <Bag x={px - 105} y={G - 285} s={0.95} rot={-16} />
          {pip(c, px, G, { s: 1.9, flip: true, hat: undefined, mood: "shock", rot: 12 + jerk * 8 })}
          <Arm x1={px - 40} y1={G - 200} x2={px - 76} y2={G - 250} col={PIPCOL} />
          {jerk > 0.2 ? [0, 1, 2].map((k) => <circle key={k} cx={px + 80 + k * 50} cy={G - 12 - k * 10} r={30 + k * 10} fill="#e9dcc4" {...st} strokeWidth={4} opacity={1 - jerk * 0.6} />) : null}
        </>
      ),
      fx: <Near a={420} b={2250} />,
    };
  },
  // Close on the goat swallowing the cap, the boots and the mailbag.
  ate: (c) => {
    const th = c.at("hat", 0.8);
    const tb = c.at("boots", 1.6);
    const tm = c.at("mailbag", 2.5);
    const capP = ease(c.t, th - 0.1, th + 0.35);
    const bootP = ease(c.t, tb - 0.1, tb + 0.5);
    const bagP = ease(c.t, tm - 0.15, tm + 0.5);
    const gulp = (p: number) => Math.sin(clamp01(p) * Math.PI);
    const gx = 950;
    const mx = gx + 330;
    const my = G - 285;
    const hop = Math.max(0, Math.sin((c.t - tb) * 9)) * (c.t > tb ? 40 * (1 - ease(c.t, tb, tb + 0.8)) : 0);
    return {
      cam: lerpCam({ x: 1230, y: G - 250, z: 1.4 }, { x: 1200, y: G - 270, z: 1.55 }, ease(c.t, 0, c.dur)),
      set: <Street frame={c.frame} m={10} mouth="o" arms />,
      actors: (
        <>
          <Goat x={gx} y={G} s={1.1} frame={c.frame} chew={c.t < tm + 0.3 ? 1 : 0.4} head={gulp(capP) * -14 - gulp(bagP) * 6} mouth={capP < 1 ? <Cap x={34} y={34} s={0.95 * (1 - capP)} rot={20} /> : null} />
          <path d={`M${gx + 186},${G - 300} L${gx + 160},${G - 250}`} stroke="#fff" strokeWidth={0} />
          {bagP < 1 ? <Bag x={num(1295, mx + 20, bagP)} y={num(G - 285, my + 20, bagP)} s={0.95 * (1 - bagP * 0.9)} rot={-16 + bagP * 40} /> : null}
          {c.t > tm ? [0, 1, 2, 3, 4].map((k) => <Envelope key={k} x={mx + 20 - (k - 2) * 90 * (c.t - tm) * 1.3 - 60} y={G - 330 - 160 * Math.sin(Math.min(1, (c.t - tm) * 1.2) * Math.PI * 0.8) + (c.t - tm) * (c.t - tm) * 220 + k * 20} rot={(k - 2) * 90 * (c.t - tm)} />) : null}
          {pip(c, 1400, G - hop, { s: 1.9, flip: true, mood: "shock", rot: 6 + hop * 0.1 })}
          {bootP < 1 ? <Boot x={num(1375, mx, bootP)} y={num(G - 8 - hop, my, bootP) - Math.sin(bootP * Math.PI) * 140} rot={-bootP * 280} s={1 - bootP * 0.55} /> : null}
          {bootP < 1 ? <Boot x={num(1435, mx, bootP)} y={num(G - 8 - hop, my, bootP) - Math.sin(bootP * Math.PI) * 220} rot={-bootP * 360 - 20} s={1 - bootP * 0.55} /> : null}
          {c.t > th ? sweat(c, 1370, G - 640) : null}
        </>
      ),
      fx: null,
    };
  },
  // Pip holds the note up above the goat; the clock ticks to noon.
  note: (c) => {
    const tn = c.at("note", 0.4);
    const tp = c.at("palace", c.dur * 0.35);
    const tz = c.at("noon", c.dur * 0.6);
    const tj = c.at("job", c.dur - 0.7);
    const show = ease(c.t, tn, tn + 0.5);
    const up = ease(c.t, tz - 0.3, tz + 0.6);
    const px = 1400;
    const lines = [
      { t: "BRING THE GOAT", at: tn + 0.5 },
      { t: "TO THE PALACE", at: tp },
      { t: "BY NOON", at: tz },
      { t: "OR LOSE YOUR JOB", at: tj },
    ];
    return {
      cam: lerpCam({ x: 1250, y: G - 420, z: 1.35 }, { x: 1350, y: G - 800, z: 1.1 }, up),
      set: <Street frame={c.frame} m={c.t < tz ? 9 : 8} mouth="smile" jitter={c.t > tz ? Math.sin(c.frame * 2) * 4 : 0} />,
      actors: (
        <>
          <Goat x={950} y={G} s={1.1} frame={c.frame} chew={1} head={Math.sin(c.frame / 9) * 4} tag mouth={<path d="M0,0 l30,30 l16,-30 Z" fill={RED} {...st} strokeWidth={4} />} />
          {pip(c, px, G, { s: 1.9, flip: true, mood: c.t > tj ? "sad" : "shock" })}
          <Arm x1={px - 40} y1={G - 200} x2={1250} y2={G - 490} col={PIPCOL} />
          <g transform={`translate(1100 ${G - 600 - (1 - show) * 200}) rotate(${(1 - show) * -25})`} opacity={show}>
            <path d="M-220,-130 H220 L210,150 Q105,172 0,150 Q-105,128 -210,150 Z" fill="#fff8e7" {...st} strokeWidth={8} />
            {lines.map((l, i) => (c.t >= l.at - 0.05 ? <text key={i} x={0} y={-62 + i * 62} fontSize={i === 3 ? 38 : 42} fontWeight={900} textAnchor="middle" fill={i >= 2 ? RED : INK} fontFamily={FONT}>{l.t}</text> : null))}
          </g>
          {c.t > tj ? sweat(c, px - 40, G - 640) : null}
        </>
      ),
      fx: <Near a={420} b={2250} />,
    };
  },
  // Pip pushes the goat through the market; its head dives into the baker's bread and loaves fly.
  market: (c) => {
    const tb = c.at("bread", c.dur - 1.0);
    const run = ease(c.t, 0.2, tb);
    const gx = num(560, 1470, run);
    const px = gx - 330;
    const dive = ease(c.t, tb - 0.2, tb + 0.2);
    const count = c.t > tb ? Math.max(0, 6 - Math.floor((c.t - tb) * 7)) : 6;
    return {
      cam: { x: gx + 150, y: G - 520, z: 0.92 },
      set: (
        <>
          <Street frame={c.frame} m={7} mouth="o" arms />
          <BreadStall x={1980} loaves={count} />
        </>
      ),
      actors: (
        <>
          {baker(c, 2060, G, { s: 1.9, flip: true, mood: c.t > tb ? "shock" : "happy", rot: c.t > tb ? 10 : 0 })}
          <Goat x={gx} y={G} s={1.1} frame={c.frame} chew={c.t > tb ? 1 : 0.3} walk={run < 1 ? 1 : 0} tag head={dive * 18} mouth={c.t > tb ? <ellipse cx={20} cy={20} rx={26} ry={18} fill="#e9a94f" {...st} strokeWidth={4} /> : null} />
          {pip(c, px, G, { s: 1.9, mood: "angry", rot: 16, step: run < 1 ? c.frame / 6 : undefined })}
          <Arm x1={px + 30} y1={G - 200} x2={gx - 190} y2={G - 190} col={PIPCOL} />
          {c.t > tb ? [0, 1, 2, 3, 4, 5].map((k) => {
            const p = clamp01((c.t - tb - k * 0.05) * 1.1);
            return p < 1 ? <ellipse key={k} cx={gx + 330 + (k - 2) * 90 * p} cy={G - 330 - Math.sin(p * Math.PI) * (330 + k * 40)} rx={50} ry={34} fill="#e9a94f" {...st} strokeWidth={6} transform={`rotate(${p * 540 * (k % 2 ? 1 : -1)} ${gx + 330 + (k - 2) * 90 * p} ${G - 330})`} /> : null;
          }) : null}
        </>
      ),
      fx: <Near a={430} b={2340} />,
    };
  },
  // Pip hauls the goat up the palace ramp; it eats the red carpet behind him.
  steps: (c) => {
    const tc = c.at("carpet", c.dur - 0.7);
    const drag = ease(c.t, 0.1, c.dur - 0.2);
    const gx = num(620, 1230, drag);
    const px = gx + 560;
    const mouthX = gx + 330;
    const bite = ease(c.t, tc - 0.1, tc + 0.35);
    const carpetFrom = mouthX + bite * 120;
    const slope = -21;
    return {
      cam: lerpCam({ x: 1000, y: G - 470, z: 1.1 }, { x: 1520, y: G - 640, z: 1.0 }, drag),
      set: <PalaceSteps frame={c.frame} m={3} carpetFrom={carpetFrom} jitter={c.t > tc ? Math.sin(c.frame * 2) * 3 : 0} />,
      actors: (
        <>
          <Goat x={gx} y={surf(gx)} s={1.1} frame={c.frame} chew={1} walk={1} rot={slope} tag head={8} mouth={<path d="M-10,10 l60,40 l30,-30 l-20,-30 Z" fill={RED} {...st} strokeWidth={4} />} />
          <Rope x1={gx + 175} y1={surf(gx) - 270} x2={px - 40} y2={surf(px) - 215} sag={20} />
          {pip(c, px, surf(px), { s: 1.9, mood: "angry", rot: 14, step: c.frame / 6 })}
          <Arm x1={px - 10} y1={surf(px) - 200} x2={px - 62} y2={surf(px) - 215} col={PIPCOL} />
          {c.t > tc ? sweat(c, px + 20, surf(px) - 620) : null}
        </>
      ),
      fx: null,
    };
  },
  // The noon bell swings; the king looks down at Pip. The speech paper lies across the dais.
  bell: (c) => {
    const tr = c.at("rang", 0.9);
    const ring = c.t > tr ? Math.sin((c.t - tr) * 14) * 16 * (1 - ease(c.t, tr, c.dur)) : 0;
    const tl = c.at("looked", c.dur - 1.2);
    const lean = ease(c.t, tl - 0.2, tl + 0.5);
    const hop = c.t > tr ? Math.max(0, Math.sin((c.t - tr) * 12)) * 30 * (1 - ease(c.t, tr, tr + 0.8)) : 0;
    return {
      cam: lerpCam({ x: 1000, y: G - 760, z: 0.86 }, { x: 1120, y: G - 640, z: 1.0 }, ease(c.t, tl - 0.4, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} guards="flat" />
          <Bell x={700} y={G - 1550} swing={ring} />
          <Throne />
          <Lectern x={1600} />
          <Strip pts={speechPts(1860, SEAT - 6)} have={1050} />
        </>
      ),
      actors: (
        <>
          <Goat x={560} y={G} s={1.1} frame={c.frame} chew={0.6} tag mouth={<path d="M-6,8 l50,36 l22,-30 l-14,-30 Z" fill={RED} {...st} strokeWidth={4} />} />
          {pip(c, 1000, G - hop, { s: 1.9, mood: "shock" })}
          {king(c, 1340, DAIS, { s: 2.1, mood: "angry", rot: lean * 7 - 2 })}
          {c.t > tr ? [0, 1, 2].map((k) => <path key={k} d={`M${700 + (k - 1) * 90},${G - 1550 + 330} q-${20 + k * 10},40 0,80`} fill="none" stroke="#ffd166" strokeWidth={8} strokeLinecap="round" opacity={0.8 - k * 0.2} />) : null}
        </>
      ),
      fx: <Urns a={420} b={2150} />,
    };
  },
  // The king demands his speech; behind his back the goat trots up the dais to the throne.
  speech: (c) => {
    const tw = c.at("speech", 0.9);
    const tr = c.at("ready", c.dur - 0.7);
    const trot = ease(c.t, 0.4, c.dur - 0.5);
    const gx = num(700, 1720, trot);
    const up = ease(gx, 1200, 1330);
    const gy = G - 130 * up;
    const shout = Math.sin(c.frame / 2) * 4;
    return {
      cam: lerpCam({ x: 1150, y: G - 600, z: 0.92 }, { x: 1350, y: G - 600, z: 1.0 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} guards="flat" />
          <Throne />
          <Lectern x={1600} />
          <Strip pts={speechPts(1860, SEAT - 6)} have={1050} />
        </>
      ),
      actors: (
        <>
          <Goat x={gx} y={gy} s={1.1} frame={c.frame} walk={trot < 1 ? 1 : 0} tag mouth={null} />
          {pip(c, 1000, G, { s: 1.9, mood: "shock", talk: false })}
          {king(c, 1340, DAIS, { s: 2.1, mood: "angry", talk: true, rot: shout * 0.4 + 2 })}
          {c.t > tw ? kingPoint(1340, DAIS, 2.1, 1560, DAIS - 400) : null}
          {c.t > tw ? <Bubble x={1400} y={G - 960} p={ease(c.t, tw, tw + 0.3)} text="?!" /> : null}
          {c.t > tr ? sweat(c, 1030, G - 480) : null}
        </>
      ),
      fx: <Urns a={400} b={2100} />,
    };
  },
  // The goat sits on the throne, looking at the camera, chewing.
  throne: (c) => {
    const land = ease(c.t, 0, 0.35);
    return {
      cam: lerpCam({ x: 1800, y: G - 360, z: 1.1 }, { x: 1860, y: G - 470, z: 1.5 }, ease(c.t, 0.2, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} guards="flat" />
          <Throne />
          <Strip pts={speechPts(1840, SEAT - 6)} have={1050} />
        </>
      ),
      actors: (
        <>
          {king(c, 1320, DAIS, { s: 2.1, mood: "shock", flip: false, rot: 0 })}
          <Goat x={1900} y={SEAT - (1 - land) * 60} s={1.25} flip frame={c.frame} sit chew={0.8} wide={false} tag mouth={<path d="M0,10 l40,30 l24,-26 l-14,-30 Z" fill="#fffdf3" {...st} strokeWidth={4} />} />
          {c.t < 0.5 ? [0, 1, 2].map((k) => <circle key={k} cx={1700 + k * 120} cy={SEAT - 20} r={30 + k * 8} fill="#e9dcc4" opacity={0.7 - c.t} {...st} strokeWidth={3} />) : null}
        </>
      ),
      fx: null,
    };
  },
  // Close on the mouth: the very long paper is pulled in and chewed.
  chew: (c) => {
    const have = num(1500, 560, ease(c.t, 0.1, c.dur - 0.1));
    const mx = 1900 - 330 * 1.25 * 0.95;
    const my = SEAT - 340 * 1.25 * 0.97 + 60;
    return {
      cam: lerpCam({ x: 1660, y: G - 520, z: 1.7 }, { x: 1650, y: G - 500, z: 2.1 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} guards="flat" />
          <Throne />
          <Strip pts={speechPts(mx, my)} have={have} />
        </>
      ),
      actors: <Goat x={1900} y={SEAT} s={1.25} flip frame={c.frame} sit chew={1} wide tag />,
      fx: null,
    };
  },
  // Pip covers his eyes; the king roars with laughter, the whole hall too.
  laugh: (c) => {
    const tk = c.at("laughed", c.dur * 0.55);
    const lo = Math.max(0.5 * ease(c.t, tk - 0.7, tk - 0.3), ease(c.t, tk - 0.1, tk + 0.3));
    const shake = Math.sin(c.frame * 1.3) * 5 * lo;
    return {
      cam: lerpCam({ x: 1130, y: G - 620, z: 0.95 }, { x: 1180, y: G - 560, z: 1.1 }, ease(c.t, 0, c.dur)),
      set: (
        <>
          <Hall frame={c.frame} guards={c.t > tk ? "o" : "flat"} arms={c.t > tk} />
          <Throne />
          <Strip pts={speechPts(1590, SEAT - 6)} have={140} />
        </>
      ),
      actors: (
        <>
          {pip(c, 900, G, { s: 2.0, mood: "sad", rot: 0 })}
          <Arm x1={865} y1={G - 215} x2={880} y2={G - 350} col={PIPCOL} />
          <Arm x1={935} y1={G - 215} x2={926} y2={G - 350} col={PIPCOL} />
          <circle cx={878} cy={G - 354} r={44} fill="#4fcf68" {...st} strokeWidth={7} />
          <circle cx={928} cy={G - 354} r={44} fill="#4fcf68" {...st} strokeWidth={7} />
          {king(c, 1340, DAIS, { s: 2.1, mood: lo > 0.1 ? "happy" : "angry", talk: lo > 0.1, tears: lo > 0.3, rot: shake + lo * -6, sq: lo * 0.08 * Math.sin(c.frame / 2) })}
          {lo > 0.1 ? ["HA", "HA", "HA"].map((w, k) => <text key={k} x={1170 + k * 190} y={G - 800 - ((c.frame * 3 + k * 20) % 90)} fontSize={80 + k * 14} fontWeight={900} fill="#ffd166" stroke={INK} strokeWidth={8} paintOrder="stroke" fontFamily={FONT} transform={`rotate(${k * 8 - 8} ${1170 + k * 190} ${G - 800})`}>{w}</text>) : null}
        </>
      ),
      fx: <Urns a={420} b={2150} />,
    };
  },
  // The king: "Somebody shortened my speech." Pull back to the goat on the throne.
  short: (c) => {
    const pull = ease(c.t, 0.6, c.dur - 0.2);
    return {
      cam: lerpCam({ x: 1380, y: G - 520, z: 1.45 }, { x: 1540, y: G - 600, z: 0.86 }, pull),
      set: (
        <>
          <Hall frame={c.frame} guards="o" arms />
          <Throne />
          <Confetti frame={c.frame} x0={1000} x1={2200} y0={G - 1600} h={1800} n={30} />
        </>
      ),
      actors: (
        <>
          {pip(c, 1030, G, { s: 1.9, mood: "shock" })}
          {king(c, 1330, DAIS, { s: 2.1, mood: "happy", talk: c.t < c.dur - 0.9, rot: Math.sin(c.frame / 6) * 3 })}
          <Goat x={1900} y={SEAT} s={1.25} flip frame={c.frame} sit chew={0.7} tag mouth={<g><rect x={0} y={4} width={120} height={26} fill="#fffdf3" {...st} strokeWidth={4} /><text x={60} y={25} fontSize={16} fontWeight={900} textAnchor="middle" fill={INK} fontFamily={FONT}>THANK YOU</text></g>} />
        </>
      ),
      fx: null,
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "prize", word: "raffle", sound: "whoosh", volume: 0.5 },
    { scene: "prize", word: "goat", sound: "boing", volume: 0.6 },
    { scene: "ate", word: "hat", sound: "pop", volume: 0.6 },
    { scene: "ate", word: "boots", sound: "pop", volume: 0.6 },
    { scene: "ate", word: "mailbag", sound: "thud", volume: 0.7 },
    { scene: "note", word: "note", sound: "swish", volume: 0.5 },
    { scene: "note", word: "noon", sound: "tick", volume: 0.6 },
    { scene: "market", word: "pushed", sound: "whoosh", volume: 0.5 },
    { scene: "market", word: "bread", sound: "spongebobFail", volume: 0.5 },
    { scene: "steps", word: "dragged", sound: "slideDown", volume: 0.4 },
    { scene: "steps", word: "carpet", sound: "thud", volume: 0.6 },
    { scene: "bell", word: "rang", sound: "ding", volume: 0.8 },
    { scene: "bell", word: "looked", sound: "dramaticBoomer", volume: 0.4 },
    { scene: "speech", word: "speech", sound: "vineBoom", volume: 0.5 },
    { scene: "throne", word: "sitting", sound: "boing", volume: 0.5 },
    { scene: "chew", word: "chewing", sound: "swish", volume: 0.5 },
    { scene: "laugh", word: "laughed", sound: "yippee", volume: 0.4 },
    { scene: "short", word: "Finally", sound: "sparkle", volume: 0.5 },
  ],
};
