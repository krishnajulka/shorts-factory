import React from "react";
import { interpolate, random } from "remotion";
import { Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND, Sky } from "../sets";

// Places and props for "The Bell That Must Stay Cracked": the belfry with its cracked bell and iron band,
// Yapton's square under the tower, the misty marsh road between Yapton and Marlow, the king's coach, a pocket watch.
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const lin = (t: number, a: number, b: number, from = 0, to = 1) => interpolate(t, [a, b], [from, to], clamp);
const SC = ["#ff8a3d", "#f06292", "#b8e04f", "#8e5be0", "#ffd23f", "#2fc4c4"]; // the ugliest scarf in Yapton

// ------------------------------------------------------------------ the scarf

const ScarfFlat: React.FC<{ len: number; w: number; wob?: number; id: string }> = ({ len, w, wob = 0, id }) => {
  const n = Math.round(len / 46);
  return (
    <g>
      <clipPath id={id}>
        <path d={`M0,0 Q${len / 2},${wob} ${len},0 L${len},${w} Q${len / 2},${w + wob} 0,${w} Z`} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {Array.from({ length: n }).map((_, i) => (
          <rect key={i} x={i * 46} y={-30} width={48} height={w + 80} fill={SC[i % SC.length]} />
        ))}
        <rect x={0} y={w * 0.42} width={len} height={w * 0.16} fill="#fff" opacity={0.45} />
      </g>
      <path d={`M0,0 Q${len / 2},${wob} ${len},0 L${len},${w} Q${len / 2},${w + wob} 0,${w} Z`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i}>
          <line x1={(i + 0.5) * (len / 6)} y1={w} x2={(i + 0.5) * (len / 6) - 4} y2={w + 26} stroke={SC[i % SC.length]} strokeWidth={9} strokeLinecap="round" />
          <line x1={(i + 0.5) * (len / 6)} y1={0} x2={(i + 0.5) * (len / 6) - 4} y2={-26} stroke={SC[(i + 2) % SC.length]} strokeWidth={9} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

// Pip's scarf drawn on his body: over his mouth, or round his neck with a tail that blows about.
const PipScarf: React.FC<{ x: number; y?: number; s?: number; flip?: boolean; mode: "mouth" | "neck"; frame: number }> = ({ x, y = G, s = 1.5, flip, mode, frame }) => {
  const cy = mode === "mouth" ? -128 : -98;
  const h = mode === "mouth" ? 44 : 36;
  const sway = Math.sin(frame / 7) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <clipPath id={`pipsc-${mode}`}>
        <rect x={-80} y={cy - h / 2} width={160} height={h} rx={16} />
      </clipPath>
      <g clipPath={`url(#pipsc-${mode})`}>
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={-80 + i * 24} y={cy - 40} width={25} height={90} fill={SC[i % SC.length]} />
        ))}
      </g>
      <rect x={-80} y={cy - h / 2} width={160} height={h} rx={16} fill="none" stroke={INK} strokeWidth={6} />
      <g transform={`translate(52 ${cy + 8}) rotate(${sway})`}>
        <polygon points="0,0 34,0 40,70 6,76" fill={SC[0]} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <polygon points="6,76 40,70 42,96 4,102" fill={SC[3]} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ the bell

// Pivot at (0,0); the bell hangs below. crack 0..1 grows the crack; band: iron band on the bell; wrap 0..1 winds the scarf over the crack.
const Bell: React.FC<{ s?: number; swing?: number; crack?: number; band?: boolean; wrap?: number; shine?: number }> = ({ s = 1, swing = 0, crack = 1, band = true, wrap = 0, shine = 0 }) => (
  <g transform={`scale(${s}) rotate(${swing})`}>
    <rect x={-120} y={-34} width={240} height={46} rx={12} fill="#7a4b24" stroke={INK} strokeWidth={8} />
    <g transform="translate(0 70)">
      <path d="M-70,-10 C-70,-70 70,-70 70,-10 C80,130 140,210 210,330 Q0,372 -210,330 C-140,210 -80,130 -70,-10 Z" fill={shine > 0 ? "#ffe27a" : "#c8923a"} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-40,10 C-46,120 -90,220 -150,310" fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" opacity={0.28} />
      <path d="M-188,300 Q0,340 188,300" fill="none" stroke="#8f5f1f" strokeWidth={9} />
      {crack > 0 ? <path d="M64,336 L40,300 L70,264 L42,228 L62,190" fill="none" stroke={INK} strokeWidth={7 + 3 * crack} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${400 * crack} 400`} /> : null}
      {band ? (
        <g>
          <path d="M-152,228 Q0,262 152,228 L158,282 Q0,318 -158,282 Z" fill="#6b717c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-140,240 Q0,272 140,240" fill="none" stroke="#a9b0bc" strokeWidth={6} opacity={0.8} />
          <rect x={26} y={232} width={64} height={62} rx={8} fill="#4b505a" stroke={INK} strokeWidth={7} />
          <circle cx={42} cy={250} r={8} fill="#c9ced8" stroke={INK} strokeWidth={3} />
          <circle cx={74} cy={276} r={8} fill="#c9ced8" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {wrap > 0 ? (
        <g>
          <clipPath id="wrapclip">
            <rect x={-200} y={200} width={400 * wrap} height={110} />
          </clipPath>
          <g clipPath="url(#wrapclip)">
            <path d="M-170,228 Q0,262 170,228 L178,300 Q0,336 -178,300 Z" fill={SC[0]} stroke={INK} strokeWidth={8} />
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d={`M${-170 + i * 29},${232 + Math.abs(i - 6) * 1.5} l16,${72 + 2}`} stroke={SC[(i + 1) % SC.length]} strokeWidth={17} />
            ))}
          </g>
        </g>
      ) : null}
    </g>
    <circle cx={0} cy={0} r={14} fill="#3a2a1a" />
  </g>
);

// The loop of iron, drawn on its own so Pip can hold it.
const BandRing: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-152,-30 Q0,4 152,-30 L158,24 Q0,60 -158,24 Z" fill="#6b717c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={26} y={-26} width={64} height={62} rx={8} fill="#4b505a" stroke={INK} strokeWidth={7} />
    <circle cx={42} cy={-8} r={8} fill="#c9ced8" stroke={INK} strokeWidth={3} />
    <circle cx={74} cy={18} r={8} fill="#c9ced8" stroke={INK} strokeWidth={3} />
  </g>
);

// Sound waves from a point: "ding" is gold and wide, "donk" is grey and short.
const Waves: React.FC<{ x: number; y: number; t: number; kind: "ding" | "donk"; r0?: number }> = ({ x, y, t, kind, r0 = 90 }) => {
  if (t < 0) return null;
  const col = kind === "ding" ? "#ffd23f" : "#9aa0ad";
  const n = kind === "ding" ? 4 : 2;
  return (
    <g fill="none" stroke={col} strokeLinecap="round">
      {Array.from({ length: n }).map((_, k) => {
        const p = t * (kind === "ding" ? 1.0 : 1.5) - k * 0.22;
        if (p <= 0 || p >= 1) return null;
        return <circle key={k} cx={x} cy={y} r={r0 + p * (kind === "ding" ? 620 : 380)} strokeWidth={(kind === "ding" ? 16 : 11) * (1 - p)} opacity={0.9 * (1 - p)} strokeDasharray={kind === "ding" ? undefined : "40 26"} />;
      })}
    </g>
  );
};

const Pop: React.FC<{ x: number; y: number; t: number; text: string; color: string; size?: number; rot?: number; cross?: boolean }> = ({ x, y, t, text, color, size = 150, rot = -6, cross }) => {
  if (t < 0) return null;
  const sc = 0.4 + 0.6 * Math.min(1, t * 6) + Math.max(0, 0.12 - t) * 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, 2.4 - t * 1.4)}>
      <text x={0} y={0} fontSize={size} fontWeight={900} textAnchor="middle" fill={color} stroke={INK} strokeWidth={14} paintOrder="stroke" fontFamily="Montserrat">
        {text}
      </text>
      {cross ? <path d={`M${-size * 1.25},${size * 0.2} L${size * 1.25},${-size * 0.4}`} stroke="#e63946" strokeWidth={26} strokeLinecap="round" /> : null}
    </g>
  );
};

// A decaying swing after a strike at time t0.
const ringSwing = (t: number, t0: number, amp: number, decay = 1.6) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) * decay) * Math.sin((t - t0) * 9));
const idleSwing = (t: number, amp = 7) => Math.sin(t * 6.5) * amp;

// ------------------------------------------------------------------ the belfry

const BX = 1250; // the bell's pivot
const BY = G - 640;
const BELL_BAND_Y = BY + 70 + 258; // centre of the iron band

type Light = "day" | "dusk";

const Belfry: React.FC<{ frame: number; light?: Light; mist?: number; swing?: number; crack?: number; band?: boolean; wrap?: number; shine?: number; ropePull?: number; bellX?: number }> = ({ frame, light = "day", mist = 0, swing = 0, crack = 1, band = true, wrap = 0, shine = 0, ropePull = 0, bellX = 0 }) => (
  <>
    <rect x={-400} y={-600} width={3200} height={G + 2200} fill="#8f8794" />
    {Array.from({ length: 14 }).map((_, r) =>
      Array.from({ length: 9 }).map((__, k) => (
        <rect key={`${r}-${k}`} x={-300 + k * 330 + (r % 2) * 165} y={G - 2000 + r * 160} width={320} height={150} rx={10} fill={(r + k) % 3 ? "#9c93a0" : "#877e8d"} stroke="#6f6775" strokeWidth={5} />
      )),
    )}
    {/* the arch, with the sky and the town far below */}
    <clipPath id="belfry-arch">
      <path d={`M780,${G} L780,${G - 760} A470,470 0 0 1 1720,${G - 760} L1720,${G} Z`} />
    </clipPath>
    <g clipPath="url(#belfry-arch)">
      <Sky mood={light} frame={frame} />
      <path d={`M600,${G - 300} Q900,${G - 520} 1250,${G - 380} T1900,${G - 400} V${G} H600 Z`} fill={light === "day" ? "#8cc084" : "#5b4379"} />
      {[860, 1010, 1180, 1420, 1580].map((x, i) => (
        <g key={x}>
          <rect x={x} y={G - 250 - (i % 2) * 40} width={80} height={70} fill={["#f2c6a0", "#c8e3c4", "#f3d9b1"][i % 3]} stroke={INK} strokeWidth={4} />
          <polygon points={`${x - 8},${G - 250 - (i % 2) * 40} ${x + 40},${G - 300 - (i % 2) * 40} ${x + 88},${G - 250 - (i % 2) * 40}`} fill="#b5483a" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      {mist > 0 ? <rect x={700} y={G - 900} width={1100} height={1000} fill="#eef0f6" opacity={0.78 * mist} /> : null}
    </g>
    <path d={`M780,${G} L780,${G - 760} A470,470 0 0 1 1720,${G - 760} L1720,${G}`} fill="none" stroke="#5a5360" strokeWidth={46} />
    <path d={`M780,${G} L780,${G - 760} A470,470 0 0 1 1720,${G - 760} L1720,${G}`} fill="none" stroke={INK} strokeWidth={8} />
    {/* beams */}
    <rect x={700} y={BY - 52} width={1100} height={46} fill="#7a4b24" stroke={INK} strokeWidth={8} />
    <rect x={700} y={BY - 52} width={1100} height={12} fill="#a06a3a" />
    {/* the bell */}
    <g transform={`translate(${BX + bellX} ${BY})`}>
      <Bell swing={swing} crack={crack} band={band} wrap={wrap} shine={shine} />
    </g>
    {/* the bell rope */}
    <path d={`M${BX + 140} ${BY - 20} Q${BX + 190 + Math.sin(frame / 12) * 4} ${BY + 300} ${1440 + ropePull * 6} ${G - 40 + ropePull * 20}`} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
    <path d={`M${BX + 140} ${BY - 20} Q${BX + 190 + Math.sin(frame / 12) * 4} ${BY + 300} ${1440 + ropePull * 6} ${G - 40 + ropePull * 20}`} fill="none" stroke="#d9b88a" strokeWidth={8} strokeLinecap="round" />
    {/* the floor */}
    <rect x={-400} y={G} width={3200} height={1500} fill="#7a5230" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 8 }).map((_, i) => (
      <line key={i} x1={i * 330 - 300} y1={G} x2={i * 330 - 420} y2={G + 1200} stroke={INK} strokeWidth={5} opacity={0.3} />
    ))}
    <rect x={-400} y={G} width={3200} height={22} fill="#9a6a3c" />
    {light === "dusk" ? <rect x={-400} y={-600} width={3200} height={G + 2200} fill="#ff8a3d" opacity={0.1} /> : null}
  </>
);

// ------------------------------------------------------------------ Yapton's square

const TowerShape: React.FC<{ x: number; base: number; s?: number; wall: string; roof: string; swing?: number; door?: boolean; name?: string; ladder?: boolean; lit?: boolean }> = ({ x, base, s = 1, wall, roof, swing = 0, door, name, ladder, lit }) => (
  <g transform={`translate(${x} ${base}) scale(${s})`}>
    <rect x={-150} y={-1100} width={300} height={1100} fill={wall} stroke={INK} strokeWidth={9} />
    {Array.from({ length: 11 }).map((_, r) =>
      Array.from({ length: 3 }).map((__, k) => <rect key={`${r}${k}`} x={-150 + k * 100 + (r % 2) * 50 - 25} y={-1100 + r * 100} width={100} height={100} fill="none" stroke={INK} strokeWidth={3} opacity={0.22} />),
    )}
    <polygon points="-190,-1100 0,-1400 190,-1100" fill={roof} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-100} y={-1030} width={200} height={260} rx={100} fill="#2a2230" stroke={INK} strokeWidth={9} />
    <rect x={-100} y={-930} width={200} height={160} fill="#2a2230" />
    <g transform="translate(0 -1010)">
      <Bell s={0.34} swing={swing} crack={1} band shine={lit ? 1 : 0} />
    </g>
    <rect x={-60} y={-700} width={24} height={110} rx={10} fill="#2a2230" stroke={INK} strokeWidth={5} />
    <rect x={36} y={-700} width={24} height={110} rx={10} fill="#2a2230" stroke={INK} strokeWidth={5} />
    {door ? (
      <>
        <rect x={-70} y={-250} width={140} height={250} rx={70} fill="#6b3f26" stroke={INK} strokeWidth={8} />
        <circle cx={38} cy={-120} r={9} fill="#ffd23f" />
      </>
    ) : null}
    {name ? (
      <text x={0} y={-560} fontSize={54} fontWeight={900} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke" fontFamily="Montserrat">
        {name}
      </text>
    ) : null}
    {ladder ? (
      <g stroke={INK} strokeWidth={12} strokeLinecap="round">
        <line x1={190} y1={0} x2={190} y2={-780} />
        <line x1={270} y1={0} x2={270} y2={-780} />
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={190} y1={-40 - i * 78} x2={270} y2={-40 - i * 78} strokeWidth={9} />
        ))}
      </g>
    ) : null}
  </g>
);

const House: React.FC<{ x: number; h: number; wall: string; roof: string; sign?: string; dark?: boolean }> = ({ x, h, wall, roof, sign, dark }) => (
  <g>
    <rect x={x} y={G - h} width={380} height={h} fill={wall} stroke={INK} strokeWidth={8} />
    <polygon points={`${x - 24},${G - h} ${x + 190},${G - h - 160} ${x + 404},${G - h}`} fill={roof} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[0, 1].map((k) => (
      <rect key={k} x={x + 40 + k * 230} y={G - h + 70} width={80} height={96} rx={6} fill={dark ? "#ffd27a" : "#bfe3f2"} stroke={INK} strokeWidth={6} />
    ))}
    <rect x={x + 150} y={G - 230} width={90} height={230} rx={40} fill="#8a4b2f" stroke={INK} strokeWidth={7} />
    {sign ? (
      <g>
        <rect x={x + 60} y={G - 330} width={260} height={64} rx={10} fill="#fbeec1" stroke={INK} strokeWidth={6} />
        <text x={x + 190} y={G - 282} fontSize={44} fontWeight={900} textAnchor="middle" fill="#7a3e2b" fontFamily="Montserrat">
          {sign}
        </text>
      </g>
    ) : null}
  </g>
);

const TX = 1150;
const Plaza: React.FC<{ frame: number; light?: Light; swing?: number; mist?: number; lit?: boolean; ladder?: boolean }> = ({ frame, light = "day", swing = 0, mist = 0, lit, ladder }) => (
  <>
    <Sky mood={light} frame={frame} />
    <path d={`M-400,${G - 260} Q300,${G - 640} 900,${G - 380} T2000,${G - 460} T2900,${G - 330} V${G} H-400 Z`} fill={light === "day" ? "#9fc9e6" : "#5b4379"} />
    <Cobbles mood={light} />
    <House x={90} h={430} wall="#f2c6a0" roof="#b5483a" dark={light === "dusk"} />
    <House x={560} h={360} wall="#c8e3c4" roof="#4f7a9a" dark={light === "dusk"} />
    <House x={1560} h={450} wall="#f3d9b1" roof="#c2523f" sign="BAKERY" dark={light === "dusk"} />
    <House x={2000} h={390} wall="#cfd8f2" roof="#7a5c9a" dark={light === "dusk"} />
    <TowerShape x={TX} base={G} wall="#cbbfa8" roof="#b5483a" swing={swing} door ladder={ladder} lit={lit} />
    {light === "dusk" ? <rect x={-400} y={-600} width={3200} height={G + 2200} fill="#ff8a3d" opacity={0.1} /> : null}
    {mist > 0 ? <rect x={-400} y={G - 260} width={3200} height={500} fill="#eef0f6" opacity={0.45 * mist} /> : null}
  </>
);

// ------------------------------------------------------------------ the marsh between Yapton and Marlow

const MARLOW = 520;
const YAPTON = 1880;
type MarshLight = "day" | "dusk" | "night" | "dawn";

const Marsh: React.FC<{ frame: number; light?: MarshLight; wall?: number; fog?: number; ringA?: number; ringB?: number; tint?: number; sun?: number }> = ({ frame, light = "day", wall = 3000, fog = 0, ringA = -1, ringB = -1, sun = 0 }) => {
  const dark = light === "night";
  const skyMood = light === "day" || light === "dawn" ? "day" : "dusk";
  return (
    <>
      <Sky mood={skyMood} frame={frame} />
      {sun > 0 ? <circle cx={1200} cy={G - 120 - sun * 520} r={120} fill="#ffe9a8" opacity={0.95} /> : null}
      <path d={`M-400,${G - 160} Q300,${G - 420} 900,${G - 230} T2000,${G - 300} T2900,${G - 200} V${G} H-400 Z`} fill={light === "day" || light === "dawn" ? "#8cc084" : "#4a5a6a"} />
      <TowerShape x={MARLOW} base={G - 110} s={0.55} wall="#a9b6c9" roof="#3f6fa3" swing={ringA >= 0 ? ringSwing(ringA, 0, 10) : 0} name="MARLOW" lit={ringA >= 0 && ringA < 0.8} />
      <TowerShape x={YAPTON} base={G - 110} s={0.55} wall="#cbbfa8" roof="#b5483a" swing={ringB >= 0 ? ringSwing(ringB, 0, 10) : 0} lit={ringB >= 0 && ringB < 0.8} />
      {/* the marsh and its causeway */}
      <rect x={-400} y={G - 110} width={3200} height={1600} fill={light === "day" || light === "dawn" ? "#7c8f4e" : "#46543a"} />
      {Array.from({ length: 16 }).map((_, i) => (
        <ellipse key={i} cx={(i * 230 + 60) % 3000 - 200} cy={G + 120 + (i % 4) * 120} rx={150 + (i % 3) * 40} ry={24 + (i % 3) * 8} fill={dark ? "#2a3a52" : "#6fa6c4"} opacity={0.85} />
      ))}
      {Array.from({ length: 42 }).map((_, i) => {
        const x = random(`rx${i}`) * 3200 - 300;
        const y = G - 100 + random(`ry${i}`) * 700;
        const sway = Math.sin(frame / 22 + i) * 6;
        return (
          <g key={i} stroke={dark ? "#2d3a2a" : "#4f6a2f"} strokeWidth={7} strokeLinecap="round">
            <line x1={x} y1={y} x2={x + sway} y2={y - 110 - (i % 3) * 30} />
            <line x1={x + 14} y1={y} x2={x + 16 + sway} y2={y - 80 - (i % 4) * 20} />
            <ellipse cx={x + sway} cy={y - 120 - (i % 3) * 30} rx={9} ry={26} fill="#8a5a2f" stroke="none" />
          </g>
        );
      })}
      <rect x={-400} y={G - 14} width={3200} height={64} fill="#a8793f" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 36 }).map((_, i) => (
        <line key={i} x1={-400 + i * 100} y1={G - 14} x2={-400 + i * 100} y2={G + 50} stroke={INK} strokeWidth={4} opacity={0.5} />
      ))}
      {dark ? <rect x={-400} y={-600} width={3200} height={G + 2200} fill="#141a4a" opacity={0.5} /> : null}
      {light === "dusk" ? <rect x={-400} y={-600} width={3200} height={G + 2200} fill="#ff8a3d" opacity={0.08} /> : null}
      {fog > 0 ? Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={((i * 400 + frame * (1 + (i % 3) * 0.4)) % 3400) - 300} cy={G - 120 - (i % 4) * 90} rx={520} ry={110} fill="#e8ebf2" opacity={0.5 * fog} />) : null}
      {/* the wall of mist, rolling in from the right */}
      {wall < 2900 ? (
        <g>
          <defs>
            <linearGradient id="mistedge" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#eef0f6" stopOpacity={0} />
              <stop offset="1" stopColor="#eef0f6" stopOpacity={0.96} />
            </linearGradient>
          </defs>
          <rect x={wall - 520} y={-600} width={520} height={G + 2200} fill="url(#mistedge)" />
          <rect x={wall} y={-600} width={3400} height={G + 2200} fill="#eef0f6" opacity={0.96} />
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse key={i} cx={wall - 60 + Math.sin(frame / 15 + i) * 40 + (random(`m${i}`) - 0.5) * 260} cy={G + 100 - i * 140} rx={170 + random(`mr${i}`) * 200} ry={90 + random(`mq${i}`) * 70} fill="#f4f6fa" opacity={0.85} />
          ))}
        </g>
      ) : null}
    </>
  );
};

// A lantern, held up beside whoever carries it. glow 0..1.
const Lantern: React.FC<{ x: number; y: number; s?: number; glow?: number; frame: number }> = ({ x, y, s = 1, glow = 1, frame }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150 * glow + Math.sin(frame / 4) * 6} fill="#ffd27a" opacity={0.28 * glow} />
    <circle r={80 * glow} fill="#ffe9a8" opacity={0.5 * glow} />
    <rect x={-20} y={-34} width={40} height={52} rx={8} fill="#ffe27a" stroke={INK} strokeWidth={6} />
    <path d="M-14,-34 q14,-26 28,0" fill="none" stroke={INK} strokeWidth={6} />
    <line x1={-24} y1={18} x2={24} y2={18} stroke={INK} strokeWidth={8} />
  </g>
);

const Mud: React.FC<{ x: number; s: number; y?: number }> = ({ x, y = G, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#5a3d24" opacity={0.92}>
    <path d="M-72,-6 Q-60,-70 -34,-52 Q-20,-84 0,-58 Q20,-90 36,-54 Q64,-76 72,-6 Z" />
    <circle cx={-52} cy={-84} r={9} />
    <circle cx={46} cy={-92} r={7} />
  </g>
);

// ------------------------------------------------------------------ the king's coach

const Horse: React.FC<{ frame: number; trot?: boolean }> = ({ frame, trot }) => {
  const k = trot ? Math.sin(frame / 3) * 14 : 0;
  return (
    <g stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      <line x1={-80} y1={0} x2={-90 + k} y2={150} stroke="#6b4423" strokeWidth={22} />
      <line x1={80} y1={0} x2={90 - k} y2={150} stroke="#6b4423" strokeWidth={22} />
      <line x1={-40} y1={0} x2={-34 - k} y2={150} stroke="#8a5a30" strokeWidth={22} />
      <line x1={40} y1={0} x2={34 + k} y2={150} stroke="#8a5a30" strokeWidth={22} />
      <ellipse cx={0} cy={-30} rx={130} ry={74} fill="#8a5a30" />
      <path d="M100,-60 Q150,-150 190,-170 L246,-140 Q220,-120 196,-114 Q168,-70 128,-10 Z" fill="#8a5a30" />
      <path d="M96,-80 Q120,-150 160,-176" fill="none" stroke="#3a2412" strokeWidth={20} />
      <circle cx={214} cy={-148} r={8} fill={INK} />
      <path d="M-130,-50 Q-190,-40 -196,20" fill="none" stroke="#3a2412" strokeWidth={22} />
    </g>
  );
};

const Coach: React.FC<{ frame: number; trot?: boolean; king?: React.ReactNode; sink?: number }> = ({ frame, trot, king, sink = 0 }) => (
  <g transform={`translate(0 ${sink * 110})`}>
    {/* horse and shafts (flipped: the coach faces left) */}
    <g transform="translate(-330 -120) scale(-1 1)">
      <Horse frame={frame} trot={trot} />
    </g>
    <line x1={-150} y1={-100} x2={-330} y2={-100} stroke={INK} strokeWidth={14} />
    {king}
    <path fillRule="evenodd" d="M-150,-70 L-150,-300 Q-150,-380 -70,-380 L170,-380 Q250,-380 250,-300 L250,-70 Z M-90,-330 L50,-330 L50,-190 L-90,-190 Z" fill="#c0392b" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-90} y={-330} width={140} height={140} fill="none" stroke="#ffd23f" strokeWidth={8} />
    <line x1={-150} y1={-110} x2={250} y2={-110} stroke="#ffd23f" strokeWidth={8} />
    <rect x={190} y={-310} width={34} height={44} rx={6} fill="#ffe27a" stroke={INK} strokeWidth={6} />
    {[-70, 160].map((x) => (
      <g key={x} transform={`translate(${x} -40)`}>
        <circle r={86} fill="#7a4b24" stroke={INK} strokeWidth={9} />
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={i} x1={0} y1={0} x2={Math.cos(i * 1.047 + frame * (trot ? 0.2 : 0)) * 76} y2={Math.sin(i * 1.047 + frame * (trot ? 0.2 : 0)) * 76} stroke={INK} strokeWidth={6} />
        ))}
        <circle r={14} fill={INK} />
      </g>
    ))}
  </g>
);

// ------------------------------------------------------------------ the pocket watch

const Watch: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(1200 ${G - 520})`}>
    <rect x={-40} y={-380} width={80} height={80} rx={14} fill="#d9b24c" stroke={INK} strokeWidth={10} />
    <circle r={300} fill="#d9b24c" stroke={INK} strokeWidth={14} />
    <circle r={262} fill="#fff8e7" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-230} x2={0} y2={i % 3 ? -208 : -184} stroke={INK} strokeWidth={i % 3 ? 8 : 14} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-210} stroke={INK} strokeWidth={13} strokeLinecap="round" transform={`rotate(${Math.min(0, -4 + t * 1.2)})`} />
    <line x1={0} y1={0} x2={0} y2={-140} stroke={INK} strokeWidth={20} strokeLinecap="round" transform="rotate(150)" />
    <circle r={18} fill={INK} />
  </g>
);

// ------------------------------------------------------------------ the people

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
type Sc = "none" | "mouth" | "neck";
const pipS = (c: Ctx, x: number, sc: Sc, o: WhoOptions = {}) => (
  <>
    {pip(c, x, o)}
    {sc !== "none" ? <PipScarf x={x} y={o.y ?? G} s={o.s ?? 1.5} flip={o.flip} mode={sc} frame={c.frame} /> : null}
  </>
);
const bea = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "bea", x, { hat: "👒", ...o });
const dunn = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "dunn", x, { hat: "🎩", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });

const lookUp = (c: Ctx, id: string, x: number, o: WhoOptions = {}) => who(c, id, x, { mood: "shock", ...o });

// ------------------------------------------------------------------ the shots

const belfry = (c: Ctx, p: Partial<React.ComponentProps<typeof Belfry>> = {}) => <Belfry frame={c.frame} {...p} />;

const shots: Film["shots"] = {
  // "Nobody here may fix the cracked bell. Yesterday, I fixed it."
  rule: (c) => {
    const yes = c.at("yesterday", 2.8);
    if (c.t < yes)
      return {
        cam: lerpCam({ x: BX + 40, y: G - 380, z: 2.3 }, { x: BX + 60, y: G - 330, z: 3.2 }, ease(c.t, 0, yes)),
        set: belfry(c, { swing: idleSwing(c.t) }),
        actors: null,
        fx: <Waves x={BX} y={BY + 300} t={(c.t % 1.1) / 1.1} kind="donk" r0={200} />,
        shake: 3,
      };
    return {
      cam: lerpCam({ x: 800, y: pipFace(c), z: 2.5 }, { x: 800, y: pipFace(c), z: 3.1 }, ease(c.t, yes, end(c))),
      set: <Plaza frame={c.frame} />,
      actors: pip(c, 800, { mood: "sad", hold: "✉️", talk: c.t < c.dur }),
    };
  },
  // "Yapton's bell has one crack and one iron band. At five, it goes donk. Never ding."
  tower: (c) => {
    const crack = c.at("crack", 2.5);
    const band = c.at("band", 3.6);
    const five = c.at("five", 5);
    const donk = c.at("donk", 6.1);
    const ding = c.at("ding", 7.5);
    if (c.t < crack) return { cam: lerpCam({ x: TX, y: G - 280, z: 1.05 }, { x: TX, y: G - 930, z: 1.45 }, ease(c.t, 0, crack + 0.2)), set: <Plaza frame={c.frame} swing={idleSwing(c.t, 3)} />, actors: null };
    if (c.t < band) return { cam: lerpCam({ x: BX + 40, y: G - 300, z: 3.0 }, { x: BX + 56, y: G - 250, z: 3.7 }, ease(c.t, crack, band)), set: belfry(c, { swing: idleSwing(c.t, 2) }), actors: null };
    if (c.t < five) return { cam: lerpCam({ x: BX - 120, y: BELL_BAND_Y, z: 2.4 }, { x: BX + 80, y: BELL_BAND_Y, z: 2.5 }, ease(c.t, band, five)), set: belfry(c), actors: null };
    if (c.t < donk) return { cam: lerpCam({ x: TX, y: G - 800, z: 1.0 }, { x: TX, y: G - 880, z: 1.3 }, ease(c.t, five, donk)), set: <Plaza frame={c.frame} light="dusk" swing={0} />, actors: null, fx: <Pop x={TX + 20} y={G - 1480} t={c.t - five} text="5:00" color="#fff" size={170} rot={0} /> };
    if (c.t < ding)
      return {
        cam: lerpCam({ x: BX, y: G - 420, z: 1.5 }, { x: BX, y: G - 400, z: 1.7 }, ease(c.t, donk, ding)),
        set: belfry(c, { swing: ringSwing(c.t, donk, 14), light: "dusk" }),
        actors: null,
        fx: (
          <>
            <Waves x={BX} y={BY + 300} t={(c.t - donk) / 1.2} kind="donk" r0={220} />
            <Pop x={BX} y={G - 880} t={c.t - donk - 0.05} text="DONK" color="#c9ced8" />
          </>
        ),
        shake: c.t < donk + 0.25 ? 8 : 0,
      };
    return {
      cam: lerpCam({ x: BX, y: G - 420, z: 1.5 }, { x: BX, y: G - 400, z: 1.6 }, ease(c.t, ding, end(c))),
      set: belfry(c, { swing: ringSwing(c.t, donk, 14) * Math.exp(-(c.t - donk)) , light: "dusk" }),
      actors: null,
      fx: <Pop x={BX} y={G - 880} t={c.t - ding} text="DING" color="#ffd23f" cross />,
    };
  },
  // "I'm Pip, the mailman. I asked old Mr. Dunn, the ringer, why." + Yap! Yap! YAP!
  pip: (c) => {
    const asked = c.at("asked", 2.2) - 0.15;
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 1020, y: pipFace(c), z: 3.0 }, { x: 1020, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <Plaza frame={c.frame} />,
        actors: pip(c, 1020, { mood: "happy", talk: true }),
        shake: 5,
      };
    if (c.t < asked)
      return {
        cam: lerpCam({ x: 1020, y: pipFace(c), z: 2.4 }, { x: 1020, y: pipFace(c), z: 2.7 }, ease(c.t, 0, asked)),
        set: <Plaza frame={c.frame} />,
        actors: pip(c, 1020, { mood: "smug", hold: "✉️", talk: true }),
      };
    return {
      cam: lerpCam({ x: 1180, y: G - 300, z: 1.9 }, { x: 1230, y: G - 300, z: 2.1 }, ease(c.t, asked, c.dur)),
      set: <Plaza frame={c.frame} />,
      actors: (
        <>
          {pip(c, 1020, { mood: "happy", hold: "✉️", talk: c.t < asked + 1.3 })}
          {dunn(c, 1370, { flip: true, mood: "smug", s: 1.4, hold: "🧶" })}
        </>
      ),
    };
  },
  // ""You talk too much," he said, and tied his ugliest scarf over my mouth."
  scarf: (c) => {
    const tied = c.at("tied", 2.3);
    const ug = c.at("ugliest", 3.0);
    const mouth = c.at("mouth", 4.0);
    if (c.t < tied - 0.35)
      return {
        cam: lerpCam({ x: 1300, y: pipFace(c, 1.4), z: 2.5 }, { x: 1320, y: pipFace(c, 1.4), z: 2.8 }, ease(c.t, 0, tied)),
        set: <Plaza frame={c.frame} />,
        actors: (
          <>
            {pip(c, 1020, { mood: "shock", hold: "✉️" })}
            {dunn(c, 1370, { flip: true, mood: "smug", s: 1.4, hold: "🧶", talk: true })}
          </>
        ),
      };
    if (c.t < ug) {
      const p = ease(c.t, tied - 0.3, tied + 0.3);
      const sx = 1330 + (1010 - 1330) * p;
      const sy = G - 190 - Math.sin(p * Math.PI) * 120;
      return {
        cam: { x: 1180, y: G - 300, z: 1.9 },
        set: <Plaza frame={c.frame} />,
        actors: (
          <>
            {pip(c, 1020, { mood: "shock", hold: "✉️" })}
            {dunn(c, 1370, { flip: true, mood: "smug", s: 1.4 })}
            <g transform={`translate(${sx - 90} ${sy}) rotate(${-20 + p * 30}) scale(0.55)`}>
              <ScarfFlat len={320} w={70} wob={Math.sin(c.frame / 3) * 14} id="fly" />
            </g>
          </>
        ),
      };
    }
    if (c.t < mouth)
      return {
        cam: { x: 1200, y: G - 520, z: 1.5 + (c.t - ug) * 0.2 },
        set: <Plaza frame={c.frame} />,
        actors: (
          <g transform={`translate(${1200 - 420} ${G - 560}) rotate(${Math.sin(c.frame / 8) * 4})`}>
            <ScarfFlat len={840} w={150} wob={Math.sin(c.frame / 6) * 22} id="big" />
          </g>
        ),
      };
    return {
      cam: lerpCam({ x: 1020, y: pipFace(c), z: 3.0 }, { x: 1020, y: pipFace(c), z: 3.4 }, ease(c.t, mouth, end(c))),
      set: <Plaza frame={c.frame} />,
      actors: pipS(c, 1020, "mouth", { mood: "angry", hold: "✉️" }),
    };
  },
  // "But the donk hurt my ears. So I climbed up and pulled the band off. Ding."
  pull: (c) => {
    const donk = c.at("donk", 0.6);
    const climbed = c.at("climbed", 2.3);
    const pulled = c.at("pulled", 3.5);
    const ding = c.at("ding", 4.7);
    if (c.t < climbed)
      return {
        cam: lerpCam({ x: 1000, y: G - 520, z: 1.25 }, { x: 1000, y: G - 450, z: 1.5 }, ease(c.t, 0, climbed)),
        set: <Plaza frame={c.frame} light="dusk" swing={ringSwing(c.t, donk, 10, 0.9)} ladder />,
        actors: pipS(c, 860, "neck", { mood: "angry", rot: Math.sin(c.frame / 2) * 3 }),
        fx: <Waves x={TX} y={G - 930} t={(c.t - donk) / 1.3} kind="donk" r0={120} />,
      };
    if (c.t < pulled - 0.25) {
      const p = ease(c.t, climbed, pulled - 0.35);
      const py = G - 800 * p;
      return {
        cam: { x: 1280, y: G - 440 - 420 * p, z: 1.5 },
        set: <Plaza frame={c.frame} light="dusk" ladder />,
        actors: pipS(c, 1337, "neck", { s: 0.95, y: py, mood: "angry", step: c.frame / 6 }),
      };
    }
    const q = ease(c.t, pulled - 0.2, pulled + 0.5);
    if (c.t < ding)
      return {
        cam: lerpCam({ x: 1100, y: G - 340, z: 1.7 }, { x: 1130, y: G - 320, z: 2.1 }, ease(c.t, pulled - 0.25, ding)),
        set: belfry(c, { light: "dusk", band: q < 0.05 }),
        actors: (
          <>
            {pipS(c, 940, "neck", { s: 1.3, mood: "angry" })}
            <BandRing x={BX - 60 * q - 140 * q} y={BELL_BAND_Y + 30 * q + 170 * q} rot={-6 * q} s={0.85 + 0.25 * q} />
          </>
        ),
        shake: c.t > pulled + 0.3 ? 4 : 0,
      };
    return {
      cam: lerpCam({ x: BX - 80, y: G - 380, z: 1.6 }, { x: BX - 80, y: G - 360, z: 1.8 }, ease(c.t, ding, end(c))),
      set: belfry(c, { light: "dusk", band: false, swing: ringSwing(c.t, ding - 0.05, 16, 1.2), shine: c.t < ding + 0.5 ? 1 : 0 }),
      actors: (
        <>
          {pipS(c, 940, "neck", { s: 1.3, mood: "shock" })}
          <BandRing x={BX - 200} y={BELL_BAND_Y + 200} rot={-6} s={1.1} />
        </>
      ),
      fx: (
        <>
          <Waves x={BX} y={BY + 280} t={(c.t - ding) / 1.6} kind="ding" r0={200} />
          <Pop x={BX} y={G - 900} t={c.t - ding} text="DING!" color="#ffd23f" />
        </>
      ),
      shake: c.t < ding + 0.3 ? 6 : 0,
      warm: true,
    };
  },
  // "The whole square went silent."
  hush: (c) => {
    const birds = Array.from({ length: 7 }).map((_, i) => {
      const p = lin(c.t, 0.1 + i * 0.05, 1.8);
      return (
        <path key={i} d="M-26,0 Q-12,-22 0,0 Q12,-22 26,0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`translate(${TX - 200 + i * 70 + p * (i - 3) * 120} ${G - 1150 - p * 500})`} />
      );
    });
    return {
      cam: lerpCam({ x: TX, y: G - 420, z: 1.1 }, { x: TX, y: G - 470, z: 1.35 }, ease(c.t, 0, end(c))),
      grey: true,
      set: <Plaza frame={c.frame} light="dusk" />,
      actors: (
        <>
          {lookUp(c, "a", 560, { s: 1.4 })}
          {lookUp(c, "c", 760, { s: 1.5 })}
          {lookUp(c, "king", 940, { s: 1.5, hat: "crown", flip: false })}
          {lookUp(c, "b", 1340, { s: 1.4, flip: true })}
          {lookUp(c, "baker", 1500, { s: 1.5, flip: true, hat: "chefhat" })}
        </>
      ),
      fx: (
        <>
          <Waves x={TX} y={G - 930} t={c.t / 2.2} kind="ding" r0={140} />
          {birds}
        </>
      ),
    };
  },
  // ""Five o'clock," the baker whispered. "Bea's on the marsh road. She can't swim." And he ran."
  clock: (c) => {
    const beaW = c.at("bea's", 2.0) - 0.1;
    const swim = c.at("swim", 3.9) - 0.1;
    const ran = c.at("and", 5.1);
    if (c.t < beaW) return { cam: { x: 1200, y: G - 540, z: 1.55 }, set: <Plaza frame={c.frame} light="dusk" />, actors: <Watch t={c.t} />, grey: true };
    if (c.t < swim)
      return {
        cam: lerpCam({ x: 1420, y: pipFace(c, 1.5), z: 2.4 }, { x: 1420, y: pipFace(c, 1.5), z: 2.8 }, ease(c.t, beaW, swim)),
        set: <Plaza frame={c.frame} light="dusk" />,
        actors: baker(c, 1420, { mood: "shock", talk: true, s: 1.5, flip: true }),
        grey: true,
      };
    if (c.t < ran) {
      const bx = interpolate(c.t, [swim, ran], [1180, 880], clamp);
      return {
        cam: lerpCam({ x: 1100, y: G - 260, z: 0.9 }, { x: 960, y: G - 260, z: 1.25 }, ease(c.t, swim, ran)),
        set: <Marsh frame={c.frame} light="dusk" wall={interpolate(c.t, [swim, ran], [2300, 2000], clamp)} />,
        actors: (
          <>
            {bea(c, bx, { s: 0.7, step: c.frame / 12, flip: true })}
            <Lantern x={bx - 52} y={G - 120} s={0.9} frame={c.frame} />
          </>
        ),
      };
    }
    const x = interpolate(c.t, [ran, end(c)], [1500, 560], clamp);
    return {
      cam: { x: x + 120, y: G - 360, z: 1.4 },
      set: <Plaza frame={c.frame} light="dusk" />,
      actors: baker(c, x, { mood: "shock", s: 1.5, flip: true, step: c.frame / 6, y: G - Math.abs(Math.sin(c.frame / 3)) * 26 }),
      fx: [0, 1, 2].map((i) => {
        const p = ((c.frame + i * 5) % 15) / 15;
        return <circle key={i} cx={x + 100 + p * 90} cy={G - 20 - p * 30} r={18 + p * 24} fill="#fff" opacity={0.5 * (1 - p)} />;
      }),
    };
  },
  // "Forty years ago, Marlow's bell and ours were twins. Same bell. Same note."
  twins: (c) => {
    const same = c.at("same", 4.0);
    const rt = Math.max(0, c.t - same);
    return {
      cam: c.t < same ? lerpCam({ x: MARLOW + 100, y: G - 520, z: 1.0 }, { x: YAPTON - 100, y: G - 520, z: 1.0 }, ease(c.t, 0.2, same)) : lerpCam({ x: 1200, y: G - 250, z: 0.62 }, { x: 1200, y: G - 250, z: 0.66 }, ease(c.t, same, end(c))),
      sepia: true,
      set: <Marsh frame={c.frame} light="day" ringA={c.t >= same ? rt : -1} ringB={c.t >= same ? rt : -1} />,
      actors: null,
      fx:
        c.t >= same ? (
          <>
            <Waves x={MARLOW} y={G - 700} t={rt / 1.6} kind="ding" r0={90} />
            <Waves x={YAPTON} y={G - 700} t={rt / 1.6} kind="ding" r0={90} />
          </>
        ) : undefined,
    };
  },
  // "One misty night, the king's coach steered for ours. It was Marlow's."
  coach: (c) => {
    const kings = c.at("king's", 1.8) - 0.15;
    const ours = c.at("ours", 3.3);
    const marl = c.at("marlow's", 4.3);
    const kingNode = <g transform="translate(-20 -158)">{who(c, "king", 0, { s: 0.52, hat: "crown", mood: "happy", y: 0 })}</g>;
    if (c.t < kings) return { cam: lerpCam({ x: 1200, y: G - 340, z: 0.76 }, { x: 1300, y: G - 320, z: 0.9 }, ease(c.t, 0, kings)), sepia: true, set: <Marsh frame={c.frame} light="night" fog={0.8} />, actors: null };
    if (c.t < marl - 0.2) {
      const cx = interpolate(c.t, [kings, ours + 0.5], [1750, 1350], clamp);
      return {
        cam: lerpCam({ x: cx - 120, y: G - 260, z: 1.45 }, { x: cx - 120, y: G - 260, z: 1.7 }, ease(c.t, kings, ours + 0.5)),
        sepia: true,
        set: <Marsh frame={c.frame} light="night" fog={0.8} ringA={0.1 + (c.t % 1.2) * 0.1} ringB={0.1 + (c.t % 1.2) * 0.1} />,
        actors: (
          <g transform={`translate(${cx} ${G})`}>
            <Coach frame={c.frame} trot king={kingNode} />
          </g>
        ),
      };
    }
    const cx = interpolate(c.t, [marl - 0.2, end(c)], [1350, 1050], clamp);
    return {
      cam: lerpCam({ x: 1100, y: G - 420, z: 0.95 }, { x: 800, y: G - 420, z: 0.95 }, ease(c.t, marl - 0.2, end(c))),
      sepia: true,
      set: <Marsh frame={c.frame} light="night" fog={0.8} ringA={(c.t - marl + 0.2) / 1.4} />,
      actors: (
        <g transform={`translate(${cx} ${G + 20}) rotate(${-4})`}>
          <Coach frame={c.frame} trot king={kingNode} />
        </g>
      ),
      fx: <Waves x={MARLOW} y={G - 700} t={(c.t - marl + 0.2) / 1.6} kind="ding" r0={90} />,
    };
  },
  // "It sank to its axles in the marsh, and sat there until sunrise."
  sank: (c) => {
    const axles = c.at("axles", 1.8);
    const sunrise = c.at("sunrise", 4.3);
    const sink = ease(c.t, 0.4, axles);
    const day = ease(c.t, sunrise - 0.9, sunrise + 0.4);
    const kingNode = <g transform="translate(-20 -158)">{who(c, "king", 0, { s: 0.52, hat: "crown", mood: c.t > 2.4 ? "sad" : "shock", y: 0 })}</g>;
    return {
      cam: lerpCam({ x: 760, y: G - 300, z: 1.2 }, { x: 760, y: G - 330, z: 1.45 }, ease(c.t, 0, end(c))),
      sepia: true,
      set: <Marsh frame={c.frame} light={day > 0.5 ? "dawn" : "night"} fog={0.8 * (1 - day)} sun={day} />,
      actors: (
        <g transform={`translate(760 ${G + 20}) rotate(-6)`}>
          <Coach frame={c.frame} king={kingNode} sink={sink} />
        </g>
      ),
      fx: (
        <>
          {sink > 0.5
            ? [0, 1, 2].map((i) => {
                const p = ((c.frame + i * 9) % 27) / 27;
                return <circle key={i} cx={680 + i * 90} cy={G + 60 - p * 90} r={12 + p * 8} fill="none" stroke="#cfe4ee" strokeWidth={5} opacity={1 - p} />;
              })
            : null}
          {c.t > 2.6 && c.t < sunrise ? <text x={840} y={G - 560 - (c.t * 30) % 60} fontSize={90} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke" fontFamily="Montserrat">z z</text> : null}
        </>
      ),
    };
  },
  // "So the town cracked our bell on purpose. Ours would never sound like Marlow's again."
  cracked: (c) => {
    const cr = c.at("cracked", 1.0);
    const purpose = c.at("purpose", 2.2);
    const ours = c.at("ours", 3.5);
    const crack = ease(c.t, cr, cr + 0.25);
    if (c.t < purpose - 0.2) {
      const hit = c.t > cr - 0.05 && c.t < cr + 0.5 ? Math.sin(((c.t - cr + 0.05) / 0.55) * Math.PI) : 0;
      return {
        cam: lerpCam({ x: BX - 120, y: G - 330, z: 1.35 }, { x: BX - 20, y: G - 320, z: 1.7 }, ease(c.t, 0, purpose)),
        sepia: true,
        set: belfry(c, { band: false, crack, swing: ringSwing(c.t, cr, 8, 3) }),
        actors: (
          <>
            {dunn(c, 880, { s: 1.3, mood: "angry" })}
            {who(c, "a", 1650, { s: 1.3, flip: true, mood: "sad" })}
            <g transform={`translate(${1010 + 110 * hit} ${G - 420 + 20 * hit}) rotate(${-50 + 80 * hit})`}>
              <rect x={-9} y={-10} width={18} height={150} rx={6} fill="#8a5a30" stroke={INK} strokeWidth={6} />
              <rect x={-44} y={-50} width={88} height={52} rx={8} fill="#6b717c" stroke={INK} strokeWidth={7} />
            </g>
          </>
        ),
        shake: hit > 0.8 ? 10 : 0,
        fx: hit > 0.7 ? <Pop x={BX} y={G - 900} t={c.t - cr} text="CRACK" color="#fff" size={120} /> : undefined,
      };
    }
    if (c.t < ours) {
      const q = ease(c.t, purpose, purpose + 0.8);
      return {
        cam: { x: BX + 30, y: BELL_BAND_Y, z: 2.3 },
        sepia: true,
        set: belfry(c, { band: false, crack: 1 }),
        actors: <BandRing x={BX} y={BELL_BAND_Y + 70 * (1 - q)} s={1} rot={0} />,
        shake: c.t > purpose + 0.8 ? 6 : 0,
      };
    }
    const rt = Math.max(0, c.t - ours);
    return {
      cam: { x: 1200, y: G - 250, z: 0.62 },
      sepia: true,
      set: <Marsh frame={c.frame} light="day" ringA={rt >= 0.55 ? rt - 0.55 : -1} ringB={rt} />,
      actors: null,
      fx: (
        <>
          <Waves x={YAPTON} y={G - 700} t={rt / 1.4} kind="donk" r0={90} />
          {rt > 0.55 ? <Waves x={MARLOW} y={G - 700} t={(rt - 0.55) / 1.6} kind="ding" r0={90} /> : null}
        </>
      ),
    };
  },
  // "From the tower, I saw a lantern on the marsh, walking toward Marlow's bell. Mist was rolling in behind her."
  lantern: (c) => {
    const lan = c.at("lantern", 2.2);
    const mist = c.at("mist", 6.0) - 0.1;
    const bx = interpolate(c.t, [lan, end(c)], [1500, 1000], clamp);
    if (c.t < lan - 0.1)
      return {
        cam: lerpCam({ x: 1000, y: G - 320, z: 1.5 }, { x: 1040, y: G - 320, z: 1.75 }, ease(c.t, 0, lan)),
        set: belfry(c, { light: "dusk" }),
        actors: pipS(c, 960, "neck", { s: 1.3, mood: "shock" }),
      };
    if (c.t < mist)
      return {
        cam: lerpCam({ x: 1500, y: G - 260, z: 1.0 }, { x: bx, y: G - 200, z: 1.9 }, ease(c.t, lan - 0.1, mist)),
        set: <Marsh frame={c.frame} light="dusk" wall={2400} />,
        actors: (
          <>
            {bea(c, bx, { s: 0.7, flip: true, step: c.frame / 14 })}
            <Lantern x={bx - 52} y={G - 120} s={0.9} frame={c.frame} />
          </>
        ),
      };
    const wall = interpolate(c.t, [mist, end(c)], [2350, 1800], clamp);
    return {
      cam: lerpCam({ x: 1500, y: G - 330, z: 1.3 }, { x: 1250, y: G - 360, z: 0.9 }, ease(c.t, mist, end(c))),
      set: <Marsh frame={c.frame} light="dusk" wall={wall} />,
      actors: (
        <>
          {bea(c, bx, { s: 0.7, flip: true, step: c.frame / 14 })}
          <Lantern x={bx - 52} y={G - 120} s={0.9} frame={c.frame} />
        </>
      ),
    };
  },
  // "I jammed the band back on. It slid off, and fell."
  band: (c) => {
    const slid = c.at("slid", 1.9);
    const fell = c.at("fell", 2.7);
    const sl = ease(c.t, slid, fell);
    const fall = Math.max(0, c.t - fell);
    const shake = c.t > 0.7 && c.t < slid ? Math.sin(c.frame * 1.7) * 6 : 0;
    return {
      cam: lerpCam({ x: 1130, y: G - 330, z: 1.8 }, { x: 1150, y: G - 280, z: 2.0 }, ease(c.t, 0, end(c))),
      set: belfry(c, { light: "dusk", mist: 0.5 + 0.4 * ease(c.t, 0, end(c)), band: false }),
      actors: (
        <>
          {pipS(c, 940, "neck", { s: 1.3, mood: c.t > slid ? "shock" : "angry" })}
          {c.t < fell ? <BandRing x={BX - 120 + shake - 60 * sl} y={BELL_BAND_Y + 30 + 160 * sl} rot={-10 * sl} s={1} /> : <BandRing x={BX - 190} y={BELL_BAND_Y + 190 + fall * fall * 2400} rot={-10 + fall * 200} s={1} />}
        </>
      ),
      shake: c.t >= fell && c.t < fell + 0.3 ? 6 : 0,
    };
  },
  // "The mist swallowed the lantern. Then the lantern stopped."
  lost: (c) => {
    const then = c.at("then", 2.0);
    const bx = interpolate(c.t, [0, then], [900, 790], clamp);
    const wall = interpolate(c.t, [0, then + 0.3], [1500, 380], clamp);
    return {
      cam: lerpCam({ x: 1050, y: G - 260, z: 1.2 }, { x: 800, y: G - 230, z: 2.0 }, ease(c.t, 0, then + 0.5)),
      set: <Marsh frame={c.frame} light="dusk" wall={wall} fog={0.5} />,
      actors: bea(c, bx, { s: 0.8, flip: true, step: c.t < then ? c.frame / 14 : undefined, mood: c.t < then ? "happy" : "shock" }),
      fx: <Lantern x={bx - 62} y={G - 135} s={1.05} glow={c.t < then ? 1 : 0.7 + 0.3 * Math.sin(c.frame / 3)} frame={c.frame} />,
    };
  },
  // "I had no band. No hammer. Only my ugliest scarf."
  only: (c) => {
    const hammer = c.at("hammer", 1.6) - 0.1;
    const scarf = c.at("scarf", 3.0) - 0.2;
    if (c.t < hammer)
      return {
        cam: lerpCam({ x: 1000, y: G - 230, z: 2.1 }, { x: 1010, y: G - 200, z: 2.4 }, ease(c.t, 0, hammer)),
        set: belfry(c, { light: "dusk", mist: 0.9, band: false }),
        actors: pipS(c, 940, "neck", { s: 1.3, mood: "sad" }),
      };
    if (c.t < scarf)
      return {
        cam: lerpCam({ x: BX - 60, y: G - 140, z: 2.0 }, { x: BX - 120, y: G - 140, z: 2.3 }, ease(c.t, hammer, scarf)),
        set: belfry(c, { light: "dusk", mist: 0.9, band: false }),
        actors: pipS(c, 940, "neck", { s: 1.3, mood: "sad" }),
      };
    return {
      cam: lerpCam({ x: 940, y: G - 150, z: 2.3 }, { x: 940, y: G - 130, z: 3.3 }, ease(c.t, scarf, end(c))),
      set: belfry(c, { light: "dusk", mist: 0.9, band: false }),
      actors: pipS(c, 940, "neck", { s: 1.3, mood: "smug" }),
      warm: true,
    };
  },
  // "I wrapped it round the crack, and swung the rope. Donk."
  wrap: (c) => {
    const wrapped = c.at("wrapped", 0.5);
    const crack = c.at("crack", 1.8);
    const swung = c.at("swung", 2.6);
    const donk = c.at("donk", 4.0);
    const w = ease(c.t, wrapped, crack + 0.2);
    const pull = c.t > swung && c.t < donk ? Math.sin(((c.t - swung) / (donk - swung)) * Math.PI) : 0;
    if (c.t < swung - 0.15)
      return {
        cam: lerpCam({ x: 1130, y: G - 300, z: 1.9 }, { x: 1240, y: G - 280, z: 2.4 }, ease(c.t, 0, crack + 0.4)),
        set: belfry(c, { light: "dusk", mist: 0.9, band: false, wrap: w }),
        actors: pipS(c, 940, w > 0.05 ? "none" : "neck", { s: 1.3, mood: "angry", rot: 0 }),
      };
    return {
      cam: lerpCam({ x: 1400, y: G - 340, z: 1.45 }, { x: 1340, y: G - 380, z: 1.4 }, ease(c.t, swung, donk + 0.4)),
      set: belfry(c, { light: "dusk", mist: 0.9, band: false, wrap: 1, swing: ringSwing(c.t, donk - 0.7, 12, 1.4), ropePull: pull * 6 }),
      actors: pip(c, 1560, { s: 1.3, flip: true, mood: "angry", y: G - 20 * pull }),
      fx: c.t >= donk ? (
        <>
          <Waves x={BX} y={BY + 300} t={(c.t - donk) / 1.2} kind="donk" r0={220} />
          <Pop x={BX} y={G - 860} t={c.t - donk} text="DONK" color="#c9ced8" />
        </>
      ) : undefined,
      shake: c.t >= donk && c.t < donk + 0.3 ? 8 : 0,
    };
  },
  // "Far away, the lantern turned around."
  turn: (c) => {
    const turned = c.at("turned", 2.0);
    const bx = c.t < turned ? 760 : 760 + (c.t - turned) * 130;
    return {
      cam: lerpCam({ x: 900, y: G - 260, z: 1.0 }, { x: 800, y: G - 240, z: 1.6 }, ease(c.t, 0, turned)),
      set: <Marsh frame={c.frame} light="dusk" wall={-300} fog={0.9} />,
      actors: bea(c, bx, { s: 0.8, flip: c.t < turned, mood: c.t < turned ? "shock" : "happy", step: c.t >= turned ? c.frame / 12 : undefined }),
      fx: (
        <>
          <Lantern x={c.t < turned ? bx - 62 : bx + 62} y={G - 135} s={1.05} frame={c.frame} />
          {c.t < turned ? <Waves x={1700} y={G - 300} t={(c.t % 1.2) / 1.2} kind="donk" r0={60} /> : null}
        </>
      ),
    };
  },
  // "Bea walked in, muddy to her knees. "Ugliest scarf in Yapton," she said."
  bea: (c) => {
    const ug = c.at("ugliest", 3.4) - 0.15;
    const bx = interpolate(c.t, [0, ug - 0.6], [-100, 960], clamp);
    const walking = c.t < ug - 0.6;
    if (c.t < ug)
      return {
        cam: lerpCam({ x: 600, y: G - 330, z: 1.2 }, { x: 1060, y: G - 350, z: 1.5 }, ease(c.t, 0, ug)),
        set: <Plaza frame={c.frame} light="dusk" />,
        actors: (
          <>
            {baker(c, 1460, { s: 1.5, flip: true, mood: "happy" })}
            {pipS(c, 1250, "neck", { flip: true, mood: "smug" })}
            {bea(c, bx, { s: 1.5, step: walking ? c.frame / 8 : undefined, mood: "happy" })}
            <Mud x={bx} s={1.5} />
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1105, y: pipFace(c, 1.5), z: 2.1 }, { x: 1105, y: pipFace(c, 1.5), z: 2.4 }, ease(c.t, ug, end(c))),
      set: <Plaza frame={c.frame} light="dusk" />,
      actors: (
        <>
          {pipS(c, 1250, "neck", { flip: true, mood: "smug" })}
          {bea(c, 960, { s: 1.5, mood: "smug", talk: c.t > ug && c.t < ug + 1.5 })}
          <Mud x={960} s={1.5} />
        </>
      ),
      warm: true,
    };
  },
  // "So now, when our bell goes donk, I say..." (loops to the first line)
  end: (c) => {
    const donk = c.at("donk", 2.0) - 0.05;
    if (c.t < donk)
      return {
        cam: lerpCam({ x: 1000, y: pipFace(c), z: 2.4 }, { x: 1000, y: pipFace(c), z: 3.0 }, ease(c.t, 0, donk)),
        set: <Plaza frame={c.frame} />,
        actors: pipS(c, 1000, "neck", { mood: "smug", talk: true }),
      };
    const t = c.t - donk + 0.05;
    return {
      cam: lerpCam({ x: BX + 40, y: G - 380, z: 2.3 }, { x: BX + 60, y: G - 330, z: 3.2 }, ease(t, 0, 3)),
      set: belfry(c, { swing: idleSwing(c.t) }),
      actors: null,
      fx: <Waves x={BX} y={BY + 300} t={(c.t % 1.1) / 1.1} kind="donk" r0={200} />,
      shake: 3,
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "rule", word: "nobody", sound: "thud", volume: 0.5 },
    { scene: "tower", word: "donk", sound: "thud", volume: 0.6 },
    { scene: "tower", word: "ding", sound: "ding", volume: 0.5 },
    { scene: "scarf", word: "tied", sound: "swish", volume: 0.5 },
    { scene: "pull", word: "donk", sound: "thud", volume: 0.4 },
    { scene: "pull", word: "ding", sound: "ding", volume: 0.9 },
    { scene: "hush", word: "silent", sound: "whoosh", volume: 0.3 },
    { scene: "clock", word: "five", sound: "tick", volume: 0.6 },
    { scene: "twins", word: "same", sound: "ding", volume: 0.4 },
    { scene: "sank", word: "sank", sound: "slideDown", volume: 0.35 },
    { scene: "cracked", word: "cracked", sound: "thud", volume: 0.8 },
    { scene: "band", word: "fell", sound: "thud", volume: 0.5 },
    { scene: "wrap", word: "donk", sound: "thud", volume: 0.8 },
    { scene: "end", word: "donk", sound: "thud", volume: 0.5 },
  ],
};
