import React from "react";
import { interpolate, random } from "remotion";
import { Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND, LampPost, Sky, Skyline } from "../sets";

// Places and props for "The Radio in the Barber's Window".
const INK = "#15121c";
const G = GROUND;
const WOOD = "#8a5a34";
const N = 11; // strips of tape on the dial knob
const RX = 900; // the radio stands on the sill at (RX, G - 262)
const RY = G - 262;
const KNOB = { x: RX + 135, y: RY - 130 }; // world position of the radio knob
const CLOCK = { x: 1450, y: G - 880 };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;

// ---------------------------------------------------------------- the radio

const dialX = (v: number) => 38 + ((v - 5.5) / 12) * 204;

type RadioProps = { frame: number; v?: number; tape?: number; fly?: number; sound?: "hiss" | "music" | "static" | "voice" | "none"; boost?: number; glow?: number };
// Origin = bottom centre of the radio. Dial window on the right, speaker on the left, a knob under the dial.
const Radio: React.FC<RadioProps> = ({ frame, v = 14.9, tape = N, fly = 0, sound = "hiss", boost = 1, glow = 0 }) => {
  const ticks = Array.from({ length: 13 }).map((_, i) => 5.5 + i);
  return (
    <g>
      <path d="M200,-380 L300,-640 M300,-640 l-26,10 M300,-640 l26,10" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* the sound, behind the box */}
      <Sound frame={frame} sound={sound} boost={boost} />
      <rect x={-280} y={-380} width={560} height={380} rx={34} fill={WOOD} stroke={INK} strokeWidth={9} />
      <rect x={-262} y={-362} width={524} height={344} rx={24} fill="none" stroke="#b07a48" strokeWidth={5} />
      <rect x={-250} y={-340} width={220} height={300} rx={18} fill="#4a2f1c" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={-232} y1={-316 + i * 33} x2={-48} y2={-316 + i * 33} stroke="#2a190e" strokeWidth={10} strokeLinecap="round" />
      ))}
      <rect x={20} y={-340} width={230} height={118} rx={12} fill="#fff1c4" stroke={INK} strokeWidth={6} />
      {glow > 0 ? <rect x={14} y={-346} width={242} height={130} rx={16} fill="none" stroke="#7dffb0" strokeWidth={10} opacity={glow} /> : null}
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={dialX(t)} y1={-300} x2={dialX(t)} y2={-282} stroke={INK} strokeWidth={4} />
          {i % 2 === 1 ? (
            <text x={dialX(t)} y={-254} fontSize={22} fontWeight={800} textAnchor="middle" fill={INK} fontFamily="Montserrat">
              {Math.round(t)}
            </text>
          ) : null}
        </g>
      ))}
      <line x1={dialX(v) + (sound === "none" ? 0 : Math.sin(frame * 1.9) * 2.5)} y1={-336} x2={dialX(v) + (sound === "none" ? 0 : Math.sin(frame * 1.9) * 2.5)} y2={-226} stroke="#e8202f" strokeWidth={7} strokeLinecap="round" />
      <circle cx={235} cy={-362} r={9 + Math.sin(frame / 4) * 1.5} fill="#ffb347" stroke={INK} strokeWidth={3} />
      <g transform="translate(135 -130)">
        <circle r={64} fill="#e7c9a0" stroke={INK} strokeWidth={7} />
        <g transform={`rotate(${v * 36})`}>
          <line x1={0} y1={-10} x2={0} y2={-52} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        </g>
        {Array.from({ length: N }).map((_, i) => {
          if (i >= tape) return null;
          const f = fly;
          return (
            <g key={i} transform={`translate(${(i - 5) * f * 90} ${f * f * 520 - f * 90}) rotate(${((i * 83) % 170) - 85 + Math.sin(frame / 5 + i * 1.7) * 3 + f * (i * 40 - 200)})`} opacity={1 - f}>
              <rect x={-88 + (i % 3) * 8} y={-8} width={170 - (i % 4) * 10} height={16} fill="#f3e4b3" stroke="#bda46a" strokeWidth={3} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

const Sound: React.FC<{ frame: number; sound: NonNullable<RadioProps["sound"]>; boost: number }> = ({ frame, sound, boost }) => {
  if (sound === "none") return null;
  const cx = -140;
  const cy = -190;
  if (sound === "music")
    return (
      <g>
        {["♪", "♫", "♪", "♫", "♪"].map((n, i) => {
          const p = ((frame / 70 + i * 0.2) % 1);
          return (
            <text key={i} x={cx - 90 + i * 60 + Math.sin(frame / 8 + i) * 18} y={-380 - p * 420} fontSize={80} fontWeight={900} fill={["#e8202f", "#3f86f2", "#ffd23f", "#1fae7a", "#f15bb5"][i]} stroke={INK} strokeWidth={3} opacity={1 - p * 0.8}>
              {n}
            </text>
          );
        })}
      </g>
    );
  return (
    <g fill="none" strokeLinecap="round">
      {[0, 1, 2, 3].map((k) => {
        const p = (frame / 55 + k * 0.25) % 1;
        const r = 150 + p * 330 * boost;
        const col = sound === "voice" ? "#ffc14d" : "#d4dde9";
        const a = Math.PI * 0.33;
        const x1 = cx + Math.cos(Math.PI + a) * r;
        const y1 = cy + Math.sin(Math.PI + a) * r;
        const x2 = cx + Math.cos(Math.PI - a) * r;
        const y2 = cy + Math.sin(Math.PI - a) * r;
        return (
          <path
            key={k}
            d={`M${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2}`}
            stroke={col}
            strokeWidth={sound === "voice" ? 16 : 10}
            strokeDasharray={sound === "voice" ? undefined : sound === "static" ? "10 22" : "26 16"}
            strokeDashoffset={-frame * (sound === "static" ? 14 : 5)}
            opacity={(1 - p) * 0.9}
          />
        );
      })}
    </g>
  );
};

const ClockFace: React.FC<{ h: number; m: number; s?: number; sec?: number }> = ({ h, m, s = 1, sec }) => (
  <g transform={`scale(${s})`}>
    <circle r={130} fill="#fff8e7" stroke={INK} strokeWidth={12} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-112} x2={0} y2={i % 3 ? -100 : -88} stroke={INK} strokeWidth={i % 3 ? 6 : 10} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-66} stroke={INK} strokeWidth={13} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-100} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    {sec !== undefined ? <line x1={0} y1={14} x2={0} y2={-108} stroke="#e8202f" strokeWidth={3} transform={`rotate(${sec * 6})`} /> : null}
    <circle r={11} fill={INK} />
  </g>
);

// ---------------------------------------------------------------- the barber shop, inside

const Shop: React.FC<{ frame: number; radio: RadioProps; h?: number; m?: number; dim?: number }> = ({ frame, radio, h = 5, m = 55, dim = 0 }) => (
  <g>
    <rect x={-400} y={-700} width={3300} height={G + 700} fill="#f3dfb8" />
    {Array.from({ length: 32 }).map((_, i) => <rect key={i} x={-300 + i * 110} y={-700} width={46} height={G + 700 - 380} fill="#ecd3a0" opacity={0.55} />)}
    <rect x={-400} y={G - 400} width={3300} height={400} fill="#3f7d6e" stroke={INK} strokeWidth={8} />
    <rect x={-400} y={G - 30} width={3300} height={900} fill="#b98a5a" />
    {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={i * 240 - 300} y1={G - 30} x2={i * 340 - 700} y2={G + 800} stroke="#8a6238" strokeWidth={5} opacity={0.5} />)}
    {/* the window, with Yapton behind the glass */}
    <rect x={330} y={G - 1050} width={960} height={730} fill="#bfe3f2" stroke={INK} strokeWidth={14} />
    {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={350 + i * 135} y={G - 640 - ((i * 71) % 120)} width={120} height={320 + ((i * 71) % 120)} fill={["#a8c6e8", "#e8b48a", "#c9b2e0"][i % 3]} opacity={0.8} />)}
    <rect x={330} y={G - 1050} width={960} height={730} fill="#ffffff" opacity={0.12} />
    {[0, 1, 2].map((i) => <line key={i} x1={650 + i * 320} y1={G - 1050} x2={650 + i * 320} y2={G - 320} stroke={INK} strokeWidth={9} />)}
    <rect x={350} y={G - 1030} width={920} height={700} fill="none" stroke="#fff" strokeWidth={8} opacity={0.25} />
    <rect x={370} y={RY} width={880} height={34} rx={8} fill="#a8703d" stroke={INK} strokeWidth={7} />
    <rect x={400} y={RY + 34} width={820} height={G - RY - 34} fill="#7a4d2b" stroke={INK} strokeWidth={7} />
    <rect x={430} y={RY + 70} width={360} height={G - RY - 110} rx={10} fill="#8f5c34" stroke={INK} strokeWidth={5} />
    <rect x={830} y={RY + 70} width={360} height={G - RY - 110} rx={10} fill="#8f5c34" stroke={INK} strokeWidth={5} />
    <g transform={`translate(${RX} ${RY})`}>
      <Radio {...radio} />
    </g>
    {/* wall clock, mirror, chair, door */}
    <g transform={`translate(${CLOCK.x} ${CLOCK.y})`}>
      <ClockFace h={h} m={m} s={0.85} />
    </g>
    <ellipse cx={1800} cy={G - 760} rx={196} ry={266} fill="#d8c24a" stroke={INK} strokeWidth={8} />
    <ellipse cx={1800} cy={G - 760} rx={170} ry={240} fill="#cfe6ee" stroke={INK} strokeWidth={5} />
    <g>
      <rect x={1760} y={G - 190} width={80} height={170} fill="#3a3a48" stroke={INK} strokeWidth={6} />
      <ellipse cx={1800} cy={G - 12} rx={140} ry={26} fill="#3a3a48" stroke={INK} strokeWidth={6} />
      <rect x={1690} y={G - 560} width={220} height={330} rx={50} fill="#b82633" stroke={INK} strokeWidth={8} />
      <rect x={1680} y={G - 250} width={240} height={80} rx={24} fill="#c93442" stroke={INK} strokeWidth={8} />
    </g>
    <g transform={`translate(2230 ${G})`}>
      <rect x={-110} y={-640} width={220} height={640} rx={14} fill="#8a4b2f" stroke={INK} strokeWidth={9} />
      <rect x={-70} y={-560} width={140} height={260} rx={10} fill="#bfe3f2" stroke={INK} strokeWidth={6} />
      <circle cx={72} cy={-290} r={12} fill="#ffd23f" stroke={INK} strokeWidth={3} />
    </g>
    {dim > 0 ? <rect x={-400} y={-700} width={3300} height={2800} fill="#201a3a" opacity={dim} /> : null}
  </g>
);

// ---------------------------------------------------------------- the street outside

const Pole: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <rect x={-26} y={-420} width={52} height={420} rx={26} fill="#fff" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 9 }).map((_, i) => {
      const y = -420 + ((i * 60 + frame * 1.2) % 540);
      return y > -420 && y < -40 ? <path key={i} d={`M-26,${y} L26,${y - 26} L26,${y - 6} L-26,${y + 20} Z`} fill="#e8202f" /> : null;
    })}
    <circle cx={0} cy={-436} r={30} fill="#3f86f2" stroke={INK} strokeWidth={6} />
    <rect x={-34} y={-8} width={68} height={22} rx={8} fill="#3a3a48" stroke={INK} strokeWidth={5} />
  </g>
);

const Street: React.FC<{ frame: number; radio: RadioProps; light?: "day" | "dusk" }> = ({ frame, radio, light = "day" }) => (
  <g>
    <Sky mood={light} frame={frame} />
    <Skyline mood={light} />
    <Cobbles mood={light} />
    {/* neighbours */}
    <rect x={-420} y={G - 880} width={720} height={880} fill="#f7b7c5" stroke={INK} strokeWidth={8} />
    <polygon points={`-440,${G - 880} -60,${G - 1010} 320,${G - 880}`} fill="#b5483a" stroke={INK} strokeWidth={8} />
    <rect x={-300} y={G - 560} width={170} height={190} rx={8} fill="#ffe08a" stroke={INK} strokeWidth={7} />
    <rect x={1470} y={G - 940} width={1000} height={940} fill="#b9c8f5" stroke={INK} strokeWidth={8} />
    <polygon points={`1450,${G - 940} 1960,${G - 1090} 2480,${G - 940}`} fill="#a8412f" stroke={INK} strokeWidth={8} />
    {[1600, 1950].map((x) => <rect key={x} x={x} y={G - 760} width={170} height={200} rx={8} fill="#e2f4fb" stroke={INK} strokeWidth={7} />)}
    {/* Odo's barber shop */}
    <rect x={250} y={G - 1000} width={1220} height={1000} fill="#e9c9a0" stroke={INK} strokeWidth={9} />
    <rect x={320} y={G - 960} width={1080} height={150} rx={18} fill="#6b3d2a" stroke={INK} strokeWidth={8} />
    <text x={860} y={G - 850} fontSize={100} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
      ODO'S BARBER
    </text>
    <rect x={330} y={G - 1050 + 330} width={960} height={730} fill="#bfe3f2" stroke={INK} strokeWidth={14} />
    <rect x={370} y={RY} width={880} height={34} rx={8} fill="#a8703d" stroke={INK} strokeWidth={7} />
    <g transform={`translate(${RX} ${RY})`}>
      <Radio {...radio} />
    </g>
    <path d={`M360,${G - 700} L520,${G - 720} L420,${G - 650} Z M1180,${G - 560} L1260,${G - 700} L1290,${G - 640} Z`} fill="#fff" opacity={0.35} />
    <rect x={1320} y={G - 600} width={100} height={20} fill="none" />
    <g transform={`translate(1370 ${G})`}>
      <rect x={-70} y={-520} width={140} height={520} rx={12} fill="#2f6f73" stroke={INK} strokeWidth={8} />
      <circle cx={42} cy={-250} r={11} fill="#ffd23f" />
    </g>
    <g transform={`translate(1490 ${G})`}>
      <Pole frame={frame} />
    </g>
    <LampPost x={150} mood={light} frame={frame} />
  </g>
);

// ---------------------------------------------------------------- the past: sea, rock, quay, kitchen, hut

const Sea: React.FC<{ frame: number; sky: "day" | "dusk" | "dark" }> = ({ frame, sky }) => {
  const top = sky === "day" ? "#8fd0f5" : sky === "dusk" ? "#ff9a6b" : "#141a3a";
  const mid = sky === "day" ? "#bfe6fa" : sky === "dusk" ? "#8a4a8f" : "#1d2556";
  const sea = sky === "day" ? "#2f8fc9" : sky === "dusk" ? "#4a3a78" : "#0e1536";
  return (
    <g>
      <defs>
        <linearGradient id={`seasky-${sky}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mid} />
          <stop offset="1" stopColor={top} />
        </linearGradient>
      </defs>
      <rect x={-500} y={-500} width={3400} height={G - 380 + 500} fill={`url(#seasky-${sky})`} />
      {sky === "dark" ? Array.from({ length: 50 }).map((_, i) => <circle key={i} cx={random(`ss${i}`) * 2400} cy={random(`st${i}`) * 900} r={2 + random(`sr${i}`) * 3} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(frame / 20 + i))} />) : null}
      {sky === "dusk" ? <circle cx={420} cy={G - 470} r={140} fill="#ffe08a" opacity={0.9} /> : null}
      <rect x={-500} y={G - 400} width={3400} height={1100} fill={sea} />
      {[0, 1, 2, 3, 4].map((k) => (
        <path key={k} d={`M-500,${G - 340 + k * 110} ${Array.from({ length: 17 }).map((_, i) => `q85,${i % 2 ? 26 : -26} 170,0`).join(" ")}`} fill="none" stroke="#fff" strokeWidth={8 - k} opacity={0.35} transform={`translate(${((frame * (1.2 + k * 0.4)) % 340) - 340} 0)`} />
      ))}
    </g>
  );
};

const GullRock: React.FC<{ frame: number; sky: "day" | "dusk" | "dark"; lit?: number }> = ({ frame, sky, lit = 1 }) => (
  <g transform="translate(1500 0)">
    <polygon points={`-520,${G + 40} -300,${G - 300} -120,${G - 380} 160,${G - 330} 330,${G - 150} 560,${G + 40}`} fill="#7b7f8c" stroke={INK} strokeWidth={9} />
    <polygon points={`-300,${G - 300} -120,${G - 380} -60,${G - 250} -240,${G - 200}`} fill="#9ea3b0" />
    <rect x={-170} y={G - 650} width={300} height={280} fill="#f5f0e6" stroke={INK} strokeWidth={8} />
    <polygon points={`-200,${G - 650} -20,${G - 770} 160,${G - 650}`} fill="#c0392b" stroke={INK} strokeWidth={8} />
    <rect x={-90} y={G - 580} width={110} height={110} rx={10} fill={lit > 0 ? "#ffd773" : "#2a3050"} stroke={INK} strokeWidth={6} />
    {lit > 0 ? <rect x={-120} y={G - 610} width={170} height={170} rx={40} fill="#ffc45a" opacity={0.25 * lit} /> : null}
    <rect x={64} y={G - 560} width={40} height={190} fill="#8a4b2f" stroke={INK} strokeWidth={5} />
    <line x1={120} y1={G - 650} x2={120} y2={G - 1010} stroke={INK} strokeWidth={10} />
    <line x1={70} y1={G - 940} x2={170} y2={G - 940} stroke={INK} strokeWidth={8} />
    <line x1={85} y1={G - 880} x2={155} y2={G - 880} stroke={INK} strokeWidth={8} />
    <circle cx={120} cy={G - 1018} r={12} fill={lit > 0 ? "#ffd23f" : "#555"} />
    <g transform="translate(-380 0)">
      <rect x={-48} y={G - 330} width={96} height={170} fill="#f5f0e6" stroke={INK} strokeWidth={5} opacity={0} />
    </g>
    <text x={-220} y={G - 60} fontSize={46} fontWeight={900} fill="#e9e4d4" fontFamily="Montserrat" transform={`rotate(-8 -220 ${G - 60})`}>
      GULL ROCK
    </text>
  </g>
);

const Boat: React.FC<{ x: number; y: number; frame: number; flip?: boolean }> = ({ x, y, frame, flip }) => (
  <g transform={`translate(${x} ${y + Math.sin(frame / 12) * 8}) rotate(${Math.sin(frame / 15) * 3}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M-150,-50 L150,-50 L110,40 L-110,40 Z" fill="#a8412f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-150} y={-62} width={300} height={16} fill="#f5f0e6" stroke={INK} strokeWidth={5} />
    <line x1={-20} y1={-62} x2={-20} y2={-280} stroke={INK} strokeWidth={9} />
    <polygon points="-14,-270 -14,-100 120,-100" fill="#fff8e7" stroke={INK} strokeWidth={6} />
  </g>
);

const Quay: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <Sea frame={frame} sky="day" />
    <rect x={-500} y={G - 70} width={3400} height={700} fill="#8a6a45" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 22 }).map((_, i) => <line key={i} x1={i * 160 - 200} y1={G - 70} x2={i * 230 - 500} y2={G + 620} stroke="#5d452c" strokeWidth={6} />)}
    {[300, 1000, 1700].map((x) => (
      <g key={x}>
        <rect x={x - 26} y={G - 150} width={52} height={90} rx={12} fill="#2d2a3a" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <rect x={1740} y={G - 460} width={30} height={400} fill="#6b4a2b" stroke={INK} strokeWidth={6} />
    <text x={1755} y={G - 480} fontSize={46} fontWeight={900} textAnchor="middle" fill="#7a3e2b" fontFamily="Montserrat">
      FERRY TO GULL ROCK
    </text>
  </g>
);

const Kitchen: React.FC<{ frame: number; radio: RadioProps }> = ({ frame, radio }) => (
  <g>
    <rect x={-400} y={-700} width={3300} height={G + 700} fill="#3a2f4d" />
    {Array.from({ length: 28 }).map((_, i) => <rect key={i} x={-300 + i * 120} y={-700} width={40} height={G + 700 - 300} fill="#322841" />)}
    <rect x={-400} y={G - 30} width={3300} height={900} fill="#5a4636" />
    <rect x={1600} y={G - 1000} width={420} height={520} rx={10} fill="#141a4a" stroke={INK} strokeWidth={10} />
    <circle cx={1760} cy={G - 820} r={60} fill="#ffe7c7" />
    <line x1={1810} y1={G - 1000} x2={1810} y2={G - 480} stroke={INK} strokeWidth={8} />
    <rect x={480} y={RY} width={820} height={40} rx={8} fill="#a8703d" stroke={INK} strokeWidth={7} />
    <rect x={540} y={RY + 40} width={40} height={G - RY - 40} fill="#7a4d2b" stroke={INK} strokeWidth={6} />
    <rect x={1200} y={RY + 40} width={40} height={G - RY - 40} fill="#7a4d2b" stroke={INK} strokeWidth={6} />
    <g transform={`translate(${RX} ${RY})`}>
      <Radio {...radio} />
    </g>
    <g transform={`translate(560 ${RY})`}>
      <rect x={-8} y={-130} width={16} height={130} fill="#3a3a48" stroke={INK} strokeWidth={4} />
      <path d="M-60,-130 L60,-130 L36,-230 L-36,-230 Z" fill="#ffd773" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-170} r={230} fill="#ffc45a" opacity={0.14 + 0.02 * Math.sin(frame / 9)} />
    </g>
  </g>
);

const Hut: React.FC<{ frame: number; night?: boolean; lit?: number }> = ({ frame, night, lit = 1 }) => (
  <g>
    <rect x={-400} y={-700} width={3300} height={G + 700} fill="#8a6038" />
    {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-400 + i * 120} y={-700} width={116} height={G + 700} fill={i % 2 ? "#946a40" : "#835a34"} stroke="#5d3f22" strokeWidth={3} />)}
    <rect x={-400} y={G - 30} width={3300} height={900} fill="#5d452c" />
    <circle cx={1750} cy={G - 820} r={200} fill={night ? "#101640" : "#8fd0f5"} stroke={INK} strokeWidth={22} />
    <circle cx={1750} cy={G - 820} r={178} fill="none" stroke="#c9a15f" strokeWidth={10} />
    {night ? <circle cx={1700} cy={G - 860} r={36} fill="#ffe7c7" /> : <path d={`M1590,${G - 780} q40,-26 80,0 t80,0 t80,0`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.7} />}
    <rect x={150} y={G - 1000} width={620} height={560} rx={14} fill="#2d3a3f" stroke={INK} strokeWidth={9} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={260 + (i % 3) * 190} cy={G - 880 + Math.floor(i / 3) * 230} r={62} fill="#e7dcc0" stroke={INK} strokeWidth={6} />
    ))}
    <line x1={260} y1={G - 880} x2={290} y2={G - 910 + Math.sin(frame / 12) * 8} stroke={INK} strokeWidth={6} />
    <rect x={820} y={G - 760} width={170} height={230} rx={8} fill="#fff8e7" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 5 }).map((_, i) => <line key={i} x1={840} y1={G - 720 + i * 40} x2={970} y2={G - 720 + i * 40} stroke="#999" strokeWidth={3} />)}
    <text x={905} y={G - 770} fontSize={34} fontWeight={900} textAnchor="middle" fill="#c0392b" fontFamily="Montserrat">
      FRIDAY
    </text>
    <rect x={650} y={G - 230} width={1060} height={40} rx={8} fill="#a8703d" stroke={INK} strokeWidth={7} />
    <rect x={700} y={G - 190} width={40} height={190} fill="#7a4d2b" stroke={INK} strokeWidth={6} />
    <rect x={1620} y={G - 190} width={40} height={190} fill="#7a4d2b" stroke={INK} strokeWidth={6} />
    <g transform={`translate(1130 ${G - 230})`}>
      <rect x={-12} y={-100} width={24} height={100} fill="#3a3a48" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={-124} rx={30} ry={40} fill="#c9c9d6" stroke={INK} strokeWidth={6} />
      <line x1={-22} y1={-124} x2={22} y2={-124} stroke={INK} strokeWidth={4} />
    </g>
    {lit > 0 ? <rect x={-400} y={-700} width={3300} height={2800} fill="#ffb347" opacity={0.08 * lit} /> : null}
  </g>
);

// ---------------------------------------------------------------- little props

const Envelope: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-90} y={-60} width={180} height={120} rx={8} fill="#3f86f2" stroke={INK} strokeWidth={7} />
    <path d="M-90,-56 L0,12 L90,-56" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={44} y={-48} width={34} height={42} fill="#fff8e7" stroke={INK} strokeWidth={4} />
    <circle cx={61} cy={-27} r={9} fill="#e8202f" />
    <text x={-30} y={38} fontSize={20} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Montserrat">
      GULL ROCK
    </text>
  </g>
);

const Scissors: React.FC<{ rot?: number }> = ({ rot = 0 }) => (
  <g transform={`rotate(${rot})`} stroke={INK} strokeWidth={6} strokeLinecap="round">
    <line x1={-40} y1={-40} x2={40} y2={40} />
    <line x1={40} y1={-40} x2={-40} y2={40} />
    <circle cx={-48} cy={48} r={20} fill="none" />
    <circle cx={48} cy={48} r={20} fill="none" />
    <path d="M-40,-40 L-24,-90 M40,-40 L24,-90" stroke="#c9c9d6" strokeWidth={9} />
  </g>
);

const Comb: React.FC = () => (
  <g stroke={INK} strokeWidth={5}>
    <rect x={-60} y={-16} width={120} height={22} rx={6} fill="#ff8a65" />
    {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={-52 + i * 13} y1={6} x2={-52 + i * 13} y2={32} strokeLinecap="round" />)}
  </g>
);

const Mailbag: React.FC<{ open?: number }> = ({ open = 0 }) => (
  <g>
    <rect x={-66} y={0} width={132} height={104} rx={18} fill="#9a5b30" stroke={INK} strokeWidth={7} />
    <path d="M-66,22 Q0,76 66,22" fill="none" stroke={INK} strokeWidth={6} />
    <g transform={`translate(0 ${10 - open * 40}) rotate(${-8 + open * 4})`}>
      <Envelope s={0.52} />
    </g>
    <path d="M-72,14 Q0,70 72,14 L72,-4 L-72,-4 Z" fill="#9a5b30" stroke={INK} strokeWidth={7} opacity={1 - open} />
    <circle cx={0} cy={50} r={9} fill="#ffd23f" stroke={INK} strokeWidth={4} />
  </g>
);

// A long cartoon arm from a shoulder to a hand that reaches (hx, hy).
const Arm: React.FC<{ sx: number; sy: number; hx: number; hy: number; color: string }> = ({ sx, sy, hx, hy, color }) => (
  <g strokeLinecap="round">
    <line x1={sx} y1={sy} x2={hx} y2={hy} stroke={INK} strokeWidth={36} />
    <line x1={sx} y1={sy} x2={hx} y2={hy} stroke={color} strokeWidth={24} />
    <circle cx={hx} cy={hy} r={26} fill={color} stroke={INK} strokeWidth={6} />
  </g>
);

const Cape: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <polygon points={`${x - 105},${y - 150} ${x + 105},${y - 150} ${x + 160},${y} ${x - 160},${y}`} fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
);

// ---------------------------------------------------------------- people

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const odo = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "odo", x, o);
const ned = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "ned", x, o);
const baker = (c: Ctx, o: WhoOptions = {}) => (
  <>
    {who(c, "baker", 1800, { hat: "chefhat", y: G - 120, s: 1.3, ...o })}
    <Cape x={1800} y={G - 120} />
  </>
);
const BAKER_CHAIR = (
  <g>
    <rect x={1690} y={G - 560} width={220} height={330} rx={50} fill="#b82633" stroke={INK} strokeWidth={8} />
  </g>
);

const radioState = (o: Partial<RadioProps> & { frame: number }): RadioProps => ({ ...o });
const shop = (c: Ctx, r: Partial<RadioProps>, h = 5, m = 55) => <Shop frame={c.frame} radio={radioState({ frame: c.frame, ...r })} h={h} m={m} />;
const street = (c: Ctx, r: Partial<RadioProps>, light: "day" | "dusk" = "day") => <Street frame={c.frame} radio={radioState({ frame: c.frame, ...r })} light={light} />;
const dial: Cam = { x: KNOB.x, y: G - 510, z: 3.0 };

// ---------------------------------------------------------------- the shots

const shots: Film["shots"] = {
  // "Nobody here may touch the dial on Odo's radio. Yesterday, I turned it."
  rule: (c) => {
    const yes = c.at("yesterday", 2.7);
    if (c.t < yes)
      return {
        cam: lerpCam(dial, { x: 720, y: G - 560, z: 1.0 }, ease(c.t, 0.55, yes - 0.15)),
        set: street(c, { tape: N, sound: "hiss" }),
        actors: pip(c, 470, { mood: "happy", hold: "✉️" }),
      };
    return {
      cam: lerpCam({ x: 470, y: pipFace(c), z: 2.6 }, { x: 470, y: pipFace(c), z: 3.1 }, ease(c.t, yes, end(c))),
      set: street(c, { tape: N, sound: "hiss" }),
      actors: pip(c, 470, { mood: "sad", talk: c.t < c.dur }),
    };
  },
  // "One radio sits in Odo's barber window. Eleven strips of tape hold its dial. It only hisses."
  window: (c) => {
    const eleven = c.at("eleven", 3.3) - 0.2;
    const hisses = c.at("hisses", 5.4) - 0.3;
    if (c.t < eleven)
      return {
        cam: lerpCam({ x: 560, y: G - 520, z: 1.05 }, { x: 800, y: G - 480, z: 1.7 }, ease(c.t, 0, eleven)),
        set: street(c, { tape: N, sound: "hiss" }),
        actors: null,
      };
    const strips = Math.min(N, Math.ceil(ease(c.t, eleven, eleven + 1.4) * N));
    return {
      cam: c.t < hisses ? lerpCam({ x: KNOB.x, y: G - 420, z: 3.1 }, { x: KNOB.x, y: G - 420, z: 3.5 }, ease(c.t, eleven, hisses)) : lerpCam({ x: KNOB.x, y: G - 450, z: 3.0 }, { x: 960, y: G - 480, z: 1.9 }, ease(c.t, hisses, end(c))),
      set: street(c, { tape: Math.max(strips, 1), sound: "hiss", boost: c.t > hisses ? 1.4 : 1 }),
      actors: null,
    };
  },
  // "I'm Pip, the mailman. I asked Odo why. He said, "You'd tell the whole town," and sold me a comb." + Yap! Yap! YAP!
  pip: (c) => {
    const ask = c.at("asked", 1.6) - 0.2;
    const he = c.at("he", 3.2);
    const sold = c.at("sold", 5.2);
    const base = shop(c, { tape: N, sound: "hiss" });
    if (c.t >= c.dur)
      return { cam: lerpCam({ x: 480, y: pipFace(c), z: 3 }, { x: 480, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)), set: base, actors: pip(c, 480, { mood: "happy", talk: true }), shake: 5 };
    if (c.t < ask)
      return { cam: lerpCam({ x: 560, y: G - 330, z: 1.9 }, { x: 540, y: G - 330, z: 2.2 }, ease(c.t, 0, ask)), set: base, actors: pip(c, 480, { mood: "smug", hold: "✉️", talk: true }) };
    const give = ease(c.t, sold, sold + 0.7);
    return {
      cam: c.t < he ? lerpCam({ x: 880, y: G - 340, z: 1.08 }, { x: 900, y: G - 340, z: 1.15 }, ease(c.t, ask, he)) : lerpCam({ x: 900, y: G - 340, z: 1.2 }, { x: 900, y: G - 340, z: 1.3 }, ease(c.t, he, c.dur)),
      set: base,
      actors: (
        <>
          {pip(c, 480, { mood: c.t < he ? "happy" : "shock", talk: c.t < he - 0.3 })}
          {odo(c, 1330, { flip: true, mood: c.t > he ? "smug" : "happy", talk: c.t > he && c.t < sold - 0.1 })}
          <g transform={`translate(${1230 - give * 620} ${G - 190 - give * 20})`} opacity={c.t > sold - 0.1 ? 1 : 0}>
            <Comb />
          </g>
        </>
      ),
    };
  },
  // "I had a blue letter for him, from Gull Rock. It stayed in my bag."
  bag: (c) => {
    const blue = c.at("blue", 1.0) - 0.15;
    const stayed = c.at("stayed", 3.0);
    const back = ease(c.t, stayed - 0.1, stayed + 0.5);
    const out = ease(c.t, blue, blue + 0.4) * (1 - back);
    const hx = 690;
    if (c.t < blue)
      return {
        cam: lerpCam({ x: 760, y: G - 300, z: 1.7 }, { x: 740, y: G - 260, z: 1.95 }, ease(c.t, 0, blue)),
        set: shop(c, { tape: N, sound: "hiss" }),
        actors: (
          <>
            {pip(c, 760, { mood: "happy", talk: true })}
            <g transform={`translate(${hx - 150} ${G - 280})`}>
              <Mailbag open={0} />
            </g>
          </>
        ),
      };
    return {
      cam: lerpCam({ x: hx - 90, y: G - 230, z: 2.6 }, { x: hx - 100, y: G - 230, z: 3.0 }, ease(c.t, blue, end(c))),
      set: shop(c, { tape: N, sound: "hiss" }),
      actors: (
        <>
          {pip(c, 760, { mood: c.t > stayed ? "sad" : "happy" })}
          <g transform={`translate(${hx - 150} ${G - 280})`}>
            <Mailbag open={out} />
          </g>
        </>
      ),
    };
  },
  // "That hiss drove me mad. So I reached over, and turned the dial. Click."
  turn: (c) => {
    const mad = c.at("mad", 1.4);
    const reached = c.at("reached", 2.4);
    const turned = c.at("turned", 3.4);
    const click = c.at("click", 4.2);
    const reach = ease(c.t, reached - 0.1, turned - 0.15);
    const hx = 690 + (KNOB.x - 20 - 690) * reach;
    const hy = G - 190 + (KNOB.y - (G - 190)) * reach;
    const twist = ease(c.t, turned, click);
    const hasHand = c.t > mad;
    const after = c.t >= click;
    return {
      cam: c.t < mad ? lerpCam({ x: 760, y: G - 340, z: 1.4 }, { x: 640, y: G - 300, z: 2.2 }, ease(c.t, 0, mad)) : c.t < turned - 0.2 ? lerpCam({ x: 820, y: G - 350, z: 1.5 }, { x: 880, y: G - 360, z: 1.7 }, ease(c.t, mad, turned)) : lerpCam({ x: 1000, y: G - 400, z: 2.4 }, { x: 1020, y: G - 410, z: 2.8 }, ease(c.t, turned - 0.2, end(c))),
      set: shop(c, { v: after ? 9.5 : 9.5 + (14.9 - 9.5) * (1 - twist), tape: c.t < turned ? N : 0, fly: after ? Math.min(1, (c.t - click) / 0.8) : twist > 0 ? twist * 0.7 : 0, sound: after ? "music" : c.t > turned ? "static" : "hiss" }),
      actors: (
        <>
          {pip(c, 560, { mood: c.t < mad ? "angry" : after ? "shock" : "angry", talk: c.t < mad })}
          {hasHand ? <Arm sx={560 + 70 * 1.5} sy={G - 175} hx={hx} hy={hy} color="#69db7c" /> : null}
        </>
      ),
      shake: after && c.t < click + 0.25 ? 6 : 0,
    };
  },
  // "A song poured out. Odo's scissors hit the floor. Nobody said a word."
  song: (c) => {
    const sc = c.at("scissors", 2.4);
    const hit = c.at("hit", 3.0);
    const drop = Math.max(0, Math.min(1, (c.t - hit + 0.4) / 0.4));
    const bounce = c.t > hit ? Math.abs(Math.sin((c.t - hit) * 7)) * 36 * Math.exp(-(c.t - hit) * 2.4) : 0;
    const set = shop(c, { tape: 0, v: 9.5, sound: "music" });
    if (c.t < sc - 0.2)
      return { cam: lerpCam({ x: 1000, y: G - 480, z: 1.35 }, { x: 1250, y: G - 440, z: 1.3 }, ease(c.t, 0.6, sc - 0.2)), set, actors: pip(c, 560, { mood: "happy" }) };
    return {
      cam: lerpCam({ x: 1700, y: G - 360, z: 1.5 }, { x: 1700, y: G - 330, z: 1.8 }, ease(c.t, sc - 0.2, end(c))),
      set: (
        <>
          {set}
          {BAKER_CHAIR}
        </>
      ),
      actors: (
        <>
          {baker(c, { mood: c.t > hit ? "shock" : "happy" })}
          {odo(c, 1480, { flip: false, mood: c.t > hit - 0.4 ? "shock" : "happy" })}
          <g transform={`translate(${1480 + 150} ${G - 330 + drop * drop * 290 - bounce})`}>
            <Scissors rot={c.t < hit - 0.4 ? 20 : 20 + drop * 160} />
          </g>
        </>
      ),
    };
  },
  // "Odo looked at the clock. "Six o'clock," he whispered. "Five minutes." And he grabbed the dial."
  clock: (c) => {
    const looked = c.at("looked", 0.5);
    const six = c.at("six", 1.8) - 0.1;
    const whisp = c.at("whispered", 3.2);
    const five = c.at("five", 3.8);
    const and = c.at("and", 5.0);
    if (c.t < looked + 0.2 && c.t < six - 1)
      return { cam: lerpCam({ x: 1620, y: G - 420, z: 1.4 }, { x: 1560, y: G - 520, z: 1.8 }, ease(c.t, 0, looked + 0.2)), set: shop(c, { tape: 0, v: 9.5, sound: "music" }, 5, 59), actors: odo(c, 1480, { mood: "shock" }) };
    if (c.t < whisp - 0.2)
      return {
        cam: lerpCam({ x: CLOCK.x, y: CLOCK.y, z: 3.2 }, { x: CLOCK.x, y: CLOCK.y, z: 3.7 }, ease(c.t, looked + 0.2, whisp)),
        set: shop(c, { tape: 0, v: 9.5, sound: "music" }, c.t >= six ? 6 : 5, c.t >= six ? 0 : 59),
        actors: null,
        shake: c.t > six && c.t < six + 0.25 ? 7 : 0,
      };
    if (c.t < and)
      return { cam: lerpCam({ x: 1470, y: pipFace(c) + 40, z: 2.4 }, { x: 1470, y: pipFace(c) + 40, z: 2.9 }, ease(c.t, whisp - 0.2, and)), set: shop(c, { tape: 0, v: 9.5, sound: "music" }, 6, 0), actors: odo(c, 1480, { mood: "shock", talk: c.t < five + 0.6 }) };
    const x = interpolate(c.t, [and, and + 0.9], [1480, 1160], clamp);
    return {
      cam: lerpCam({ x: 1400, y: G - 400, z: 1.5 }, { x: 1120, y: G - 450, z: 1.7 }, ease(c.t, and, end(c))),
      set: shop(c, { tape: 0, v: 9.5, sound: "music" }, 6, 0),
      actors: odo(c, x, { flip: true, mood: "shock", step: c.t < and + 0.9 ? c.frame / 6 : undefined }),
    };
  },
  // "Ten years ago, Odo's brother Ned went to mind the weather station on Gull Rock."
  rock: (c) => {
    const x = interpolate(c.t, [0, end(c)], [300, 1250], clamp);
    return {
      cam: lerpCam({ x: 900, y: G - 520, z: 1.05 }, { x: 1250, y: G - 520, z: 1.5 }, ease(c.t, 0, end(c))),
      sepia: true,
      set: (
        <>
          <Sea frame={c.frame} sky="day" />
          <GullRock frame={c.frame} sky="day" lit={0.6} />
        </>
      ),
      actors: (
        <>
          <Boat x={x} y={G - 120} frame={c.frame} />
          {ned(c, x - 20, { s: 0.9, y: G - 160 + Math.sin(c.frame / 12) * 8, mood: "happy" })}
        </>
      ),
    };
  },
  // "Odo said, "Don't." Ned went anyway."
  dont: (c) => {
    const dnt = c.at("dont", 1.3);
    const went = c.at("went", 2.4);
    const nx = interpolate(c.t, [went, end(c) + 0.8], [1250, 1700], clamp);
    return {
      cam: c.t < went ? lerpCam({ x: 1060, y: pipFace(c) + 20, z: 1.9 }, { x: 1060, y: pipFace(c) + 20, z: 2.2 }, ease(c.t, 0, went)) : lerpCam({ x: 1400, y: G - 380, z: 1.7 }, { x: 1620, y: G - 360, z: 1.5 }, ease(c.t, went, end(c))),
      sepia: true,
      set: <Quay frame={c.frame} />,
      actors: (
        <>
          <Boat x={1950} y={G - 60} frame={c.frame} />
          {odo(c, 900, { mood: c.t < dnt - 0.2 ? "sad" : "angry", hold: c.t > dnt - 0.3 ? "✋" : undefined, talk: c.t > dnt - 0.4 && c.t < dnt + 0.4 })}
          {ned(c, nx, { mood: "happy", step: c.t > went ? c.frame / 8 : undefined, flip: false })}
        </>
      ),
    };
  },
  // "One night, Odo found Ned's voice on the radio. "Good evening, Yapton." Odo said nothing."
  voice: (c) => {
    const found = c.at("found", 1.9);
    const good = c.at("good", 3.4) - 0.1;
    const said = c.at("said", 5.0) - 0.2;
    const v = 6 + ease(c.t, 0.4, found) * 8.9;
    if (c.t >= good && c.t < said)
      return {
        cam: lerpCam({ x: 1130, y: G - 330, z: 1.8 }, { x: 1130, y: G - 340, z: 2.1 }, ease(c.t, good, said)),
        sepia: true,
        set: <Hut frame={c.frame} night />,
        actors: (
          <>
            {ned(c, 1250, { y: G - 100, mood: "happy", talk: true })}
            <rect x={640} y={G - 240} width={1100} height={0} fill="none" />
          </>
        ),
        fx: <rect x={650} y={G - 232} width={1060} height={40} rx={8} fill="#a8703d" stroke={INK} strokeWidth={7} />,
      };
    return {
      cam: c.t < found ? lerpCam({ x: 1010, y: G - 440, z: 1.5 }, { x: 1040, y: G - 450, z: 2.2 }, ease(c.t, 0, found)) : lerpCam({ x: 1180, y: G - 400, z: 1.6 }, { x: 1140, y: G - 380, z: 1.8 }, ease(c.t, found, end(c))),
      sepia: true,
      set: <Kitchen frame={c.frame} radio={radioState({ frame: c.frame, v, tape: 0, sound: c.t > found ? "voice" : "static" })} />,
      actors: odo(c, 1500, { flip: true, mood: c.t > said ? "sad" : "happy" }),
    };
  },
  // "So he taped the dial down. Every Friday at six, Ned said hello."
  tape: (c) => {
    const taped = c.at("taped", 0.9);
    const every = c.at("every", 3.0) - 0.15;
    if (c.t >= every)
      return {
        cam: lerpCam({ x: 1130, y: G - 330, z: 1.7 }, { x: 1130, y: G - 340, z: 1.95 }, ease(c.t, every, end(c))),
        sepia: true,
        set: <Hut frame={c.frame} night />,
        actors: ned(c, 1250, { y: G - 100, mood: "happy", talk: c.t > c.at("said", 4.0) - 0.4 }),
        fx: <rect x={650} y={G - 232} width={1060} height={40} rx={8} fill="#a8703d" stroke={INK} strokeWidth={7} />,
      };
    const n = Math.min(N, Math.floor(ease(c.t, taped, taped + 1.8) * (N + 0.99)));
    return {
      cam: lerpCam({ x: KNOB.x - 20, y: G - 460, z: 2.0 }, { x: KNOB.x, y: G - 400, z: 2.9 }, ease(c.t, 0, every)),
      sepia: true,
      set: <Kitchen frame={c.frame} radio={radioState({ frame: c.frame, v: 14.9, tape: n, sound: "hiss" })} />,
      actors: odo(c, 1480, { flip: true, mood: "sad" }),
    };
  },
  // "Tonight was the last one. After that, the station goes dark."
  last: (c) => {
    const dark = c.at("dark", 3.8) - 0.1;
    const lit = 1 - ease(c.t, dark, dark + 0.5);
    const sky = c.t > dark + 0.2 ? "dark" : "dusk";
    return {
      cam: lerpCam({ x: 1500, y: G - 560, z: 1.6 }, { x: 1300, y: G - 520, z: 1.05 }, ease(c.t, 0.3, end(c))),
      set: (
        <>
          <Sea frame={c.frame} sky={sky} />
          <GullRock frame={c.frame} sky={sky} lit={lit} />
        </>
      ),
      actors: null,
    };
  },
  // "Odo spun the dial. A choir. Static. I tried too. Three minutes left."
  spin: (c) => {
    const choir = c.at("choir", 1.4);
    const tried = c.at("tried", 3.4);
    const three = c.at("three", 4.6) - 0.1;
    const v = 9.5 + 3.4 * Math.sin(c.t * 2.6) + 1.6 * Math.sin(c.t * 6.1);
    if (c.t >= three)
      return {
        cam: lerpCam({ x: CLOCK.x, y: CLOCK.y, z: 3.2 }, { x: CLOCK.x, y: CLOCK.y, z: 3.6 }, ease(c.t, three, end(c))),
        set: shop(c, { tape: 0, v, sound: "static" }, 6, 2),
        actors: null,
        shake: c.t < three + 0.3 ? 6 : 0,
      };
    const grab = ease(c.t, tried - 0.2, tried + 0.4);
    return {
      cam: c.t < tried - 0.2 ? lerpCam({ x: KNOB.x - 30, y: G - 440, z: 2.4 }, { x: KNOB.x - 30, y: G - 430, z: 2.9 }, ease(c.t, 0, tried - 0.2)) : lerpCam({ x: 880, y: G - 380, z: 1.5 }, { x: 900, y: G - 380, z: 1.7 }, ease(c.t, tried - 0.2, three)),
      set: shop(c, { tape: 0, v, sound: c.t < choir + 0.7 ? "music" : "static" }, 6, 1),
      actors: (
        <>
          {c.t < tried - 0.2 ? <Arm sx={KNOB.x + 220} sy={G - 150} hx={KNOB.x + 6} hy={KNOB.y} color="#4dabf7" /> : null}
          {c.t >= tried - 0.2 ? (
            <>
              {odo(c, 1260, { flip: true, mood: "shock", s: 1.4 })}
              {pip(c, 560, { mood: "shock" })}
              <Arm sx={560 + 105} sy={G - 175} hx={KNOB.x - 20 - (1 - grab) * 40} hy={KNOB.y + (1 - grab) * 40} color="#69db7c" />
            </>
          ) : null}
        </>
      ),
    };
  },
  // "My mailbag. The blue letter."
  mailbag: (c) => {
    const blue = c.at("blue", 1.2) - 0.1;
    const pop = ease(c.t, blue, blue + 0.35);
    return {
      cam: c.t < blue ? lerpCam({ x: 600, y: G - 300, z: 1.8 }, { x: 560, y: G - 260, z: 2.3 }, ease(c.t, 0, blue)) : lerpCam({ x: 650, y: G - 250, z: 2.6 }, { x: 650, y: G - 250, z: 3.1 }, ease(c.t, blue, end(c))),
      set: shop(c, { tape: 0, v: 9.5, sound: "static" }, 6, 2),
      actors: (
        <>
          {pip(c, 760, { mood: "shock" })}
          <g transform={`translate(${610} ${G - 280})`}>
            <Mailbag open={pop} />
          </g>
        </>
      ),
      shake: c.t < 0.3 ? 5 : 0,
    };
  },
  // "I tore it open. Four numbers, in Ned's hand. "If it slips: fourteen-ninety.""
  open: (c) => {
    const tore = c.at("tore", 0.6);
    const four = c.at("four", 1.9);
    const slips = c.at("slips", 4.0);
    const flap = ease(c.t, tore - 0.1, tore + 0.4);
    const paper = ease(c.t, tore + 0.3, tore + 1.2);
    return {
      cam: lerpCam({ x: 700, y: G - 520, z: 2.0 }, { x: 700, y: G - 520, z: 2.35 }, ease(c.t, 0, end(c))),
      set: shop(c, { tape: 0, v: 9.5, sound: "static" }, 6, 3),
      actors: (
        <g transform="translate(700 -520)" />
      ),
      fx: (
        <g transform={`translate(700 ${G - 500})`}>
          <g transform={`translate(0 ${260 - paper * 260}) rotate(${-4 + flap * 0})`} opacity={paper > 0 ? 1 : 0}>
            <rect x={-250} y={-190} width={500} height={380} rx={10} fill="#fff8e7" stroke={INK} strokeWidth={8} />
            <text x={-200} y={-110} fontSize={52} fontStyle="italic" fill="#2a2a5a" fontFamily="cursive">
              Odo,
            </text>
            <text x={-200} y={-30} fontSize={58} fontStyle="italic" fill="#2a2a5a" fontFamily="cursive">
              If it slips:
            </text>
            <text x={0} y={120} fontSize={c.t > four ? 120 : 20} fontWeight={900} textAnchor="middle" fill="#e8202f" fontFamily="Montserrat" opacity={c.t > four ? 1 : 0}>
              1490
            </text>
          </g>
          <g transform={`translate(0 ${220 - flap * 0}) scale(${1 + (1 - paper) * 0.4}) rotate(${-8})`} opacity={paper < 1 ? 1 - paper : 0}>
            <Envelope s={2.2} />
          </g>
          {c.t > slips ? null : null}
        </g>
      ),
    };
  },
  // "I crept the dial to fourteen-ninety."
  creep: (c) => {
    const crept = c.at("crept", 0.8);
    const v = 9.5 + (14.9 - 9.5) * ease(c.t, crept, end(c) - 0.1);
    return {
      cam: lerpCam({ x: KNOB.x - 20, y: G - 470, z: 2.5 }, { x: KNOB.x - 10, y: G - 500, z: 3.3 }, ease(c.t, 0, end(c))),
      set: shop(c, { tape: 0, v, sound: v > 14.6 ? "hiss" : "static" }, 6, 4),
      actors: <Arm sx={KNOB.x + 240} sy={G - 150} hx={KNOB.x + 8} hy={KNOB.y} color="#69db7c" />,
    };
  },
  // "Hiss."
  hiss: (c) => {
    const pop = 1 + 0.12 * Math.exp(-c.t * 7) * Math.cos(c.t * 24);
    return {
      cam: { x: KNOB.x, y: G - 520, z: 3.0 * pop },
      set: shop(c, { tape: 0, v: 14.9, sound: "hiss", boost: 1.5, glow: 0.5 + 0.5 * Math.sin(c.t * 8) }, 6, 4),
      actors: null,
      warm: true,
      shake: c.t < 0.2 ? 8 : 0,
    };
  },
  // ""Good evening, Yapton," said a faraway voice."
  evening: (c) => {
    const far = c.at("faraway", 2.3) - 0.15;
    if (c.t < far)
      return {
        cam: lerpCam({ x: 1100, y: G - 460, z: 1.25 }, { x: 1180, y: G - 430, z: 1.55 }, ease(c.t, 0, far)),
        warm: true,
        set: (
          <>
            {shop(c, { tape: 0, v: 14.9, sound: "voice", boost: 1.6 }, 6, 4)}
            {BAKER_CHAIR}
          </>
        ),
        actors: (
          <>
            {baker(c, { mood: "shock" })}
            {pip(c, 560, { mood: "happy" })}
            {odo(c, 1300, { flip: true, mood: "shock", s: 1.4 })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1500, y: G - 560, z: 1.25 }, { x: 1250, y: G - 520, z: 1.0 }, ease(c.t, far, end(c))),
      set: (
        <>
          <Sea frame={c.frame} sky="dark" />
          <GullRock frame={c.frame} sky="dark" lit={1} />
        </>
      ),
      actors: null,
      fx: [0, 1, 2].map((i) => {
        const p = ((c.t - far) * 0.9 + i * 0.33) % 1;
        return <circle key={i} cx={1620} cy={G - 560} r={90 + p * 1100} fill="none" stroke="#ffc14d" strokeWidth={14} opacity={(1 - p) * 0.8} />;
      }),
    };
  },
  // "Odo took the microphone. "Evening, Ned," he said. "Your signal's terrible.""
  mic: (c) => {
    const took = c.at("took", 0.8);
    const evening = c.at("evening", 2.0) - 0.1;
    const sig = c.at("your", 4.2) - 0.1;
    const mx = 1180;
    return {
      cam: c.t < took ? lerpCam({ x: 1260, y: G - 400, z: 1.5 }, { x: 1260, y: G - 380, z: 1.8 }, ease(c.t, 0, took)) : lerpCam({ x: 1270, y: pipFace(c) + 10, z: 2.2 }, { x: 1270, y: pipFace(c) + 10, z: 2.6 }, ease(c.t, took, end(c))),
      warm: true,
      set: shop(c, { tape: 0, v: 14.9, sound: "voice", boost: 0.8 }, 6, 4),
      actors: (
        <>
          {pip(c, 560, { mood: "happy" })}
          {odo(c, 1320, { flip: true, s: 1.5, mood: c.t > sig ? "happy" : "sad", talk: c.t > evening && c.t < sig - 0.3 || c.t > sig + 0.1 && c.t < c.dur })}
          <g transform={`translate(${c.t > took ? mx : 1200 + 120 * ease(c.t, 0, took)} ${c.t > took ? G - 170 : G - 300})`}>
            <line x1={0} y1={0} x2={-60} y2={110} stroke={INK} strokeWidth={8} />
            <circle r={34} fill="#c9c9d6" stroke={INK} strokeWidth={7} />
            <line x1={-22} y1={0} x2={22} y2={0} stroke={INK} strokeWidth={4} />
          </g>
        </>
      ),
    };
  },
  // "So if you ever visit Yapton, remember..." (loops to the first shot: the dial, closed up)
  end: (c) => {
    const talkEnd = c.dur - 0.2;
    return {
      cam: lerpCam({ x: 470, y: pipFace(c), z: 2.4 }, dial, ease(c.t, talkEnd - 0.6, end(c) + 0.7)),
      set: street(c, { tape: N, sound: "hiss" }),
      actors: pip(c, 470, { mood: "smug", hold: "✉️", talk: c.t < talkEnd }),
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "turn", word: "click", sound: "mouseClick", volume: 0.9 },
    { scene: "turn", word: "turned", sound: "swish", volume: 0.3 },
    { scene: "song", word: "hit", sound: "thud", volume: 0.5 },
    { scene: "clock", word: "looked", sound: "tick", volume: 0.5 },
    { scene: "clock", word: "six", sound: "tick", volume: 0.6 },
    { scene: "tape", word: "taped", sound: "pop", volume: 0.3 },
    { scene: "tape", word: "down", sound: "pop", volume: 0.3 },
    { scene: "spin", word: "three", sound: "tick", volume: 0.6 },
    { scene: "mailbag", word: "mailbag", sound: "thud", volume: 0.4 },
    { scene: "open", word: "tore", sound: "swish", volume: 0.5 },
    { scene: "creep", word: "crept", sound: "tick", volume: 0.4 },
    { scene: "hiss", word: "hiss", sound: "sparkle", volume: 0.5 },
    { scene: "evening", word: "evening", sound: "sparkle", volume: 0.3 },
  ],
};
