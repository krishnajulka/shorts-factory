import React from "react";
import { interpolate, random } from "remotion";
import { Bubble, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { GROUND } from "../sets";

// Places and props for "The Ice House".
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const lin = (t: number, a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], clamp);

type Tone = "hot" | "winter" | "cold";
const DX = 1200; // the ice house door (close-up set)
const DW = 260;
const DH = 450;
const HX = 1800; // the hut on top of the hill
const HY = G - 740;
const stairX = (t: number) => 300 + t * 1200;
const stairY = (t: number) => G - 740 * Math.pow(t, 1.2);
const slopeY = (x: number) => G - 520 + x * 0.2; // the long slope down from Cold Gate
const SLOPE = 11.3;
const TX = 1250; // the clock tower in the square
const TABLE = 1560;

// ------------------------------------------------------------ the sky and the mountains

const PEAKS = [
  [250, G - 900, 420],
  [850, G - 1150, 520],
  [1500, G - 1000, 460],
  [2150, G - 1250, 560],
] as const;

const Peaks: React.FC<{ tone: Tone }> = ({ tone }) => (
  <g>
    {PEAKS.map(([x, y, w], i) => {
      const base = G - 150;
      const f = 0.28;
      const ly = y + (base - y) * f;
      return (
        <g key={i}>
          <polygon points={`${x - w},${base} ${x},${y} ${x + w},${base}`} fill={tone === "hot" ? "#9fb4d6" : tone === "winter" ? "#aeb6c4" : "#c3d4ea"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <polygon
            points={`${x - w * f},${ly} ${x},${y} ${x + w * f},${ly} ${x + w * 0.13},${ly - 40} ${x},${ly + 30} ${x - w * 0.13},${ly - 40}`}
            fill="#ffffff"
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        </g>
      );
    })}
  </g>
);

const Heaven: React.FC<{ tone: Tone; frame: number; peaks?: boolean }> = ({ tone, frame, peaks }) => {
  const [a, b] = tone === "hot" ? ["#69bff0", "#fff1bd"] : tone === "winter" ? ["#8c97a8", "#cdd2da"] : ["#3fa3e8", "#e8f7ff"];
  return (
    <g>
      <defs>
        <linearGradient id={`isky-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-700} y={-1000} width={3800} height={G + 1000} fill={`url(#isky-${tone})`} />
      {tone === "hot" ? (
        <>
          <circle cx={1900} cy={230} r={240} fill="#fff6c0" opacity={0.3} />
          <circle cx={1900} cy={230} r={150} fill="#fff6c0" opacity={0.55} />
          <circle cx={1900} cy={230} r={100} fill="#fffbe0" />
        </>
      ) : null}
      {tone === "cold" ? <circle cx={420} cy={220} r={90} fill="#fffbe0" opacity={0.95} /> : null}
      {peaks ? <Peaks tone={tone} /> : null}
      {tone === "hot"
        ? [0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M-300,${G - 160 - i * 70} ${Array.from({ length: 16 }).map(() => "q120,-14 240,0 t240,0").join(" ")}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth={5}
              opacity={0.28}
              transform={`translate(${Math.sin(frame / 12 + i) * 22} 0)`}
            />
          ))
        : null}
    </g>
  );
};

// ------------------------------------------------------------ Cooper's Hill and its ice house

const Fogband: React.FC<{ frame: number; amount?: number }> = ({ frame, amount = 1 }) => (
  <g>
    {Array.from({ length: 9 }).map((_, i) => {
      const p = ((frame * 0.01 + i / 9) % 1 + 1) % 1;
      const t = 1 - p;
      return <ellipse key={i} cx={stairX(t) + 40} cy={stairY(t) - 20} rx={120 + p * 60} ry={42 + p * 18} fill="#f2fbff" opacity={0.8 * (1 - p * 0.7) * amount} />;
    })}
  </g>
);

const Hill: React.FC<{ frame: number; water?: number; fog?: number }> = ({ frame, water = 0, fog = 1 }) => {
  const pts = Array.from({ length: 25 }).map((_, i) => {
    const t = i / 24;
    return `${stairX(t)},${stairY(t)}`;
  });
  return (
    <g>
      <Heaven tone="hot" frame={frame} peaks />
      <path d={`M-700,${G + 40} L300,${G + 40} L${pts.join(" L")} L2300,${HY} L2900,${G + 40} Z`} fill="#a8cf5e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={-700} y={G - 4} width={3800} height={900} fill="#9cc656" />
      {Array.from({ length: 24 }).map((_, i) => {
        const t = (i + 0.5) / 24;
        return <rect key={i} x={stairX(t) - 36} y={stairY(t) - 9} width={72} height={14} rx={4} fill="#f0e6cc" stroke={INK} strokeWidth={4} />;
      })}
      {water > 0 ? (
        <>
          <path d={`M${pts.join(" L")}`} fill="none" stroke="#8fd0f6" strokeWidth={26 * water} strokeLinecap="round" opacity={0.9} />
          <path d={`M${pts.join(" L")}`} fill="none" stroke="#e8f8ff" strokeWidth={8} strokeDasharray="26 34" strokeDashoffset={-frame * 5} opacity={0.9} />
        </>
      ) : null}
      {/* the sign at the bottom */}
      <g transform={`translate(230 ${G})`}>
        <rect x={-8} y={-130} width={16} height={130} fill="#6a4a2a" stroke={INK} strokeWidth={5} />
        <rect x={-70} y={-200} width={140} height={90} rx={10} fill="#fff6d9" stroke={INK} strokeWidth={6} />
        <text x={0} y={-130} fontSize={64} fontWeight={900} textAnchor="middle" fill="#7a1f1f" fontFamily="Montserrat">
          91
        </text>
      </g>
      {/* the hut */}
      <g transform={`translate(${HX} ${HY})`}>
        <rect x={-340} y={-6} width={680} height={40} fill="#a8cf5e" stroke={INK} strokeWidth={6} />
        <path d="M-240,0 A240,270 0 0 1 240,0 Z" fill="#a9adb8" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 5 }).map((_, r) => (
          <path key={r} d={`M${-220 + r * 22},${-r * 50 - 20} A${220 - r * 22},${240 - r * 40} 0 0 1 ${220 - r * 22},${-r * 50 - 20}`} fill="none" stroke="#8b909c" strokeWidth={4} opacity={0.8} />
        ))}
        <path d="M-65,0 V-125 A65,65 0 0 1 65,-125 V0 Z" fill="#8a5a34" stroke={INK} strokeWidth={7} />
        <path d="M-65,0 V-125 A65,65 0 0 1 65,-125 V0 Z" fill="none" stroke="#ffffff" strokeWidth={9} opacity={0.95} />
        {[-50, -25, 0, 25, 50].map((x, i) => (
          <polygon key={i} points={`${x - 8},-170 ${x + 8},-170 ${x},-${150 - (i % 2) * 26}`} fill="#e8f8ff" stroke={INK} strokeWidth={3} />
        ))}
      </g>
      <Fogband frame={frame} amount={fog} />
    </g>
  );
};

// ------------------------------------------------------------ the ice house door, close

const archPath = (x0: number, w: number, base: number, h: number) => `M${x0},${base} V${base - h + w / 2} A${w / 2},${w / 2} 0 0 1 ${x0 + w},${base - h + w / 2} V${base} Z`;

const Door: React.FC<{ frame: number; open?: number; fog?: number; snap?: number; slush?: number; water?: number }> = ({ frame, open = 0, fog = 1, snap = 0, slush = 0, water = 0 }) => {
  const x0 = DX - DW / 2;
  const sx = Math.cos(open * 1.3);
  const rows = Array.from({ length: 13 });
  return (
    <g>
      <Heaven tone="hot" frame={frame} />
      <rect x={-700} y={G - 4} width={3800} height={900} fill="#c9b79c" />
      {Array.from({ length: 24 }).map((_, i) => (
        <ellipse key={i} cx={(i % 12) * 230 - 200} cy={G + 60 + Math.floor(i / 12) * 100} rx={90} ry={24} fill="#b8a487" />
      ))}
      <ellipse cx={DX} cy={G} rx={700} ry={860} fill="#a4a9b6" stroke={INK} strokeWidth={9} />
      {rows.map((_, r) => {
        const y = G - 40 - r * 60;
        const hw = 700 * Math.sqrt(Math.max(0, 1 - Math.pow((G - y) / 860, 2))) - 20;
        const n = Math.floor((hw * 2) / 100);
        return (
          <g key={r}>
            {Array.from({ length: n }).map((__, k) => (
              <rect key={k} x={DX - hw + k * 100 + (r % 2) * 40} y={y - 56} width={96} height={56} rx={8} fill="none" stroke="#8b909c" strokeWidth={4} opacity={0.9} />
            ))}
          </g>
        );
      })}
      {/* the dark inside */}
      <path d={archPath(x0, DW, G, DH)} fill="#1c2b46" stroke={INK} strokeWidth={8} />
      {open > 0 ? (
        <g>
          <path d={archPath(x0, DW, G, DH)} fill="#cfeeff" opacity={0.35 * open} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={x0 + 20 + i * 70} y={G - 150 + (i % 2) * 20} width={56} height={150 - (i % 2) * 20} fill="#eaf8ff" stroke={INK} strokeWidth={3} opacity={0.9} />
          ))}
        </g>
      ) : null}
      {/* the door */}
      <g transform={`translate(${x0} 0) scale(${sx} 1)`}>
        <path d={archPath(0, DW, G, DH)} fill="#8a5a34" stroke={INK} strokeWidth={8} />
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={DW * f} y1={G - DH + 40} x2={DW * f} y2={G} stroke="#6a4424" strokeWidth={5} />
        ))}
        <rect x={0} y={G - 120} width={DW} height={26} fill="#3a3f4e" stroke={INK} strokeWidth={5} />
        <rect x={0} y={G - 330} width={DW} height={26} fill="#3a3f4e" stroke={INK} strokeWidth={5} />
        <circle cx={DW - 52} cy={G - 220} r={20} fill="none" stroke="#2d2a3a" strokeWidth={9} />
        <path d={archPath(0, DW, G, DH)} fill="none" stroke="#ffffff" strokeWidth={12} opacity={0.95} />
        {[20, 70, 120, 170, 220].map((x, i) => (
          <polygon key={i} points={`${x - 9},${G - DH + 70 - (i === 0 || i === 4 ? -50 : 0)} ${x + 9},${G - DH + 70 - (i === 0 || i === 4 ? -50 : 0)} ${x},${G - DH + 70 + 30 + (i % 2) * 30 - (i === 0 || i === 4 ? -50 : 0)}`} fill="#e8f8ff" stroke={INK} strokeWidth={3} />
        ))}
      </g>
      {/* the iron latch across door and wall */}
      {snap < 0.02 ? (
        <g>
          <rect x={DX + DW / 2 - 110} y={G - 250} width={190} height={26} rx={6} fill="#4d5a63" stroke={INK} strokeWidth={6} />
          <circle cx={DX + DW / 2 - 100} cy={G - 237} r={12} fill="#c8d0d6" stroke={INK} strokeWidth={4} />
          <circle cx={DX + DW / 2 + 70} cy={G - 237} r={12} fill="#c8d0d6" stroke={INK} strokeWidth={4} />
        </g>
      ) : (
        <g>
          <g transform={`rotate(${snap * 38} ${DX + DW / 2 - 100} ${G - 237})`}>
            <rect x={DX + DW / 2 - 110} y={G - 250} width={96} height={26} rx={6} fill="#4d5a63" stroke={INK} strokeWidth={6} />
          </g>
          <g transform={`translate(${snap * snap * 40} ${snap * snap * 260}) rotate(${snap * 80} ${DX + DW / 2 + 40} ${G - 237})`}>
            <rect x={DX + DW / 2 - 14} y={G - 250} width={94} height={26} rx={6} fill="#4d5a63" stroke={INK} strokeWidth={6} />
          </g>
          {snap < 0.6 ? (
            <g opacity={1 - snap / 0.6}>
              {[0, 1, 2, 3, 4].map((i) => (
                <line key={i} x1={DX + DW / 2 - 10} y1={G - 237} x2={DX + DW / 2 - 10 + Math.cos(i * 1.3) * (30 + snap * 90)} y2={G - 237 + Math.sin(i * 1.3) * (30 + snap * 90)} stroke="#ffd23f" strokeWidth={7} strokeLinecap="round" />
              ))}
            </g>
          ) : null}
        </g>
      )}
      {/* fog rolling along the sill, and billowing out of the door once it is open */}
      <g opacity={fog}>
        {Array.from({ length: 7 }).map((_, i) => {
          const x = DX - 520 + ((frame * (1.4 + (i % 3) * 0.5) + i * 170) % 1100);
          return <ellipse key={i} cx={x} cy={G - 24 - (i % 3) * 26} rx={210} ry={44} fill="#f1fbff" opacity={0.6} />;
        })}
        {open > 0.05
          ? Array.from({ length: 6 }).map((_, i) => {
              const p = ((frame * 0.03 + i / 6) % 1 + 1) % 1;
              return <ellipse key={i} cx={DX + (i % 2 ? 1 : -1) * p * 380} cy={G - 120 - (i % 3) * 60 + p * 40} rx={140 + p * 120} ry={70 + p * 50} fill="#f4fcff" opacity={0.75 * (1 - p) * open} />;
            })
          : null}
      </g>
      {slush > 0 ? (
        <g>
          <ellipse cx={DX - 260} cy={G + 4} rx={170 * slush} ry={34 * slush} fill="#e5eef2" stroke={INK} strokeWidth={5} />
          <ellipse cx={DX - 250} cy={G - 10} rx={110 * slush} ry={30 * slush} fill="#f7fbfd" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {water > 0 ? (
        <g>
          <ellipse cx={DX} cy={G + 24} rx={620 * water} ry={34 * water} fill="#8fd0f6" opacity={0.9} />
          <ellipse cx={DX} cy={G + 24} rx={480 * water} ry={20 * water} fill="#cfeeff" opacity={0.7} />
        </g>
      ) : null}
    </g>
  );
};

const FRAME0 = { x: DX, y: G - 110, z: 3.6 };

// ------------------------------------------------------------ inside the ice house

const Drip: React.FC<{ x: number; y: number; frame: number; seed: number }> = ({ x, y, frame, seed }) => {
  const p = ((frame + seed * 9) % 22) / 22;
  return <ellipse cx={x} cy={y + p * 120} rx={6} ry={11} fill="#8fd0f6" opacity={1 - p * 0.5} />;
};

const BLOCK_X = (i: number) => 560 + i * 210;

const Inside: React.FC<{ frame: number; n?: number; melt?: number; sledX?: number }> = ({ frame, n = 7, melt = 0, sledX }) => (
  <g>
    <rect x={-700} y={-1000} width={3800} height={3200} fill="#2d3b5a" />
    {[0, 1, 2, 3, 4].map((i) => (
      <ellipse key={i} cx={1200} cy={G} rx={1500 - i * 190} ry={1150 - i * 140} fill={i % 2 ? "#34456a" : "#3a4a6e"} stroke="#556a96" strokeWidth={8} />
    ))}
    {[-1, 1].map((d) => (
      <g key={d} transform={`translate(${1200 + d * 760} ${G - 700})`}>
        <line x1={0} y1={-600} x2={0} y2={-40} stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={0} r={170} fill="#ffd27a" opacity={0.12 + 0.04 * Math.sin(frame / 9)} />
        <rect x={-36} y={-40} width={72} height={90} rx={16} fill="#ffe39a" stroke={INK} strokeWidth={6} />
        <polygon points="-44,-40 0,-76 44,-40" fill="#4d5a63" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    ))}
    <rect x={-700} y={G - 6} width={3800} height={900} fill="#d4b45a" />
    {Array.from({ length: 30 }).map((_, i) => (
      <path key={i} d={`M${-300 + i * 110},${G + 20 + (i % 4) * 50} l50,-16 M${-280 + i * 110},${G + 30 + (i % 4) * 50} l40,10`} stroke="#a8872c" strokeWidth={6} strokeLinecap="round" />
    ))}
    {melt > 0.02 ? <ellipse cx={1250} cy={G + 60} rx={1300 * melt} ry={70 * melt} fill="#6fb8e8" opacity={0.92} /> : null}
    {Array.from({ length: 7 }).map((_, i) => {
      if (i >= Math.ceil(n - 0.001)) return null;
      const grow = Math.min(1, n - i);
      const h = 190 * (1 - 0.85 * melt) * (0.55 + 0.45 * grow);
      const w = 180 * (1 - 0.35 * melt);
      const x = BLOCK_X(i);
      return (
        <g key={i}>
          <polygon points={`${x - w / 2},${G - 14 - h} ${x - w / 2 + 36},${G - 14 - h - 30} ${x + w / 2 + 36},${G - 14 - h - 30} ${x + w / 2},${G - 14 - h}`} fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={x - w / 2} y={G - 14 - h} width={w} height={h} fill="#e3f4ff" stroke={INK} strokeWidth={7} />
          <polygon points={`${x + w / 2},${G - 14 - h} ${x + w / 2 + 36},${G - 14 - h - 30} ${x + w / 2 + 36},${G - 44} ${x + w / 2},${G - 14}`} fill="#bcdcf0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M${x - w / 2 + 20},${G - 14 - h + 30} l50,-12 M${x - w / 2 + 40},${G - 14 - h + 70} l40,-8`} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" opacity={0.9} />
          <path d={`M${x - w / 2 - 20},${G - 6} q20,-30 40,0 q20,-26 40,0 q20,-30 40,0 q20,-26 40,0 q20,-28 40,0`} fill="none" stroke="#d4b45a" strokeWidth={9} strokeLinecap="round" />
        </g>
      );
    })}
    {melt > 0.02 ? [0, 1, 2, 3, 4, 5].map((i) => <Drip key={i} x={BLOCK_X(i) - 20} y={G - 700} frame={frame} seed={i} />) : null}
    {sledX !== undefined ? (
      <g transform={`translate(${sledX} ${G - 6}) rotate(-72)`}>
        <rect x={-190} y={-52} width={380} height={26} rx={6} fill="#9c6a3a" stroke={INK} strokeWidth={6} />
        <path d="M-210,-6 q-24,0 -24,-40 M210,-6 h-420" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      </g>
    ) : null}
  </g>
);

// ------------------------------------------------------------ Dalia's window (the past)

const Room: React.FC<{ frame: number; flake: number; eight: number }> = ({ frame, flake, eight }) => (
  <g>
    <rect x={-700} y={-1000} width={3800} height={3200} fill="#f1dcae" />
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={-300 + i * 220} y={-200} width={70} height={G + 200} fill="#e8cf96" opacity={0.6} />
    ))}
    <rect x={-700} y={G - 6} width={3800} height={900} fill="#b88a5a" />
    {Array.from({ length: 6 }).map((_, i) => (
      <line key={i} x1={-700} y1={G + 40 + i * 70} x2={3100} y2={G + 40 + i * 70} stroke="#9a7040" strokeWidth={5} />
    ))}
    <rect x={930} y={G - 920} width={540} height={680} rx={14} fill="#ffb347" stroke={INK} strokeWidth={10} />
    <circle cx={1200} cy={G - 640} r={210} fill="#fff1a8" opacity={0.85} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M940,${G - 800 + i * 110} ${Array.from({ length: 4 }).map(() => "q60,-14 120,0 t120,0").join(" ")}`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.5} transform={`translate(${Math.sin(frame / 8 + i) * 16} 0)`} />
    ))}
    <line x1={1200} y1={G - 920} x2={1200} y2={G - 240} stroke={INK} strokeWidth={10} />
    <line x1={930} y1={G - 580} x2={1470} y2={G - 580} stroke={INK} strokeWidth={10} />
    <path d={`M900,${G - 940} q-20,300 30,620 l-150,0 q-30,-320 -20,-620 Z`} fill="#c9a0d8" stroke={INK} strokeWidth={7} />
    <path d={`M1500,${G - 940} q20,300 -30,620 l150,0 q30,-320 20,-620 Z`} fill="#c9a0d8" stroke={INK} strokeWidth={7} />
    {flake > 0 ? (
      <g transform={`translate(1090 ${G - 760}) scale(${flake})`} opacity={Math.min(1, flake * 2)}>
        {[0, 1, 2].map((i) => (
          <line key={i} x1={-60} y1={0} x2={60} y2={0} stroke="#ffffff" strokeWidth={11} strokeLinecap="round" transform={`rotate(${i * 60})`} />
        ))}
      </g>
    ) : null}
    {eight > 0 ? (
      <text x={1330} y={G - 700} fontSize={190 * eight} fontWeight={900} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={6} fontFamily="Montserrat" opacity={Math.min(1, eight * 2)}>
        8
      </text>
    ) : null}
  </g>
);

// ------------------------------------------------------------ the snowfield on Cold Gate

const Pass: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <Heaven tone="cold" frame={frame} />
    {[
      [200, G - 1100, 700],
      [1000, G - 1350, 800],
      [1900, G - 1200, 760],
    ].map(([x, y, w], i) => {
      const base = G - 80;
      const f = 0.4;
      const ly = y + (base - y) * f;
      return (
        <g key={i}>
          <polygon points={`${x - w},${base} ${x},${y} ${x + w},${base}`} fill="#b9cfe8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <polygon points={`${x - w * f},${ly} ${x},${y} ${x + w * f},${ly} ${x + w * 0.2},${ly - 50} ${x},${ly + 40} ${x - w * 0.2},${ly - 50}`} fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
    })}
    <rect x={-700} y={G - 90} width={3800} height={1100} fill="#f4fbff" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 9 }).map((_, i) => (
      <ellipse key={i} cx={i * 330 - 100} cy={G + 60 + (i % 3) * 70} rx={170} ry={26} fill="#d4e7f6" />
    ))}
    <g transform={`translate(2040 ${G - 40})`}>
      <rect x={-120} y={-170} width={240} height={170} fill="#c98a5a" stroke={INK} strokeWidth={7} />
      <polygon points="-150,-170 0,-260 150,-170" fill="#a8483a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={-34} y={-110} width={68} height={110} fill="#6a4424" stroke={INK} strokeWidth={5} />
    </g>
    {Array.from({ length: 40 }).map((_, i) => (
      <circle key={i} cx={random(`fx${i}`) * 2600 - 100} cy={((random(`fy${i}`) * 1500 + frame * (2 + (i % 3))) % 1500) - 300} r={4 + (i % 3)} fill="#ffffff" opacity={0.7} />
    ))}
  </g>
);

// ------------------------------------------------------------ the slope down to town

const Sheep: React.FC<{ x: number; frame: number; hop?: number }> = ({ x, frame, hop = 0 }) => (
  <g transform={`translate(${x} ${slopeY(x) - Math.abs(Math.sin(frame / 3)) * 40 * hop}) rotate(${SLOPE * (1 - hop)})`}>
    {[-34, -10, 14, 38].map((lx, i) => (
      <line key={i} x1={lx} y1={-30} x2={lx} y2={0} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    ))}
    <ellipse cx={0} cy={-62} rx={64} ry={46} fill="#fffdf5" stroke={INK} strokeWidth={6} />
    <circle cx={-40} cy={-80} r={26} fill="#fffdf5" stroke={INK} strokeWidth={5} />
    <circle cx={42} cy={-62} r={22} fill="#fffdf5" stroke={INK} strokeWidth={5} />
    <ellipse cx={74} cy={-64} rx={26} ry={22} fill="#3a3340" stroke={INK} strokeWidth={5} />
    <circle cx={80} cy={-70} r={5} fill="#fff" />
  </g>
);

const MillRide: React.FC<{ frame: number }> = ({ frame }) => (
  <g transform={`translate(1250 ${slopeY(1250)})`}>
    <rect x={-170} y={-380} width={340} height={380} fill="#d9a37a" stroke={INK} strokeWidth={8} />
    <polygon points="-210,-380 0,-540 210,-380" fill="#8a4b2f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-50} y={-150} width={100} height={150} fill="#6a4424" stroke={INK} strokeWidth={6} />
    <g transform={`translate(240 -230) rotate(${frame * 3})`}>
      <circle r={160} fill="none" stroke={INK} strokeWidth={12} />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={-9} y={-160} width={18} height={160} fill="#7a5233" stroke={INK} strokeWidth={4} transform={`rotate(${i * 45})`} />
      ))}
    </g>
  </g>
);

const CartRide: React.FC = () => (
  <g transform={`translate(1850 ${slopeY(1850)}) rotate(${SLOPE})`}>
    <rect x={-150} y={-190} width={300} height={110} rx={10} fill="#ffa94d" stroke={INK} strokeWidth={7} />
    {[-90, -20, 50, 110].map((x, i) => (
      <ellipse key={i} cx={x} cy={-205} rx={34} ry={20} fill="#d9902f" stroke={INK} strokeWidth={5} />
    ))}
    <circle cx={-90} cy={-60} r={56} fill="#8a5a34" stroke={INK} strokeWidth={8} />
    <circle cx={90} cy={-60} r={56} fill="#8a5a34" stroke={INK} strokeWidth={8} />
    <line x1={150} y1={-150} x2={290} y2={-110} stroke="#6a4424" strokeWidth={12} strokeLinecap="round" />
  </g>
);

const Slope: React.FC<{ frame: number; hop?: number }> = ({ frame, hop = 0 }) => (
  <g>
    <Heaven tone="hot" frame={frame} peaks />
    <path d={`M-700,${slopeY(-700)} L2900,${slopeY(2900)} L2900,${G + 900} L-700,${G + 900} Z`} fill="#9ccf5a" stroke={INK} strokeWidth={8} />
    <path d={`M-700,${slopeY(-700)} L360,${slopeY(360)} L260,${slopeY(260) + 90} L-700,${slopeY(-700) + 260} Z`} fill="#f4fbff" />
    {Array.from({ length: 22 }).map((_, i) => {
      const x = i * 130 - 200;
      return <path key={i} d={`M${x},${slopeY(x) + 70 + (i % 3) * 40} l16,-30 l16,30`} fill="none" stroke="#6ea83a" strokeWidth={6} strokeLinecap="round" />;
    })}
    <MillRide frame={frame} />
    <CartRide />
    {[560, 660, 770].map((x, i) => (
      <Sheep key={i} x={x} frame={frame + i * 5} hop={hop} />
    ))}
  </g>
);

// ------------------------------------------------------------ Yapton's square

const HOUSES = [
  { x: 790, w: 330, wall: "#b9d9f0", roof: "#7b5a8a" },
  { x: 1400, w: 330, wall: "#cfe8b5", roof: "#b5543f" },
  { x: 1770, w: 330, wall: "#f6d98a", roof: "#8a4b8f" },
  { x: 2140, w: 330, wall: "#f2b6c9", roof: "#a8483a" },
  { x: -170, w: 330, wall: "#f4b6a0", roof: "#a8483a" },
];

const Flame: React.FC<{ x: number; y: number; frame: number; seed: number }> = ({ x, y, frame, seed }) => (
  <path d={`M${x},${y} q-9,-14 0,-30 q9,16 0,30 Z`} fill="#ffd23f" stroke="#e8710a" strokeWidth={2} transform={`rotate(${Math.sin(frame / 3 + seed) * 8} ${x} ${y})`} />
);

const Town: React.FC<{ frame: number; tone: Tone; party?: boolean; hh?: number; mm?: number }> = ({ frame, tone, party, hh = 3, mm = 0 }) => {
  const day = tone === "hot";
  return (
    <g>
      <Heaven tone={tone} frame={frame} peaks />
      {HOUSES.map((h, i) => (
        <g key={i}>
          <rect x={h.x} y={G - 560} width={h.w} height={560} fill={day ? h.wall : "#c9ccd4"} stroke={INK} strokeWidth={8} />
          <polygon points={`${h.x - 20},${G - 560} ${h.x + h.w / 2},${G - 720} ${h.x + h.w + 20},${G - 560}`} fill={day ? h.roof : "#7e8696"} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <rect x={h.x + 40} y={G - 460} width={80} height={90} fill="#fff6d9" stroke={INK} strokeWidth={6} />
          <rect x={h.x + h.w - 120} y={G - 460} width={80} height={90} fill="#fff6d9" stroke={INK} strokeWidth={6} />
          <rect x={h.x + h.w / 2 - 45} y={G - 250} width={90} height={250} fill="#8a5a34" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      {/* the bakery */}
      <g>
        <rect x={190} y={G - 640} width={560} height={640} fill={day ? "#f1c58f" : "#cfc4b4"} stroke={INK} strokeWidth={8} />
        <rect x={210} y={G - 630} width={520} height={110} rx={14} fill="#7a3e2b" stroke={INK} strokeWidth={6} />
        <text x={470} y={G - 550} fontSize={78} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
          BAKERY
        </text>
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M${190 + i * 80},${G - 510} h80 v70 q-40,34 -80,0 Z`} fill={i % 2 ? "#ffffff" : "#e63946"} stroke={INK} strokeWidth={5} />
        ))}
        <rect x={230} y={G - 390} width={250} height={230} rx={8} fill="#bfe3f2" stroke={INK} strokeWidth={7} />
        {[0, 1].map((k) => (
          <ellipse key={k} cx={310 + k * 110} cy={G - 200} rx={44} ry={22} fill="#d9902f" stroke={INK} strokeWidth={4} />
        ))}
        <rect x={540} y={G - 330} width={150} height={330} rx={10} fill="#8a4b2f" stroke={INK} strokeWidth={7} />
      </g>
      {/* the clock tower */}
      <g transform={`translate(${TX} ${G - 860})`}>
        <rect x={-80} y={0} width={160} height={860} fill={day ? "#e8b48a" : "#c9ccd4"} stroke={INK} strokeWidth={8} />
        <polygon points="-100,0 0,-150 100,0" fill="#c2523f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <g transform="translate(0 130)">
          <circle r={64} fill="#fff8e7" stroke={INK} strokeWidth={7} />
          <line x1={0} y1={0} x2={0} y2={-32} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${(hh % 12) * 30 + mm * 0.5})`} />
          <line x1={0} y1={0} x2={0} y2={-50} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${mm * 6})`} />
        </g>
      </g>
      <rect x={-700} y={G - 30} width={3800} height={900} fill={day ? "#c9b79c" : "#b9bcc6"} />
      {Array.from({ length: 30 }).map((_, i) => {
        const row = Math.floor(i / 10);
        return <ellipse key={i} cx={(i % 10) * 250 + (row % 2) * 120 - 120} cy={G + 40 + row * 90} rx={80 + row * 8} ry={22 + row * 4} fill={day ? "#b8a487" : "#a4a8b4"} />;
      })}
      {party ? (
        <g>
          <path d={`M170,${G - 760} Q700,${G - 640} ${TX},${G - 700} T2330,${G - 760}`} fill="none" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 16 }).map((_, i) => {
            const x = 250 + i * 135;
            const y = G - 750 + Math.sin(i * 0.65) * 60 + (i > 7 ? 10 : 0);
            return <polygon key={i} points={`${x - 28},${y} ${x + 28},${y} ${x},${y + 70}`} fill={["#e63946", "#ffd23f", "#4dabf7", "#69db7c"][i % 4]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
          })}
          <g transform={`translate(${TABLE} ${G})`}>
            <rect x={-300} y={-260} width={600} height={28} rx={8} fill="#ffffff" stroke={INK} strokeWidth={6} />
            <path d={`M-300,-232 h600 l-30,160 h-540 Z`} fill="#fff6e8" stroke={INK} strokeWidth={6} />
            <rect x={-110} y={-350} width={220} height={92} rx={10} fill="#ffb3c6" stroke={INK} strokeWidth={6} />
            <rect x={-70} y={-420} width={140} height={70} rx={10} fill="#ffd9e2" stroke={INK} strokeWidth={6} />
            <text x={0} y={-296} fontSize={64} fontWeight={900} textAnchor="middle" fill="#7a1f1f" fontFamily="Montserrat">
              8
            </text>
            {[-56, -40, -24, -8, 8, 24, 40, 56].map((x, i) => (
              <g key={i}>
                <rect x={x - 3} y={-448} width={6} height={30} fill="#4dabf7" stroke={INK} strokeWidth={2} />
                <Flame x={x} y={-450} frame={frame} seed={i} />
              </g>
            ))}
          </g>
        </g>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------ small things

const ClockFace: React.FC<{ r: number; h: number; m: number }> = ({ r, h, m }) => (
  <g>
    <circle r={r} fill="#fff8e7" stroke={INK} strokeWidth={r * 0.1} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-r * 0.86} x2={0} y2={-r * (i % 3 ? 0.76 : 0.66)} stroke={INK} strokeWidth={i % 3 ? r * 0.04 : r * 0.07} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={r * 0.1} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={INK} strokeWidth={r * 0.06} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={r * 0.07} fill={INK} />
  </g>
);

const ClockClose: React.FC<{ frame: number; h: number; m: number; shake?: number }> = ({ frame, h, m, shake = 0 }) => (
  <>
    <rect x={-700} y={-1000} width={3800} height={3600} fill="#5a8fc9" />
    <rect x={-700} y={-1000} width={3800} height={3600} fill="#ffd27a" opacity={0.25} />
    <g transform={`translate(1200 980) rotate(${Math.sin(frame * 2.2) * shake})`}>
      <ClockFace r={420} h={h} m={m} />
    </g>
  </>
);

// A hud element placed by screen offset from the centre of the frame.
const hud = (cam: { x: number; y: number; z: number }, node: React.ReactNode) => (
  <g transform={`translate(${cam.x} ${cam.y}) scale(${1 / cam.z})`}>{node}</g>
);

const Thermo: React.FC<{ level: number }> = ({ level }) => (
  <g transform="translate(360 -640)">
    <rect x={-26} y={-190} width={52} height={330} rx={26} fill="#ffffff" stroke={INK} strokeWidth={7} />
    <rect x={-14} y={140 - 300 * level} width={28} height={300 * level} fill="#e63946" />
    <circle cx={0} cy={160} r={46} fill="#e63946" stroke={INK} strokeWidth={7} />
    <text x={-120} y={190} fontSize={100} fontWeight={900} textAnchor="end" fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke" fontFamily="Montserrat">
      {Math.round(70 + 26 * level)}°
    </text>
  </g>
);

const MiniClock: React.FC<{ h: number; m: number }> = ({ h, m }) => (
  <g transform="translate(-350 -700)">
    <ClockFace r={110} h={h} m={m} />
  </g>
);

const SledBody: React.FC<{ x: number; y: number; rot?: number; pile?: number; sag?: number }> = ({ x, y, rot = 0, pile = 0, sag = 0 }) => (
  <g transform={`translate(${x} ${y + sag}) rotate(${rot})`}>
    <path d="M-210,-6 q-26,0 -26,-40" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d="M-206,-2 h420" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <rect x={-190} y={-52} width={380} height={28} rx={6} fill="#9c6a3a" stroke={INK} strokeWidth={6} />
    {pile > 0 ? (
      <g>
        <path d={`M-180,-50 C-180,${-50 - 150 * pile - 40} 180,${-50 - 150 * pile - 40} 180,-50 Z`} fill="#f4fbff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M-110,${-50 - 60 * pile} q40,${-30 * pile} 90,${-10}`} fill="none" stroke="#cfe3f0" strokeWidth={7} strokeLinecap="round" />
      </g>
    ) : null}
  </g>
);

// ------------------------------------------------------------ the people

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });
const dalia = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "dalia", x, { s: 1.2, ...o });
const mum = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "mum", x, o);
const orr = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "orr", x, { s: 1.55, ...o });
const door = (c: Ctx, p: Partial<React.ComponentProps<typeof Door>> = {}) => <Door frame={c.frame} {...p} />;
const town = (c: Ctx, p: Partial<React.ComponentProps<typeof Town>> = {}) => <Town frame={c.frame} tone="hot" {...p} />;

const crowd = (c: Ctx, mood: "shock" | "happy" = "shock") => (
  <>
    {who(c, "b", 2100, { mood, flip: true })}
    {who(c, "c", 2260, { mood, flip: true })}
  </>
);

// ------------------------------------------------------------ the shots

const shots: Film["shots"] = {
  // "Nobody here may open the ice house. Yesterday, I opened it."
  rule: (c) => {
    const yes = c.at("yesterday", c.dur * 0.55);
    if (c.t < yes)
      return { cam: lerpCam(FRAME0, { x: DX, y: G - 330, z: 1.5 }, ease(c.t, 0.6, yes - 0.1)), set: door(c), actors: null };
    return {
      cam: lerpCam({ x: DX - 250, y: pipFace(c), z: 2.4 }, { x: DX - 250, y: pipFace(c), z: 2.9 }, ease(c.t, yes, end(c))),
      set: door(c),
      actors: pip(c, DX - 400, { mood: "shock", talk: c.t < c.dur, flip: false }),
    };
  },
  // "Ninety-one steps climb to a frosty stone hut. In July."
  hill: (c) => {
    const frosty = c.at("frosty", c.dur * 0.55);
    if (c.t < frosty)
      return { cam: lerpCam({ x: 420, y: G - 120, z: 1.5 }, { x: 1250, y: G - 540, z: 1.1 }, ease(c.t, 0, frosty)), set: <Hill frame={c.frame} />, actors: null };
    return { cam: lerpCam({ x: 1650, y: G - 800, z: 1.4 }, { x: HX, y: G - 880, z: 2.5 }, ease(c.t, frosty, end(c))), set: <Hill frame={c.frame} />, actors: null };
  },
  // "I'm Pip, the mailman. I asked the baker why. "Not a word," he said."
  pip: (c) => {
    const baker2 = c.at("baker", c.dur * 0.45);
    const word = c.at("word", c.dur * 0.78);
    if (c.t >= c.dur)
      return { cam: lerpCam({ x: 700, y: pipFace(c), z: 3.0 }, { x: 700, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)), set: town(c), actors: pip(c, 700, { mood: "happy", talk: true, flip: false }), shake: 5 };
    if (c.t < baker2) {
      const x = lin(c.t, 0, baker2, 300, 640);
      return { cam: lerpCam({ x: 560, y: G - 330, z: 1.8 }, { x: 640, y: G - 330, z: 2.1 }, ease(c.t, 0, baker2)), set: town(c), actors: pip(c, x, { mood: "smug", hold: "✉️", talk: true, flip: false, step: c.t < baker2 - 0.4 ? c.frame / 5 : undefined }) };
    }
    return {
      cam: lerpCam({ x: 850, y: G - 330, z: 1.7 }, { x: 850, y: G - 330, z: 1.95 }, ease(c.t, baker2, end(c))),
      set: town(c),
      actors: (
        <>
          {pip(c, 640, { mood: "happy", talk: c.t < baker2 + 1.2, flip: false })}
          {baker(c, 1060, { mood: c.t > word - 0.2 ? "smug" : "angry", flip: true, talk: c.t > word - 0.3 })}
        </>
      ),
      fx: c.t > word - 0.2 ? <Bubble x={1060} y={G - 520} p={Math.min(1, (c.t - word + 0.2) * 4)} text="…" /> : null,
    };
  },
  // "It was ninety-six degrees. I wanted one minute of cold."
  heat: (c) => {
    const degrees = c.at("degrees", c.dur * 0.4);
    const t = lin(c.t, 0, end(c), 0.3, 0.62);
    const cam = { x: stairX(t) + 160, y: stairY(t) - 220, z: lin(c.t, 0, end(c), 2.0, 1.5) };
    return {
      cam,
      set: <Hill frame={c.frame} />,
      actors: pip(c, stairX(t), { y: stairY(t), s: 1.0, mood: "sad", step: c.frame / 6, flip: false, hold: "✉️", rot: -2 }),
      fx: hud(cam, <Thermo level={ease(c.t, 0.2, degrees + 0.3)} />),
    };
  },
  // "I pulled the door. Creak. The latch snapped. Crack."
  pull: (c) => {
    const creak = c.at("creak", c.dur * 0.33);
    const crack = c.at("crack", c.dur * 0.82);
    if (c.t < crack - 0.15) {
      const open = ease(c.t, creak, crack - 0.2) * 0.45;
      return {
        cam: lerpCam({ x: DX - 260, y: G - 300, z: 1.7 }, { x: DX - 150, y: G - 280, z: 1.9 }, ease(c.t, 0, crack)),
        set: door(c, { open }),
        actors: pip(c, DX - 420 + (open > 0 ? -30 * open : 0), { mood: "happy", flip: false, rot: -4 * ease(c.t, creak - 0.2, creak) }),
        shake: c.t > creak && c.t < creak + 0.4 ? 2 : 0,
      };
    }
    return { cam: { x: DX + DW / 2 - 20, y: G - 250, z: 4.6 }, set: door(c, { open: 0.5, snap: ease(c.t, crack - 0.1, crack + 0.35) }), actors: null, shake: c.t < crack + 0.35 ? 9 : 0 };
  },
  // "Down in the square, the baker dropped his tray. Dalia's mum checked the clock. "Five o'clock," she whispered, and ran."
  clock: (c) => {
    const dropped = c.at("dropped", c.dur * 0.2);
    const checked = c.at("checked", c.dur * 0.36);
    const clk = c.at("clock", c.dur * 0.5);
    const whispered = c.at("whispered", c.dur * 0.68);
    const ran = c.at("ran", c.dur * 0.9);
    if (c.t < checked - 0.1) {
      const fall = ease(c.t, dropped, dropped + 0.5);
      return {
        cam: lerpCam({ x: 760, y: G - 360, z: 1.7 }, { x: 760, y: G - 340, z: 2.0 }, ease(c.t, 0, checked)),
        set: town(c, { party: true }),
        actors: baker(c, 700, { mood: c.t > dropped ? "shock" : "happy", flip: false, hold: c.t < dropped ? "🥖" : undefined }),
        fx: c.t > dropped ? (
          <g>
            {[0, 1, 2, 3].map((i) => (
              <text key={i} x={760 + i * 40 - 60} y={G - 240 + fall * 230} fontSize={80} textAnchor="middle" transform={`rotate(${i * 50 + fall * 160} ${760 + i * 40 - 60} ${G - 240 + fall * 230})`}>
                🥖
              </text>
            ))}
          </g>
        ) : null,
      };
    }
    if (c.t < clk + 0.1)
      return { cam: lerpCam({ x: 1100, y: G - 400, z: 1.6 }, { x: 1180, y: G - 420, z: 1.9 }, ease(c.t, checked, clk)), set: town(c, { party: true }), actors: mum(c, 1000, { mood: "shock", flip: false }) };
    if (c.t < whispered - 0.1)
      return { cam: lerpCam({ x: 1200, y: 980, z: 1.0 }, { x: 1200, y: 980, z: 1.08 }, ease(c.t, clk, whispered)), set: <ClockClose frame={c.frame} h={3} m={0} />, actors: null };
    if (c.t < ran - 0.1)
      return { cam: lerpCam({ x: 1050, y: pipFace(c), z: 2.4 }, { x: 1050, y: pipFace(c), z: 2.8 }, ease(c.t, whispered, ran)), set: town(c, { party: true, hh: 3, mm: 0 }), actors: mum(c, 1050, { mood: "shock", flip: false, talk: true }) };
    const x = lin(c.t, ran - 0.1, end(c), 1050, 1900);
    return { cam: lerpCam({ x: 1200, y: G - 340, z: 1.5 }, { x: 1700, y: G - 340, z: 1.3 }, ease(c.t, ran - 0.1, end(c))), set: town(c, { party: true }), actors: mum(c, x, { mood: "shock", flip: false, step: c.frame / 4 }) };
  },
  // "Seven summers ago, Dalia was born in a heat wave. "Snow," her grandfather promised. "When you're eight.""
  born: (c) => {
    const snow = c.at("snow", c.dur * 0.5);
    const eight = c.at("eight", c.dur * 0.9);
    return {
      cam: lerpCam({ x: 1050, y: G - 420, z: 1.5 }, { x: 1120, y: G - 440, z: 1.8 }, ease(c.t, 0, end(c))),
      set: <Room frame={c.frame} flake={ease(c.t, snow, snow + 0.4)} eight={ease(c.t, eight - 0.1, eight + 0.35)} />,
      actors: orr(c, 880, { mood: "happy", hold: "👶", flip: false, talk: c.t > snow - 0.2 && c.t < c.dur }),
      sepia: true,
    };
  },
  // "Snow never reaches Yapton. So every winter, old Orr sledded a load down from Cold Gate and packed it in straw."
  sled: (c) => {
    const sledded = c.at("sledded", c.dur * 0.38);
    const packed = c.at("packed", c.dur * 0.72);
    if (c.t < sledded - 0.1)
      return { cam: lerpCam({ x: 1100, y: G - 420, z: 1.0 }, { x: 1300, y: G - 420, z: 1.1 }, ease(c.t, 0, sledded)), set: town(c, { tone: "winter" }), actors: null, sepia: true };
    if (c.t < packed - 0.1) {
      const x = lin(c.t, sledded - 0.1, packed, 700, 1500);
      return {
        cam: lerpCam({ x: 900, y: G - 330, z: 1.5 }, { x: 1400, y: G - 330, z: 1.5 }, ease(c.t, sledded - 0.1, packed)),
        set: <Pass frame={c.frame} />,
        actors: (
          <>
            <SledBody x={x - 330} y={G - 6} pile={0.9} />
            {orr(c, x, { mood: "sad", step: c.frame / 6, flip: false, cane: false })}
          </>
        ),
        sepia: true,
      };
    }
    return {
      cam: lerpCam({ x: 520, y: G - 340, z: 1.5 }, { x: 540, y: G - 340, z: 1.8 }, ease(c.t, packed, end(c))),
      set: <Inside frame={c.frame} n={0.001 + ease(c.t, packed, packed + 0.8)} />,
      actors: orr(c, 360, { mood: "happy", flip: false, rot: 8 * Math.sin(ease(c.t, packed, packed + 0.6) * 3) }),
      sepia: true,
    };
  },
  // "Seven winters. Then his knees quit, and he gave me his sled."
  knees: (c) => {
    const winters = c.at("winters", c.dur * 0.2);
    const knees = c.at("knees", c.dur * 0.42);
    const gave = c.at("gave", c.dur * 0.68);
    if (c.t < knees - 0.15)
      return { cam: lerpCam({ x: 1000, y: G - 420, z: 0.64 }, { x: 1000, y: G - 400, z: 0.7 }, ease(c.t, 0, knees)), set: <Inside frame={c.frame} n={lin(c.t, 0.1, winters + 0.9, 0.01, 7)} />, actors: orr(c, 330, { mood: "happy", flip: false }), sepia: true };
    if (c.t < gave - 0.1) {
      const sag = ease(c.t, knees, knees + 0.4);
      return { cam: lerpCam({ x: 640, y: G - 300, z: 2.0 }, { x: 640, y: G - 280, z: 2.3 }, ease(c.t, knees, gave)), set: <Inside frame={c.frame} n={7} />, actors: orr(c, 620, { mood: "sad", flip: false, cane: true, y: G + sag * 22, rot: sag * 6 }), sepia: true };
    }
    return {
      cam: lerpCam({ x: 1130, y: G - 330, z: 1.3 }, { x: 1130, y: G - 330, z: 1.55 }, ease(c.t, gave, end(c))),
      set: <Inside frame={c.frame} n={7} />,
      actors: (
        <>
          <SledBody x={1140} y={G - 6} />
          {orr(c, 860, { mood: "sad", flip: false, cane: true })}
          {pip(c, 1420, { mood: "happy", flip: true, talk: false })}
        </>
      ),
    };
  },
  // "Now seven winters were running down the steps."
  melt: (c) => {
    const steps = c.at("steps", c.dur * 0.78);
    if (c.t < steps - 0.2)
      return {
        cam: lerpCam({ x: 1050, y: G - 380, z: 0.85 }, { x: 1050, y: G - 380, z: 1.0 }, ease(c.t, 0, steps)),
        set: <Inside frame={c.frame} n={7} melt={lin(c.t, 0, steps, 0.1, 0.75)} />,
        actors: pip(c, 1400, { mood: "shock", flip: true }),
      };
    return { cam: lerpCam({ x: 1700, y: G - 800, z: 1.2 }, { x: 800, y: G - 300, z: 1.2 }, ease(c.t, steps - 0.2, end(c))), set: <Hill frame={c.frame} water={1} fog={0.5} />, actors: null };
  },
  // "I shoveled slush into my bag and ran. By the bakery: a wet bag."
  bag: (c) => {
    const ran = c.at("ran", c.dur * 0.42);
    const bakery = c.at("bakery", c.dur * 0.72);
    if (c.t < ran - 0.2) {
      const dig = Math.sin(c.frame / 3);
      return {
        cam: lerpCam({ x: DX - 280, y: G - 300, z: 1.8 }, { x: DX - 280, y: G - 280, z: 2.0 }, ease(c.t, 0, ran)),
        set: door(c, { open: 0.5, slush: ease(c.t, 0.2, ran), water: 0.4 }),
        actors: pip(c, DX - 360, { mood: "shock", flip: false, hold: "🎒", rot: 6 + dig * 8, y: G }),
      };
    }
    if (c.t < bakery - 0.1) {
      const x = lin(c.t, ran - 0.2, bakery, 2300, 640);
      return { cam: lerpCam({ x: 2000, y: G - 330, z: 1.5 }, { x: 700, y: G - 330, z: 1.5 }, ease(c.t, ran - 0.2, bakery)), set: town(c, { party: true }), actors: pip(c, x, { mood: "shock", flip: true, hold: "🎒", step: c.frame / 3 }) };
    }
    return {
      cam: lerpCam({ x: 640, y: G - 330, z: 1.8 }, { x: 640, y: G - 330, z: 2.1 }, ease(c.t, bakery, end(c))),
      set: town(c, { party: true }),
      actors: pip(c, 640, { mood: "sad", flip: true, hold: "🎒", rot: 4 }),
      fx: [0, 1, 2].map((i) => {
        const p = ((c.frame + i * 7) % 20) / 20;
        return <ellipse key={i} cx={690 - i * 6} cy={G - 130 + p * 120} rx={6} ry={11} fill="#8fd0f6" opacity={1 - p} />;
      }),
    };
  },
  // "A quarter to four. I looked up at Cold Gate. Only my route goes there."
  quarter: (c) => {
    const looked = c.at("looked", c.dur * 0.3);
    const gate = c.at("gate", c.dur * 0.55);
    const route = c.at("route", c.dur * 0.78);
    if (c.t < looked - 0.1) return { cam: lerpCam({ x: 1200, y: 980, z: 1.0 }, { x: 1200, y: 980, z: 1.1 }, ease(c.t, 0, looked)), set: <ClockClose frame={c.frame} h={3} m={45} shake={1.2} />, actors: null, shake: 1.5 };
    const cam = lerpCam({ x: 1100, y: G - 380, z: 1.5 }, { x: 1500, y: G - 760, z: 0.8 }, ease(c.t, looked, gate + 0.5));
    return {
      cam,
      set: town(c, { party: true, hh: 3, mm: 45 }),
      actors: pip(c, 1050, { mood: "shock", flip: false, hold: "🎒" }),
      fx:
        c.t > route ? (
          <path d={`M1110,${G - 330} C1500,${G - 450} 1950,${G - 800} 2150,${G - 1230}`} fill="none" stroke="#e63946" strokeWidth={10} strokeDasharray="22 16" strokeLinecap="round" strokeDashoffset={-c.frame * 3} pathLength={1} opacity={ease(c.t, route, route + 0.4)} />
        ) : null,
    };
  },
  // "I climbed an hour. Snow, in July. I loaded the sled till it creaked."
  climb: (c) => {
    const snow = c.at("snow", c.dur * 0.35);
    const loaded = c.at("loaded", c.dur * 0.62);
    const creaked = c.at("creaked", c.dur * 0.93);
    if (c.t < snow - 0.1) {
      const x = lin(c.t, 0, snow, 1900, 700);
      const cam = lerpCam({ x: x - 100, y: slopeY(x) - 260, z: 1.5 }, { x: x - 100, y: slopeY(x) - 260, z: 1.5 }, 0);
      return {
        cam: { x: x - 100, y: cam.y, z: 1.5 },
        set: <Slope frame={c.frame} />,
        actors: (
          <>
            <SledBody x={x + 340} y={slopeY(x + 340) - 6} rot={SLOPE} />
            {pip(c, x, { y: slopeY(x), rot: -SLOPE - 8, mood: "sad", step: c.frame / 5, flip: true, hat: "🧢" })}
          </>
        ),
        fx: hud({ x: x - 100, y: cam.y, z: 1.5 }, <MiniClock h={3 + lin(c.t, 0, snow, 0.75, 1.75)} m={lin(c.t, 0, snow, 45, 45)} />),
      };
    }
    if (c.t < loaded - 0.1)
      return { cam: lerpCam({ x: 700, y: G - 420, z: 0.95 }, { x: 1300, y: G - 420, z: 1.05 }, ease(c.t, snow, loaded)), set: <Pass frame={c.frame} />, actors: pip(c, 700 + lin(c.t, snow, loaded, 0, 500), { flip: false, mood: "shock", step: c.frame / 6, hold: undefined }) };
    const pile = ease(c.t, loaded, creaked - 0.1);
    const dig = Math.sin(c.frame / 3);
    return {
      cam: lerpCam({ x: 1080, y: G - 280, z: 1.7 }, { x: 1080, y: G - 260, z: 1.95 }, ease(c.t, loaded, end(c))),
      set: <Pass frame={c.frame} />,
      actors: (
        <>
          <SledBody x={1220} y={G - 6} pile={0.15 + 0.85 * pile} sag={c.t > creaked ? 14 : 0} />
          {pip(c, 840, { mood: "happy", flip: false, rot: 5 + dig * 8 })}
        </>
      ),
      shake: c.t > creaked && c.t < creaked + 0.3 ? 4 : 0,
    };
  },
  // "Then I let go. Down past the sheep, the mill, the baker's cart. The bell rang five."
  ride: (c) => {
    const go = c.at("go", c.dur * 0.1);
    const sheep = c.at("sheep", c.dur * 0.3);
    const mill = c.at("mill", c.dur * 0.45);
    const cart = c.at("cart", c.dur * 0.62);
    const bell = c.at("bell", c.dur * 0.82);
    const keys: [number, number][] = [
      [0, -250],
      [go + 0.5, 20],
      [sheep + 0.45, 660],
      [mill + 0.45, 1250],
      [cart + 0.4, 1850],
      [bell, 2350],
    ];
    for (let i = 1; i < keys.length; i++) keys[i][0] = Math.max(keys[i][0], keys[i - 1][0] + 0.2);
    const x = interpolate(c.t, keys.map((k) => k[0]), keys.map((k) => k[1]), clamp);
    const riding = (
      <>
        <SledBody x={x + 40} y={slopeY(x + 40) - 6} rot={SLOPE} pile={0.9} />
        {pip(c, x - 20, { y: slopeY(x - 20) - 40, rot: SLOPE + 10, mood: "shock", flip: false })}
      </>
    );
    if (c.t >= bell + 0.05) return { cam: lerpCam({ x: 1200, y: 980, z: 1.0 }, { x: 1200, y: 980, z: 1.1 }, ease(c.t, bell, end(c))), set: <ClockClose frame={c.frame} h={5} m={0} shake={3} />, actors: null, shake: 3 };
    const near = (w: number) => c.t >= w - 0.3 && c.t < w + 0.7;
    let cam = { x: x + 250, y: slopeY(x) - 280, z: 1.3 };
    if (near(sheep)) cam = { x: 660, y: slopeY(660) - 140, z: 1.9 };
    else if (near(mill)) cam = { x: 1250, y: slopeY(1250) - 200, z: 1.5 };
    else if (near(cart)) cam = { x: 1850, y: slopeY(1850) - 120, z: 1.8 };
    return { cam, set: <Slope frame={c.frame} hop={x > 420 && x < 900 ? 1 : 0} />, actors: riding, shake: c.t > go + 0.4 ? 3 : 0 };
  },
  // "I slid into the square in a spray of white. Everyone froze."
  square: (c) => {
    const spray = c.at("spray", c.dur * 0.55);
    const froze = c.at("froze", c.dur * 0.85);
    const x = lin(c.t, 0, spray + 0.5, -300, 1000);
    const still = c.t > spray + 0.5;
    return {
      cam: c.t < froze - 0.3 ? lerpCam({ x: 200, y: G - 340, z: 1.2 }, { x: 1150, y: G - 340, z: 1.2 }, ease(c.t, 0, spray + 0.5)) : lerpCam({ x: 1150, y: G - 340, z: 1.2 }, { x: 1300, y: G - 360, z: 1.0 }, ease(c.t, froze - 0.3, end(c))),
      set: town(c, { party: true, hh: 5, mm: 0 }),
      actors: (
        <>
          {mum(c, 1260, { mood: "shock", flip: true })}
          {dalia(c, 1500, { mood: "shock", flip: true })}
          {baker(c, 1740, { mood: "shock", flip: true })}
          {orr(c, 1960, { mood: "shock", flip: true, cane: true })}
          {crowd(c)}
          <SledBody x={x + 40} y={G - 6} pile={1} />
          {pip(c, x - 30, { mood: "shock", flip: false, y: G - 40, rot: still ? 0 : 8 })}
        </>
      ),
      fx: (
        <g>
          {Array.from({ length: 16 }).map((_, i) => {
            const p = still ? Math.min(1, (c.t - spray - 0.5) / 0.8) : ((c.frame * 0.05 + i / 16) % 1);
            const age = still ? p : p;
            return <circle key={i} cx={x - 100 - i * 14 + (still ? i * 20 : 0)} cy={G - 40 - Math.abs(Math.sin(i * 2.1)) * 140 * (still ? 1 - p : 1) - (still ? p * 20 : 0)} r={9 + (i % 4) * 3} fill="#ffffff" stroke="#cfe3f0" strokeWidth={2} opacity={still ? 1 - age : 0.9} />;
          })}
        </g>
      ),
      shake: c.t < spray + 0.5 ? 3 : 0,
    };
  },
  // "Dalia scooped a handful. "It's colder than I thought," she said."
  dalia: (c) => {
    const scooped = c.at("scooped", c.dur * 0.22);
    const colder = c.at("colder", c.dur * 0.62);
    const done = c.t > scooped + 0.5;
    return {
      cam: lerpCam({ x: 1180, y: G - 270, z: 2.0 }, { x: 1180, y: G - 270, z: 2.5 }, ease(c.t, 0, end(c))),
      set: town(c, { party: true, hh: 5, mm: 0 }),
      actors: (
        <>
          <SledBody x={1000} y={G - 6} pile={1} />
          {pip(c, 840, { mood: "happy", flip: false })}
          {dalia(c, 1270, { mood: c.t > colder - 0.2 ? "shock" : "happy", flip: true, hold: done ? "❄️" : undefined, talk: c.t > colder - 0.3 })}
        </>
      ),
    };
  },
  // ""Who brought it?" she asked. "Not a word," I said."
  who: (c) => {
    const word = c.at("word", c.dur * 0.7);
    if (c.t < word - 0.25)
      return { cam: lerpCam({ x: 1150, y: pipFace(c) + 60, z: 2.6 }, { x: 1150, y: pipFace(c) + 60, z: 3.0 }, ease(c.t, 0, word)), set: town(c, { party: true, hh: 5, mm: 0 }), actors: dalia(c, 1150, { mood: "happy", flip: false, talk: true, s: 1.5, hold: "❄️" }) };
    return { cam: lerpCam({ x: 900, y: pipFace(c), z: 2.6 }, { x: 900, y: pipFace(c), z: 3.0 }, ease(c.t, word - 0.25, end(c))), set: town(c, { party: true, hh: 5, mm: 0 }), actors: pip(c, 900, { mood: "smug", flip: false, talk: c.t < c.dur }) };
  },
  // "Orr looked at his sled and said nothing. That's why..." (loops to the first line)
  end: (c) => {
    const why = c.at("thats", c.dur * 0.8);
    if (c.t < why - 0.5)
      return {
        cam: lerpCam({ x: 1300, y: G - 330, z: 1.1 }, { x: 1520, y: pipFace(c) + 10, z: 2.2 }, ease(c.t, 0.5, why - 0.5)),
        set: town(c, { party: true, hh: 5, mm: 0 }),
        actors: (
          <>
            <SledBody x={900} y={G - 6} pile={0.7} />
            {pip(c, 520, { mood: "happy", flip: false })}
            {dalia(c, 1100, { mood: "happy", flip: true, hold: "❄️" })}
            {mum(c, 1330, { mood: "happy", flip: true })}
            {orr(c, 1680, { mood: "smug", flip: true, cane: true, talk: c.t > why - 1.2 && c.t < why - 0.3 })}
          </>
        ),
      };
    return { cam: lerpCam({ x: DX, y: G - 300, z: 1.5 }, FRAME0, ease(c.t, why - 0.5, end(c) + 0.2)), set: door(c), actors: null };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "rule", word: "yesterday", sound: "swish", volume: 0.3 },
    { scene: "pull", word: "creak", sound: "slideDown", volume: 0.4 },
    { scene: "pull", word: "crack", sound: "thud", volume: 0.8 },
    { scene: "clock", word: "dropped", sound: "pop", volume: 0.5 },
    { scene: "clock", word: "clock", sound: "tick", volume: 0.5 },
    { scene: "born", word: "snow", sound: "sparkle", volume: 0.4 },
    { scene: "sled", word: "packed", sound: "pop", volume: 0.4 },
    { scene: "knees", word: "quit", sound: "thud", volume: 0.5 },
    { scene: "melt", word: "running", sound: "slideDown", volume: 0.4 },
    { scene: "bag", word: "ran", sound: "whoosh", volume: 0.4 },
    { scene: "quarter", word: "quarter", sound: "tick", volume: 0.5 },
    { scene: "climb", word: "creaked", sound: "boing", volume: 0.5 },
    { scene: "ride", word: "go", sound: "whoosh", volume: 0.6 },
    { scene: "ride", word: "five", sound: "ding", volume: 0.6 },
    { scene: "square", word: "spray", sound: "whoosh", volume: 0.5 },
    { scene: "dalia", word: "scooped", sound: "sparkle", volume: 0.4 },
  ],
};
