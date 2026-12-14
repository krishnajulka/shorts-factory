import React from "react";
import { interpolate, interpolateColors, random } from "remotion";
import { characterHeight } from "../../engine/characters";
import { Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND, Sky, Skyline } from "../sets";

// Places and props for "The Fire of Glass Lane": the snowy lane, Odell's glassworks, the beach,
// the belfry and the old workshop. Everything is drawn here as SVG.
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;

const FURN = 1400; // the furnace stands here, in the workshop and (through the window) in the lane
const POTY = G - 740;
const heatColor = (h: number) => interpolateColors(Math.max(0, Math.min(1, h)), [0, 0.25, 0.5, 0.75, 1], ["#3f3a44", "#a8321f", "#ff6a2b", "#ffa63d", "#ffd23f"]);

// ---------------------------------------------------------------- weather
const Snow: React.FC<{ frame: number; amount?: number }> = ({ frame, amount = 1 }) => (
  <g fill="#fff" opacity={0.9}>
    {Array.from({ length: Math.round(120 * amount) }).map((_, i) => (
      <circle key={i} cx={random(`sx${i}`) * 2600 - 100 + Math.sin(frame / 20 + i) * 30} cy={((random(`sy${i}`) * 1500 + frame * (4 + (i % 4))) % 1500) - 80} r={6 + (i % 4) * 3} />
    ))}
  </g>
);
const Rain: React.FC<{ frame: number }> = ({ frame }) => (
  <g stroke="#bfe0ff" strokeWidth={5} strokeLinecap="round" opacity={0.7}>
    {Array.from({ length: 220 }).map((_, i) => {
      const x = random(`rx${i}`) * 3000 - 300;
      const len = G + 270;
      const y = -150 + ((random(`ry${i}`) * len + frame * 46) % len);
      return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 52} />;
    })}
  </g>
);
const Gust: React.FC<{ frame: number }> = ({ frame }) => (
  <g stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7}>
    {Array.from({ length: 26 }).map((_, i) => {
      const y = G - 1100 + random(`gy${i}`) * 1100;
      const x = ((random(`gx${i}`) * 3200 + frame * (60 + (i % 5) * 14)) % 3400) - 500;
      return <line key={i} x1={x} y1={y} x2={x + 150 + (i % 3) * 60} y2={y - 6} />;
    })}
  </g>
);

// ---------------------------------------------------------------- fire and glass
const Flames: React.FC<{ x: number; y: number; w: number; h: number; frame: number; power: number }> = ({ x, y, w, h, frame, power }) => {
  const tongues = [-0.36, -0.18, 0, 0.18, 0.36];
  return (
    <g transform={`translate(${x} ${y})`}>
      {power < 0.4 ? (
        <g opacity={0.9 * (1 - power / 0.4) + 0.1}>
          {[-0.34, -0.2, -0.05, 0.1, 0.24, 0.36].map((o, i) => <ellipse key={i} cx={o * w} cy={-8} rx={w * 0.07} ry={14} fill={power > 0.02 ? "#ff5a1f" : "#6a3a30"} opacity={0.75 + 0.25 * Math.sin(frame / 6 + i)} />)}
        </g>
      ) : null}
      {power > 0.04
        ? tongues.map((o, i) => {
            const hh = h * power * (0.6 + 0.4 * Math.abs(Math.sin(frame / 5 + i * 1.7))) * (i === 2 ? 1 : 0.7);
            const sway = Math.sin(frame / 4 + i * 2) * 14 * power;
            const cx = o * w;
            const ww = w * 0.19;
            const d = (k: number) => `M${cx - ww * k},0 C${cx - ww * k},${-hh * k * 0.5} ${cx + sway - ww * 0.3 * k},${-hh * k * 0.6} ${cx + sway},${-hh * k} C${cx + sway + ww * 0.3 * k},${-hh * k * 0.6} ${cx + ww * k},${-hh * k * 0.5} ${cx + ww * k},0 Z`;
            return (
              <g key={i}>
                <path d={d(1)} fill="#ff7a1a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <path d={d(0.6)} fill="#ffd23f" />
              </g>
            );
          })
        : null}
    </g>
  );
};
const Sparks: React.FC<{ x: number; y: number; w: number; frame: number; power: number; lean?: number }> = ({ x, y, w, frame, power, lean = 0 }) =>
  power < 0.15 ? null : (
    <g>
      {Array.from({ length: 16 }).map((_, i) => {
        const p = ((frame * 0.8 + i * 11) % 58) / 58;
        return <circle key={i} cx={x + (random(`sp${i}`) - 0.5) * w + Math.sin(p * 7 + i) * 26 + lean * p * 220} cy={y - p * 520 * power} r={7 * (1 - p) + 1} fill={i % 3 ? "#ffd23f" : "#ff8a3d"} opacity={1 - p} />;
      })}
    </g>
  );
const Steam: React.FC<{ x: number; y: number; frame: number; amount: number; w?: number }> = ({ x, y, frame, amount, w = 260 }) =>
  amount <= 0.01 ? null : (
    <g>
      {Array.from({ length: 12 }).map((_, i) => {
        const p = ((frame * 1.3 + i * 7) % 48) / 48;
        return <circle key={i} cx={x + (random(`st${i}`) - 0.5) * w + Math.sin(p * 6 + i) * 30} cy={y - p * 380} r={34 + p * 78} fill="#f4f6fa" opacity={0.85 * (1 - p) * Math.min(1, amount)} />;
      })}
    </g>
  );

// The big clay pot of molten glass, seen through its round opening. crack 0..1 grows hairlines.
const CRACKS = [
  "M-6,-120 L10,-84 L-14,-52 L8,-14 L-10,26 L12,70 L-4,116",
  "M10,-84 L52,-62 L84,-70 L112,-36",
  "M-14,-52 L-58,-36 L-92,-52 L-114,-18",
  "M8,-14 L46,10 L78,6 M-10,26 L-50,52 L-82,46",
];
const Pot: React.FC<{ x: number; y: number; heat: number; crack: number; frame: number }> = ({ x, y, heat, crack, frame }) => {
  const col = heatColor(heat);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={150} fill="#a9694a" stroke={INK} strokeWidth={9} />
      <circle r={122} fill={col} stroke={INK} strokeWidth={6} />
      <circle r={96} fill={heatColor(heat + 0.12)} opacity={0.55 + 0.1 * Math.sin(frame / 6)} />
      <path d="M-80,24 Q-30,-34 22,2 T84,-14 M-60,64 Q-10,20 40,50 T88,36" fill="none" stroke={heatColor(heat + 0.3)} strokeWidth={9} strokeLinecap="round" opacity={0.75 * Math.min(1, heat * 2)} transform={`rotate(${Math.sin(frame / 40) * 6})`} />
      <ellipse cx={-38} cy={-52} rx={34} ry={14} fill="#fff" opacity={0.28 * heat + 0.05} transform="rotate(-30 -38 -52)" />
      {crack > 0.01 ? (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {CRACKS.map((d, i) => {
            const p = Math.max(0, Math.min(1, crack * 1.5 - i * 0.22));
            return p > 0 ? <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={INK} strokeWidth={9} /> : null;
          })}
          {CRACKS.map((d, i) => {
            const p = Math.max(0, Math.min(1, crack * 1.5 - i * 0.22));
            return p > 0 ? <path key={`l${i}`} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke="#e9eef5" strokeWidth={3} transform="translate(2 -2)" /> : null;
          })}
        </g>
      ) : null}
    </g>
  );
};

// ---------------------------------------------------------------- glass animals on the shelf
const TINT = ["#7ad7f0", "#f7a8c4", "#ffe27a", "#9be08f", "#c7a6ff"];
const Animal: React.FC<{ x: number; y: number; kind: number }> = ({ x, y, kind }) => {
  const col = TINT[kind % TINT.length];
  const common = { fill: col, stroke: INK, strokeWidth: 4, fillOpacity: 0.86 } as const;
  const k = kind % 3;
  return (
    <g transform={`translate(${x} ${y})`}>
      {k === 0 ? (
        <>
          <path d="M-46,-30 L-76,-52 L-70,-8 Z" {...common} />
          <ellipse cx={0} cy={-30} rx={46} ry={26} {...common} />
          <circle cx={22} cy={-36} r={5} fill={INK} />
        </>
      ) : k === 1 ? (
        <>
          <ellipse cx={0} cy={-32} rx={30} ry={26} {...common} />
          <circle cx={22} cy={-62} r={16} {...common} />
          <path d="M34,-62 L52,-56 L34,-52 Z" fill="#ffb347" stroke={INK} strokeWidth={3} />
          <path d="M-26,-30 L-58,-18 L-30,-12 Z" {...common} />
          <circle cx={26} cy={-66} r={3.5} fill={INK} />
        </>
      ) : (
        <>
          <ellipse cx={0} cy={-22} rx={32} ry={22} {...common} />
          <circle cx={30} cy={-44} r={17} {...common} />
          <path d="M20,-58 L24,-76 L34,-60 Z M38,-58 L48,-74 L50,-54 Z" {...common} />
          <path d="M-30,-22 Q-62,-30 -52,-60" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <path d="M-30,-22 Q-62,-30 -52,-60" fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" />
          <circle cx={36} cy={-46} r={3.5} fill={INK} />
        </>
      )}
      <path d="M-18,-40 q10,-10 22,-8" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.8} />
    </g>
  );
};

// ---------------------------------------------------------------- the workshop
const ROTA: [string, string][] = [["MON", "BAKER"], ["TUE", ""], ["WED", "MAE"], ["THU", "OTTO"], ["FRI", "LU"], ["SAT", "IVY"], ["SUN", "ROY"]];
const BOARD_X = 1930;
const BOARD_Y = G - 1090;
type WorksProps = {
  frame: number;
  fire: number;
  heat: number;
  crack?: number;
  steam?: number;
  old?: boolean;
  win?: "day" | "night" | "dawn";
  hour?: number;
  mark?: number; // highlighted rota row, -1 none
  pip?: number; // 0..1 how much of "PIP" is chalked on Tuesday
  pipe?: number; // the blowpipe hangs on the nail (0..1 how much cobweb)
  sparks?: boolean;
};
const Works: React.FC<WorksProps> = ({ frame, fire, heat, crack = 0, steam = 0, old, win = "day", hour = 3.7, mark = -1, pip = 0, pipe = -1, sparks = true }) => {
  const winCol = win === "night" ? "#1b2250" : win === "dawn" ? "#ffd9b0" : "#cfe8f7";
  const ambient = Math.max(0, 0.46 * (1 - fire) + (win === "night" ? 0.18 : 0));
  return (
    <>
      <defs>
        <radialGradient id="fglow">
          <stop offset="0" stopColor="#ffb347" stopOpacity={0.9} />
          <stop offset="1" stopColor="#ff7a1a" stopOpacity={0} />
        </radialGradient>
        <clipPath id="pipclip">
          <rect x={BOARD_X + 250} y={BOARD_Y + 120} width={Math.max(0, 230 * pip)} height={130} />
        </clipPath>
      </defs>
      <rect x={-400} y={-400} width={3200} height={G + 400} fill={old ? "#a98a6b" : "#d9b48f"} />
      {Array.from({ length: 24 }).map((_, i) => <line key={i} x1={i * 130 - 300} y1={-400} x2={i * 130 - 300} y2={G} stroke="#b8946d" strokeWidth={5} opacity={0.5} />)}
      <rect x={-400} y={G - 1230} width={3200} height={34} fill="#6b4a35" stroke={INK} strokeWidth={6} />
      <rect x={-400} y={G - 40} width={3200} height={900} fill="#6b4a35" />
      {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={i * 240 - 300} y1={G - 40} x2={i * 240 - 460} y2={G + 800} stroke={INK} strokeWidth={4} opacity={0.25} />)}
      <rect x={-400} y={G - 50} width={3200} height={16} fill="#4b3223" />
      {/* the window */}
      <g>
        <rect x={140} y={G - 1000} width={250} height={440} rx={12} fill={winCol} stroke={INK} strokeWidth={9} />
        {win === "night" ? Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={170 + random(`w${i}`) * 190} cy={G - 970 + random(`v${i}`) * 380} r={3 + random(`u${i}`) * 3} fill="#fff" opacity={0.8} />) : null}
        {win === "day" ? Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={160 + ((random(`wx${i}`) * 230 + Math.sin(frame / 18 + i) * 10) % 230)} cy={G - 990 + ((random(`wy${i}`) * 420 + frame * (2 + (i % 3))) % 420)} r={5} fill="#fff" />) : null}
        <path d={`M265,${G - 1000} v440 M140,${G - 780} h250`} stroke={INK} strokeWidth={7} />
        <rect x={125} y={G - 560} width={280} height={24} rx={6} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
      </g>
      {/* the shelves */}
      {[G - 470, G - 760].map((sy, r) => (
        <g key={sy}>
          {Array.from({ length: old ? 2 : 5 }).map((_, i) => <Animal key={i} x={500 + i * 108 + (r ? 30 : 0)} y={sy} kind={i + r * 2} />)}
          <rect x={440} y={sy} width={560} height={20} rx={6} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      {/* the furnace */}
      <rect x={FURN - 80} y={-400} width={160} height={G - 900 + 400} fill="#7a3d30" stroke={INK} strokeWidth={8} />
      <rect x={FURN - 430} y={G - 900} width={860} height={900} rx={44} fill="#a2523f" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 13 }).map((_, i) => <line key={i} x1={FURN - 420} y1={G - 880 + i * 70} x2={FURN + 420} y2={G - 880 + i * 70} stroke="#7a3d30" strokeWidth={5} />)}
      {Array.from({ length: 13 }).flatMap((_, r) => Array.from({ length: 9 }).map((__, k) => <line key={`${r}-${k}`} x1={FURN - 420 + k * 100 + (r % 2) * 50} y1={G - 880 + r * 70} x2={FURN - 420 + k * 100 + (r % 2) * 50} y2={G - 880 + r * 70 + 70} stroke="#7a3d30" strokeWidth={4} />))}
      <path d={`M${FURN - 270},${G - 80} V${G - 420} Q${FURN - 270},${G - 590} ${FURN},${G - 590} Q${FURN + 270},${G - 590} ${FURN + 270},${G - 420} V${G - 80} Z`} fill="#241210" stroke={INK} strokeWidth={10} />
      <ellipse cx={FURN} cy={G - 100} rx={230} ry={14} fill={fire > 0.05 ? "#ff7a1a" : "#3a2420"} opacity={0.5 * fire + 0.2} />
      <Flames x={FURN} y={G - 92} w={460} h={430} frame={frame} power={fire} />
      {[-150, 10, 140].map((o, i) => <rect key={i} x={FURN + o - 80} y={G - 118 - (i % 2) * 6} width={170} height={36} rx={16} fill="#3b2a22" stroke={INK} strokeWidth={6} opacity={0.95} />)}
      <Pot x={FURN} y={POTY} heat={heat} crack={crack} frame={frame} />
      {fire > 0.1 ? <ellipse cx={FURN} cy={G - 350} rx={760} ry={640} fill="url(#fglow)" opacity={0.3 * fire + 0.04 * Math.sin(frame / 6)} /> : null}
      {sparks ? <Sparks x={FURN} y={G - 520} w={380} frame={frame} power={fire} /> : null}
      <Steam x={FURN} y={G - 300} frame={frame} amount={steam} />
      {/* the rota, the clock */}
      {!old ? (
        <g>
          <rect x={BOARD_X} y={BOARD_Y} width={470} height={640} rx={14} fill="#2f4a3d" stroke="#8a5a3a" strokeWidth={16} />
          <text x={BOARD_X + 235} y={BOARD_Y + 66} fontSize={54} fontWeight={900} textAnchor="middle" fill="#f3efe0" fontFamily="Montserrat" letterSpacing={6}>
            NIGHT WATCH
          </text>
          {ROTA.map(([day, name], i) => (
            <g key={day}>
              {mark === i ? <rect x={BOARD_X + 14} y={BOARD_Y + 96 + i * 76} width={442} height={66} rx={10} fill="#ffd23f" opacity={0.3} /> : null}
              <text x={BOARD_X + 34} y={BOARD_Y + 146 + i * 76} fontSize={44} fontWeight={800} fill="#c9d6cf" fontFamily="Montserrat">
                {day}
              </text>
              <text x={BOARD_X + 250} y={BOARD_Y + 146 + i * 76} fontSize={44} fontWeight={800} fill="#f3efe0" fontFamily="Montserrat">
                {name}
              </text>
              <line x1={BOARD_X + 20} x2={BOARD_X + 450} y1={BOARD_Y + 160 + i * 76} y2={BOARD_Y + 160 + i * 76} stroke="#f3efe0" strokeWidth={2} opacity={0.35} />
            </g>
          ))}
          {pip > 0 ? (
            <text x={BOARD_X + 250} y={BOARD_Y + 222} fontSize={52} fontWeight={900} fill="#fff7a8" fontFamily="Montserrat" clipPath="url(#pipclip)">
              PIP
            </text>
          ) : null}
        </g>
      ) : null}
      <g transform={`translate(1000 ${G - 1090})`}>
        <circle r={86} fill="#fff8e7" stroke={INK} strokeWidth={9} />
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-72} x2={0} y2={i % 3 ? -64 : -54} stroke={INK} strokeWidth={i % 3 ? 4 : 7} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-48} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${(hour % 12) * 30})`} />
        <line x1={0} y1={0} x2={0} y2={-68} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${hour * 360})`} />
        <circle r={8} fill={INK} />
      </g>
      {/* the nail and the blowpipe */}
      {old ? (
        <g>
          {[1860, 2260].map((nx) => <circle key={nx} cx={nx} cy={G - 800} r={12} fill="#555" stroke={INK} strokeWidth={4} />)}
          {pipe >= 0 ? (
            <g>
              <g transform={`translate(1870 ${G - 822})`}>
                <line x1={0} y1={0} x2={400} y2={0} stroke={INK} strokeWidth={16} strokeLinecap="round" />
                <line x1={0} y1={0} x2={400} y2={0} stroke="#c9ced6" strokeWidth={8} strokeLinecap="round" />
                <rect x={-26} y={-12} width={40} height={24} rx={8} fill="#8a5a3a" stroke={INK} strokeWidth={5} />
              </g>
              <g opacity={Math.min(1, pipe)} stroke="#fff" strokeWidth={3} fill="none">
                <path d={`M1790,${G - 900} L1860,${G - 800} L1950,${G - 880}`} />
                <path d={`M1800,${G - 760} L1860,${G - 800} L1930,${G - 740}`} />
                <path d={`M1780,${G - 840} Q1840,${G - 820} 1860,${G - 800} Q1910,${G - 830} 1950,${G - 850}`} />
                <path d={`M2200,${G - 900} L2260,${G - 800} L2340,${G - 880}`} />
              </g>
            </g>
          ) : null}
        </g>
      ) : null}
      {ambient > 0 ? <rect x={-400} y={-400} width={3200} height={G + 400} fill="#14122f" opacity={ambient} /> : null}
    </>
  );
};

// ---------------------------------------------------------------- the lane
const WALLS = ["#f2c6a0", "#c8e3c4", "#f7d6e0", "#cfd8f2"];
const HOUSES = [
  { x: -120, w: 480, c: 0, h: 880 },
  { x: 400, w: 520, c: 1, h: 960 },
  { x: 1930, w: 520, c: 2, h: 900 },
];
const WINDOWS = [
  { x: 60, y: G - 640 },
  { x: 250, y: G - 640 },
  { x: 560, y: G - 700 },
  { x: 770, y: G - 700 },
  { x: 2090, y: G - 660 },
  { x: 2290, y: G - 660 },
];
const NEIGH = ["a", "b", "c", "a", "b", "c"];
const Facade: React.FC<{ frame: number; light: "day" | "dusk" | "night"; open: number[]; lit: boolean }> = ({ frame, light, open, lit }) => {
  const dark = light !== "day";
  return (
    <g>
      {HOUSES.map((h, k) => (
        <g key={k}>
          <rect x={h.x} y={G - h.h} width={h.w} height={h.h - 20} fill={WALLS[h.c]} stroke={INK} strokeWidth={8} />
          <polygon points={`${h.x - 20},${G - h.h} ${h.x + h.w / 2},${G - h.h - 170} ${h.x + h.w + 20},${G - h.h}`} fill="#b5483a" stroke={INK} strokeWidth={8} />
          <path d={`M${h.x - 30},${G - h.h + 6} Q${h.x + h.w / 2},${G - h.h - 200} ${h.x + h.w + 30},${G - h.h + 6} Q${h.x + h.w / 2},${G - h.h - 150} ${h.x - 30},${G - h.h + 6} Z`} fill="#f4f8ff" stroke="#c9d6ea" strokeWidth={5} />
          <rect x={h.x + h.w / 2 - 70} y={G - 330} width={140} height={310} rx={64} fill={["#3a7bd5", "#8a4b2f", "#2f8f6b"][k]} stroke={INK} strokeWidth={8} />
        </g>
      ))}
      {WINDOWS.map((w, i) => {
        const o = open[i] ?? 0;
        return (
          <g key={i}>
            <rect x={w.x - 60} y={w.y - 80} width={120} height={170} rx={10} fill={lit || o > 0.05 ? (dark ? "#ffd773" : "#bfe3f2") : dark ? "#3a3a5e" : "#cfeaf2"} stroke={INK} strokeWidth={7} />
            {o < 0.05 ? <path d={`M${w.x},${w.y - 80} v170 M${w.x - 60},${w.y + 5} h120`} stroke={INK} strokeWidth={5} /> : null}
            <rect x={w.x - 70} y={w.y + 88} width={140} height={20} rx={5} fill="#f4f8ff" stroke={INK} strokeWidth={5} />
          </g>
        );
      })}
      {void frame}
    </g>
  );
};
const ShutterPair: React.FC<{ open: number[] }> = ({ open }) => (
  <g>
    {WINDOWS.map((w, i) => {
      const o = open[i] ?? 0;
      const sw = 62 * (1 - 0.8 * o);
      return (
        <g key={i}>
          <rect x={w.x - 60 - sw * (0.2 + 0.8 * o) - o * 6} y={w.y - 80} width={sw} height={170} fill="#2f8f6b" stroke={INK} strokeWidth={5} />
          <rect x={w.x + 60 + o * 6 + sw * 0.2 * (1 - o)} y={w.y - 80} width={sw} height={170} fill="#2f8f6b" stroke={INK} strokeWidth={5} />
        </g>
      );
    })}
  </g>
);

type LaneProps = { frame: number; light?: "day" | "dusk" | "night"; fire?: number; heat?: number; crack?: number; open?: number[]; smoke?: number; lean?: number; woodWet?: boolean };
const WORKS = { x0: 1010, x1: 1900, top: G - 1010 };
const Lane: React.FC<LaneProps> = ({ frame, light = "day", fire = 1, heat = 1, crack = 0, open = [], smoke = 1, lean = 0 }) => {
  const dark = light !== "day";
  return (
    <>
      <Sky mood={dark ? "dusk" : "day"} frame={frame} />
      {!dark ? <rect x={-400} y={-400} width={3200} height={G + 400} fill="#aebfd0" opacity={0.42} /> : null}
      <Skyline mood={dark ? "dusk" : "day"} />
      <Cobbles mood={dark ? "dusk" : "day"} />
      <path d={`M-400,${G - 30} Q300,${G - 80} 900,${G - 36} T2000,${G - 40} T2800,${G - 60} V${G + 900} H-400 Z`} fill="#eef4ff" opacity={0.95} />
      <Facade frame={frame} light={light} open={open} lit={light !== "day"} />
      <ShutterPair open={open} />
      {/* the glassworks */}
      <rect x={WORKS.x0} y={WORKS.top} width={WORKS.x1 - WORKS.x0} height={G - WORKS.top - 20} fill="#c7664d" stroke={INK} strokeWidth={9} />
      {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={WORKS.x0} y1={WORKS.top + 60 + i * 90} x2={WORKS.x1} y2={WORKS.top + 60 + i * 90} stroke="#a3503b" strokeWidth={5} />)}
      <polygon points={`${WORKS.x0 - 30},${WORKS.top} ${(WORKS.x0 + WORKS.x1) / 2},${WORKS.top - 180} ${WORKS.x1 + 30},${WORKS.top}`} fill="#7a3e2b" stroke={INK} strokeWidth={9} />
      <path d={`M${WORKS.x0 - 40},${WORKS.top + 8} Q${(WORKS.x0 + WORKS.x1) / 2},${WORKS.top - 230} ${WORKS.x1 + 40},${WORKS.top + 8} Q${(WORKS.x0 + WORKS.x1) / 2},${WORKS.top - 170} ${WORKS.x0 - 40},${WORKS.top + 8} Z`} fill="#f4f8ff" stroke="#c9d6ea" strokeWidth={5} />
      <rect x={FURN - 70} y={WORKS.top - 420} width={140} height={330} fill="#7a3d30" stroke={INK} strokeWidth={8} />
      <rect x={FURN - 90} y={WORKS.top - 450} width={180} height={50} rx={8} fill="#5b2d24" stroke={INK} strokeWidth={8} />
      <rect x={FURN - 95} y={WORKS.top - 470} width={190} height={34} rx={14} fill="#f4f8ff" stroke="#c9d6ea" strokeWidth={4} />
      <rect x={1230} y={WORKS.top + 80} width={340} height={96} rx={14} fill="#2f6f73" stroke={INK} strokeWidth={8} />
      <text x={1400} y={WORKS.top + 150} fontSize={72} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
        GLASS
      </text>
      {/* the fire window */}
      <path d={`M${FURN - 190},${G - 90} V${G - 520} Q${FURN - 190},${G - 700} ${FURN},${G - 700} Q${FURN + 190},${G - 700} ${FURN + 190},${G - 520} V${G - 90} Z`} fill="#241210" stroke={INK} strokeWidth={12} />
      <Flames x={FURN} y={G - 100} w={330} h={380} frame={frame} power={fire} />
      <Pot x={FURN} y={G - 520} heat={heat} crack={crack} frame={frame} />
      <path d={`M${FURN - 190},${G - 90} V${G - 520} Q${FURN - 190},${G - 700} ${FURN},${G - 700} Q${FURN + 190},${G - 700} ${FURN + 190},${G - 520} V${G - 90}`} fill="none" stroke="#8a5a3a" strokeWidth={22} />
      <path d={`M${FURN},${G - 700} V${G - 90} M${FURN - 190},${G - 330} H${FURN + 190}`} stroke="#8a5a3a" strokeWidth={9} opacity={0.9} />
      <rect x={FURN - 215} y={G - 96} width={430} height={30} rx={8} fill="#f4f8ff" stroke={INK} strokeWidth={6} />
      {fire > 0.1 ? <ellipse cx={FURN} cy={G - 40} rx={520} ry={90} fill="#ffb347" opacity={0.28 * fire + 0.05 * Math.sin(frame / 6)} /> : null}
      <rect x={1740} y={G - 450} width={140} height={430} rx={14} fill="#8a4b2f" stroke={INK} strokeWidth={8} />
      <circle cx={1760} cy={G - 230} r={10} fill="#ffd23f" />
      {smoke > 0 ? (
        <g>
          {Array.from({ length: 6 }).map((_, i) => {
            const p = ((frame * 0.7 + i * 17) % 100) / 100;
            return <circle key={i} cx={FURN + p * 90 * (1 + lean)} cy={WORKS.top - 480 - p * 420} r={36 + p * 70} fill={fire > 0.2 ? "#e9e4ee" : "#fff"} opacity={0.65 * (1 - p) * Math.min(1, smoke) * (0.3 + fire * 0.7)} />;
          })}
        </g>
      ) : null}
      <Sparks x={FURN} y={WORKS.top - 470} w={90} frame={frame} power={fire * 0.8} lean={lean} />
      {/* the pail by the door, the wood pile */}
      <WoodPile x={680} />
      <Pail x={1680} y={G} />
      {dark ? <rect x={-400} y={-400} width={3200} height={G + 900} fill={light === "night" ? "#141a4a" : "#6a2f6a"} opacity={light === "night" ? 0.5 : 0.22} /> : null}
      {fire > 0.1 ? <ellipse cx={FURN} cy={G - 200} rx={620} ry={520} fill="url(#fglow2)" opacity={0.18 * fire} /> : null}
      <defs>
        <radialGradient id="fglow2">
          <stop offset="0" stopColor="#ffb347" stopOpacity={0.9} />
          <stop offset="1" stopColor="#ff7a1a" stopOpacity={0} />
        </radialGradient>
      </defs>
    </>
  );
};

const Pail: React.FC<{ x: number; y: number; rot?: number; s?: number; full?: number }> = ({ x, y, rot = 0, s = 1, full = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-52,-120 Q0,-200 52,-120" fill="none" stroke={INK} strokeWidth={9} />
    <path d="M-60,-120 L-46,0 L46,0 L60,-120 Z" fill="#8f9bb0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-64} y={-132} width={128} height={22} rx={8} fill="#b9c3d4" stroke={INK} strokeWidth={6} />
    {full > 0 ? <ellipse cx={0} cy={-122} rx={52} ry={9} fill="#7cc8ff" opacity={full} /> : null}
    <path d="M-34,-100 L-28,-20" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
  </g>
);

const WoodPile: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${G})`}>
    {[0, 1, 2].flatMap((r) => Array.from({ length: 5 - r }).map((_, k) => (
      <g key={`${r}${k}`} transform={`translate(${-190 + k * 80 + r * 40} ${-48 - r * 74})`}>
        <circle r={42} fill="#7b6a58" stroke={INK} strokeWidth={6} />
        <circle r={26} fill="#a79482" stroke="#5d4c3c" strokeWidth={4} />
        <circle r={10} fill="#6b5a48" />
        <path d="M-20,-30 q10,-10 24,-12" stroke="#bfe0ff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.8} />
      </g>
    )))}
    <path d="M-250,-208 Q-60,-270 230,-210 Q250,-190 120,-190 Q-80,-170 -250,-190 Z" fill="#f4f8ff" stroke="#c9d6ea" strokeWidth={5} />
  </g>
);

// ---------------------------------------------------------------- the beach
const Beach: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Sky mood="day" frame={frame} />
    <rect x={-400} y={G - 560} width={3200} height={560} fill="#4aa3df" />
    <rect x={-400} y={G - 560} width={3200} height={90} fill="#7fc4ee" />
    {Array.from({ length: 9 }).map((_, i) => {
      const y = G - 520 + i * 52;
      return <path key={i} d={`M-400,${y} ${Array.from({ length: 14 }).map((__, k) => `q100,${-24 + Math.sin(frame / 12 + i + k) * 14} 200,0`).join(" ")}`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />;
    })}
    <path d={`M-400,${G - 80} Q600,${G - 130} 1400,${G - 70} T2800,${G - 90} V${G + 900} H-400 Z`} fill="#f1d9a0" />
    <path d={`M-400,${G - 80} Q600,${G - 130} 1400,${G - 70} T2800,${G - 90}`} fill="none" stroke="#fff" strokeWidth={22} opacity={0.8} />
    {Array.from({ length: 7 }).map((_, i) => <ellipse key={i} cx={random(`sd${i}`) * 2400} cy={G + 60 + random(`se${i}`) * 300} rx={40} ry={9} fill="#d9bf86" />)}
    {[0, 1, 2].map((i) => {
      const x = ((frame * (3 + i) + i * 700) % 3000) - 300;
      return (
        <path key={i} transform={`translate(${x} ${G - 800 + i * 70 + Math.sin(frame / 10 + i) * 14})`} d="M-30,0 Q-15,-22 0,0 Q15,-22 30,0" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      );
    })}
    {/* her shoes, left on the sand */}
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${1130 + i * 70} ${G + 20})`}>
        <path d="M-30,-20 C-30,-40 -4,-42 6,-26 C18,-18 36,-18 40,-4 L-30,0 Z" fill="#8a4b2f" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </>
);

// ---------------------------------------------------------------- the belfry
const Belfry: React.FC<{ frame: number; swing: number }> = ({ frame, swing }) => (
  <>
    <rect x={-400} y={-400} width={3200} height={G + 900} fill="#aebfd0" />
    <Snow frame={frame} amount={0.7} />
    <rect x={700} y={G - 1250} width={1000} height={1500} fill="#c9b9a2" stroke={INK} strokeWidth={10} />
    <path d={`M780,${G - 120} V${G - 960} Q780,${G - 1180} 1200,${G - 1180} Q1620,${G - 1180} 1620,${G - 960} V${G - 120} Z`} fill="#3a3040" stroke={INK} strokeWidth={10} />
    <rect x={720} y={G - 1230} width={960} height={50} fill="#8f8070" stroke={INK} strokeWidth={8} />
    <rect x={1000} y={G - 1160} width={400} height={30} rx={10} fill="#6b4a35" stroke={INK} strokeWidth={8} />
    <g transform={`translate(1200 ${G - 1130}) rotate(${swing})`}>
      <path d="M-120,360 C-120,200 -90,60 -50,30 L50,30 C90,60 120,200 120,360 Q0,400 -120,360 Z" fill="#d9a53a" stroke={INK} strokeWidth={9} />
      <path d="M-70,300 C-70,200 -52,110 -30,80" stroke="#fff3c4" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.7} />
      <circle cx={Math.sin((swing * Math.PI) / 180) * -40} cy={390} r={26} fill="#5b4a3a" stroke={INK} strokeWidth={6} />
      <rect x={-20} y={-10} width={40} height={50} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
    </g>
    <g transform={`translate(1200 ${G - 520})`}>
      <circle r={190} fill="#fff8e7" stroke={INK} strokeWidth={14} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-165} x2={0} y2={i % 3 ? -148 : -128} stroke={INK} strokeWidth={i % 3 ? 7 : 12} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-100} stroke={INK} strokeWidth={14} strokeLinecap="round" transform="rotate(120)" />
      <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={9} strokeLinecap="round" transform="rotate(0)" />
      <circle r={14} fill={INK} />
    </g>
  </>
);

// ---------------------------------------------------------------- props
const Letters: React.FC<{ x: number; y: number; burn?: number; rot?: number }> = ({ x, y, burn = 0, rot = -8 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${i * 14} ${-i * 10}) rotate(${i * 5})`}>
        <rect x={-62} y={-42} width={124} height={84} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={5} />
        <path d="M-62,-42 L0,10 L62,-42" fill="none" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    {burn > 0 ? (
      <g>
        <circle cx={22} cy={-20} r={20 * burn} fill="#1b1410" />
        <circle cx={22} cy={-20} r={26 * burn} fill="none" stroke="#ff8a3d" strokeWidth={5} />
      </g>
    ) : null}
  </g>
);
const Envelope: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-52} y={-34} width={104} height={68} rx={5} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <path d="M-52,-34 L0,8 L52,-34" fill="none" stroke={INK} strokeWidth={4} />
    <rect x={-48} y={14} width={50} height={14} fill="#e63946" />
  </g>
);
const BagOnFloor: React.FC<{ x: number; open?: number; wet?: boolean; frame: number }> = ({ x, open = 0, wet, frame }) => (
  <g transform={`translate(${x} ${G})`}>
    <ellipse cx={0} cy={4} rx={150} ry={22} fill="#6fb6e6" opacity={wet ? 0.55 : 0} />
    <path d="M-100,-10 Q-110,-150 -40,-170 L40,-170 Q110,-150 100,-10 Z" fill="#9a5b30" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-100,-120 Q0,-60 100,-120" fill="none" stroke={INK} strokeWidth={7} />
    <path d={`M-96,-134 Q0,${-70 - open * 60} 96,-134 L90,-170 L-90,-170 Z`} fill="#b36f3c" stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={-92} r={11} fill="#ffd23f" stroke={INK} strokeWidth={4} />
    <path d="M-76,-120 Q-82,-60 -74,-20" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.35} fill="none" />
    {[0, 1, 2].map((i) => {
      const p = ((frame / 26 + i / 3) % 1);
      return wet ? <circle key={i} cx={-70 + i * 6} cy={-120 + p * 110} r={7 * (1 - p * 0.5)} fill="#bfe0ff" opacity={0.9 * (1 - p)} /> : null;
    })}
    <path d="M-60,-170 Q-90,-290 -10,-300 Q40,-290 40,-250" fill="none" stroke={INK} strokeWidth={10} opacity={0} />
  </g>
);
const Log: React.FC<{ x: number; y: number; rot?: number; wet?: boolean; dry?: boolean; s?: number }> = ({ x, y, rot = 0, wet, dry, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-80} y={-18} width={160} height={36} rx={16} fill={dry ? "#d7b184" : "#5b4a3a"} stroke={INK} strokeWidth={5} />
    <ellipse cx={80} cy={0} rx={12} ry={18} fill={dry ? "#ecd0a6" : "#7b6a58"} stroke={INK} strokeWidth={4} />
    {wet ? <path d="M-50,-12 q6,-10 18,-8 M10,-14 q8,-8 18,-6" stroke="#bfe0ff" strokeWidth={5} strokeLinecap="round" fill="none" /> : null}
  </g>
);
const Bulb: React.FC<{ x: number; y: number; r: number; glow: number }> = ({ x, y, r, glow }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 12 * glow} fill="#ffb347" opacity={0.25 * glow} />
    <circle r={r} fill={heatColor(0.5 + 0.4 * glow)} stroke={INK} strokeWidth={6} opacity={0.95} />
    <ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.25} ry={r * 0.12} fill="#fff" opacity={0.5} transform={`rotate(-30 ${-r * 0.3} ${-r * 0.35})`} />
  </g>
);

// A scarf: Odell as a woman and as a girl, the same teal scarf.
const TEAL = "#1fa39b";
const Odell: React.FC<{ c: Ctx; x: number; o?: WhoOptions }> = ({ c, x, o = {} }) => {
  const s = o.s ?? 1.5;
  return (
    <>
      {who(c, "odell", x, o)}
      <g transform={`translate(${x} ${o.y ?? G}) rotate(${o.rot ?? 0}) scale(${o.flip ? -s : s} ${s})`}>
        <path d="M30,-82 L56,-78 L50,-32 L28,-36 Z" fill={TEAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-77,-104 Q0,-72 77,-104 L75,-78 Q0,-46 -75,-78 Z" fill={TEAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-60,-92 l10,10 M-20,-82 l10,10 M20,-82 l10,10" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      </g>
    </>
  );
};
// Soot on Pip after the night's work.
const Soot: React.FC<{ x: number; s?: number; y?: number; amount: number }> = ({ x, s = 1.5, y = G, amount }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={amount}>
    <ellipse cx={-52} cy={-70} rx={30} ry={20} fill={INK} opacity={0.8} />
    <ellipse cx={58} cy={-62} rx={30} ry={20} fill={INK} opacity={0.8} />
    <ellipse cx={-12} cy={-130} rx={26} ry={14} fill={INK} opacity={0.7} />
    <ellipse cx={34} cy={-148} rx={20} ry={12} fill={INK} opacity={0.4} />
    <ellipse cx={0} cy={-30} rx={44} ry={16} fill={INK} opacity={0.7} />
  </g>
);

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });
const odell = (c: Ctx, x: number, o: WhoOptions = {}) => <Odell c={c} x={x} o={{ hat: "👒", ...o }} />;
const dad = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "dad", x, { hat: "🎩", ...o });
const faceY = (c: Ctx, id: string, s = 1.5) => G - characterHeight(c.cast[id]) * s * 0.6;

const lane = (c: Ctx, o: Partial<LaneProps> = {}) => <Lane frame={c.frame} {...o} />;
const works = (c: Ctx, o: Partial<WorksProps> = {}) => <Works frame={c.frame} fire={1} heat={1} {...o} />;

// ---------------------------------------------------------------- the shots
const FIRE_CLOSE: Cam = { x: FURN, y: G - 330, z: 3.4 };

const shots: Film["shots"] = {
  // "Nobody here may ever put out Odell's fire. Yesterday, I put it out."
  rule: (c) => {
    const yes = c.at("yesterday", 2.7);
    if (c.t < yes)
      return {
        cam: lerpCam(FIRE_CLOSE, { x: 1250, y: 930, z: 0.98 }, ease(c.t, 0.6, yes - 0.1)),
        set: lane(c),
        actors: pip(c, 950, { mood: "happy", hold: "✉️" }),
        fx: <Snow frame={c.frame} />,
      };
    return {
      cam: lerpCam({ x: 950, y: pipFace(c), z: 2.5 }, { x: 950, y: pipFace(c), z: 3.1 }, ease(c.t, yes, end(c))),
      set: lane(c),
      actors: pip(c, 950, { mood: "sad", talk: c.t < c.dur }),
      fx: <Snow frame={c.frame} />,
    };
  },
  // "Sixty-one years it has burned on Glass Lane. Snow, rain, wind. Never dark."
  lane: (c) => {
    const sn = c.at("snow", 3) - 0.1;
    const rn = c.at("rain", 3.5) - 0.1;
    const wd = c.at("wind", 4) - 0.1;
    const nv = c.at("never", 4.4) - 0.1;
    if (c.t < sn) return { cam: lerpCam({ x: 1080, y: G - 560, z: 1.4 }, { x: 1400, y: G - 540, z: 1.4 }, ease(c.t, 0, sn + 0.2)), set: lane(c), actors: null, fx: <Snow frame={c.frame} amount={0.5} /> };
    if (c.t < rn) return { cam: lerpCam({ x: 1300, y: G - 520, z: 1.2 }, { x: 1330, y: G - 480, z: 1.35 }, ease(c.t, sn, rn)), set: lane(c), actors: null, fx: <Snow frame={c.frame} amount={2} /> };
    if (c.t < wd) return { cam: lerpCam({ x: 1330, y: G - 480, z: 1.35 }, { x: 1340, y: G - 450, z: 1.5 }, ease(c.t, rn, wd)), set: lane(c, { light: "night" }), actors: null, fx: <Rain frame={c.frame} /> };
    if (c.t < nv) return { cam: lerpCam({ x: 1340, y: G - 450, z: 1.5 }, { x: 1360, y: G - 440, z: 1.65 }, ease(c.t, wd, nv)), set: lane(c, { light: "dusk", lean: 1.2 }), actors: null, fx: <Gust frame={c.frame} /> };
    return { cam: lerpCam({ x: FURN, y: G - 380, z: 2.2 }, { x: FURN, y: G - 340, z: 3.0 }, ease(c.t, nv, end(c))), set: lane(c, { light: "night" }), actors: null, fx: <Snow frame={c.frame} amount={0.6} /> };
  },
  // "I'm Pip, the mailman. I asked the baker why. He said, "It's not your fire. Go deliver something."" + Yap! Yap! YAP!
  pip: (c) => {
    const ask = c.at("asked", 1.4) - 0.2;
    const said = c.at("said", 3.4);
    const go = c.at("go", 5.2);
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 1500, y: pipFace(c), z: 3 }, { x: 1500, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: lane(c),
        actors: pip(c, 1500, { mood: "happy", talk: true }),
        fx: <Snow frame={c.frame} />,
        shake: 5,
      };
    if (c.t < ask)
      return { cam: lerpCam({ x: 1500, y: G - 330, z: 2 }, { x: 1500, y: G - 330, z: 2.3 }, ease(c.t, 0, ask)), set: lane(c), actors: pip(c, 1500, { mood: "smug", hold: "✉️", talk: true }), fx: <Snow frame={c.frame} /> };
    const bak = c.t >= said;
    return {
      cam: bak && c.t < go ? lerpCam({ x: 1790, y: G - 340, z: 2.1 }, { x: 1790, y: G - 340, z: 2.4 }, ease(c.t, said, go)) : lerpCam({ x: 1650, y: G - 330, z: 1.5 }, { x: 1650, y: G - 330, z: 1.7 }, ease(c.t, ask, c.dur)),
      set: lane(c),
      actors: (
        <>
          {pip(c, 1520, { mood: c.t > go ? "sad" : "happy", talk: c.t < said })}
          {baker(c, 1820, { flip: c.t < go, mood: "smug", talk: bak && c.t < go + 0.9 })}
        </>
      ),
      fx: <Snow frame={c.frame} />,
    };
  },
  // "Then a spark burned a hole in my letters. So I threw the pail by the door. Hiss."
  spark: (c) => {
    const spark = c.at("spark", 1.0);
    const burned = c.at("burned", 1.5);
    const so = c.at("so", 2.7);
    const threw = c.at("threw", 3.3);
    const hiss = c.at("hiss", 4.2);
    const fire = 1 - ease(c.t, hiss - 0.05, hiss + 0.3);
    const sp = ease(c.t, spark - 0.1, spark + 0.4);
    const lift = ease(c.t, so, threw - 0.05);
    const thr = ease(c.t, threw - 0.05, hiss - 0.12);
    const px = 700;
    const burn = ease(c.t, burned - 0.1, burned + 0.5);
    const pail = thr > 0
      ? { x: px + 140 + (FURN - 200 - px - 140) * thr, y: G - 280 - Math.sin(thr * Math.PI) * 160, rot: 20 + thr * 110 }
      : { x: 560 + (px + 140 - 560) * lift, y: G - 260 * lift, rot: 0 };
    return {
      cam: lerpCam({ x: 900, y: G - 400, z: 1.3 }, { x: 960, y: G - 400, z: 1.4 }, ease(c.t, 0, end(c))),
      set: works(c, { fire, steam: c.t > hiss ? 1 : 0, sparks: true }),
      actors: (
        <>
          {pip(c, px, { mood: c.t > spark ? "shock" : "happy", talk: c.t < spark })}
          <Letters x={px + 120} y={G - 230} burn={burn} />
          {sp > 0 && sp < 1 ? <circle cx={FURN - 280 + (px + 140 - FURN + 280) * sp} cy={G - 330 - Math.sin(sp * Math.PI) * 120} r={14} fill="#ffd23f" stroke="#ff7a1a" strokeWidth={5} /> : null}
          {c.t > burned && c.t < so ? [0, 1, 2].map((i) => {
            const p = ((c.t * 1.4 + i / 3) % 1);
            return <circle key={i} cx={px + 140 + Math.sin(i * 3 + p * 5) * 14} cy={G - 280 - p * 160} r={12 + p * 20} fill="#d8d8de" opacity={0.7 * (1 - p)} />;
          }) : null}
          <Pail x={pail.x} y={pail.y} rot={pail.rot} full={thr > 0.1 ? 0 : 1} />
          {thr > 0.02 && thr < 1 ? [0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={px + 140 + (FURN - 200 - px - 140) * Math.max(0, thr - 0.04 - i * 0.03)} cy={G - 280 - Math.sin(Math.max(0, thr - 0.04 - i * 0.03) * Math.PI) * 160 + i * 6} r={11} fill="#7cc8ff" stroke="#3b8ed0" strokeWidth={3} />
          )) : null}
        </>
      ),
      shake: c.t > hiss && c.t < hiss + 0.3 ? 8 : 0,
    };
  },
  // "The roar stopped. Windows flew open all down the lane."
  quiet: (c) => {
    const w = c.at("windows", 2.1) - 0.1;
    if (c.t < w)
      return {
        cam: lerpCam({ x: 1150, y: G - 470, z: 1.15 }, { x: 1280, y: G - 520, z: 1.45 }, ease(c.t, 0, w)),
        grey: true,
        set: works(c, { fire: 0, heat: 0.95, steam: 1 - ease(c.t, 0, w) * 0.6 }),
        actors: (
          <>
            {pip(c, 760, { mood: "shock" })}
            <Pail x={560} y={G} rot={80} s={0.9} full={0} />
          </>
        ),
      };
    const open = WINDOWS.map((_, i) => ease(c.t, w + 0.05 + i * 0.16, w + 0.3 + i * 0.16));
    return {
      cam: lerpCam({ x: 700, y: G - 520, z: 1.0 }, { x: 1500, y: G - 520, z: 1.0 }, ease(c.t, w, end(c))),
      grey: true,
      set: lane(c, { fire: 0, heat: 0.9, open, smoke: 0.4 }),
      actors: (
        <>
          {WINDOWS.map((win, i) => (open[i] > 0.5 ? who(c, NEIGH[i], win.x, { y: win.y + 86, s: 0.78, mood: "shock", hat: undefined }) : null))}
        </>
      ),
    };
  },
  // "The baker stared at the glass pot. "Forty minutes," he whispered. "Then it cracks.""
  clock: (c) => {
    const forty = c.at("forty", 2.6) - 0.15;
    const then = c.at("then", 4.7) - 0.1;
    if (c.t < forty)
      return {
        cam: lerpCam({ x: 1000, y: G - 480, z: 1.25 }, { x: 1020, y: G - 500, z: 1.35 }, ease(c.t, 0, forty)),
        set: works(c, { fire: 0, heat: 0.85, crack: 0.04 }),
        actors: (
          <>
            {pip(c, 720, { mood: "sad" })}
            {baker(c, 980, { mood: "shock" })}
          </>
        ),
      };
    if (c.t < then)
      return {
        cam: lerpCam({ x: 940, y: faceY(c, "baker"), z: 2.4 }, { x: 940, y: faceY(c, "baker"), z: 2.9 }, ease(c.t, forty, then)),
        set: works(c, { fire: 0, heat: 0.8, crack: 0.05 }),
        actors: baker(c, 960, { mood: "shock", talk: true }),
      };
    return {
      cam: lerpCam({ x: FURN, y: POTY, z: 2.2 }, { x: FURN, y: POTY, z: 2.6 }, ease(c.t, then, end(c))),
      set: works(c, { fire: 0, heat: 0.75 - 0.1 * ease(c.t, then, end(c)), crack: 0.05 + 0.4 * ease(c.t, then, end(c)) }),
      actors: null,
    };
  },
  // "And Odell was at the sea. Her first afternoon off in sixty-one years."
  sea: (c) => {
    const off = c.at("off", 3.4);
    return {
      cam: lerpCam({ x: 1250, y: G - 460, z: 1.15 }, { x: 1330, y: G - 420, z: 2.0 }, ease(c.t, 0, end(c))),
      set: <Beach frame={c.frame} />,
      warm: true,
      actors: odell(c, 1330, { mood: c.t > off ? "happy" : "smug", flip: true, hat: "👒" }),
    };
  },
  // "Long ago, Odell's father blew glass here. One night, little Odell kept watch."
  father: (c) => {
    const blew = c.at("blew", 1.8);
    const night = c.at("night", 3.7) - 0.1;
    if (c.t < night) {
      const b = ease(c.t, blew, blew + 1.2);
      return {
        cam: lerpCam({ x: 1120, y: G - 420, z: 1.2 }, { x: 1180, y: G - 400, z: 1.4 }, ease(c.t, 0, night)),
        sepia: true,
        set: works(c, { old: true, win: "day", hour: 2 }),
        actors: (
          <>
            {dad(c, 880, { mood: "happy", talk: c.t < blew })}
            <g>
              <line x1={990} y1={G - 270} x2={1250} y2={G - 250} stroke={INK} strokeWidth={14} strokeLinecap="round" />
              <line x1={990} y1={G - 270} x2={1250} y2={G - 250} stroke="#c9ced6" strokeWidth={6} strokeLinecap="round" />
              <Bulb x={1280} y={G - 248} r={12 + 62 * b} glow={b} />
            </g>
          </>
        ),
      };
    }
    return {
      cam: lerpCam({ x: 1150, y: G - 330, z: 1.5 }, { x: 1180, y: G - 300, z: 1.8 }, ease(c.t, night, end(c))),
      sepia: true,
      set: works(c, { old: true, win: "night", hour: 9.2 }),
      actors: (
        <>
          <rect x={1060} y={G - 70} width={110} height={70} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={7} />
          {odell(c, 1115, { s: 0.85, y: G - 60, hat: undefined, mood: "happy" })}
          {dad(c, 480 - 300 * ease(c.t, night, night + 1.2), { mood: "sad", step: c.frame / 8, flip: true })}
        </>
      ),
    };
  },
  // "He told her, "Dry first, Odie. Always dry first.""
  told: (c) => {
    const dry = c.at("dry", 0.8);
    const first = c.at("first", 1.2);
    const always = c.at("always", 2.2);
    const stick = (t0: number, i: number) => {
      const p = ease(c.t, t0, t0 + 0.55);
      if (p <= 0 || p >= 1) return null;
      return <Log key={i} x={1180 + (FURN - 200 - 1180) * p} y={G - 70 - Math.sin(p * Math.PI) * 120} rot={-20 + p * 40} dry s={0.5} />;
    };
    const boost = Math.max(0, 1 - Math.abs(c.t - dry - 0.5) * 1.4) * 0.15;
    return {
      cam: lerpCam({ x: 1180, y: G - 300, z: 1.6 }, { x: 1190, y: G - 300, z: 1.85 }, ease(c.t, 0, end(c))),
      sepia: true,
      warm: true,
      set: works(c, { old: true, win: "night", hour: 9.3, fire: 0.75 + boost }),
      actors: (
        <>
          {dad(c, 1000, { mood: "happy", talk: c.t < c.dur })}
          {odell(c, 1360, { s: 0.85, y: G, flip: true, hat: undefined, mood: "happy" })}
          <g>
            {[0, 1, 2, 3].map((i) => <Log key={i} x={1180 + i * 6} y={G - 22 - i * 18} rot={i % 2 ? 6 : -4} dry s={0.5} />)}
            {[0, 1, 2].map((i) => <Log key={`w${i}`} x={1275 + i * 8} y={G - 18 - i * 18} rot={i % 2 ? -6 : 5} wet s={0.5} />)}
            <ellipse cx={1285} cy={G + 8} rx={60} ry={9} fill="#6fb6e6" opacity={0.5} />
          </g>
          {stick(dry, 0)}
          {stick(first + 0.2, 1)}
          {stick(always, 2)}
        </>
      ),
    };
  },
  // "She fell asleep. The fire went out. By morning, the glass had cracked."
  asleep: (c) => {
    const fell = c.at("fell", 0.4);
    const fire = c.at("fire", 2.3);
    const out = c.at("out", 2.8);
    const morning = c.at("morning", 4.4) - 0.1;
    const sleep = ease(c.t, fell, fell + 1.2);
    const f = 1 - ease(c.t, out - 0.2, out + 1.3);
    if (c.t < fire - 0.1)
      return {
        cam: lerpCam({ x: 1150, y: G - 200, z: 2.3 }, { x: 1150, y: G - 180, z: 2.7 }, ease(c.t, 0, fire)),
        sepia: true,
        set: works(c, { old: true, win: "night", hour: 9.4, fire: 0.8 }),
        actors: (
          <>
            <rect x={1060} y={G - 70} width={110} height={70} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={7} />
            {odell(c, 1115 - 30 * sleep, { s: 0.85, y: G - 60 + 30 * sleep, rot: -28 * sleep, hat: undefined, mood: "sad" })}
            {sleep > 0.6 ? ["z", "Z", "Z"].map((ch, i) => <text key={i} x={1190 + i * 40} y={G - 280 - i * 60 - ((c.frame / 3 + i * 9) % 30)} fontSize={50 + i * 14} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={3} fontFamily="Montserrat" opacity={0.9}>{ch}</text>) : null}
          </>
        ),
      };
    if (c.t < morning)
      return {
        cam: lerpCam({ x: 1180, y: G - 320, z: 1.5 }, { x: 1300, y: G - 360, z: 1.35 }, ease(c.t, fire, morning)),
        sepia: true,
        set: works(c, { old: true, win: "night", hour: 9.4, fire: f, heat: 0.4 + 0.55 * f, sparks: true }),
        actors: (
          <>
            <rect x={1060} y={G - 70} width={110} height={70} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={7} />
            {odell(c, 1085, { s: 0.85, y: G - 30, rot: -28, hat: undefined, mood: "sad" })}
          </>
        ),
      };
    const k = ease(c.t, morning, end(c) - 0.2);
    return {
      cam: lerpCam({ x: FURN, y: POTY, z: 1.8 }, { x: FURN, y: POTY, z: 2.4 }, ease(c.t, morning, end(c))),
      sepia: true,
      set: works(c, { old: true, win: "dawn", hour: 9.9, fire: 0, heat: 0.1, crack: 0.3 + 0.7 * k }),
      actors: null,
      shake: c.t > morning + 0.3 && c.t < morning + 0.55 ? 8 : 0,
    };
  },
  // "Her father hung up his pipe. He never took it down."
  pipe: (c) => {
    const hung = c.at("hung", 0.9);
    const never = c.at("never", 3.0);
    const p = ease(c.t, hung - 0.3, hung + 0.4);
    const dust = ease(c.t, never, end(c));
    if (c.t < never - 0.1)
      return {
        cam: lerpCam({ x: 1830, y: G - 520, z: 1.35 }, { x: 1960, y: G - 700, z: 1.5 }, ease(c.t, 0, never)),
        sepia: true,
        set: works(c, { old: true, win: "day", hour: 10.4, fire: 0.3, heat: 0.1, pipe: p > 0.9 ? 0 : -1 }),
        actors: (
          <>
            {dad(c, 1700, { mood: "sad", flip: false })}
            {p < 0.9 ? (
              <g transform={`translate(${1780 + (1870 - 1780) * p} ${G - 250 - (822 - 250) * p}) rotate(${-8 * (1 - p)})`}>
                <line x1={0} y1={0} x2={400} y2={0} stroke={INK} strokeWidth={16} strokeLinecap="round" />
                <line x1={0} y1={0} x2={400} y2={0} stroke="#c9ced6" strokeWidth={8} strokeLinecap="round" />
              </g>
            ) : null}
          </>
        ),
      };
    const x = 1700 - 700 * ease(c.t, never, never + 1.4);
    return {
      cam: lerpCam({ x: 1960, y: G - 700, z: 1.6 }, { x: 1900, y: G - 760, z: 2.2 }, ease(c.t, never, end(c))),
      sepia: true,
      set: works(c, { old: true, win: c.t > never + 0.6 ? "dawn" : "day", hour: 10.4 + dust * 4, fire: 0.3, heat: 0.1, pipe: dust }),
      actors: dad(c, x, { mood: "sad", flip: true, step: c.frame / 8 }),
    };
  },
  // "So the town took turns. One log every hour, for sixty-one years."
  turns: (c) => {
    const log = c.at("log", 2.6) - 0.1;
    if (c.t < log)
      return {
        cam: lerpCam({ x: BOARD_X + 235, y: BOARD_Y + 420, z: 1.5 }, { x: BOARD_X + 235, y: BOARD_Y + 400, z: 1.65 }, ease(c.t, 0, log)),
        set: works(c, { mark: Math.floor((c.t * 3.2) % 7), hour: c.t * 2 }),
        actors: null,
      };
    const i = Math.floor((c.t - log) / 0.95);
    const q = ((c.t - log) % 0.95) / 0.95;
    const who4 = ["a", "baker", "c", "b"][i % 4];
    const lp = ease(q, 0.15, 0.7);
    return {
      cam: lerpCam({ x: 1250, y: G - 450, z: 1.2 }, { x: 1220, y: G - 420, z: 1.3 }, ease(c.t, log, end(c))),
      set: works(c, { hour: 3 + (c.t - log) * 1.5 }),
      actors: (
        <>
          {who(c, who4, 980, { mood: "happy", ...(who4 === "baker" ? { hat: "chefhat" } : {}) })}
          {lp > 0 && lp < 1 ? <Log x={1090 + (FURN - 250 - 1090) * lp} y={G - 270 + Math.sin(lp * Math.PI) * -120 + 150 * lp} rot={-20 + lp * 50} dry s={0.55} /> : null}
        </>
      ),
    };
  },
  // "I ran for logs. The pile was soaked. I lit one. It only hissed."
  logs: (c) => {
    const pile = c.at("pile", 1.6) - 0.1;
    const lit = c.at("lit", 3.3) - 0.2;
    if (c.t < pile) {
      const x = interpolate(c.t, [0, pile], [1500, 860], clamp);
      return {
        cam: { x: x + 60, y: G - 380, z: 1.4 },
        set: lane(c, { fire: 0, heat: 0.7, crack: 0.2 }),
        actors: pip(c, x, { mood: "shock", step: c.frame / 7, rot: 9, y: G - Math.abs(Math.sin(c.frame / 3.5)) * 24, flip: true }),
        fx: <Snow frame={c.frame} />,
      };
    }
    if (c.t < lit)
      return {
        cam: lerpCam({ x: 800, y: G - 260, z: 1.8 }, { x: 800, y: G - 240, z: 2.0 }, ease(c.t, pile, lit)),
        set: lane(c, { fire: 0, heat: 0.65, crack: 0.25 }),
        actors: (
          <>
            {pip(c, 880, { mood: "angry", flip: true, rot: -8 })}
            <Log x={800} y={G - 150} rot={-15} wet s={0.9} />
          </>
        ),
        fx: <Snow frame={c.frame} />,
      };
    const q = ease(c.t, lit, end(c));
    return {
      cam: lerpCam({ x: 1150, y: G - 220, z: 1.7 }, { x: 1250, y: G - 220, z: 2.0 }, q),
      set: works(c, { fire: 0, heat: 0.6 - 0.1 * q, crack: 0.3 + 0.25 * q, steam: c.t > c.at("hissed", 4.3) - 0.2 ? 0.8 : 0.1 }),
      actors: (
        <>
          {pip(c, 1110, { mood: "angry", rot: 10 })}
          <Log x={1360} y={G - 100} rot={4} wet s={1.2} />
          {c.t > lit + 0.1 && c.t < lit + 1.2 ? (
            <g transform={`translate(1250 ${G - 150})`}>
              <line x1={0} y1={0} x2={60} y2={30} stroke="#d7b184" strokeWidth={7} strokeLinecap="round" />
              <path d="M-4,-2 C6,-20 12,-28 0,-46 C-14,-28 -8,-18 -4,-2 Z" fill="#ffb347" stroke={INK} strokeWidth={4} />
            </g>
          ) : null}
        </>
      ),
    };
  },
  // "The church bell struck four. Ten minutes left."
  bell: (c) => {
    const ten = c.at("ten", 2.4) - 0.1;
    if (c.t < ten) {
      const swing = Math.sin(c.t * 8) * 16 * Math.exp(-c.t * 0.4);
      return { cam: lerpCam({ x: 1200, y: G - 700, z: 1.4 }, { x: 1200, y: G - 760, z: 1.7 }, ease(c.t, 0, ten)), set: <Belfry frame={c.frame} swing={swing} />, actors: null };
    }
    const q = ease(c.t, ten, end(c));
    return {
      cam: lerpCam({ x: FURN, y: POTY, z: 2.3 }, { x: FURN, y: POTY, z: 2.7 }, q),
      set: works(c, { fire: 0, heat: 0.3 - 0.15 * q, crack: 0.55 + 0.35 * q }),
      actors: null,
      shake: 3,
    };
  },
  // "Dry first."
  dry: (c) => {
    if (c.t < 0.75)
      return { cam: lerpCam({ x: 1000, y: faceY(c, "pip"), z: 3.2 }, { x: 1000, y: faceY(c, "pip"), z: 3.6 }, ease(c.t, 0, 0.75)), set: works(c, { fire: 0, heat: 0.2, crack: 0.8 }), actors: pip(c, 1000, { mood: "shock", talk: true }) };
    return {
      cam: lerpCam({ x: 1000, y: G - 260, z: 2.2 }, { x: 880, y: G - 130, z: 3.1 }, ease(c.t, 0.75, end(c))),
      set: works(c, { fire: 0, heat: 0.2, crack: 0.8 }),
      actors: (
        <>
          {pip(c, 1000, { mood: "shock", rot: 6 })}
          <BagOnFloor x={870} wet frame={c.frame} />
          <ellipse cx={1230} cy={G + 8} rx={180} ry={20} fill="#6fb6e6" opacity={0.45} />
        </>
      ),
    };
  },
  // "I tore open my mailbag. Eighty bills, all dry. I fed them in. Then I blew."
  bag: (c) => {
    const tore = c.at("tore", 0.5);
    const bills = c.at("bills", 1.8);
    const fed = c.at("fed", 3.2);
    const blew = c.at("blew", 4.5);
    const n = 8;
    const fire = 0.02 + 0.2 * ease(c.t, fed, blew) + 0.35 * ease(c.t, blew, end(c));
    const env = Array.from({ length: n }).map((_, i) => {
      const t0 = fed + i * 0.12;
      const p = ease(c.t, t0, t0 + 0.4);
      if (p <= 0 || p >= 1) return null;
      return <Envelope key={i} x={900 + (FURN - 100 - 900) * p} y={G - 140 - Math.sin(p * Math.PI) * 220 + 60 * p} rot={-20 + p * 80} s={0.9} />;
    });
    const pile = ease(c.t, bills - 0.3, bills + 0.2);
    return {
      cam: c.t < fed ? lerpCam({ x: 950, y: G - 260, z: 1.7 }, { x: 960, y: G - 220, z: 2.1 }, ease(c.t, 0, fed)) : lerpCam({ x: 1100, y: G - 280, z: 1.7 }, { x: 1130, y: G - 300, z: 2.2 }, ease(c.t, fed, end(c))),
      set: works(c, { fire, heat: 0.15 + 0.3 * fire, crack: 0.8, steam: 0.2 }),
      actors: (
        <>
          {baker(c, 560, { mood: "shock", flip: false })}
          {pip(c, 1030, { mood: "angry", rot: c.t > blew ? 14 : 4, talk: c.t > blew })}
          <BagOnFloor x={880} open={ease(c.t, tore, tore + 0.4)} frame={c.frame} />
          {pile > 0 && c.t < fed + n * 0.12 ? Array.from({ length: 6 }).map((_, i) => <Envelope key={i} x={800 + i * 30} y={G - 20 - (i % 3) * 14 - 30 * Math.max(0, 1 - pile)} rot={-30 + i * 14} s={0.8} />) : null}
          {env}
          {c.t > blew
            ? [0, 1, 2].map((i) => {
                const p = (((c.t - blew) * 2 + i / 3) % 1);
                return <line key={i} x1={1130 + p * 90} y1={G - 250 + i * 18} x2={1190 + p * 90} y2={G - 250 + i * 18 + 6} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={1 - p} />;
              })
            : null}
        </>
      ),
      shake: c.t > blew ? 3 : 0,
    };
  },
  // "It caught."
  caught: (c) => {
    const q = ease(c.t, 0, 0.5);
    const pop = 1 + 0.18 * Math.exp(-c.t * 7) * Math.cos(c.t * 26);
    return {
      cam: { x: FURN, y: G - 520, z: 1.45 * pop },
      set: works(c, { fire: 0.25 + 0.75 * q, heat: 0.3 + 0.7 * q, crack: 0.8 * (1 - ease(c.t, 0.2, 1.0)) }),
      warm: true,
      actors: (
        <>
          {pip(c, 1000, { mood: "happy", s: 1.4 })}
          {baker(c, 600, { mood: "shock" })}
        </>
      ),
      shake: c.t < 0.3 ? 8 : 0,
      fx: Array.from({ length: 14 }).map((_, i) => {
        const r = 330 + Math.min(1, c.t / 0.5) * 80;
        const a = (i / 14) * 6.283;
        return <line key={i} x1={FURN + Math.cos(a) * r} y1={POTY + Math.sin(a) * r * 0.9} x2={FURN + Math.cos(a) * (r + 50)} y2={POTY + Math.sin(a) * (r + 50) * 0.9} stroke="#fff3c4" strokeWidth={9} strokeLinecap="round" opacity={Math.max(0, 1 - c.t / 0.9)} />;
      }),
    };
  },
  // "Odell came home at dusk, sand in her shoes. She looked at the fire. Then at me, black to the elbows."
  back: (c) => {
    const sand = c.at("sand", 2.6) - 0.1;
    const looked = c.at("looked", 4.2) - 0.1;
    const then = c.at("then", 5.5) - 0.1;
    if (c.t < sand) {
      const x = interpolate(c.t, [0, sand], [700, 1480], clamp);
      return {
        cam: { x: x + 20, y: G - 380, z: 1.3 },
        set: lane(c, { light: "dusk" }),
        warm: true,
        actors: odell(c, x, { mood: "happy", step: c.frame / 9, hat: "👒", y: G - Math.abs(Math.sin(c.frame / 4.5)) * 8 }),
        fx: <Snow frame={c.frame} amount={0.4} />,
      };
    }
    if (c.t < looked) {
      const x = interpolate(c.t, [sand, looked], [1480, 1620], clamp);
      return {
        cam: { x: x + 40, y: G - 110, z: 3.2 },
        set: lane(c, { light: "dusk" }),
        warm: true,
        actors: (
          <>
            {odell(c, x, { mood: "happy", step: c.frame / 11, hat: "👒" })}
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const p = ((c.frame / 12 + i / 6) % 1);
              return <circle key={i} cx={x - 20 - i * 26} cy={G - 30 + p * 34} r={7 - p * 3} fill="#e3c88a" opacity={1 - p * 0.7} />;
            })}
          </>
        ),
      };
    }
    if (c.t < then)
      return {
        cam: lerpCam({ x: 1060, y: faceY(c, "odell") - 40, z: 1.9 }, { x: 1120, y: faceY(c, "odell") - 40, z: 2.2 }, ease(c.t, looked, then)),
        set: works(c),
        warm: true,
        actors: (
          <>
            {pip(c, 760, { mood: "happy", flip: false, s: 1.5 })}
            <Soot x={760} amount={1} />
            {odell(c, 1120, { mood: "shock", flip: true, hat: "👒" })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 880, y: faceY(c, "pip"), z: 2.3 }, { x: 880, y: faceY(c, "pip"), z: 2.8 }, ease(c.t, then, end(c))),
      set: works(c),
      warm: true,
      actors: (
        <>
          {pip(c, 880, { mood: "sad" })}
          <Soot x={880} amount={1} />
        </>
      ),
    };
  },
  // ""Tuesdays," she said."
  tues: (c) => {
    const she = c.at("she", 1.0) - 0.15;
    if (c.t < she)
      return {
        cam: lerpCam({ x: BOARD_X + 235, y: BOARD_Y + 400, z: 1.6 }, { x: BOARD_X + 255, y: BOARD_Y + 330, z: 2.0 }, ease(c.t, 0, she)),
        set: works(c, { pip: ease(c.t, 0.1, she - 0.05) }),
        warm: true,
        actors: null,
      };
    return {
      cam: lerpCam({ x: 1000, y: G - 380, z: 1.6 }, { x: 1000, y: G - 380, z: 1.9 }, ease(c.t, she, end(c))),
      set: works(c, { pip: 1 }),
      warm: true,
      actors: (
        <>
          {pip(c, 820, { mood: c.t > she + 0.5 ? "happy" : "shock" })}
          <Soot x={820} amount={1} />
          {odell(c, 1160, { mood: "happy", flip: true, hat: "👒", talk: c.t < c.dur })}
        </>
      ),
    };
  },
  // "So I don't care what lands on my letters..." (loops to the first line)
  end: (c) => {
    const lands = c.at("lands", 1.7);
    const burn = ease(c.t, lands, lands + 0.6);
    return {
      cam: lerpCam({ x: 1250, y: G - 420, z: 1.5 }, FIRE_CLOSE, ease(c.t, 0.9, end(c) + 0.8)),
      set: lane(c),
      actors: (
        <>
          {pip(c, 1000, { mood: "smug", talk: c.t < 1.7 })}
          <Letters x={1100} y={G - 210} burn={burn} />
          {c.t > lands - 0.4 && c.t < lands ? <circle cx={1100 + (FURN - 190 - 1100) * (1 - (lands - c.t) / 0.4)} cy={G - 300 - Math.sin(((lands - c.t) / 0.4) * Math.PI) * 60} r={12} fill="#ffd23f" /> : null}
        </>
      ),
      fx: <Snow frame={c.frame} />,
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "spark", word: "threw", sound: "swish", volume: 0.45 },
    { scene: "spark", word: "hiss", sound: "whoosh", volume: 0.7 },
    { scene: "quiet", word: "flew", sound: "pop", volume: 0.35 },
    { scene: "clock", word: "forty", sound: "tick", volume: 0.5 },
    { scene: "clock", word: "then", sound: "tick", volume: 0.6 },
    { scene: "sea", word: "sea", sound: "swish", volume: 0.2 },
    { scene: "told", word: "dry", sound: "swish", volume: 0.3 },
    { scene: "asleep", word: "out", sound: "slideDown", volume: 0.3 },
    { scene: "asleep", word: "cracked", sound: "thud", volume: 0.55 },
    { scene: "pipe", word: "hung", sound: "thud", volume: 0.4 },
    { scene: "logs", word: "lit", sound: "whoosh", volume: 0.25 },
    { scene: "logs", word: "hissed", sound: "whoosh", volume: 0.45 },
    { scene: "bell", word: "church", sound: "ding", volume: 0.4 },
    { scene: "bell", word: "bell", sound: "ding", volume: 0.45 },
    { scene: "bell", word: "struck", sound: "ding", volume: 0.5 },
    { scene: "bell", word: "four", sound: "ding", volume: 0.5 },
    { scene: "bag", word: "tore", sound: "swish", volume: 0.5 },
    { scene: "bag", word: "fed", sound: "pop", volume: 0.35 },
    { scene: "bag", word: "blew", sound: "whoosh", volume: 0.5 },
    { scene: "caught", word: "it", sound: "sparkle", volume: 0.55 },
  ],
};
