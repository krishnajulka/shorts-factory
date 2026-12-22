import React from "react";
import { interpolate } from "remotion";
import { Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND, Sky } from "../sets";

// Places and props for "The Red Telephone": Quay Corner (post telephone, bakery, clock tower,
// chalk ring), the pier with the ship Gannet, and the Gannet's galley.
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const lin = (t: number, a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], clamp);

const PX = 1300; // the red telephone post
const TOWERX = 780; // the clock tower
const TOWERY = G - 1010; // its clock face
const WATERLINE = G + 90; // sea level beside the pier

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const baker = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "baker", x, { hat: "chefhat", ...o });
const hale = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "hale", x, { hat: "👒", ...o });
const arlo = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "arlo", x, { hat: "chefhat", ...o });
const stranger = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "a", x, { hat: "🎩", ...o });

// ------------------------------------------------------------ the telephone

const Handset: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-20} y={-80} width={40} height={160} rx={20} fill="#1c1c24" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={-80} rx={34} ry={22} fill="#2a2a36" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={80} rx={34} ry={22} fill="#2a2a36" stroke={INK} strokeWidth={5} />
  </g>
);

// The red post telephone. ring 0..1 shakes the bells; handset: 0 on its hook, 1 held at (hx, hy).
type PhoneProps = { frame: number; ring?: number; handset?: number; hx?: number; hy?: number; hrot?: number; hum?: number };
const Phone: React.FC<PhoneProps> = ({ frame, ring = 0, handset = 0, hx = PX + 118, hy = G - 300, hrot = 0, hum = 0 }) => {
  const shake = Math.sin(frame * 2.1) * 5 * ring;
  const bell = Math.sin(frame * 1.9) * 16 * ring;
  const hookX = PX + 176;
  const hookY = G - 470;
  const px = hookX + (hx - hookX) * handset;
  const py = hookY + 80 + (hy - hookY - 80) * handset;
  const pr = hrot * handset + Math.sin(frame * 2.3) * 6 * ring * (1 - handset);
  return (
    <g>
      <g transform={`translate(${shake} 0)`}>
        <rect x={PX - 46} y={G - 560} width={92} height={560} fill="#b3202f" stroke={INK} strokeWidth={8} />
        <rect x={PX - 78} y={G - 40} width={156} height={40} rx={8} fill="#8c1824" stroke={INK} strokeWidth={7} />
        <rect x={PX - 150} y={G - 770} width={300} height={250} rx={28} fill="#d62839" stroke={INK} strokeWidth={9} />
        <rect x={PX - 128} y={G - 748} width={256} height={206} rx={18} fill="#e84857" opacity={0.7} />
        <circle cx={PX - 36} cy={G - 645} r={70} fill="#fff8e7" stroke={INK} strokeWidth={7} />
        {Array.from({ length: 8 }).map((_, i) => (
          <circle key={i} cx={PX - 36 + Math.cos((i / 8) * 6.283) * 44} cy={G - 645 + Math.sin((i / 8) * 6.283) * 44} r={9} fill={INK} />
        ))}
        <circle cx={PX - 36} cy={G - 645} r={13} fill="#d62839" stroke={INK} strokeWidth={4} />
        <rect x={PX + 62} y={G - 690} width={64} height={90} rx={10} fill="#ffd23f" stroke={INK} strokeWidth={6} />
        <text x={PX + 94} y={G - 626} fontSize={58} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">
          12
        </text>
        {/* twin bells */}
        {[-70, 70].map((dx, i) => (
          <g key={i} transform={`translate(${PX + dx} ${G - 780}) rotate(${i ? -bell : bell})`}>
            <path d="M-46,0 a46,46 0 0 1 92,0 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} />
            <circle cx={0} cy={-52} r={9} fill="#ffd23f" stroke={INK} strokeWidth={5} />
          </g>
        ))}
        <rect x={PX - 8} y={G - 800 + Math.sin(frame * 2.1) * 6 * ring} width={16} height={26} rx={6} fill={INK} />
        {/* the hook */}
        <path d={`M${PX + 150},${G - 560} h56 v32 h-56 Z`} fill="#8c1824" stroke={INK} strokeWidth={6} />
      </g>
      {/* ring arcs */}
      {ring > 0
        ? [0, 1, 2].map((k) => {
            const p = ((frame + k * 8) % 24) / 24;
            return <circle key={k} cx={PX} cy={G - 760} r={100 + p * 190} fill="none" stroke="#fff" strokeWidth={8} opacity={0.75 * (1 - p) * ring} strokeDasharray="60 40" />;
          })
        : null}
      {/* cord and handset */}
      <path d={`M${PX + 150},${G - 560} Q${(PX + 150 + px) / 2 + 30},${Math.max(G - 480, py + 120)} ${px},${py + 78}`} fill="none" stroke={INK} strokeWidth={6} />
      <Handset x={px} y={py} rot={pr} />
      {hum > 0
        ? [0, 1, 2].map((k) => (
            <path key={k} d={`M${px + 44 + k * 30},${py - 30} q14,30 0,60`} fill="none" stroke="#ffd23f" strokeWidth={7} strokeLinecap="round" opacity={hum * (0.5 + 0.5 * Math.sin(frame / 3 + k))} />
          ))
        : null}
    </g>
  );
};

// ------------------------------------------------------------ clocks

const ClockFace: React.FC<{ x: number; y: number; r: number; min: number; mark?: number }> = ({ x, y, r, min, mark = 0 }) => {
  const mA = (min / 60) * 360;
  const hA = (((12 + min / 60) % 12) / 12) * 360;
  const pt = (a: number, l: number) => ({ x: x + Math.sin((a * Math.PI) / 180) * l, y: y - Math.cos((a * Math.PI) / 180) * l });
  return (
    <g>
      <circle cx={x} cy={y} r={r + 12} fill="#8a5a3a" stroke={INK} strokeWidth={8} />
      <circle cx={x} cy={y} r={r} fill="#fff8e7" stroke={INK} strokeWidth={6} />
      {mark > 0 ? <path d={`M${x},${y} L${x},${y - r + 8} A${r - 8},${r - 8} 0 0 1 ${pt(60, r - 8).x},${pt(60, r - 8).y} Z`} fill="#e63946" opacity={0.55 * mark} /> : null}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = pt(i * 30, r - 6);
        const b = pt(i * 30, r - (i % 3 ? 18 : 28));
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={INK} strokeWidth={i % 3 ? 4 : 8} />;
      })}
      <line x1={x} y1={y} x2={pt(hA, r * 0.5).x} y2={pt(hA, r * 0.5).y} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <line x1={x} y1={y} x2={pt(mA, r * 0.8).x} y2={pt(mA, r * 0.8).y} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <circle cx={x} cy={y} r={9} fill={INK} />
    </g>
  );
};

// ------------------------------------------------------------ the sea and the ship

const Sea: React.FC<{ frame: number; top: number; h: number; dark?: boolean; x0?: number; w?: number }> = ({ frame, top, h, dark, x0 = -400, w = 4600 }) => (
  <g>
    <rect x={x0} y={top} width={w} height={h} fill={dark ? "#2f86a8" : "#58b4d6"} />
    {Array.from({ length: 24 }).map((_, i) => {
      const x = ((i * 230 + frame * (1.2 + (i % 3) * 0.5)) % (w + 300)) + x0 - 150;
      const y = top + 24 + ((i * 53) % Math.max(40, h - 50));
      return <path key={i} d={`M${x},${y} q30,-14 60,0 q30,14 60,0`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />;
    })}
  </g>
);

// The Gannet: waterline at y=0 in its own space, bow to the right.
const Gannet: React.FC<{ x: number; y: number; s?: number; frame: number; horn?: number; smoke?: boolean }> = ({ x, y, s = 1, frame, horn = 0, smoke = true }) => (
  <g transform={`translate(${x} ${y + Math.sin(frame / 22) * 5}) scale(${s})`}>
    <polygon points="-440,-130 440,-130 520,-150 380,0 -400,0" fill="#2f4b7c" stroke={INK} strokeWidth={9} />
    <polygon points="-420,-40 372,-40 380,0 -400,0" fill="#e63946" stroke={INK} strokeWidth={6} />
    <rect x={-300} y={-290} width={420} height={160} fill="#f1f1f1" stroke={INK} strokeWidth={8} />
    {[-240, -150, -60, 30].map((px) => (
      <circle key={px} cx={px} cy={-215} r={28} fill="#8ecae6" stroke={INK} strokeWidth={6} />
    ))}
    <rect x={-40} y={-380} width={150} height={90} fill="#f1f1f1" stroke={INK} strokeWidth={8} />
    <rect x={-20} y={-362} width={110} height={40} fill="#8ecae6" stroke={INK} strokeWidth={5} />
    <rect x={-230} y={-410} width={90} height={120} fill="#e63946" stroke={INK} strokeWidth={8} />
    <rect x={-236} y={-424} width={102} height={26} fill={INK} />
    <text x={-20} y={-72} fontSize={50} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Montserrat">
      GANNET
    </text>
    {smoke
      ? [0, 1, 2].map((k) => {
          const p = ((frame + k * 22) % 66) / 66;
          return <circle key={k} cx={-186 - p * 90} cy={-440 - p * 160} r={26 + p * 40} fill="#fff" opacity={0.7 * (1 - p)} />;
        })
      : null}
    {horn > 0
      ? [0, 1, 2, 3].map((k) => {
          const p = ((frame * 1.3 + k * 9) % 36) / 36;
          return <ellipse key={k} cx={-186 + p * 190} cy={-466 - p * 70} rx={50 + p * 70} ry={34 + p * 50} fill="#fff" opacity={0.85 * (1 - p) * horn} />;
        })
      : null}
  </g>
);

// ------------------------------------------------------------ Quay Corner

type QuayProps = { frame: number; ring?: number; handset?: number; hx?: number; hy?: number; hrot?: number; hum?: number; min?: number; ship?: number; horn?: number; bun?: boolean; mood?: "day" | "dusk" };
const Quay: React.FC<QuayProps> = ({ frame, ring = 0, handset = 0, hx, hy, hrot, hum, min = 0, ship = 2050, horn = 0, bun, mood = "day" }) => (
  <>
    <Sky mood={mood} frame={frame} />
    {/* the bay behind the quay wall */}
    <Sea frame={frame} top={G - 500} h={310} />
    <Gannet x={ship} y={G - 250} s={0.8} frame={frame} horn={horn} />
    <rect x={-400} y={G - 215} width={3600} height={200} fill="#9c9488" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={i * 300 - 250} y1={G - 215} x2={i * 300 - 250} y2={G - 15} stroke={INK} strokeWidth={4} opacity={0.35} />
    ))}
    {[1750, 2150, 2550].map((x) => (
      <g key={x}>
        <rect x={x - 30} y={G - 290} width={60} height={80} rx={14} fill="#3b3b4a" stroke={INK} strokeWidth={6} />
        <ellipse cx={x} cy={G - 290} rx={44} ry={14} fill="#55556a" stroke={INK} strokeWidth={5} />
      </g>
    ))}
    {/* the bakery */}
    <rect x={30} y={G - 780} width={620} height={780} fill="#f3d9b1" stroke={INK} strokeWidth={9} />
    <rect x={60} y={G - 760} width={560} height={120} rx={16} fill="#7a3e2b" stroke={INK} strokeWidth={6} />
    <text x={340} y={G - 672} fontSize={84} fontWeight={900} textAnchor="middle" fill="#ffe8b8" fontFamily="Montserrat">
      BAKERY
    </text>
    {Array.from({ length: 5 }).map((_, i) => (
      <path key={i} d={`M${50 + i * 116},${G - 620} h116 v80 q-58,36 -116,0 Z`} fill={i % 2 ? "#fff" : "#e63946"} stroke={INK} strokeWidth={5} />
    ))}
    <rect x={80} y={G - 480} width={290} height={300} rx={10} fill="#bfe3f2" stroke={INK} strokeWidth={7} />
    {[0, 1].map((k) => (
      <ellipse key={k} cx={160 + k * 130} cy={G - 215} rx={56} ry={28} fill="#d9902f" stroke={INK} strokeWidth={5} />
    ))}
    <rect x={430} y={G - 480} width={170} height={480} rx={12} fill="#8a4b2f" stroke={INK} strokeWidth={8} />
    {/* the clock tower */}
    <rect x={TOWERX - 100} y={G - 1260} width={200} height={1260} fill="#d9a77c" stroke={INK} strokeWidth={9} />
    <polygon points={`${TOWERX - 125},${G - 1260} ${TOWERX},${G - 1420} ${TOWERX + 125},${G - 1260}`} fill="#c2523f" stroke={INK} strokeWidth={9} />
    <ClockFace x={TOWERX} y={TOWERY} r={78} min={min} mark={0} />
    <Cobbles mood={mood} />
    {/* a chalk ring nobody steps into */}
    <ellipse cx={PX} cy={G + 34} rx={340} ry={46} fill="none" stroke="#fff" strokeWidth={9} strokeDasharray="34 18" opacity={0.9} />
    <Phone frame={frame} ring={ring} handset={handset} hx={hx} hy={hy} hrot={hrot} hum={hum} />
    {bun ? (
      <g transform={`translate(${PX - 470} ${G - 520})`}>
        <ellipse cx={0} cy={0} rx={52} ry={32} fill="#d9902f" stroke={INK} strokeWidth={5} />
      </g>
    ) : null}
  </>
);

// ------------------------------------------------------------ the pier

const Pier: React.FC<{ frame: number; ship: number; horn?: number; mood?: "day" | "dusk" }> = ({ frame, ship, horn = 0, mood = "day" }) => (
  <>
    <Sky mood={mood} frame={frame} />
    <Sea frame={frame} top={G - 330} h={420} />
    <Sea frame={frame + 40} top={WATERLINE} h={1100} dark />
    <Gannet x={ship} y={WATERLINE} s={1.1} frame={frame} horn={horn} />
    <rect x={-400} y={WATERLINE} width={3 + 0} height={0} fill="none" />
    {/* the pier: planks and posts */}
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 190 - 330} y={G + 10} width={44} height={330} fill="#5b3a29" stroke={INK} strokeWidth={6} />
    ))}
    <rect x={-400} y={G - 6} width={1900} height={74} fill="#a8683a" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 14 }).map((_, i) => (
      <line key={i} x1={i * 140 - 330} y1={G - 6} x2={i * 140 - 330} y2={G + 68} stroke={INK} strokeWidth={4} opacity={0.5} />
    ))}
    {[1380, 1500].map((x) => (
      <rect key={x} x={x - 20} y={G - 120} width={40} height={124} rx={8} fill="#5b3a29" stroke={INK} strokeWidth={6} />
    ))}
    <Gulls frame={frame} gone={0} />
  </>
);

const Gulls: React.FC<{ frame: number; gone: number }> = ({ frame, gone }) => (
  <g stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round">
    {[0, 1, 2, 3].map((k) => {
      const x = 900 + k * 230 + gone * (500 + k * 120) + Math.sin(frame / 12 + k) * 20;
      const y = G - 520 - k * 70 - gone * (420 + k * 80) + Math.sin(frame / 9 + k * 2) * 12;
      return <path key={k} d={`M${x - 36},${y + 10} q18,-26 36,0 q18,-26 36,0`} />;
    })}
  </g>
);

// ------------------------------------------------------------ the galley

const Galley: React.FC<{ frame: number; handset?: number }> = ({ frame, handset = 0 }) => {
  const WP = 760; // the wall telephone
  const hxx = WP + 140 + (872 - WP - 140) * handset; // on its hook (0) to Arlo's ear (1)
  const hyy = G - 600 + (G - 292 - (G - 600)) * handset;
  return (
    <>
      <rect x={-400} y={-400} width={3600} height={G + 400} fill="#9fd3c7" />
      {Array.from({ length: 22 }).map((_, i) => (
        <line key={i} x1={-300 + i * 150} y1={-400} x2={-300 + i * 150} y2={G} stroke="#7fb9ab" strokeWidth={5} />
      ))}
      <rect x={-400} y={G - 20} width={3600} height={900} fill="#6b5a4a" />
      {/* the porthole */}
      <circle cx={1500} cy={G - 800} r={170} fill="#58b4d6" stroke={INK} strokeWidth={14} />
      <clipPath id="port">
        <circle cx={1500} cy={G - 800} r={160} />
      </clipPath>
      <g clipPath="url(#port)">
        <rect x={1300} y={G - 960 + Math.sin(frame / 14) * 60} width={400} height={500} fill="#8ecae6" />
        <rect x={1300} y={G - 800 + Math.sin(frame / 14) * 60} width={400} height={400} fill="#2f86a8" />
      </g>
      {/* the counter and the pots */}
      <rect x={1050} y={G - 330} width={1100} height={330} fill="#c9b79c" stroke={INK} strokeWidth={8} />
      <rect x={1050} y={G - 360} width={1100} height={36} fill="#e8d8b8" stroke={INK} strokeWidth={6} />
      <g transform={`translate(1700 ${G - 360})`}>
        <rect x={-110} y={-150} width={220} height={150} rx={14} fill="#8d8d99" stroke={INK} strokeWidth={7} />
        <rect x={-130} y={-165} width={260} height={24} rx={10} fill="#a8a8b6" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((k) => {
          const p = ((frame + k * 20) % 60) / 60;
          return <circle key={k} cx={-40 + k * 40} cy={-200 - p * 150} r={24 + p * 20} fill="#fff" opacity={0.6 * (1 - p)} />;
        })}
      </g>
      <line x1={1100} y1={G - 1120} x2={2100} y2={G - 1120} stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${1200 + k * 230} ${G - 1120}) rotate(${Math.sin(frame / 20 + k) * 3})`}>
          <line x1={0} y1={0} x2={0} y2={90} stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={130} rx={34} ry={44} fill="#a8a8b6" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      {/* the wall telephone */}
      <rect x={WP - 100} y={G - 760} width={200} height={240} rx={22} fill="#7a4a2d" stroke={INK} strokeWidth={9} />
      <circle cx={WP - 10} cy={G - 650} r={52} fill="#fff8e7" stroke={INK} strokeWidth={6} />
      <circle cx={WP - 10} cy={G - 650} r={12} fill="#7a4a2d" />
      <path d={`M${WP + 100},${G - 700} h40 v26 h-40 Z`} fill="#a8683a" stroke={INK} strokeWidth={5} />
      <path d={`M${WP + 100},${G - 700} Q${WP + 150},${G - 560 + handset * 160} ${hxx},${hyy + 78}`} fill="none" stroke={INK} strokeWidth={6} />
      <Handset x={hxx} y={hyy} rot={-8 * handset} />
    </>
  );
};

// ------------------------------------------------------------ a bench to sit on

const Bench: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 160} y={G - 150} width={320} height={34} rx={8} fill="#a8683a" stroke={INK} strokeWidth={7} />
    {[-130, 130].map((dx) => (
      <rect key={dx} x={x + dx - 12} y={G - 116} width={24} height={116} fill="#5b3a29" stroke={INK} strokeWidth={6} />
    ))}
  </g>
);

// ------------------------------------------------------------ the shots

const macro: Cam = { x: PX, y: G - 650, z: 3.4 };
const earX = (px: number, flip?: boolean) => px + (flip ? -128 : 128);
const earY = G - 292;

const shots: Film["shots"] = {
  // "Nobody here may answer the red telephone. Yesterday, I answered it."
  rule: (c) => {
    const yes = c.at("yesterday", 2.3);
    if (c.t < yes)
      return {
        cam: lerpCam(macro, { x: 1330, y: G - 460, z: 0.92 }, ease(c.t, 0.5, yes - 0.1)),
        set: <Quay frame={c.frame} ring={1} />,
        actors: (
          <>
            {stranger(c, 1010, { mood: "shock" })}
            {baker(c, 1620, { flip: true, mood: "sad" })}
            {who(c, "b", 1740, { flip: true, mood: "shock" })}
          </>
        ),
        shake: c.t < 0.5 ? 6 : 0,
      };
    return {
      cam: lerpCam({ x: 1720, y: pipFace(c), z: 2.5 }, { x: 1720, y: pipFace(c), z: 3.1 }, ease(c.t, yes, end(c))),
      set: <Quay frame={c.frame} ring={1} />,
      actors: pip(c, 1720, { mood: "sad", flip: true, talk: c.t < c.dur }),
    };
  },
  // "It rings once a year, at noon. Nobody lifts it."
  rings: (c) => {
    const noon = c.at("noon", 1.9);
    const nobody = c.at("nobody", 2.3) - 0.1;
    if (c.t < noon + 0.25)
      return {
        cam: lerpCam({ x: TOWERX, y: TOWERY, z: 2.2 }, { x: TOWERX, y: TOWERY, z: 3.0 }, ease(c.t, 0, noon + 0.25)),
        set: <Quay frame={c.frame} ring={1} min={0} />,
        actors: null,
      };
    return {
      cam: lerpCam({ x: 1250, y: G - 500, z: 1.25 }, { x: 1300, y: G - 540, z: 1.7 }, ease(c.t, nobody - 0.1, end(c))),
      set: <Quay frame={c.frame} ring={1} />,
      actors: (
        <>
          {stranger(c, 1030, { mood: "sad" })}
          {baker(c, 1580, { flip: true, mood: "sad" })}
          {who(c, "b", 1710, { flip: true, mood: "shock" })}
          {who(c, "c", 900, { mood: "sad" })}
        </>
      ),
    };
  },
  // "I'm Pip, the mailman. I asked why. The baker said, "They can hear you from the harbour, Pip.""
  pip: (c) => {
    const asked = c.at("asked", 1.7);
    const said = c.at("said", 2.9) - 0.1;
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 900, y: pipFace(c), z: 3 }, { x: 900, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <Quay frame={c.frame} />,
        actors: pip(c, 900, { mood: "happy", talk: true }),
        shake: 5,
      };
    if (c.t < asked)
      return {
        cam: lerpCam({ x: 900, y: G - 330, z: 1.9 }, { x: 900, y: G - 320, z: 2.3 }, ease(c.t, 0, asked)),
        set: <Quay frame={c.frame} />,
        actors: pip(c, 900, { mood: "smug", talk: true }),
      };
    if (c.t < said)
      return {
        cam: lerpCam({ x: 1000, y: G - 300, z: 1.5 }, { x: 1000, y: G - 300, z: 1.8 }, ease(c.t, asked, said)),
        set: <Quay frame={c.frame} />,
        actors: (
          <>
            {pip(c, 800, { mood: "happy", talk: true })}
            {baker(c, 1080, { flip: true, mood: "smug", hold: "🥖" })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1080, y: pipFace(c), z: 2.5 }, { x: 1080, y: pipFace(c), z: 3.0 }, ease(c.t, said, end(c))),
      set: <Quay frame={c.frame} />,
      actors: baker(c, 1080, { flip: true, mood: "smug", talk: true }),
    };
  },
  // "At noon, it rang. I can't bear ringing. So I lifted it. "Yapton Post!" Click."
  click: (c) => {
    const bear = c.at("bear", 1.9);
    const lifted = c.at("lifted", 3.1);
    const post = c.at("post", 4.2);
    const clk = c.at("click", 4.7);
    const hand = ease(c.t, lifted - 0.35, lifted + 0.35);
    const px0 = 920;
    if (c.t < bear)
      return {
        cam: lerpCam({ x: 1100, y: G - 480, z: 1.3 }, { x: 1100, y: G - 480, z: 1.6 }, ease(c.t, 0, bear)),
        set: <Quay frame={c.frame} ring={1} />,
        actors: (
          <>
            {who(c, "b", 1760, { flip: true, mood: "shock" })}
            {pip(c, px0, { mood: "shock" })}
          </>
        ),
        shake: 3,
      };
    if (c.t < lifted + 0.7)
      return {
        cam: lerpCam({ x: 1120, y: G - 430, z: 1.7 }, { x: 1090, y: G - 400, z: 2.1 }, ease(c.t, bear, lifted + 0.7)),
        set: <Quay frame={c.frame} ring={1 - hand} handset={hand} hx={earX(1000)} hy={earY} hrot={-8} />,
        actors: pip(c, 1000 - 80 * (1 - ease(c.t, bear, lifted - 0.4)), { mood: c.t > lifted ? "happy" : "sad", step: c.t < lifted - 0.4 ? c.frame / 7 : undefined }),
      };
    const click = c.t >= clk - 0.05;
    return {
      cam: lerpCam({ x: 1000, y: pipFace(c) - 20, z: 2.6 }, { x: 1020, y: pipFace(c) - 20, z: 3.1 }, ease(c.t, lifted + 0.7, end(c))),
      set: <Quay frame={c.frame} handset={1} hx={earX(1000)} hy={earY} hrot={-8} hum={click ? 1 : 0} />,
      actors: pip(c, 1000, { mood: click ? "shock" : "happy", talk: c.t >= post - 0.3 && !click }),
      shake: c.t >= post && c.t < post + 0.3 ? 6 : 0,
    };
  },
  // "Mrs. Hale dropped her basket. "The Gannet sails at ten past. For a year.""
  ten: (c) => {
    const dropped = c.at("dropped", 1.3);
    const gannet = c.at("gannet", 2.4);
    const past = c.at("past", 3.4);
    const year = c.at("year", 4.4) - 0.1;
    const dropP = ease(c.t, dropped - 0.05, dropped + 0.4);
    if (c.t < gannet - 0.15)
      return {
        cam: lerpCam({ x: 780, y: G - 450, z: 1.2 }, { x: 860, y: G - 380, z: 1.6 }, ease(c.t, 0, gannet)),
        set: <Quay frame={c.frame} handset={1} hx={earX(1000)} hy={earY} hrot={-8} />,
        actors: (
          <>
            {pip(c, 1000, { mood: "shock" })}
            {hale(c, 380 + 380 * ease(c.t, 0, dropped), { mood: "shock", step: c.t < dropped ? c.frame / 6 : undefined })}
            <g transform={`translate(${380 + 380 * ease(c.t, 0, dropped) + 150} ${G - 120 + dropP * 100}) rotate(${dropP * 70})`} opacity={1}>
              <ellipse cx={0} cy={0} rx={70} ry={46} fill="#c28a4a" stroke={INK} strokeWidth={6} />
              <path d="M-60,-10 q60,-70 120,0" fill="none" stroke="#7a4a2d" strokeWidth={9} />
            </g>
            {dropP > 0 ? [0, 1, 2].map((k) => <ellipse key={k} cx={640 - 200 * dropP * 0 - dropP * k * 70 + 0} cy={G - 24 + (k % 2) * 8} rx={34} ry={20} fill="#d9902f" stroke={INK} strokeWidth={5} />) : null}
          </>
        ),
      };
    if (c.t < year)
      return {
        cam: lerpCam({ x: TOWERX, y: TOWERY, z: 2.4 }, { x: TOWERX, y: TOWERY, z: 3.0 }, ease(c.t, gannet - 0.15, year)),
        set: <Quay frame={c.frame} />,
        actors: null,
        fx: (
          <g>
            <ClockFace x={TOWERX} y={TOWERY} r={78} min={lin(c.t, gannet, past + 0.3, 0, 10)} mark={ease(c.t, past - 0.2, past + 0.3)} />
          </g>
        ),
      };
    return {
      cam: lerpCam({ x: 940, y: pipFace(c), z: 2.5 }, { x: 940, y: pipFace(c), z: 3.0 }, ease(c.t, year, end(c))),
      set: <Quay frame={c.frame} min={10} />,
      actors: hale(c, 940, { mood: "sad", talk: true }),
    };
  },
  // "Last spring, a stranger lifted it. Her boy Arlo, the cook, hung up. The Gannet sailed."
  past: (c) => {
    const arloAt = c.at("arlo", 2.6) - 0.1;
    const hung = c.at("hung", 4.3);
    const sailed = c.at("sailed", 5.2) - 0.2;
    if (c.t < arloAt)
      return {
        cam: lerpCam({ x: 1150, y: G - 430, z: 1.5 }, { x: 1120, y: G - 420, z: 1.9 }, ease(c.t, 0, arloAt)),
        sepia: true,
        set: <Quay frame={c.frame} handset={ease(c.t, 0.5, 1.4)} hx={earX(1000)} hy={earY} hrot={-8} />,
        actors: stranger(c, 1000, { mood: "happy", talk: c.t > 1.4 }),
      };
    if (c.t < sailed)
      return {
        cam: lerpCam({ x: 940, y: G - 430, z: 1.6 }, { x: 960, y: G - 430, z: 2.0 }, ease(c.t, arloAt, sailed)),
        sepia: true,
        set: <Galley frame={c.frame} handset={1 - ease(c.t, hung - 0.15, hung + 0.25)} />,
        actors: arlo(c, 1000, { s: 1.5, flip: true, mood: c.t > hung ? "sad" : "happy", talk: c.t < hung - 0.2 }),
      };
    return {
      cam: lerpCam({ x: 1700, y: G - 100, z: 1.0 }, { x: 1900, y: G - 100, z: 1.0 }, ease(c.t, sailed, end(c))),
      sepia: true,
      set: <Pier frame={c.frame} ship={2000 + 300 * ease(c.t, sailed, end(c))} />,
      actors: null,
    };
  },
  // "I lifted it again. Only a hum. In the bay, the Gannet's horn blew."
  hum: (c) => {
    const bay = c.at("bay", 2.6) - 0.2;
    if (c.t < bay)
      return {
        cam: lerpCam({ x: 1000, y: pipFace(c) - 20, z: 2.6 }, { x: 1020, y: pipFace(c) - 20, z: 3.0 }, ease(c.t, 0, bay)),
        set: <Quay frame={c.frame} handset={1} hx={earX(1000)} hy={earY} hrot={-8} hum={1} />,
        actors: pip(c, 1000, { mood: "sad", talk: false }),
      };
    return {
      cam: lerpCam({ x: 1500, y: G - 430, z: 1.0 }, { x: 1700, y: G - 420, z: 1.25 }, ease(c.t, bay, end(c))),
      set: <Quay frame={c.frame} ship={2100 + 60 * ease(c.t, bay, end(c))} horn={ease(c.t, bay + 0.2, bay + 0.5)} min={4} />,
      actors: null,
    };
  },
  // "On the pier, Mrs. Hale called, "Arlo!" Her voice was tiny."
  pier: (c) => {
    const called = c.at("arlo", 2.6) - 0.15;
    const tiny = c.at("tiny", 3.8) - 0.1;
    const ship = 2250 + 200 * ease(c.t, 0, end(c));
    if (c.t < called)
      return {
        cam: lerpCam({ x: 1620, y: G - 330, z: 0.8 }, { x: 1640, y: G - 320, z: 0.86 }, ease(c.t, 0, called)),
        set: <Pier frame={c.frame} ship={ship} />,
        actors: (
          <>
            {pip(c, 1180, { mood: "sad" })}
            {hale(c, 1360, { mood: "sad" })}
          </>
        ),
      };
    const p = ease(c.t, called, called + 1.3);
    return {
      cam: lerpCam({ x: 1640, y: G - 300, z: 0.9 }, { x: 1700, y: G - 280, z: 0.95 }, ease(c.t, called, end(c))),
      set: <Pier frame={c.frame} ship={ship} />,
      actors: (
        <>
          {pip(c, 1180, { mood: "sad" })}
          {hale(c, 1360, { mood: "shock", talk: c.t < tiny })}
          <g opacity={1 - ease(c.t, called + 0.9, called + 1.5)}>
            <text x={1440 + p * 260} y={G - 280 + p * p * 190} fontSize={52} fontWeight={900} fill="#ffffff" stroke={INK} strokeWidth={3} paintOrder="stroke" fontFamily="Montserrat" transform={`rotate(${p * 40} ${1440 + p * 260} ${G - 280})`}>
              Arlo!
            </text>
          </g>
        </>
      ),
    };
  },
  // "I took a breath. "ARLO! IT'S YOUR MUM!""
  yell: (c) => {
    const arloW = c.at("arlo", 1.7) - 0.05;
    if (c.t < arloW)
      return {
        cam: lerpCam({ x: 1360, y: pipFace(c, 1.5) - 40, z: 2.4 }, { x: 1360, y: pipFace(c, 1.5) - 60, z: 3.2 }, ease(c.t, 0, arloW)),
        set: <Pier frame={c.frame} ship={2450} />,
        actors: pip(c, 1360, { s: 1.5 + 0.55 * ease(c.t, 0.2, arloW), mood: "shock" }),
      };
    const q = ease(c.t, arloW, arloW + 1.0);
    return {
      cam: lerpCam({ x: 1700, y: G - 280, z: 0.8 }, { x: 1720, y: G - 280, z: 0.88 }, ease(c.t, arloW, end(c))),
      set: <Pier frame={c.frame} ship={2450 + 40 * q} />,
      actors: (
        <>
          {pip(c, 1360, { s: 2.0, mood: "angry", talk: true })}
          <g fill="none" stroke="#fff" strokeWidth={22} opacity={0.95 * (1 - q * 0.6)}>
            {[0, 1, 2, 3].map((k) => (
              <path key={k} d={`M${1520 + k * 190 + q * 520},${G - 480} q90,130 0,260`} />
            ))}
          </g>
          <g transform="translate(0 0)">{arlo(c, 2150 + 40 * q, { y: G - 52, s: 1.2, flip: true, mood: "shock" })}</g>
          <Gulls frame={c.frame} gone={ease(c.t, arloW, arloW + 1.2)} />
        </>
      ),
      shake: c.t < arloW + 0.8 ? 12 : 3,
    };
  },
  // "A cook ran to the rail. "Did you eat?" she called. "Twice!" he called."
  rail: (c) => {
    const did = c.at("did", 1.7) - 0.1;
    const twice = c.at("twice", 3.9) - 0.15;
    const ship = 2470 + 90 * ease(c.t, 0, end(c));
    const rail = (
      <g>
        {[-250, -130, -10, 110, 230, 340].map((dx) => (
          <rect key={dx} x={ship + dx - 8} y={G - 190} width={16} height={150} fill="#f1f1f1" stroke={INK} strokeWidth={5} />
        ))}
        <rect x={ship - 270} y={G - 200} width={630} height={18} rx={9} fill="#f1f1f1" stroke={INK} strokeWidth={5} />
      </g>
    );
    if (c.t < did)
      return {
        cam: lerpCam({ x: ship - 120, y: G - 330, z: 1.5 }, { x: ship - 240, y: G - 340, z: 1.9 }, ease(c.t, 0, did)),
        set: <Pier frame={c.frame} ship={ship} />,
        actors: (
          <>
            {arlo(c, ship - 460 + 200 * ease(c.t, 0.1, did - 0.1), { y: G - 52, s: 1.2, flip: true, mood: "shock", step: c.t < did - 0.1 ? c.frame / 6 : undefined })}
            {rail}
          </>
        ),
      };
    if (c.t < twice)
      return {
        cam: lerpCam({ x: 1380, y: pipFace(c, 1.5) - 40, z: 2.4 }, { x: 1380, y: pipFace(c, 1.5) - 40, z: 2.9 }, ease(c.t, did, twice)),
        set: <Pier frame={c.frame} ship={ship} />,
        actors: (
          <>
            {hale(c, 1380, { s: 1.5, mood: "happy", talk: true })}
            {pip(c, 1130, { mood: "happy" })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: ship - 300, y: G - 340, z: 2.1 }, { x: ship - 300, y: G - 340, z: 2.5 }, ease(c.t, twice, end(c))),
      set: <Pier frame={c.frame} ship={ship} horn={ease(c.t, twice + 0.5, twice + 0.8)} />,
      actors: (
        <>
          {arlo(c, ship - 300, { y: G - 52, s: 1.2, flip: true, mood: "happy", talk: true, hold: "✌️" })}
          {rail}
        </>
      ),
    };
  },
  // ""They can hear you from the harbour," said the baker."
  baker: (c) => {
    const said = c.at("said", 2.9) - 0.1;
    if (c.t < said)
      return {
        cam: lerpCam({ x: 1030, y: G - 310, z: 1.5 }, { x: 1030, y: G - 310, z: 1.9 }, ease(c.t, 0, said)),
        set: <Quay frame={c.frame} ship={2300} min={12} />,
        actors: (
          <>
            {pip(c, 880, { mood: "happy", hold: "🥖" })}
            {baker(c, 1180, { flip: true, mood: "smug", talk: true })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 880, y: pipFace(c), z: 2.5 }, { x: 880, y: pipFace(c), z: 3.0 }, ease(c.t, said, end(c))),
      set: <Quay frame={c.frame} ship={2300} min={12} />,
      actors: pip(c, 880, { mood: "happy", hold: "🥖" }),
    };
  },
  // "So next noon, I'll sit on my hands, because..."  (ends on the first shot of the film)
  end: (c) => {
    const noon = c.at("noon", 1.2);
    const bec = c.at("because", 2.6) - 0.3;
    if (c.t < bec)
      return {
        cam: lerpCam({ x: 1000, y: G - 250, z: 1.6 }, { x: 1040, y: G - 300, z: 2.0 }, ease(c.t, 0, bec)),
        set: <Quay frame={c.frame} ring={c.t > noon ? 1 : 0} />,
        actors: (
          <>
            {pip(c, 1000, { y: G - 108, mood: "smug", talk: true })}
            <Bench x={1000} />
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1040, y: G - 300, z: 2.0 }, macro, ease(c.t, bec, end(c))),
      set: <Quay frame={c.frame} ring={1} />,
      actors: (
        <>
          {pip(c, 1000, { y: G - 108, mood: "smug" })}
          <Bench x={1000} />
        </>
      ),
    };
  },
};

export const film: Film = {
  shots,
  beats: [
    { scene: "rings", word: "noon", sound: "tick", volume: 0.5 },
    { scene: "click", word: "lifted", sound: "mouseClick", volume: 0.7 },
    { scene: "click", word: "click", sound: "mouseClick", volume: 0.9 },
    { scene: "ten", word: "dropped", sound: "thud", volume: 0.6 },
    { scene: "ten", word: "past", sound: "tick", volume: 0.5 },
    { scene: "past", word: "hung", sound: "mouseClick", volume: 0.7 },
    { scene: "hum", word: "horn", sound: "trainWhistle", volume: 0.5 },
    { scene: "yell", word: "arlo", sound: "vineBoom", volume: 0.7 },
    { scene: "rail", word: "twice", sound: "ding", volume: 0.7 },
    { scene: "end", word: "because", sound: "riser", volume: 0.5 },
  ],
};
