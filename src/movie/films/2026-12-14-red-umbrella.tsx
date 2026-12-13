import React from "react";
import { interpolate, random } from "remotion";
import { Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Bakery, Cobbles, GROUND, LampPost, Sky } from "../sets";

// Places and props for "The Street of Open Umbrellas".
const INK = "#15121c";
const RED = "#e8202f";
const BLUE = "#3f86f2";
const YELLOW = "#ffd23f";
const GREEN = "#1fae7a";
const COL = [BLUE, YELLOW, GREEN, "#9b5de5", "#ffa95c", "#5cc8e8", "#b8d94f"]; // never red: there is only one red umbrella
const G = GROUND;

// An umbrella with its tip at (0,0). open 1..0 folds it shut; shaft = length of the stick.
const Umbrella: React.FC<{ color: string; s?: number; rot?: number; open?: number; shaft?: number; snow?: number }> = ({ color, s = 1, rot = 0, open = 1, shaft = 178, snow = 0 }) => {
  const hook = `M0,${shaft - 2} q0,26 22,26 q20,0 20,-20`;
  return (
    <g transform={`rotate(${rot}) scale(${s})`}>
      <line x1={0} y1={0} x2={0} y2={shaft} stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d={hook} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
      <path d={hook} fill="none" stroke="#b8743c" strokeWidth={8} strokeLinecap="round" />
      <g transform={`scale(${0.16 + 0.84 * open} ${1 + 0.45 * (1 - open)})`}>
        <path d="M-130,104 C-126,40 -66,10 0,10 C66,10 126,40 130,104 Q97,80 65,104 Q32,80 0,104 Q-32,80 -65,104 Q-97,80 -130,104 Z" fill={color} stroke={INK} strokeWidth={open < 0.5 ? 20 : 7} strokeLinejoin="round" />
        <path d="M0,12 C-50,30 -64,66 -65,102 Q-32,80 0,104 Q32,80 65,102 C64,66 50,30 0,12 Z" fill="#fff" opacity={0.2} />
        <path d="M0,12 C-50,30 -64,66 -65,102 M0,12 C50,30 64,66 65,102 M0,12 L0,102" fill="none" stroke={INK} strokeWidth={4} opacity={0.55} />
        {snow > 0 ? <path d="M-104,52 C-70,12 -30,4 0,4 C30,4 70,12 104,52 Q80,44 62,54 Q40,38 18,50 Q-4,36 -26,50 Q-52,38 -70,54 Q-88,44 -104,52 Z" fill="#fff" stroke="#c9d6ea" strokeWidth={4} /> : null}
      </g>
      <circle cx={0} cy={5} r={9} fill={INK} />
    </g>
  );
};

const HANG = Array.from({ length: 27 }).map((_, i) => {
  const row = i % 3;
  return { x: 330 + Math.floor(i / 3) * 215 + row * 72, y: G - 900 + row * 95 + Math.sin(i * 1.7) * 14, color: COL[(i * 3 + row) % COL.length], ph: random(`u${i}`) * 6.28 };
});
const R = 14; // the red one: front row, middle of the street
HANG[R].color = RED;
const RX = HANG[R].x;
const RY = HANG[R].y;

type CanopyProps = { frame: number; wind?: number; red?: number; shown?: (i: number) => number; snow?: number; redRot?: number };
const Canopy: React.FC<CanopyProps> = ({ frame, wind = 1, red = 1, shown, snow, redRot = 0 }) => (
  <g>
    {[0, 1, 2].map((r) => <path key={r} d={`M60,${G - 960 + r * 95} Q1200,${G - 860 + r * 95} 2340,${G - 960 + r * 95}`} fill="none" stroke="#4a3a4f" strokeWidth={6} />)}
    {HANG.map((u, i) => {
      const p = shown ? shown(i) : 1;
      return p <= 0 ? null : (
        <g key={i} transform={`translate(${u.x} ${u.y}) scale(${p})`}>
          <Umbrella color={u.color} open={i === R ? red : 1} snow={snow} rot={Math.sin(frame / 15 + u.ph) * 8 * wind + (i === R ? redRot : 0)} />
        </g>
      );
    })}
  </g>
);

type Light = "day" | "eve" | "night" | "snow";
const WALL = ["#ffcf9c", "#a9dcd0", "#f7b7c5", "#fbe39b", "#b9c8f5", "#ffb38f"];
const Lane: React.FC<{ frame: number; light?: Light }> = ({ frame, light = "day" }) => {
  const dark = light === "night" || light === "eve";
  const snow = light === "snow";
  return (
    <>
      <Sky mood={dark ? "dusk" : "day"} frame={frame} />
      <Cobbles mood={dark ? "dusk" : "day"} />
      {snow ? <rect x={-400} y={G - 30} width={3200} height={900} fill="#eef4ff" opacity={0.88} /> : null}
      {WALL.map((w, k) => {
        const x = -60 + k * 420;
        const h = 1010 + (k % 3) * 70;
        return (
          <g key={k}>
            <polygon points={`${x - 14},${G - h} ${x + 210},${G - h - 170} ${x + 434},${G - h}`} fill={snow ? "#f4f8ff" : "#b5483a"} stroke={INK} strokeWidth={8} />
            <rect x={x} y={G - h} width={420} height={h - 20} fill={w} stroke={INK} strokeWidth={8} />
            {[0, 1, 2].map((r) =>
              [0, 1].map((c) => {
                if (r === 2 && c === 0) return null;
                const wx = x + 65 + c * 180;
                const wy = G - 930 + r * 290;
                return (
                  <g key={`${r}${c}`}>
                    <rect x={wx} y={wy} width={110} height={140} rx={8} fill="#e2f4fb" stroke={INK} strokeWidth={7} />
                    <path d={`M${wx + 55},${wy} v140 M${wx},${wy + 70} h110`} stroke={INK} strokeWidth={5} />
                    <rect x={wx - 10} y={wy + 138} width={130} height={22} rx={5} fill="#8a4b2f" stroke={INK} strokeWidth={5} />
                    {[0, 1, 2].map((f) => <circle key={f} cx={wx + 20 + f * 35} cy={wy + 134} r={13} fill={snow ? "#fff" : COL[(k + f + r) % COL.length]} stroke={INK} strokeWidth={4} />)}
                  </g>
                );
              }),
            )}
            <rect x={x + 55} y={G - 330} width={150} height={310} rx={70} fill={["#3a7bd5", "#8a4b2f", "#2f8f6b"][k % 3]} stroke={INK} strokeWidth={8} />
            <circle cx={x + 178} cy={G - 165} r={9} fill="#ffd23f" />
          </g>
        );
      })}
      {light === "night" ? <rect x={-400} y={-400} width={3200} height={2700} fill="#141a4a" opacity={0.5} /> : null}
      {light === "eve" ? <rect x={-400} y={-400} width={3200} height={2700} fill="#6a2f6a" opacity={0.24} /> : null}
      {dark
        ? WALL.map((_, k) =>
            [0, 1, 2].map((q) =>
              [0, 1].map((m) =>
                (q === 2 && m === 0) || random(`g${k}${q}${m}`) < 0.3 ? null : (
                  <g key={`${k}${q}${m}`}>
                    <rect x={k * 420 + m * 180 - 20} y={G - 955 + q * 290} width={160} height={190} rx={40} fill="#ffc45a" opacity={0.16} />
                    <rect x={9 + k * 420 + m * 180} y={G - 926 + q * 290} width={102} height={126} rx={6} fill="#ffd773" opacity={0.75} />
                  </g>
                ),
              ),
            ),
          )
        : null}
      <LampPost x={290} mood={dark ? "dusk" : "day"} frame={frame} />
    </>
  );
};
const street = (c: Ctx, light: Light, canopy: Partial<CanopyProps> = {}) => (
  <>
    <Lane frame={c.frame} light={light} />
    <Canopy frame={c.frame} {...canopy} />
  </>
);

// dry: the hanging umbrellas keep the street under them dry.
const Rain: React.FC<{ frame: number; dry?: boolean; amount?: number }> = ({ frame, dry, amount = 1 }) => (
  <g stroke="#bfe0ff" strokeWidth={5} strokeLinecap="round" opacity={0.75 * amount}>
    {Array.from({ length: 230 }).map((_, i) => {
      const x = random(`rx${i}`) * 3000 - 300;
      const len = (dry && x > 230 && x < 2330 ? G - 890 : G + 120) + 150;
      const y = -150 + ((random(`ry${i}`) * len + frame * 46) % len);
      return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 52} />;
    })}
  </g>
);
const Snow: React.FC<{ frame: number }> = ({ frame }) => (
  <g fill="#fff">
    {Array.from({ length: 130 }).map((_, i) => (
      <circle key={i} cx={random(`sx${i}`) * 2600 - 100 + Math.sin(frame / 20 + i) * 30} cy={((random(`sy${i}`) * 1500 + frame * (4 + (i % 4))) % 1500) - 80} r={7 + (i % 4) * 3} />
    ))}
  </g>
);

const STALL = 1990;
const Stall: React.FC<{ frame: number }> = ({ frame }) => (
  <g transform={`translate(${STALL} ${G})`}>
    {[0, 1, 2, 3].map((b) => (
      <g key={b} transform={`translate(${-195 + b * 130} -150)`}>
        {[0, 1, 2].map((f) => (
          <g key={f} transform={`translate(${-30 + f * 30} -40) rotate(${(f - 1) * 14 + Math.sin(frame / 18 + b + f) * 4})`}>
            <line x1={0} y1={0} x2={0} y2={-64} stroke="#2f8f4e" strokeWidth={9} />
            <g transform="translate(0 -70)">
              {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.cos(k * 1.257) * 17} cy={Math.sin(k * 1.257) * 17} r={14} fill={["#f15bb5", "#ffd23f", "#9b5de5", "#ff9f5a", "#5cc8e8"][(b * 2 + f) % 5]} stroke={INK} strokeWidth={4} />)}
              <circle r={11} fill="#ffe27a" stroke={INK} strokeWidth={4} />
            </g>
          </g>
        ))}
        <path d="M-58,-72 L58,-72 L44,0 L-44,0 Z" fill="#9fb8c8" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <rect x={-280} y={-152} width={560} height={36} rx={8} fill="#c98a4b" stroke={INK} strokeWidth={7} />
    <rect x={-255} y={-116} width={510} height={76} fill="#e0a565" stroke={INK} strokeWidth={7} />
    <text x={0} y={-60} fontSize={48} fontWeight={900} textAnchor="middle" fill="#7a3e2b" fontFamily="Montserrat">
      ROSA'S FLOWERS
    </text>
    {[-180, 180].map((w) => (
      <g key={w}>
        <circle cx={w} cy={-30} r={38} fill="#8a4b2f" stroke={INK} strokeWidth={8} />
        <circle cx={w} cy={-30} r={9} fill={INK} />
      </g>
    ))}
  </g>
);

const Ladder: React.FC<{ x: number }> = ({ x }) => {
  const d = `M${x - 95},${G} L${x - 70},${G - 800} M${x + 95},${G} L${x + 70},${G - 800} ${Array.from({ length: 10 }).map((_, i) => `M${x - 90 + i * 2},${G - 60 - i * 75} L${x + 90 - i * 2},${G - 60 - i * 75}`).join(" ")}`;
  return (
    <g strokeLinecap="round" fill="none">
      <path d={d} stroke={INK} strokeWidth={20} />
      <path d={d} stroke="#c98a4b" strokeWidth={10} />
    </g>
  );
};

// The station. tx slides the train; `inside` rides in the open middle door.
const DOOR = 1200;
const Station: React.FC<{ frame: number; light?: "day" | "eve"; tx?: number; inside?: React.ReactNode; steam?: number }> = ({ frame, light = "eve", tx = 0, inside, steam = 0 }) => {
  const eve = light === "eve";
  return (
    <>
      <Sky mood={eve ? "dusk" : "day"} frame={frame} />
      <path d={`M-400,${G - 300} Q200,${G - 900} 800,${G - 500} T2000,${G - 600} T2900,${G - 400} V${G} H-400 Z`} fill={eve ? "#5b4379" : "#8cc084"} />
      <rect x={-400} y={G - 120} width={3200} height={100} fill="#4b4350" />
      <g transform={`translate(${tx} ${tx ? Math.sin(frame / 2) * 3 : 0})`}>
        {[-1300, 0, 1300].map((o) => (
          <g key={o} transform={`translate(${o} 0)`}>
            <rect x={580} y={G - 700} width={1240} height={590} rx={50} fill="#2c6e8f" stroke={INK} strokeWidth={9} />
            <rect x={560} y={G - 730} width={1280} height={60} rx={26} fill="#1d4a61" stroke={INK} strokeWidth={8} />
            <rect x={580} y={G - 270} width={1240} height={32} fill="#ffd23f" stroke={INK} strokeWidth={5} />
            {[650, 860, 1380, 1590].map((x) => <rect key={x} x={x} y={G - 600} width={160} height={210} rx={18} fill={eve ? "#ffe08a" : "#d8f1fa"} stroke={INK} strokeWidth={8} />)}
            <rect x={DOOR - 110} y={G - 620} width={220} height={500} rx={16} fill={eve ? "#ffcf73" : "#37414d"} stroke={INK} strokeWidth={9} />
            {[700, 900, 1500, 1700].map((x) => <circle key={x} cx={x} cy={G - 100} r={52} fill="#2d2a3a" stroke={INK} strokeWidth={8} />)}
          </g>
        ))}
        {inside}
      </g>
      <rect x={-400} y={G - 60} width={3200} height={900} fill={eve ? "#8d7a86" : "#cdbfa9"} stroke={INK} strokeWidth={8} />
      <rect x={-400} y={G - 52} width={3200} height={26} fill="#ffe27a" />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={i * 260 - 300} y1={G - 20} x2={i * 260 - 420} y2={G + 800} stroke={INK} strokeWidth={4} opacity={0.2} />)}
      <g transform={`translate(1650 ${G})`}>
        {[-130, 114].map((x) => <rect key={x} x={x} y={-420} width={16} height={420} fill="#2d2a3a" stroke={INK} strokeWidth={4} />)}
        <rect x={-190} y={-480} width={380} height={110} rx={12} fill="#fff8e7" stroke={INK} strokeWidth={8} />
        <text x={0} y={-402} fontSize={72} fontWeight={900} textAnchor="middle" fill="#1d4a61" fontFamily="Montserrat">
          YAPTON
        </text>
      </g>
      {steam > 0
        ? Array.from({ length: 12 }).map((_, i) => {
            const p = ((frame + i * 4) % 30) / 30;
            return <circle key={i} cx={DOOR - 340 + i * 60 + Math.sin(i) * 60} cy={G - 720 - p * 260} r={40 + p * 80} fill="#fff" opacity={0.85 * (1 - p) * steam} />;
          })
        : null}
    </>
  );
};

const Clock: React.FC<{ t: number }> = ({ t }) => (
  <g transform="translate(1200 720)">
    <circle r={285} fill="#fff8e7" stroke={INK} strokeWidth={18} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-250} x2={0} y2={i % 3 ? -228 : -205} stroke={INK} strokeWidth={i % 3 ? 9 : 16} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-130} stroke={INK} strokeWidth={20} strokeLinecap="round" transform="rotate(179)" />
    <line x1={0} y1={0} x2={0} y2={-205} stroke={INK} strokeWidth={13} strokeLinecap="round" transform={`rotate(${346 + t * 4})`} />
    <line x1={0} y1={0} x2={0} y2={-215} stroke={RED} strokeWidth={5} transform={`rotate(${Math.floor(t * 4) * 12 + 60})`} />
    <circle r={20} fill={INK} />
  </g>
);

const Suitcase: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M-28,-150 v-26 q0,-12 12,-12 h32 q12,0 12,12 v26" fill="none" stroke={INK} strokeWidth={11} />
    <rect x={-92} y={-150} width={184} height={146} rx={16} fill="#a8683a" stroke={INK} strokeWidth={8} />
    <path d="M-52,-150 v146 M52,-150 v146" stroke="#6e3f20" strokeWidth={13} />
  </g>
);

const Mailbag: React.FC = () => (
  <g>
    <path d="M0,0 Q-40,60 -44,90 M0,0 Q40,60 44,90" stroke={INK} strokeWidth={9} fill="none" />
    <rect x={-66} y={84} width={132} height={96} rx={18} fill="#9a5b30" stroke={INK} strokeWidth={7} />
    <path d="M-66,106 Q0,160 66,106" fill="none" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={132} r={9} fill="#ffd23f" stroke={INK} strokeWidth={4} />
  </g>
);

// Rosa's son, as a boy and as a man: the same yellow scarf tells us who he is.
const Son: React.FC<{ c: Ctx; x: number; o?: WhoOptions }> = ({ c, x, o = {} }) => {
  const s = o.s ?? 1.5;
  return (
    <>
      {who(c, "son", x, o)}
      <g transform={`translate(${x} ${o.y ?? G}) scale(${o.flip ? -s : s} ${s})`}>
        <path d="M30,-82 L56,-78 L50,-32 L28,-36 Z" fill="#ffc400" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-77,-104 Q0,-72 77,-104 L75,-78 Q0,-46 -75,-78 Z" fill="#ffd23f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </>
  );
};

// Someone holding up an umbrella.
const Held: React.FC<{ c: Ctx; id: string; x: number; color: string; open?: number; o?: WhoOptions }> = ({ c, id, x, color, open = 1, o = {} }) => {
  const s = o.s ?? 1.5;
  const dir = o.flip ? -1 : 1;
  return (
    <>
      <g transform={`translate(${x + dir * 80 * s} ${(o.y ?? G) - 420 * s})`}>
        <Umbrella color={color} s={s} open={open} shaft={305} rot={dir * -4 + Math.sin(c.frame / 14 + x) * 1.5} />
      </g>
      {who(c, id, x, o)}
    </>
  );
};

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const rosa = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "rosa", x, { hat: "👒", ...o });
const redClose = (z: number, dy = 70): Cam => ({ x: RX, y: RY + dy, z });

// ---------------------------------------------------------------- the shots

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LX = RX - 125; // the ladder stands beside the red umbrella
const end = (c: Ctx) => c.dur + TAIL;

const look = (c: Ctx, color: string) => {
  const u = HANG.filter((h) => h.color === color).sort((p, q) => q.y - p.y || Math.abs(p.x - 1200) - Math.abs(q.x - 1200))[0];
  return { cam: { x: u.x, y: u.y + 90, z: 3.1 + c.t * 0.45 }, set: street(c, "eve", { red: 0, wind: 0.6 }), actors: null };
};

const shots: Film["shots"] = {
  // "Nobody here may ever close an umbrella. Yesterday, I closed one."
  rule: (c) => {
    const yes = c.at("yesterday", 2.7);
    if (c.t < yes)
      return {
        cam: lerpCam(redClose(3.4), { x: 1180, y: 930, z: 0.98 }, ease(c.t, 0.5, yes - 0.1)),
        set: street(c, "day", { wind: 1.7 }),
        actors: pip(c, 800, { mood: "happy", hold: "✉️" }),
      };
    return {
      cam: lerpCam({ x: 800, y: pipFace(c), z: 2.5 }, { x: 800, y: pipFace(c), z: 3.1 }, ease(c.t, yes, end(c))),
      set: street(c, "day"),
      actors: pip(c, 800, { mood: "sad", talk: c.t < c.dur }),
    };
  },
  // "Nine hundred umbrellas hang over Market Street. Sun, rain, snow. Always open."
  street: (c) => {
    const sun = c.at("sun", 3) - 0.12;
    const rain = c.at("rain", 3.2);
    const snow = c.at("snow", 3.5);
    if (c.t < sun) return { cam: lerpCam({ x: 560, y: G - 720, z: 1.7 }, { x: 1850, y: G - 720, z: 1.7 }, ease(c.t, 0, sun + 0.3)), set: street(c, "day", { wind: 1.4 }), actors: null };
    const light: Light = c.t < rain ? "day" : c.t < snow ? "night" : "snow";
    return {
      cam: lerpCam({ x: 1250, y: 960, z: 1.0 }, { x: 1300, y: 900, z: 1.25 }, ease(c.t, sun, end(c))),
      set: street(c, light, { wind: light === "day" ? 1 : 1.8, snow: light === "snow" ? 1 : 0 }),
      actors: null,
      fx: light === "night" ? <Rain frame={c.frame} dry /> : light === "snow" ? <Snow frame={c.frame} /> : undefined,
    };
  },
  // "I'm Pip, the mailman. I asked old Rosa why. She said, "You can't keep a secret, Pip," and sold me a tulip." + Yap! Yap! YAP!
  pip: (c) => {
    const ask = c.at("asked", 1.4) - 0.2;
    const she = c.at("she", 2.8);
    const sold = c.at("sold", 4.7) - 0.1;
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 1500, y: pipFace(c), z: 3 }, { x: 1500, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: street(c, "day"),
        actors: pip(c, 1500, { mood: "happy", talk: true }),
        shake: 5,
      };
    if (c.t < ask)
      return {
        cam: lerpCam({ x: 1520, y: G - 330, z: 2 }, { x: 1520, y: G - 330, z: 2.3 }, ease(c.t, 0, ask)),
        set: street(c, "day"),
        actors: pip(c, 1500, { mood: "smug", hold: "✉️", talk: true }),
      };
    // The tulip travels from Rosa's hand to Pip's.
    const q = ease(c.t, sold, c.at("tulip", 5.2));
    const from = STALL - 150;
    const to = 1530 + 160;
    return {
      cam:
        c.t < she
          ? lerpCam({ x: 1770, y: G - 360, z: 1.35 }, { x: 1770, y: G - 350, z: 1.5 }, ease(c.t, ask, she))
          : c.t < sold
            ? lerpCam({ x: STALL - 20, y: G - 400, z: 2.2 }, { x: STALL - 20, y: G - 400, z: 2.5 }, ease(c.t, she, sold))
            : lerpCam({ x: 1740, y: G - 330, z: 1.5 }, { x: 1720, y: G - 330, z: 1.7 }, ease(c.t, sold, c.dur)),
      set: street(c, "day"),
      actors: (
        <>
          {rosa(c, STALL, { y: G - 160, flip: true, mood: c.t > she ? "smug" : "happy", talk: c.t > c.at("you", 3.3) && c.t < sold - 0.1 })}
          <Stall frame={c.frame} />
          {pip(c, 1530, { mood: "happy", talk: c.t < she })}
          {q > 0 ? (
            <text x={from + (to - from) * q} y={G - 290 + 140 * q} fontSize={120} textAnchor="middle">
              🌷
            </text>
          ) : null}
        </>
      ),
    };
  },
  // "Then the red one dripped on my letters. So I shut it. Click."
  drip: (c) => {
    const so = c.at("so", 1.8);
    const click = c.at("click", 2.7);
    const drops = [0, 0.4, 0.8, 1.2].map((d) => (c.t - 0.45 - d) / 0.38).filter((p) => p > 0 && p < 1);
    if (c.t < so)
      return {
        cam: lerpCam({ x: RX - 60, y: G - 400, z: 1.5 }, { x: RX - 80, y: G - 310, z: 1.9 }, ease(c.t, 0.5, so)),
        set: street(c, "day"),
        actors: pip(c, RX - 215, { mood: c.t > c.at("letters", 1.3) ? "angry" : "happy", hold: "✉️" }),
        fx: drops.map((p, i) => <path key={i} transform={`translate(${RX} ${RY + 215 + p * p * (G - 200 - RY - 215)})`} d="M0,-26 C14,-4 16,8 0,14 C-16,8 -14,-4 0,-26 Z" fill="#7cc8ff" stroke={INK} strokeWidth={4} />),
      };
    if (c.t < click + 0.15) {
      const jump = Math.sin(Math.min(1, Math.max(0, (c.t - click + 0.3) / 0.55)) * Math.PI) * 190;
      return {
        cam: lerpCam({ x: RX - 90, y: G - 380, z: 1.55 }, { x: RX - 70, y: G - 420, z: 1.65 }, ease(c.t, so, click)),
        set: street(c, "day", { red: 1 - ease(c.t, click - 0.04, click + 0.1) }),
        actors: pip(c, RX - 150, { mood: "angry", y: G - jump }),
      };
    }
    return { cam: lerpCam(redClose(3, 110), redClose(3.3, 110), ease(c.t, click, end(c))), set: street(c, "day", { red: 0, wind: 0.5 }), actors: null, shake: c.t < click + 0.3 ? 8 : 0 };
  },
  // "The whole street went quiet. The baker dropped his bread."
  quiet: (c) => {
    const the = c.at("baker", 1.9) - 0.2;
    if (c.t < the)
      return {
        cam: lerpCam({ x: 1330, y: G - 480, z: 1.4 }, { x: 1330, y: G - 480, z: 1.12 }, ease(c.t, 0, the)),
        grey: true,
        set: street(c, "day", { red: 0, wind: 0 }),
        actors: (
          <>
            {who(c, "a", 1000, { mood: "shock", s: 1.3 })}
            {pip(c, RX, { mood: "shock" })}
            {who(c, "b", 1650, { mood: "shock", s: 1.25, flip: true })}
          </>
        ),
      };
    const drop = c.at("dropped", 2.1);
    const p = Math.min(1, Math.max(0, (c.t - drop) / 0.4));
    const bounce = p >= 1 ? Math.sin(Math.min(1, (c.t - drop - 0.4) / 0.5) * Math.PI) * 40 : 0;
    return {
      cam: lerpCam({ x: 1420, y: G - 330, z: 1.8 }, { x: 1420, y: G - 290, z: 2.0 }, ease(c.t, the, end(c))),
      grey: true,
      set: (
        <>
          <Sky mood="day" frame={c.frame} />
          <Cobbles mood="day" />
          <Bakery frame={c.frame} />
        </>
      ),
      actors: (
        <>
          {who(c, "baker", 1490, { hat: "chefhat", mood: "shock", flip: true })}
          <g transform={`translate(1300 ${G - 175 + p * p * 160 - bounce}) rotate(${-20 - p * 50 + bounce / 2})`}>
            <ellipse rx={80} ry={36} fill="#d9902f" stroke={INK} strokeWidth={6} />
            <path d="M-46,-8 l18,-20 M-10,-12 l18,-20 M26,-10 l18,-20" stroke="#f6d38a" strokeWidth={7} strokeLinecap="round" />
          </g>
        </>
      ),
    };
  },
  // "Rosa looked at the clock. "The six o'clock train," she whispered. And she ran."
  clock: (c) => {
    const clock = c.at("looked", 0.4) + 0.2;
    const six = c.at("six", 1.8) - 0.15;
    const ran = c.at("and", 3.1);
    if (c.t >= clock && c.t < six)
      return {
        cam: { x: 1200, y: 800, z: 1.3 + (c.t - clock) * 0.15 },
        set: (
          <>
            <Sky mood="dusk" frame={c.frame} />
            <rect x={860} y={300} width={680} height={1900} fill="#c98f6a" stroke={INK} strokeWidth={10} />
            <polygon points="810,300 1200,0 1590,300" fill="#a8412f" stroke={INK} strokeWidth={10} />
          </>
        ),
        actors: <Clock t={c.t} />,
      };
    if (c.t < ran)
      return {
        cam: lerpCam({ x: STALL, y: G - 400, z: 2.1 }, { x: STALL, y: G - 410, z: 2.7 }, ease(c.t, 0, ran)),
        set: street(c, "eve", { red: 0 }),
        actors: (
          <>
            {rosa(c, STALL, { y: G - 160, mood: "shock" })}
            <Stall frame={c.frame} />
          </>
        ),
      };
    const x = interpolate(c.t, [ran, end(c)], [1000, 2150], clamp);
    return {
      cam: { x: x + 90, y: G - 380, z: 1.5 },
      set: street(c, "eve", { red: 0 }),
      actors: (
        <>
          <Stall frame={c.frame} />
          {rosa(c, x, { mood: "shock", step: c.frame / 7, rot: 9, y: G - Math.abs(Math.sin(c.frame / 3.5)) * 24 })}
        </>
      ),
      fx: [0, 1, 2].map((i) => {
        const p = ((c.frame + i * 5) % 15) / 15;
        return <circle key={i} cx={x - 100 - p * 90} cy={G - 20 - p * 30} r={18 + p * 24} fill="#fff" opacity={0.5 * (1 - p)} />;
      }),
    };
  },
  // "Thirty years ago, Rosa lost her little boy in this market. It was pouring."
  lost: (c) => {
    const lost = c.at("lost", 1.2);
    const it = c.at("it", 3.2);
    const cross = (d: number) => interpolate(c.t, [lost - 0.5 + d, lost + 1.1 + d], [1950, 350], clamp);
    const boyX = interpolate(c.t, [lost + 0.1, lost + 1.2], [1020, 500], clamp);
    return {
      cam: c.t < it ? lerpCam({ x: 1180, y: G - 330, z: 1.4 }, { x: 1180, y: G - 300, z: 1.55 }, ease(c.t, 0, it)) : lerpCam({ x: 1300, y: G - 420, z: 2 }, { x: 1300, y: G - 440, z: 1.2 }, ease(c.t, it, end(c))),
      set: <Lane frame={c.frame} />,
      sepia: true,
      actors: (
        <>
          <Held c={c} id="rosa" x={1230} color={RED} o={{ mood: c.t > lost + 0.9 ? "shock" : "happy" }} />
          {c.t < it ? <Son c={c} x={boyX} o={{ s: 0.85, mood: c.t > lost + 0.2 ? "shock" : "happy", step: c.t > lost ? c.frame / 9 : undefined }} /> : null}
          <Held c={c} id="a" x={cross(0)} color={BLUE} o={{ flip: true, s: 1.35, y: G + 70, step: c.frame / 9 }} />
          <Held c={c} id="b" x={cross(0.35)} color={YELLOW} o={{ flip: true, s: 1.35, y: G + 70, step: c.frame / 9 }} />
          <Held c={c} id="c" x={cross(0.7)} color={GREEN} o={{ flip: true, s: 1.35, y: G + 70, step: c.frame / 9 }} />
        </>
      ),
      fx: <Rain frame={c.frame} />,
    };
  },
  // "She'd always told him, "If you're lost, find my red umbrella, and stand very still.""
  told: (c) => {
    const find = c.at("find", 2);
    const stand = c.at("stand", 3.2) - 0.25;
    return {
      cam:
        c.t < find
          ? lerpCam({ x: 1210, y: G - 330, z: 1.8 }, { x: 1210, y: G - 330, z: 2.0 }, ease(c.t, 0, find))
          : c.t < stand
            ? lerpCam({ x: 1230, y: G - 640, z: 2.1 }, { x: 1230, y: G - 650, z: 2.35 }, ease(c.t, find, stand))
            : lerpCam({ x: 1340, y: G - 175, z: 3.3 }, { x: 1340, y: G - 170, z: 3.8 }, ease(c.t, stand, end(c))),
      set: <Lane frame={c.frame} />,
      sepia: true,
      warm: true,
      actors: (
        <>
          <Held c={c} id="rosa" x={1110} color={RED} o={{ mood: "happy", talk: true }} />
          <Son c={c} x={1340} o={{ s: 0.85, mood: "happy", flip: true }} />
        </>
      ),
      fx: <Rain frame={c.frame} />,
    };
  },
  // "Then the rain stopped. And everyone closed their umbrellas. So did she."
  stopped: (c) => {
    const closed = c.at("closed", 1.6);
    const so = c.at("so", 2.9);
    const did = c.at("did", 3);
    const shut = (i: number) => 1 - ease(c.t, closed - 0.1 + i * 0.22, closed + 0.15 + i * 0.22);
    const rain = 1 - ease(c.t, 0.4, 1);
    if (c.t < so)
      return {
        cam: lerpCam({ x: 1080, y: G - 350, z: 1.15 }, { x: 1080, y: G - 290, z: 1.35 }, ease(c.t, 0, so)),
        sepia: true,
        set: <Lane frame={c.frame} />,
        fx: rain > 0 ? <Rain frame={c.frame} amount={rain} /> : undefined,
        actors: (
          <>
            <Held c={c} id="c" x={720} color={GREEN} open={shut(0)} o={{ s: 1.2 }} />
            <Held c={c} id="a" x={950} color={BLUE} open={shut(1)} o={{ s: 1.2 }} />
            <Held c={c} id="b" x={1180} color={YELLOW} open={shut(2)} o={{ s: 1.2 }} />
            <Held c={c} id="baker" x={1410} color="#9b5de5" open={shut(3)} o={{ s: 1.2 }} />
            <Son c={c} x={1075} o={{ s: 0.85, mood: "sad", y: G + 80, flip: Math.floor(c.t * 1.6) % 2 === 0 }} />
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1250, y: G - 430, z: 1.65 }, { x: 1250, y: G - 430, z: 1.85 }, ease(c.t, so, end(c))),
      sepia: true,
      set: <Lane frame={c.frame} />,
      actors: <Held c={c} id="rosa" x={1200} color={RED} open={1 - ease(c.t, did, did + 0.25)} o={{ mood: "sad" }} />,
    };
  },
  // "He climbed on a train to look for her. It left."
  train: (c) => {
    const on = c.at("train", 0.8);
    const left = c.at("it", 2.1);
    const go = Math.max(0, c.t - left);
    const x = interpolate(c.t, [0, on], [880, DOOR], clamp);
    const aboard = c.t >= on;
    const boy = <Son c={c} x={x} o={{ s: 0.85, y: G - 120 * ease(c.t, on - 0.35, on), mood: c.t > left ? "shock" : "sad", step: aboard ? undefined : c.frame / 7, flip: aboard && c.t < left }} />;
    return {
      cam: c.t < left ? lerpCam({ x: 1150, y: G - 440, z: 1.3 }, { x: DOOR, y: G - 330, z: 2.3 }, ease(c.t, 0, left)) : lerpCam({ x: DOOR, y: G - 330, z: 2.3 }, { x: DOOR + 250, y: G - 430, z: 1.15 }, ease(c.t, left, end(c))),
      set: <Station frame={c.frame} light="day" tx={go * go * 620} steam={go > 0 ? 1 : 0} inside={aboard ? boy : null} />,
      actors: aboard ? null : boy,
      sepia: true,
    };
  },
  // "She never closed hers again. And the town hung up the rest, so he could spot this street from any train."
  hung: (c) => {
    const and = c.at("and", 1.8);
    const so = c.at("so", 2.9);
    const spot = c.at("spot", 3.6) + 0.1;
    const order = (i: number) => Math.abs(i - R) / 14;
    const shown = (i: number) => (i === R ? 1 : ease(c.t, and + 0.2 + order(i) * 1.2, and + 0.45 + order(i) * 1.2));
    if (c.t < spot)
      return {
        cam: c.t < and ? lerpCam({ x: RX, y: G - 380, z: 1.6 }, { x: RX, y: G - 380, z: 1.7 }, ease(c.t, 0, and)) : lerpCam({ x: RX, y: G - 380, z: 1.7 }, { x: 1240, y: 900, z: 0.95 }, ease(c.t, and, so + 0.5)),
        set: street(c, "day", { shown }),
        actors: rosa(c, RX, { mood: c.t < and ? "sad" : "happy" }),
      };
    return {
      cam: lerpCam({ x: 1150, y: G - 440, z: 1.25 }, { x: 1300, y: G - 420, z: 1.45 }, ease(c.t, spot, end(c))),
      set: <Station frame={c.frame} light="day" tx={(c.t - spot - 1.2) * 1000} steam={1} />,
      actors: rosa(c, 1300, { mood: "sad" }),
    };
  },
  // "I looked up. A man stood on the platform, searching our street."
  man: (c) => {
    const a = c.at("a", 0.7);
    if (c.t < a) return { cam: lerpCam({ x: 1100, y: pipFace(c), z: 2.4 }, { x: 1100, y: pipFace(c), z: 2.8 }, ease(c.t, 0, a)), set: street(c, "eve", { red: 0 }), actors: pip(c, 1100, { mood: "shock" }) };
    return {
      cam: lerpCam({ x: 1140, y: G - 400, z: 1.2 }, { x: 1160, y: G - 300, z: 2.1 }, ease(c.t, a, end(c))),
      set: <Station frame={c.frame} light="eve" />,
      actors: (
        <>
          <Suitcase x={970} y={G} />
          <Son c={c} x={1180} o={{ mood: c.t > c.at("searching", 1.6) ? "sad" : "happy", flip: true }} />
        </>
      ),
    };
  },
  // "Blue." "Yellow." "Green." His eyes jump from umbrella to umbrella, then rest on the closed one.
  blue: (c) => look(c, BLUE),
  yellow: (c) => look(c, YELLOW),
  green: (c) =>
    c.t < 0.62
      ? look(c, GREEN)
      : { cam: lerpCam({ x: RX, y: G - 600, z: 2.1 }, { x: RX, y: G - 600, z: 2.7 }, ease(c.t, 0.62, end(c))), set: street(c, "eve", { red: 0, wind: 0.4 }), actors: null },
  // "He picked up his suitcase, and turned around."
  turn: (c) => {
    const picked = c.at("picked", 0.3);
    const turned = c.at("turned", 1.3);
    const pick = ease(c.t, picked, picked + 0.5);
    const x = interpolate(c.t, [turned, end(c)], [1180, 1340], clamp);
    return {
      cam: lerpCam({ x: 1130, y: G - 320, z: 1.9 }, { x: 1300, y: G - 340, z: 1.65 }, ease(c.t, 0, c.dur)),
      set: <Station frame={c.frame} light="eve" />,
      actors: (
        <>
          <Son c={c} x={x} o={{ mood: "sad", flip: c.t < turned, step: c.t > turned ? c.frame / 9 : undefined }} />
          <Suitcase x={c.t < turned ? 970 + 50 * pick : x + 165} y={G - 45 * pick} />
        </>
      ),
    };
  },
  // "I climbed. The umbrella was stuck. The whistle blew. I hit it with my mailbag. Click."
  climb: (c) => {
    const stuck = c.at("stuck", 1.4);
    const wh = c.at("whistle", 2) - 0.1;
    const hit = c.at("hit", 2.8);
    const click = c.at("click", 3.9);
    if (c.t >= wh && c.t < hit - 0.15)
      return {
        cam: lerpCam({ x: 1150, y: G - 560, z: 1.5 }, { x: 1200, y: G - 430, z: 1.5 }, ease(c.t, wh, hit)),
        set: <Station frame={c.frame} light="eve" steam={1} />,
        actors: (
          <>
            <Son c={c} x={1200} o={{ mood: "sad", step: c.frame / 12 }} />
            <Suitcase x={1365} y={G - 45} />
          </>
        ),
        shake: 4,
      };
    const y = G - 330 * ease(c.t, 0.1, 0.8);
    const pull = c.t > 0.8 && c.t < wh ? Math.sin(c.frame * 1.6) * 7 : 0;
    const whack = c.t > wh && c.t < click + 0.1 ? Math.max(0, Math.sin((c.t - hit + 0.1) * 10)) : 0;
    const bag = c.t > wh;
    return {
      cam: bag ? lerpCam({ x: LX + 60, y: G - 560, z: 1.9 }, { x: LX + 80, y: G - 580, z: 2.2 }, ease(c.t, hit, click)) : lerpCam({ x: LX + 50, y: G - 380, z: 1.4 }, { x: LX + 60, y: G - 570, z: 2.0 }, ease(c.t, 0, stuck)),
      set: street(c, "eve", { red: ease(c.t, click, click + 0.12), redRot: pull - whack * 14 }),
      actors: (
        <>
          <Ladder x={LX} />
          {bag ? (
            <g transform={`translate(${LX + 112} ${y - 118}) rotate(${-20 - whack * 130}) scale(0.9)`}>
              <Mailbag />
            </g>
          ) : null}
          {pip(c, LX, { s: 1.2, y, mood: "shock", step: c.t < 0.8 ? c.frame / 6 : undefined })}
        </>
      ),
      shake: whack > 0.6 ? 7 : 0,
    };
  },
  // "Red."
  red: (c) => {
    const pop = 1 + 0.22 * Math.exp(-c.t * 7) * Math.cos(c.t * 26);
    return {
      cam: { x: RX, y: RY + 75, z: 3.1 * pop },
      set: street(c, "eve", { wind: 0.5 }),
      actors: null,
      shake: c.t < 0.25 ? 9 : 0,
      warm: true,
      fx: Array.from({ length: 14 }).map((_, i) => {
        const r = 150 + Math.min(1, c.t / 0.5) * 60;
        const a = (i / 14) * 6.283;
        return <line key={i} x1={RX + Math.cos(a) * r} y1={RY + 60 + Math.sin(a) * r} x2={RX + Math.cos(a) * (r + 30)} y2={RY + 60 + Math.sin(a) * (r + 30)} stroke="#fff3c4" strokeWidth={8} strokeLinecap="round" opacity={Math.max(0, 1 - c.t / 0.9)} />;
      }),
    };
  },
  // "His suitcase fell over. He walked under it, and stood very still."
  still: (c) => {
    const he = c.at("he", 1.6) - 0.1;
    const fell = c.at("fell", 0.5);
    const stood = c.at("stood", 2.5);
    if (c.t < he) {
      const f = ease(c.t, fell, fell + 0.35);
      return {
        cam: lerpCam({ x: 1300, y: G - 310, z: 1.7 }, { x: 1300, y: G - 300, z: 1.9 }, ease(c.t, 0, he)),
        set: <Station frame={c.frame} light="eve" />,
        warm: true,
        actors: (
          <>
            <Suitcase x={1400 + 20 * f} y={G + 4 - 86 * Math.sin((f * Math.PI) / 2)} rot={90 * f} />
            <Son c={c} x={1200} o={{ mood: "shock", flip: true }} />
          </>
        ),
      };
    }
    const x = interpolate(c.t, [he, stood], [1900, RX + 10], clamp);
    return {
      cam: lerpCam({ x: RX + 130, y: G - 480, z: 1.35 }, { x: RX + 10, y: G - 410, z: 1.85 }, ease(c.t, he, end(c))),
      set: street(c, "eve", { wind: 0.5 }),
      warm: true,
      actors: (
        <>
          {pip(c, RX - 360, { mood: "shock" })}
          <Son c={c} x={x} o={{ mood: c.t > stood ? "sad" : "shock", flip: c.t < stood, step: c.t < stood ? c.frame / 9 : undefined }} />
        </>
      ),
    };
  },
  // "Rosa took his hand. "You're late," she said."
  late: (c) => {
    const hand = c.at("hand", 0.9);
    const you = c.at("youre", 1.4);
    const mx = RX + 10;
    const mid = mx + 142;
    const x = interpolate(c.t, [0, hand - 0.1], [mx + 800, mx + 285], clamp);
    return {
      cam: c.t < you - 0.1 ? lerpCam({ x: mid + 50, y: G - 400, z: 1.4 }, { x: mid, y: G - 350, z: 1.75 }, ease(c.t, 0, hand)) : lerpCam({ x: mid, y: G - 360, z: 1.8 }, { x: mid, y: G - 360, z: 2.0 }, ease(c.t, you - 0.1, end(c))),
      set: street(c, "eve", { wind: 0.5 }),
      warm: true,
      actors: (
        <>
          <Son c={c} x={mx} o={{ mood: c.t > you + 0.4 ? "happy" : c.t > hand ? "shock" : "sad" }} />
          {rosa(c, x, { flip: true, mood: "happy", step: c.t < hand - 0.1 ? c.frame / 7 : undefined, talk: c.t > you && c.t < you + 0.6 })}
        </>
      ),
      fx: [0, 1, 2].map((i) => {
        const p = Math.min(1, (c.t - you - 0.5 - i * 0.2) / 1.2);
        return p > 0 ? (
          <text key={i} x={mid + (i - 1) * 60} y={G - 420 - p * 130} fontSize={54} textAnchor="middle" opacity={1 - p}>
            ❤️
          </text>
        ) : null;
      }),
    };
  },
  // "So I don't care how sunny it gets..." (loops to the first line)
  end: (c) => ({
    cam: lerpCam({ x: RX - 110, y: G - 400, z: 1.6 }, redClose(3.4), ease(c.t, 0.7, end(c) + 0.8)),
    set: street(c, "day", { wind: 1.7 }),
    actors: pip(c, RX - 150, { mood: "smug", hold: "🌷", talk: c.t < 1.7 }),
  }),
};

export const film: Film = {
  shots,
  beats: [
    { scene: "drip", word: "click", sound: "mouseClick", volume: 0.9 },
    { scene: "quiet", word: "his", sound: "thud", volume: 0.4 },
    { scene: "clock", word: "looked", sound: "tick", volume: 0.5 },
    { scene: "clock", word: "and", sound: "swish", volume: 0.3 },
    { scene: "lost", word: "lost", sound: "swish", volume: 0.25 },
    { scene: "stopped", word: "did", sound: "mouseClick", volume: 0.7 },
    { scene: "train", word: "it", sound: "trainWhistle", volume: 0.25 },
    { scene: "hung", word: "hung", sound: "pop", volume: 0.3 },
    { scene: "hung", word: "rest", sound: "pop", volume: 0.3 },
    { scene: "climb", word: "whistle", sound: "trainWhistle", volume: 0.35 },
    { scene: "climb", word: "hit", sound: "thud", volume: 0.5 },
    { scene: "climb", word: "click", sound: "mouseClick", volume: 0.9 },
    { scene: "red", word: "red", sound: "sparkle", volume: 0.4 },
    { scene: "still", word: "fell", sound: "thud", volume: 0.45 },
  ],
};
