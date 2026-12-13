import React from "react";
import { random } from "remotion";

// Movie-test sets, drawn in code (no paid images). Each set is a world about
// 2400 wide x 1920 tall; the camera in MovieTest.tsx moves around inside it.

export const WORLD_W = 2400;
export const GROUND = 1420; // where feet stand in every set

export type Mood = "day" | "dusk";

const SKY: Record<Mood, [string, string, string]> = {
  day: ["#5fb8ff", "#9fd8ff", "#ffe9b8"],
  dusk: ["#2b2257", "#8a4a8f", "#ff9a6b"],
};

export const Sky: React.FC<{ mood: Mood; frame: number }> = ({ mood, frame }) => {
  const [a, b, c] = SKY[mood];
  return (
    <g>
      <defs>
        <linearGradient id={`sky-${mood}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="0.55" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={WORLD_W + 800} height={GROUND + 400} fill={`url(#sky-${mood})`} />
      {mood === "day" ? (
        <>
          <circle cx={1900} cy={260} r={110} fill="#fff4c2" opacity={0.95} />
          {[0, 1, 2].map((k) => {
            const x = ((k * 900 + frame * (0.6 + k * 0.2)) % (WORLD_W + 600)) - 300;
            return (
              <g key={k} transform={`translate(${x} ${150 + k * 120})`} fill="#ffffff" opacity={0.85}>
                <ellipse cx={0} cy={0} rx={130} ry={46} />
                <ellipse cx={70} cy={-28} rx={90} ry={50} />
                <ellipse cx={-70} cy={-14} rx={80} ry={38} />
              </g>
            );
          })}
        </>
      ) : (
        <>
          <circle cx={600} cy={330} r={70} fill="#ffe7c7" opacity={0.9} />
          {Array.from({ length: 40 }).map((_, i) => (
            <circle
              key={i}
              cx={random(`sx${i}`) * WORLD_W}
              cy={random(`sy${i}`) * 600}
              r={2 + random(`sr${i}`) * 3}
              fill="#fff"
              opacity={0.4 + 0.5 * Math.abs(Math.sin(frame / 18 + i))}
            />
          ))}
        </>
      )}
    </g>
  );
};

// Back rooftops and a clock tower: the same skyline in every Yapton shot.
export const Skyline: React.FC<{ mood: Mood }> = ({ mood }) => {
  const far = mood === "day" ? "#a8c6e8" : "#4a3a78";
  const near = mood === "day" ? "#e8b48a" : "#5b3f6e";
  const win = mood === "day" ? "#fff6d9" : "#ffd27a";
  return (
    <g>
      {Array.from({ length: 14 }).map((_, i) => {
        const w = 160 + random(`fw${i}`) * 120;
        const h = 260 + random(`fh${i}`) * 220;
        return <rect key={i} x={i * 180 - 120} y={GROUND - 260 - h} width={w} height={h + 40} fill={far} />;
      })}
      <g transform={`translate(1150 ${GROUND - 820})`}>
        <rect x={-70} y={0} width={140} height={560} fill={near} stroke="#15121c" strokeWidth={6} />
        <polygon points="-90,0 0,-130 90,0" fill="#c2523f" stroke="#15121c" strokeWidth={6} />
        <circle cx={0} cy={80} r={46} fill="#fff8e7" stroke="#15121c" strokeWidth={6} />
        <line x1={0} y1={80} x2={0} y2={50} stroke="#15121c" strokeWidth={6} />
        <line x1={0} y1={80} x2={22} y2={92} stroke="#15121c" strokeWidth={6} />
      </g>
      {Array.from({ length: 9 }).map((_, i) => {
        const x = i * 290 - 60;
        const h = 300 + random(`nh${i}`) * 160;
        return (
          <g key={i}>
            <rect x={x} y={GROUND - 120 - h} width={250} height={h} fill={near} stroke="#15121c" strokeWidth={6} />
            <polygon points={`${x - 16},${GROUND - 120 - h} ${x + 125},${GROUND - 210 - h} ${x + 266},${GROUND - 120 - h}`} fill="#b5483a" stroke="#15121c" strokeWidth={6} />
            {[0, 1].map((r) =>
              [0, 1].map((c) => (
                <rect key={`${r}${c}`} x={x + 40 + c * 110} y={GROUND - 80 - h + r * 120} width={60} height={70} fill={win} stroke="#15121c" strokeWidth={5} opacity={mood === "dusk" && random(`lw${i}${r}${c}`) < 0.4 ? 0.35 : 1} />
              )),
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Cobbles: React.FC<{ mood: Mood }> = ({ mood }) => (
  <g>
    <rect x={-400} y={GROUND - 30} width={WORLD_W + 800} height={900} fill={mood === "day" ? "#c9b79c" : "#6d5a72"} />
    {Array.from({ length: 70 }).map((_, i) => {
      const row = Math.floor(i / 14);
      return (
        <ellipse
          key={i}
          cx={(i % 14) * 190 + (row % 2) * 95 - 100}
          cy={GROUND + 40 + row * 90}
          rx={70 + row * 8}
          ry={20 + row * 4}
          fill={mood === "day" ? "#b8a487" : "#5d4b63"}
        />
      );
    })}
  </g>
);

// A cartoon shoe, toe pointing right. `left` flips it.
export const Shoe: React.FC<{ color: string; s?: number; left?: boolean; boot?: boolean }> = ({ color, s = 1, left, boot }) => (
  <g transform={`scale(${left ? -s : s} ${s})`}>
    {boot ? <path d="M-40,-90 L5,-90 L8,-30 L-40,-30 Z" fill={color} stroke="#15121c" strokeWidth={6} strokeLinejoin="round" /> : null}
    <path d="M-44,-34 C-44,-58 -8,-60 4,-40 C20,-30 52,-30 60,-12 C64,-2 58,4 48,4 L-44,4 Z" fill={color} stroke="#15121c" strokeWidth={6} strokeLinejoin="round" />
    <rect x={-46} y={-2} width={108} height={12} rx={6} fill="#fdfaf2" stroke="#15121c" strokeWidth={5} />
    <path d="M-10,-44 L6,-30 M2,-48 L18,-34" stroke="#fdfaf2" strokeWidth={5} strokeLinecap="round" />
  </g>
);

const SHOE_COLORS = ["#e63946", "#457b9d", "#2a9d8f", "#f4a261", "#9b5de5", "#f15bb5", "#00bbf9", "#8d6e63", "#ffd166", "#06d6a0"];

// The fence of lone shoes. `taken` hides one shoe (the one Mr. Ode lifts off).
export const FENCE_SHOES = Array.from({ length: 34 }).map((_, i) => ({
  x: 260 + i * 58 + (random(`fx${i}`) - 0.5) * 20,
  y: GROUND - 300 + (i % 3) * 70 + random(`fy${i}`) * 20,
  color: SHOE_COLORS[Math.floor(random(`fc${i}`) * SHOE_COLORS.length)],
  left: random(`fl${i}`) < 0.5,
  boot: random(`fb${i}`) < 0.25,
  phase: random(`fp${i}`) * 6.28,
}));
export const TAKEN_SHOE = 21;
FENCE_SHOES[TAKEN_SHOE] = { ...FENCE_SHOES[TAKEN_SHOE], color: "#7b4a2a", left: false, boot: true };

export const Fence: React.FC<{ frame: number; mood: Mood; taken?: number; wind?: number }> = ({ frame, mood, taken, wind = 1 }) => {
  const wood = mood === "day" ? "#a0673b" : "#6b4430";
  return (
    <g>
      <rect x={220} y={GROUND - 360} width={2000} height={26} fill={wood} stroke="#15121c" strokeWidth={6} />
      <rect x={220} y={GROUND - 150} width={2000} height={26} fill={wood} stroke="#15121c" strokeWidth={6} />
      {Array.from({ length: 11 }).map((_, i) => (
        <rect key={i} x={220 + i * 196} y={GROUND - 420} width={34} height={420} rx={6} fill={wood} stroke="#15121c" strokeWidth={6} />
      ))}
      {FENCE_SHOES.map((sh, i) => {
        if (i === taken) return null;
        const swing = Math.sin(frame / 16 + sh.phase) * 9 * wind;
        return (
          <g key={i} transform={`translate(${sh.x} ${GROUND - 360}) rotate(${swing})`}>
            <line x1={0} y1={0} x2={0} y2={sh.y - (GROUND - 360) - 40} stroke="#3a2a1a" strokeWidth={3} />
            <g transform={`translate(0 ${sh.y - (GROUND - 360)}) rotate(${sh.left ? 12 : -12})`}>
              <Shoe color={sh.color} s={0.62} left={sh.left} boot={sh.boot} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

// The king's notice, nailed to the fence post.
export const Notice: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-4)`}>
    <rect x={-120} y={-150} width={240} height={300} rx={14} fill="#fbeec1" stroke="#15121c" strokeWidth={6} />
    <polygon points="-40,-112 -28,-146 -10,-122 0,-152 10,-122 28,-146 40,-112" fill="#ffd23f" stroke="#b8860b" strokeWidth={4} />
    <text x={0} y={-60} fontSize={30} fontWeight={900} textAnchor="middle" fill="#7a1f1f" fontFamily="Montserrat">
      ROYAL LAW
    </text>
    <text x={0} y={-10} fontSize={24} fontWeight={700} textAnchor="middle" fill="#3a2a1a" fontFamily="Montserrat">
      NO SHOE
    </text>
    <text x={0} y={22} fontSize={24} fontWeight={700} textAnchor="middle" fill="#3a2a1a" fontFamily="Montserrat">
      THROWN
    </text>
    <text x={0} y={54} fontSize={24} fontWeight={700} textAnchor="middle" fill="#3a2a1a" fontFamily="Montserrat">
      AWAY
    </text>
    <circle cx={0} cy={110} r={22} fill="#c0392b" stroke="#15121c" strokeWidth={4} />
    <circle cx={-100} cy={-130} r={8} fill="#555" />
    <circle cx={100} cy={-130} r={8} fill="#555" />
  </g>
);

export const LampPost: React.FC<{ x: number; mood: Mood; frame: number; lit?: number }> = ({ x, mood, frame, lit = mood === "dusk" ? 1 : 0 }) => (
  <g>
    {lit > 0 ? <circle cx={x} cy={GROUND - 600} r={220} fill="#ffd27a" opacity={0.18 * lit + 0.04 * Math.sin(frame / 7)} /> : null}
    <rect x={x - 12} y={GROUND - 600} width={24} height={600} fill="#2d2a3a" stroke="#15121c" strokeWidth={4} />
    <rect x={x - 46} y={GROUND - 690} width={92} height={100} rx={12} fill={lit > 0 ? "#ffe39a" : "#dfe8ef"} stroke="#15121c" strokeWidth={6} />
    <polygon points={`${x - 60},${GROUND - 690} ${x},${GROUND - 740} ${x + 60},${GROUND - 690}`} fill="#2d2a3a" stroke="#15121c" strokeWidth={5} />
  </g>
);

export const Bakery: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <rect x={500} y={GROUND - 900} width={1400} height={900} fill="#f3d9b1" stroke="#15121c" strokeWidth={8} />
    <rect x={560} y={GROUND - 880} width={1280} height={130} rx={18} fill="#7a3e2b" stroke="#15121c" strokeWidth={6} />
    <text x={1200} y={GROUND - 790} fontSize={92} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
      BAKERY
    </text>
    {Array.from({ length: 10 }).map((_, i) => (
      <path key={i} d={`M${520 + i * 136},${GROUND - 740} h136 v90 q-68,40 -136,0 Z`} fill={i % 2 ? "#ffffff" : "#e63946"} stroke="#15121c" strokeWidth={5} />
    ))}
    <rect x={600} y={GROUND - 600} width={620} height={380} rx={10} fill="#bfe3f2" stroke="#15121c" strokeWidth={8} />
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${720 + k * 190} ${GROUND - 300})`}>
        <ellipse cx={0} cy={0} rx={80} ry={40} fill="#d9902f" stroke="#15121c" strokeWidth={5} />
        <path d="M-50,-10 l20,-20 M-10,-14 l20,-20 M30,-12 l20,-20" stroke="#f6d38a" strokeWidth={6} strokeLinecap="round" />
      </g>
    ))}
    <rect x={1320} y={GROUND - 620} width={300} height={620} rx={14} fill="#8a4b2f" stroke="#15121c" strokeWidth={8} />
    <circle cx={1580} cy={GROUND - 310} r={14} fill="#ffd23f" />
    {/* chimney smoke */}
    {[0, 1, 2, 3].map((k) => {
      const p = ((frame + k * 20) % 80) / 80;
      return <circle key={k} cx={1750 + p * 60} cy={GROUND - 980 - p * 260} r={30 + p * 50} fill="#ffffff" opacity={0.6 * (1 - p)} />;
    })}
    <rect x={1700} y={GROUND - 1000} width={90} height={120} fill="#b5483a" stroke="#15121c" strokeWidth={6} />
  </g>
);

// A row of front doors; Nina's (the blue one) can swing open.
export const NINA_DOOR_X = 1650;
export const Houses: React.FC<{ open: number }> = ({ open }) => (
  <g>
    {[0, 1, 2, 3].map((k) => {
      const x = 150 + k * 560;
      const wall = ["#f2c6a0", "#c8e3c4", "#f7d6e0", "#cfd8f2"][k];
      return (
        <g key={k}>
          <rect x={x} y={GROUND - 760} width={540} height={760} fill={wall} stroke="#15121c" strokeWidth={8} />
          <rect x={x + 60} y={GROUND - 640} width={150} height={150} fill="#ffd27a" stroke="#15121c" strokeWidth={6} />
          <rect x={x + 330} y={GROUND - 640} width={150} height={150} fill="#ffd27a" stroke="#15121c" strokeWidth={6} />
        </g>
      );
    })}
    {[0, 1, 2, 3].map((k) => {
      const dx = 150 + k * 560 + 190;
      const isNina = Math.abs(dx + 80 - NINA_DOOR_X) < 200;
      const w = 160 * (isNina ? Math.cos((open * Math.PI) / 2.4) : 1);
      return (
        <g key={`d${k}`}>
          <rect x={dx} y={GROUND - 380} width={160} height={380} fill="#3b2a24" />
          {isNina ? <rect x={dx} y={GROUND - 380} width={160} height={380} fill="#ffcf73" opacity={open} /> : null}
          <rect x={dx} y={GROUND - 380} width={w} height={380} rx={10} fill={isNina ? "#3a7bd5" : "#8a4b2f"} stroke="#15121c" strokeWidth={6} />
        </g>
      );
    })}
  </g>
);

// Morning fog drifting across the shot.
export const Fog: React.FC<{ frame: number; amount?: number }> = ({ frame, amount = 1 }) => (
  <g opacity={0.55 * amount}>
    {Array.from({ length: 7 }).map((_, i) => {
      const x = ((i * 520 + frame * (1.2 + (i % 3) * 0.5)) % (WORLD_W + 1200)) - 600;
      return <ellipse key={i} cx={x} cy={GROUND - 200 - (i % 4) * 160} rx={520} ry={110} fill="#e8e4f0" opacity={0.5} />;
    })}
  </g>
);

// A crutch leaning under someone's arm, base at (x, GROUND).
export const Crutch: React.FC<{ x: number; y?: number; tilt?: number }> = ({ x, y = GROUND, tilt = -8 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <rect x={-7} y={-300} width={14} height={300} rx={6} fill="#c9c2b8" stroke="#15121c" strokeWidth={5} />
    <rect x={-34} y={-312} width={68} height={22} rx={10} fill="#5a5a6e" stroke="#15121c" strokeWidth={5} />
    <rect x={-20} y={-180} width={40} height={14} rx={6} fill="#5a5a6e" stroke="#15121c" strokeWidth={4} />
  </g>
);

// Flashback: the old mill, with its wheel turning.
export const Mill: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <rect x={-400} y={-400} width={WORLD_W + 800} height={GROUND + 400} fill="#d9c9a3" />
    <rect x={-400} y={GROUND - 30} width={WORLD_W + 800} height={900} fill="#8f7a55" />
    <rect x={800} y={GROUND - 760} width={800} height={760} fill="#a86b45" stroke="#15121c" strokeWidth={8} />
    <polygon points={`760,${GROUND - 760} 1200,${GROUND - 1040} 1640,${GROUND - 760}`} fill="#6e3b2a" stroke="#15121c" strokeWidth={8} />
    <text x={1200} y={GROUND - 640} fontSize={70} fontWeight={900} textAnchor="middle" fill="#fbeec1" fontFamily="Montserrat">
      YAPTON MILL
    </text>
    <g transform={`translate(1760 ${GROUND - 300}) rotate(${frame * 2})`}>
      <circle r={280} fill="none" stroke="#15121c" strokeWidth={14} />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={-14} y={-280} width={28} height={280} fill="#7a5233" stroke="#15121c" strokeWidth={4} transform={`rotate(${i * 45})`} />
      ))}
    </g>
    <rect x={1080} y={GROUND - 330} width={240} height={330} fill="#3b2a24" stroke="#15121c" strokeWidth={6} />
  </g>
);

// The shoe shop window: pairs only.
export const ShoeShop: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={WORLD_W + 800} height={GROUND + 400} fill="#f6e7d0" />
    <rect x={-400} y={GROUND - 30} width={WORLD_W + 800} height={900} fill="#c9b79c" />
    <rect x={600} y={GROUND - 900} width={1200} height={900} fill="#2f6f73" stroke="#15121c" strokeWidth={8} />
    <text x={1200} y={GROUND - 790} fontSize={84} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
      SHOES
    </text>
    <rect x={680} y={GROUND - 720} width={1040} height={560} rx={12} fill="#cfeaf2" stroke="#15121c" strokeWidth={8} />
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${830 + k * 370} ${GROUND - 330})`}>
        <g transform="translate(-50 0)">
          <Shoe color={["#e63946", "#457b9d", "#8d6e63"][k]} s={0.8} left />
        </g>
        <g transform="translate(50 0)">
          <Shoe color={["#e63946", "#457b9d", "#8d6e63"][k]} s={0.8} />
        </g>
      </g>
    ))}
    <g transform={`translate(1200 ${GROUND - 560}) rotate(-5)`}>
      <rect x={-230} y={-60} width={460} height={110} rx={12} fill="#fff6d9" stroke="#c0392b" strokeWidth={8} />
      <text x={0} y={18} fontSize={58} fontWeight={900} textAnchor="middle" fill="#c0392b" fontFamily="Montserrat">
        PAIRS ONLY
      </text>
    </g>
  </g>
);
