import React from "react";
import { interpolate, random } from "remotion";
import { Cam, Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND, Sky, Skyline } from "../sets";

// Places and props for "Quill's Shut Window": the print shop (outside and in), the square,
// the church (outside, inside, and forty years ago), and a lane of doors.
const INK = "#15121c";
const G = GROUND;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const lin = (t: number, a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], clamp);

const WX = 900; // the shop window (outside), centre
const WIN_Y = G - 590; // window centre height
const DOORX = 1500; // the shop door
const IWX = 430; // the window seen from inside

const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const quill = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "quill", x, { hat: "👒", ...o });
const joss = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "joss", x, { hat: "🎩", ...o });

// ------------------------------------------------------------ pages

const Page: React.FC<{ x: number; y: number; rot?: number; s?: number; mud?: number; hang?: boolean }> = ({ x, y, rot = 0, s = 1, mud = 0, hang }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {hang ? <line x1={0} y1={-60} x2={0} y2={-40} stroke={INK} strokeWidth={4} /> : null}
    <rect x={-42} y={-56} width={84} height={112} rx={4} fill="#ffd6e0" stroke={INK} strokeWidth={5} />
    <rect x={-28} y={-42} width={56} height={9} rx={3} fill={INK} opacity={0.8} />
    <path d="M-28,-22 h56 M-28,-8 h48 M-28,6 h56 M-28,20 h36" stroke={INK} strokeWidth={5} opacity={0.55} />
    <path d="M-10,36 q10,-14 20,0 q-10,16 -20,0 Z" fill="#e63946" opacity={0.85} />
    {mud > 0 ? <path d="M-42,10 q20,-16 36,2 q18,-18 40,0 l6,40 h-82 Z" fill="#6b4a32" opacity={0.85 * mud} /> : null}
  </g>
);

// where page i hangs inside the shop
const hangPos = (i: number) => ({ x: 960 + (i % 10) * 125, y: G - 1000 + Math.floor(i / 10) * 200 });

// A page flying out of the window at (fx, fy) and landing on the cobbles: u 0..1.
const flyPage = (i: number, u: number, fx: number, fy: number) => {
  const tx = fx - 1250 + ((i * 7) % 20) * 130 + random(`fx${i}`) * 90;
  const ty = G + 30 + (i % 4) * 55;
  const x = fx + (tx - fx) * u + Math.sin(u * 9 + i) * 70 * Math.min(1, u * 3) * (1 - u);
  const y = fy + (ty - fy) * u * u - Math.sin(u * Math.PI) * (330 + (i % 5) * 60);
  const rot = u < 1 ? u * 620 + i * 25 : ((i * 37) % 60) - 30;
  return { x, y, rot, down: u >= 1 };
};

const FlyingPages: React.FC<{ t: number; from: number; fx: number; fy: number; stagger?: number; span?: number; mud?: number }> = ({ t, from, fx, fy, stagger = 0.035, span = 1.7, mud = 0 }) => (
  <g>
    {Array.from({ length: 40 }).map((_, i) => {
      const u = lin(t, from + i * stagger, from + i * stagger + span, 0, 1);
      if (t < from + i * stagger) return null;
      const p = flyPage(i, u, fx, fy);
      return <Page key={i} x={p.x} y={p.y} rot={p.rot} s={0.85} mud={p.down ? mud : 0} />;
    })}
  </g>
);

const Snow: React.FC<{ frame: number }> = ({ frame }) => (
  <g fill="#fff" opacity={0.85}>
    {Array.from({ length: 80 }).map((_, i) => (
      <circle key={i} cx={random(`sn${i}`) * 3000 - 300 + Math.sin(frame / 22 + i) * 26} cy={((random(`so${i}`) * 1800 + frame * (3 + (i % 4))) % 1800) - 120} r={5 + (i % 4) * 2.5} />
    ))}
  </g>
);

// ------------------------------------------------------------ the print shop, outside

type FrontProps = { frame: number; open?: number; latch?: number; seen?: number; mood?: "day" | "dusk" };
const Front: React.FC<FrontProps> = ({ frame, open = 0, latch = 0, seen = 8, mood = "day" }) => {
  const w = 400 * Math.cos(open * 1.15);
  return (
    <>
      <Sky mood={mood} frame={frame} />
      <Skyline mood={mood} />
      <Cobbles mood={mood} />
      {/* the shop */}
      <polygon points={`430,${G - 860} 1100,${G - 1090} 1770,${G - 860}`} fill="#8b3a2e" stroke={INK} strokeWidth={9} />
      <rect x={470} y={G - 870} width={1260} height={870} fill="#e7b98a" stroke={INK} strokeWidth={9} />
      {Array.from({ length: 8 }).map((_, r) => Array.from({ length: 13 }).map((__, k) => <rect key={`${r}-${k}`} x={480 + k * 98 + (r % 2) * 48} y={G - 850 + r * 100} width={88} height={40} rx={4} fill={(r + k) % 3 ? "#d9a46f" : "#e7b98a"} opacity={0.5} />))}
      <rect x={640} y={G - 1010} width={920} height={110} rx={10} fill="#2b2b45" stroke={INK} strokeWidth={8} />
      <text x={1100} y={G - 928} fontSize={72} fontWeight={900} textAnchor="middle" fill="#ffd23f" fontFamily="Montserrat">
        QUILL · PRINTER
      </text>
      {/* the window: the pages behind it, then the glass */}
      <rect x={WX - 232} y={WIN_Y - 214} width={464} height={428} rx={14} fill="#7a4a2d" stroke={INK} strokeWidth={9} />
      <rect x={WX - 200} y={WIN_Y - 182} width={400} height={364} fill="#3b2a24" />
      <line x1={WX - 200} y1={WIN_Y - 140} x2={WX + 200} y2={WIN_Y - 140} stroke={INK} strokeWidth={5} />
      <line x1={WX - 200} y1={WIN_Y + 10} x2={WX + 200} y2={WIN_Y + 10} stroke={INK} strokeWidth={5} />
      {Array.from({ length: seen }).map((_, i) => {
        const row = i % 2;
        const col = Math.floor(i / 2);
        return <Page key={i} x={WX - 150 + col * 100} y={WIN_Y - 66 + row * 150} rot={Math.sin(frame / 14 + i * 1.7) * (6 + open * 20)} s={0.78} hang />;
      })}
      <rect x={WX - 200} y={WIN_Y - 182} width={w} height={364} fill="#cfe9f7" opacity={0.42} stroke={INK} strokeWidth={8} />
      <path d={`M${WX - 200 + 20},${WIN_Y - 150} l60,-12 M${WX - 200 + 30},${WIN_Y - 100} l90,-18`} stroke="#fff" strokeWidth={9} opacity={0.6} strokeLinecap="round" />
      <g transform={`translate(${WX - 200 + w - 22} ${WIN_Y + 30}) rotate(${-latch * 80})`}>
        <rect x={-6} y={-6} width={60} height={14} rx={6} fill="#ffd23f" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={0} r={13} fill="#ffd23f" stroke={INK} strokeWidth={4} />
      </g>
      <rect x={WX - 250} y={WIN_Y + 208} width={500} height={30} rx={8} fill="#a8683a" stroke={INK} strokeWidth={7} />
      {/* the door */}
      <rect x={DOORX - 112} y={G - 470} width={224} height={470} rx={10} fill="#4b6a9b" stroke={INK} strokeWidth={9} />
      <rect x={DOORX - 78} y={G - 420} width={156} height={140} rx={8} fill="#3d5885" stroke={INK} strokeWidth={5} />
      <circle cx={DOORX + 70} cy={G - 220} r={13} fill="#ffd23f" stroke={INK} strokeWidth={5} />
    </>
  );
};

// ------------------------------------------------------------ the print shop, inside

type InsideProps = { frame: number; gust?: number; open?: number; latch?: number; empty?: boolean; hot?: number };
const Inside: React.FC<InsideProps> = ({ frame, gust = 0, open = 0, latch = 0, empty, hot = 0 }) => {
  const ww = 440 * Math.cos(open * 1.15);
  return (
    <>
      <rect x={-400} y={-400} width={3200} height={G + 400} fill="#f1dfc0" />
      {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={-300 + i * 190} y={-400} width={8} height={G + 400} fill="#e2caa0" />)}
      <rect x={-400} y={G - 300} width={3200} height={300} fill="#c99a6a" stroke={INK} strokeWidth={6} />
      <rect x={-400} y={G} width={3200} height={900} fill="#8a5a3a" />
      {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={-400} y1={G + 30 + i * 90} x2={3000} y2={G + 30 + i * 90} stroke={INK} strokeWidth={4} opacity={0.2} />)}
      {/* the window */}
      <rect x={IWX - 250} y={G - 940} width={500} height={540} rx={12} fill="#7a4a2d" stroke={INK} strokeWidth={9} />
      <rect x={IWX - 220} y={G - 910} width={440} height={480} fill={open > 0 ? "#bfe6ff" : "#cfe9f7"} />
      <rect x={IWX - 220 + 440 - ww} y={G - 910} width={ww} height={480} fill="#cfe9f7" opacity={0.6} stroke={INK} strokeWidth={8} />
      <line x1={IWX - 220} y1={G - 670} x2={IWX + 220} y2={G - 670} stroke={INK} strokeWidth={6} />
      <g transform={`translate(${IWX - 220 + 440 - ww + 24} ${G - 620}) rotate(${latch * 80})`}>
        <rect x={-6} y={-6} width={64} height={15} rx={6} fill="#ffd23f" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={0} r={14} fill="#ffd23f" stroke={INK} strokeWidth={4} />
      </g>
      {/* the strings and the forty pages */}
      {[0, 1, 2, 3].map((r) => <line key={r} x1={880} y1={G - 1040 + r * 200} x2={2240} y2={G - 1040 + r * 200} stroke={INK} strokeWidth={5} />)}
      {!empty
        ? Array.from({ length: 40 }).map((_, i) => {
            const h = hangPos(i);
            const left = ((i % 10) / 10) * 0.4;
            const u = lin(gust, left, left + 0.7, 0, 1);
            if (u >= 1) return null;
            const x = h.x + (IWX - h.x) * u * u + Math.sin(frame / 10 + i) * 6;
            const y = h.y + (G - 650 - h.y) * u;
            return <Page key={i} x={x} y={y} rot={Math.sin(frame / 13 + i) * 5 + gust * (30 + (i % 7) * 20) * Math.sin(frame / 3 + i)} s={0.9} hang={u < 0.05} />;
          })
        : null}
      {/* the press */}
      <g transform={`translate(1720 ${G})`}>
        <rect x={-210} y={-330} width={420} height={330} rx={14} fill="#3a3f4f" stroke={INK} strokeWidth={9} />
        <rect x={-170} y={-420} width={340} height={110} rx={10} fill="#565d70" stroke={INK} strokeWidth={8} />
        <circle cx={210} cy={-200} r={80} fill="#9aa3b5" stroke={INK} strokeWidth={9} />
        <path d={`M210,-200 m-70,0 h140 M210,-200 m0,-70 v140`} stroke={INK} strokeWidth={9} transform={`rotate(${frame * 2} 210 -200)`} />
        <rect x={-150} y={-250} width={200} height={30} rx={6} fill="#ffd6e0" stroke={INK} strokeWidth={5} />
      </g>
      {/* a table with ink */}
      <rect x={1000} y={G - 250} width={420} height={36} rx={8} fill="#a8683a" stroke={INK} strokeWidth={7} />
      {[1030, 1380].map((x) => <rect key={x} x={x - 16} y={G - 214} width={32} height={214} fill="#8a4b2f" stroke={INK} strokeWidth={6} />)}
      <rect x={1080} y={G - 330} width={50} height={80} rx={8} fill="#2b2b45" stroke={INK} strokeWidth={5} />
      <rect x={1180} y={G - 306} width={50} height={56} rx={8} fill="#e63946" stroke={INK} strokeWidth={5} />
      {hot > 0 ? <rect x={-400} y={-400} width={3200} height={2600} fill="#ff7a3c" opacity={0.18 * hot} /> : null}
    </>
  );
};

// ------------------------------------------------------------ the church

type ChurchProps = { frame: number; time?: number; door?: number; mood?: "day" | "dusk"; glow?: number };
const Church: React.FC<ChurchProps> = ({ frame, time = 6, door = 0, mood = "dusk", glow = 1 }) => {
  const hourA = ((time % 12) / 12) * 360;
  const minA = (time % 1) * 360;
  const dw = 140 * Math.cos(door * 1.3);
  return (
    <>
      <Sky mood={mood} frame={frame} />
      <Cobbles mood={mood} />
      <rect x={-400} y={G - 40} width={3200} height={90} fill={mood === "dusk" ? "#7a6a86" : "#d8d0c2"} opacity={0.6} />
      {/* nave */}
      <rect x={560} y={G - 760} width={1280} height={760} fill="#d9cdbb" stroke={INK} strokeWidth={9} />
      <polygon points={`520,${G - 760} 1200,${G - 1010} 1880,${G - 760}`} fill="#6a4b7a" stroke={INK} strokeWidth={9} />
      {[760, 1640].map((x) => (
        <g key={x}>
          <path d={`M${x - 70},${G - 330} v-230 a70,70 0 0 1 140,0 v230 Z`} fill="#ffc86b" stroke={INK} strokeWidth={8} opacity={0.55 + 0.45 * glow} />
          <path d={`M${x},${G - 640} v310 M${x - 70},${G - 470} h140`} stroke={INK} strokeWidth={6} />
        </g>
      ))}
      {/* tower with the clock */}
      <rect x={1020} y={G - 1480} width={360} height={720} fill="#c9bba5" stroke={INK} strokeWidth={9} />
      <polygon points={`990,${G - 1480} 1200,${G - 1720} 1410,${G - 1480}`} fill="#6a4b7a" stroke={INK} strokeWidth={9} />
      <circle cx={1200} cy={G - 1290} r={118} fill="#fff8e7" stroke={INK} strokeWidth={9} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={1200 + Math.sin((i * Math.PI) / 6) * 98} y1={G - 1290 - Math.cos((i * Math.PI) / 6) * 98} x2={1200 + Math.sin((i * Math.PI) / 6) * 112} y2={G - 1290 - Math.cos((i * Math.PI) / 6) * 112} stroke={INK} strokeWidth={i % 3 ? 4 : 8} />)}
      <line x1={1200} y1={G - 1290} x2={1200 + Math.sin((hourA * Math.PI) / 180) * 60} y2={G - 1290 - Math.cos((hourA * Math.PI) / 180) * 60} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <line x1={1200} y1={G - 1290} x2={1200 + Math.sin((minA * Math.PI) / 180) * 92} y2={G - 1290 - Math.cos((minA * Math.PI) / 180) * 92} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d={`M1130,${G - 1100} a40,60 0 0 1 80,0 v-0 h-80 Z`} fill={INK} opacity={0.5} />
      {/* steps and doors */}
      <rect x={950} y={G - 40} width={500} height={44} fill="#e2dccf" stroke={INK} strokeWidth={7} />
      <rect x={1010} y={G - 500} width={380} height={470} rx={20} fill="#5b3a29" stroke={INK} strokeWidth={9} />
      <rect x={1050} y={G - 470} width={300} height={430} fill="#ffc86b" opacity={door > 0 ? 0.4 + 0.6 * door : 0} />
      <rect x={1050} y={G - 470} width={dw} height={430} fill="#8a5a3a" stroke={INK} strokeWidth={8} />
      <rect x={1350 - dw} y={G - 470} width={dw} height={430} fill="#8a5a3a" stroke={INK} strokeWidth={8} />
      {door <= 0 ? <path d={`M1200,${G - 470} v430`} stroke={INK} strokeWidth={6} /> : null}
    </>
  );
};

const Crowd: React.FC<{ rows: number; per: number; x0: number; y0: number; gap: number; seatH: number; full: number; frame: number }> = ({ rows, per, x0, y0, gap, seatH, full, frame }) => {
  const colors = ["#ff922b", "#9775fa", "#f783ac", "#4dabf7", "#ffd43b", "#69db7c", "#ff6b6b", "#38d9a9", "#b197fc"];
  return (
    <g>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: per }).map((__, k) => {
          const n = r * per + k;
          if (n / (rows * per) > full) return null;
          const x = x0 + k * gap + (r % 2) * 30;
          const y = y0 + r * seatH;
          const col = colors[(n * 5) % colors.length];
          return (
            <g key={n} transform={`translate(${x} ${y + Math.sin(frame / 9 + n) * 3})`}>
              <ellipse cx={0} cy={0} rx={50} ry={64} fill={col} stroke={INK} strokeWidth={5} />
              <circle cx={-16} cy={-14} r={5} fill={INK} />
              <circle cx={16} cy={-14} r={5} fill={INK} />
              <path d="M-14,10 q14,12 28,0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            </g>
          );
        }),
      )}
    </g>
  );
};

type NaveProps = { frame: number; full?: number; candles?: number };
const Nave: React.FC<NaveProps> = ({ frame, full = 0, candles = 1 }) => (
  <>
    <rect x={-400} y={-400} width={3200} height={G + 400} fill="#e9ddc6" />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-200 + i * 330} y={-400} width={10} height={G + 400} fill="#d6c7a8" />)}
    {[330, 1200, 2070].map((x) => (
      <g key={x}>
        <path d={`M${x - 110},${G - 470} v-420 a110,110 0 0 1 220,0 v420 Z`} fill="#8ecae6" stroke={INK} strokeWidth={9} />
        <path d={`M${x},${G - 1000} v530 M${x - 110},${G - 700} h220`} stroke={INK} strokeWidth={7} />
        <path d={`M${x - 80},${G - 520} h160 v40 h-160 Z`} fill="#e63946" opacity={0.7} />
      </g>
    ))}
    <rect x={-400} y={G} width={3200} height={900} fill="#9a6b45" />
    <rect x={1050} y={G} width={300} height={900} fill="#b03a48" opacity={0.85} />
    {/* altar */}
    <rect x={900} y={G - 360} width={600} height={360} rx={8} fill="#f6efe0" stroke={INK} strokeWidth={8} />
    <rect x={860} y={G - 400} width={680} height={50} rx={8} fill="#ffd23f" stroke={INK} strokeWidth={7} />
    {[960, 1440].map((x) => (
      <g key={x}>
        <rect x={x - 14} y={G - 560} width={28} height={160} fill="#fff8e7" stroke={INK} strokeWidth={5} />
        <ellipse cx={x} cy={G - 590 + Math.sin(frame / 4 + x) * 3} rx={14} ry={26} fill="#ffb02e" opacity={candles} />
      </g>
    ))}
    {/* the pews, two blocks either side of the aisle */}
    {[0, 1].map((side) =>
      [0, 1, 2].map((r) => (
        <rect key={`${side}${r}`} x={side ? 1400 : 130} y={G + 60 + r * 120} width={880} height={36} rx={8} fill="#6b4529" stroke={INK} strokeWidth={6} />
      )),
    )}
    {full > 0 ? (
      <>
        <Crowd rows={3} per={7} x0={190} y0={G + 40} gap={125} seatH={120} full={full} frame={frame} />
        <Crowd rows={3} per={7} x0={1460} y0={G + 40} gap={125} seatH={120} full={full} frame={frame} />
      </>
    ) : null}
  </>
);

// ------------------------------------------------------------ a lane of doors

const DOOR_COLORS = ["#d62839", "#2a9d8f", "#f4a261", "#4ea8de", "#9b5de5", "#8ac926", "#ff7f50", "#e9c46a"];
const Lane: React.FC<{ frame: number; open?: (i: number) => number }> = ({ frame, open = () => 0 }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Cobbles mood="day" />
    {Array.from({ length: 9 }).map((_, i) => {
      const x = 200 + i * 340;
      const o = open(i);
      return (
        <g key={i}>
          <rect x={x - 150} y={G - 760 + (i % 3) * 40} width={300} height={760 - (i % 3) * 40} fill={["#e7b98a", "#cfd8e8", "#f2d8a7"][i % 3]} stroke={INK} strokeWidth={8} />
          <polygon points={`${x - 170},${G - 760 + (i % 3) * 40} ${x},${G - 880 + (i % 3) * 40} ${x + 170},${G - 760 + (i % 3) * 40}`} fill="#b5483a" stroke={INK} strokeWidth={8} />
          <rect x={x - 90} y={G - 420} width={180} height={420} fill={o > 0 ? "#ffd27a" : DOOR_COLORS[i % 8]} stroke={INK} strokeWidth={8} />
          {o > 0 ? <rect x={x - 90} y={G - 420} width={180 * Math.cos(o * 1.2) * 0.35} height={420} fill={DOOR_COLORS[i % 8]} stroke={INK} strokeWidth={6} /> : null}
          <rect x={x - 70} y={G - 640} width={140} height={110} fill="#fff6d9" stroke={INK} strokeWidth={6} />
          <text x={x} y={G - 450} fontSize={54} fontWeight={900} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke" fontFamily="Montserrat">
            {i * 4 + 3}
          </text>
        </g>
      );
    })}
  </>
);

// ------------------------------------------------------------ the shots

const winClose = (z: number, dy = 0): Cam => ({ x: WX, y: WIN_Y + dy, z });

const shots: Film["shots"] = {
  // "Nobody here may open Quill's window. Yesterday, I opened it."
  rule: (c) => {
    const yes = c.at("yesterday", 2.9);
    if (c.t < yes)
      return {
        cam: lerpCam(winClose(3.4), { x: 1100, y: G - 620, z: 0.98 }, ease(c.t, 0.4, yes - 0.1)),
        set: <Front frame={c.frame} />,
        actors: pip(c, 1780, { flip: true, mood: "happy", hold: "✉️" }),
      };
    return {
      cam: lerpCam({ x: 1560, y: pipFace(c), z: 2.5 }, { x: 1560, y: pipFace(c), z: 3.1 }, ease(c.t, yes, end(c))),
      set: <Front frame={c.frame} />,
      actors: pip(c, 1560, { mood: "sad", flip: true, talk: c.t < c.dur }),
    };
  },
  // "Forty wet pages hang behind it. Always shut."
  pages: (c) => {
    const always = c.at("always", 2.4) - 0.1;
    if (c.t < always)
      return {
        cam: lerpCam(winClose(2.2, -30), winClose(2.9, -30), ease(c.t, 0, always)),
        set: <Front frame={c.frame} />,
        actors: null,
        fx: <Snow frame={c.frame} />,
      };
    return {
      cam: lerpCam({ x: WX + 160, y: WIN_Y + 30, z: 3.4 }, { x: WX + 160, y: WIN_Y + 30, z: 4.0 }, ease(c.t, always, end(c))),
      set: <Front frame={c.frame} />,
      actors: null,
    };
  },
  // "I'm Pip, the mailman. I asked why. Quill said, "Knock twice, Pip. Then wait."" + Yap! Yap! YAP!
  pip: (c) => {
    const asked = c.at("asked", 1.6);
    const quillSays = c.at("said", 2.6) - 0.1;
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 1130, y: pipFace(c), z: 3 }, { x: 1130, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <Front frame={c.frame} />,
        actors: pip(c, 1130, { mood: "happy", talk: true }),
        shake: 5,
      };
    if (c.t < asked)
      return {
        cam: lerpCam({ x: 1130, y: G - 330, z: 1.9 }, { x: 1130, y: G - 320, z: 2.3 }, ease(c.t, 0, asked)),
        set: <Front frame={c.frame} />,
        actors: pip(c, 1130, { mood: "smug", talk: true }),
      };
    if (c.t < quillSays)
      return {
        cam: lerpCam({ x: 1300, y: G - 300, z: 1.5 }, { x: 1300, y: G - 300, z: 1.7 }, ease(c.t, asked, quillSays)),
        set: <Front frame={c.frame} />,
        actors: (
          <>
            {pip(c, 1130, { mood: "happy", talk: true })}
            {quill(c, 1500, { flip: true, mood: "angry" })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1500, y: pipFace(c), z: 2.5 }, { x: 1500, y: pipFace(c), z: 2.9 }, ease(c.t, quillSays, end(c))),
      set: <Front frame={c.frame} />,
      actors: quill(c, 1500, { flip: true, mood: "smug", talk: true }),
    };
  },
  // "I never wait. It was hot. So I lifted the latch. Whoosh."
  latch: (c) => {
    const hot = c.at("hot", 1.5);
    const lift = c.at("lifted", 3.0);
    const whoosh = c.at("whoosh", 4.1);
    if (c.t < hot - 0.05)
      return {
        cam: lerpCam({ x: 1400, y: G - 420, z: 1.5 }, { x: 1300, y: G - 420, z: 1.8 }, ease(c.t, 0, hot)),
        set: <Inside frame={c.frame} hot={ease(c.t, 0.5, hot)} />,
        actors: pip(c, 1300, { mood: "smug", talk: true }),
      };
    if (c.t < lift - 0.15)
      return {
        cam: lerpCam({ x: 1000, y: G - 480, z: 1.6 }, { x: 760, y: G - 520, z: 1.9 }, ease(c.t, hot, lift)),
        set: <Inside frame={c.frame} hot={1} />,
        actors: pip(c, 1100 - 280 * ease(c.t, hot, lift - 0.2), { flip: true, mood: "sad", step: c.frame / 7 }),
      };
    const lat = ease(c.t, lift - 0.15, lift + 0.25);
    const g = ease(c.t, whoosh - 0.15, whoosh + 1.2);
    const op = ease(c.t, lift + 0.15, whoosh);
    return {
      cam: lerpCam({ x: 640, y: G - 560, z: 2.1 }, { x: 760, y: G - 600, z: 1.4 }, ease(c.t, lift - 0.15, end(c))),
      set: <Inside frame={c.frame} hot={1 - g} latch={lat} open={op} gust={g} />,
      actors: pip(c, 790, { flip: true, mood: c.t > whoosh ? "shock" : "smug" }),
      shake: c.t > whoosh && c.t < whoosh + 0.4 ? 8 : 0,
    };
  },
  // "Forty pages flew into the square. Quill went white."
  wind: (c) => {
    const went = c.at("went", 2.7) - 0.1;
    if (c.t < went)
      return {
        cam: lerpCam({ x: 1000, y: G - 520, z: 0.95 }, { x: 800, y: G - 440, z: 1.2 }, ease(c.t, 0, went)),
        set: <Front frame={c.frame} open={1} seen={0} />,
        actors: (
          <>
            <FlyingPages t={c.t} from={0.05} fx={WX} fy={WIN_Y} />
            {pip(c, 1750, { flip: true, mood: "shock" })}
          </>
        ),
        shake: c.t < 0.6 ? 4 : 0,
      };
    return {
      cam: lerpCam({ x: 1500, y: pipFace(c), z: 2.4 }, { x: 1500, y: pipFace(c), z: 3.0 }, ease(c.t, went, end(c))),
      set: <Front frame={c.frame} open={1} seen={0} />,
      actors: quill(c, 1500, { flip: true, mood: "shock" }),
      fx: <rect x={-400} y={-400} width={3200} height={2800} fill="#fff" opacity={0.12} />,
    };
  },
  // ""My wedding sheets," she whispered. "Last paper in Yapton. Church at six.""
  six: (c) => {
    const last = c.at("last", 2.3) - 0.1;
    const church = c.at("church", 4.1) - 0.1;
    if (c.t < last)
      return {
        cam: lerpCam({ x: 1500, y: pipFace(c), z: 2.4 }, { x: 1500, y: pipFace(c), z: 3.0 }, ease(c.t, 0, last)),
        set: <Front frame={c.frame} open={1} seen={0} />,
        actors: quill(c, 1500, { flip: true, mood: "sad", talk: true }),
      };
    if (c.t < church)
      return {
        cam: lerpCam({ x: 1000, y: G + 30, z: 2.2 }, { x: 1000, y: G + 10, z: 2.7 }, ease(c.t, last, church)),
        set: <Front frame={c.frame} open={1} seen={0} />,
        actors: (
          <>
            {[760, 900, 1040, 1160, 1280].map((x, i) => <Page key={i} x={x} y={G - 40 + (i % 2) * 18} rot={(i * 47) % 90 - 40} s={1.1} mud={0.9} />)}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1200, y: G - 1200, z: 1.7 }, { x: 1200, y: G - 1270, z: 2.4 }, ease(c.t, church, end(c))),
      set: <Church frame={c.frame} time={5 + (c.t - church) * 0.02} mood="day" glow={0} />,
      actors: null,
    };
  },
  // "Forty years ago, the wind took her first ones."
  past: (c) => {
    const took = c.at("took", 2.4) - 0.2;
    return {
      cam: lerpCam({ x: 780, y: G - 560, z: 1.3 }, { x: 800, y: G - 560, z: 1.5 }, ease(c.t, 0, end(c))),
      sepia: true,
      set: <Inside frame={c.frame} open={ease(c.t, 0.2, 0.9)} gust={ease(c.t, took, took + 1.4)} latch={ease(c.t, 0.1, 0.5)} />,
      actors: quill(c, 960, { s: 1.2, flip: true, mood: c.t > took ? "shock" : "happy", hat: undefined }),
    };
  },
  // "At six, the church was empty. Except Joss."
  empty: (c) => {
    const j = c.at("joss", 2.4) - 0.1;
    if (c.t < j)
      return {
        cam: lerpCam({ x: 1200, y: G - 400, z: 0.95 }, { x: 1200, y: G - 420, z: 1.25 }, ease(c.t, 0, j)),
        sepia: true,
        set: <Nave frame={c.frame} candles={0.7} />,
        actors: joss(c, 1200, { s: 1.0, mood: "sad", flip: false }),
      };
    return {
      cam: lerpCam({ x: 1200, y: pipFace(c, 1.4) - 60, z: 2.2 }, { x: 1200, y: pipFace(c, 1.4) - 60, z: 2.8 }, ease(c.t, j, end(c))),
      sepia: true,
      set: <Nave frame={c.frame} candles={0.7} />,
      actors: joss(c, 1200, { s: 1.4, mood: "sad" }),
    };
  },
  // "I chased pages with my cap. I caught three. Mud."
  try: (c) => {
    const three = c.at("three", 2.9) - 0.2;
    const mud = c.at("mud", 4.3) - 0.15;
    if (c.t < three)
      return {
        cam: lerpCam({ x: 900, y: G - 380, z: 1.2 }, { x: 1300, y: G - 380, z: 1.3 }, ease(c.t, 0, three)),
        set: <Front frame={c.frame} open={1} seen={0} />,
        actors: (
          <>
            {Array.from({ length: 14 }).map((_, i) => {
              const p = flyPage(i + 3, 1, WX, WIN_Y);
              return <Page key={i} x={p.x + Math.sin(c.frame / 5 + i) * 40} y={p.y + Math.cos(c.frame / 6 + i) * 20 - 30} rot={p.rot + c.frame * 4} s={0.85} />;
            })}
            {pip(c, 700 + 600 * ease(c.t, 0, three), { mood: "angry", step: c.frame / 5, hat: undefined, hold: "🧢" })}
          </>
        ),
      };
    if (c.t < mud)
      return {
        cam: lerpCam({ x: 1250, y: pipFace(c), z: 2.3 }, { x: 1250, y: pipFace(c), z: 2.7 }, ease(c.t, three, mud)),
        set: <Front frame={c.frame} open={1} seen={0} />,
        actors: (
          <>
            {pip(c, 1250, { mood: "sad", hat: undefined, hold: "🧢" })}
            {[0, 1, 2].map((i) => <Page key={i} x={1150 + i * 40} y={G - 330 - i * 14} rot={-14 + i * 14} s={0.8} mud={0.4} />)}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1200, y: G - 40, z: 2.6 }, { x: 1200, y: G - 40, z: 3.1 }, ease(c.t, mud, end(c))),
      set: <Front frame={c.frame} open={1} seen={0} />,
      actors: (
        <>
          {[0, 1, 2].map((i) => <Page key={i} x={1060 + i * 90} y={G - 40 + (i % 2) * 20} rot={-24 + i * 24} s={1.2} mud={0.95} />)}
        </>
      ),
    };
  },
  // "So I ran. Door to door. "Quill's wedding. Six. The church.""
  run: (c) => {
    const door = c.at("door", 1.5);
    const quills = c.at("quill's", 3.0) - 0.15;
    if (c.t < door)
      return {
        cam: lerpCam({ x: 600, y: G - 400, z: 1.5 }, { x: 900, y: G - 400, z: 1.5 }, ease(c.t, 0, door)),
        set: <Lane frame={c.frame} />,
        actors: pip(c, 340 + 560 * ease(c.t, 0, door), { mood: "angry", step: c.frame / 5 }),
        shake: 2,
      };
    const kn = c.t > quills ? 1 : 0;
    return {
      cam: lerpCam({ x: 1000, y: G - 330, z: 1.6 }, { x: 1040, y: G - 340, z: 1.9 }, ease(c.t, door, end(c))),
      set: <Lane frame={c.frame} open={(i) => (i === 3 ? ease(c.t, quills, quills + 0.3) : 0)} />,
      actors: (
        <>
          {who(c, "baker", 1220, { flip: true, mood: kn ? "shock" : "smug", hat: "chefhat", s: 1.4 })}
          {pip(c, 960, { mood: "happy", talk: c.t > quills })}
        </>
      ),
    };
  },
  // "Forty doors. I yapped at every one."
  doors: (c) => {
    const yapped = c.at("yapped", 1.8) - 0.1;
    const u = ease(c.t, 0.1, end(c) - 0.2);
    const px = 260 + 2000 * u;
    const n = Math.max(1, Math.min(40, Math.ceil(u * 40)));
    return {
      cam: lerpCam({ x: 700, y: G - 360, z: 1.5 }, { x: 1900, y: G - 360, z: 1.5 }, u),
      set: <Lane frame={c.frame} open={(i) => (200 + i * 340 < px - 80 ? 1 : 0)} />,
      actors: (
        <>
          {pip(c, px, { mood: "happy", step: c.frame / 4, talk: true })}
          <text x={px - 40} y={G - 700} fontSize={160} fontWeight={900} textAnchor="middle" fill="#ffd23f" stroke={INK} strokeWidth={9} paintOrder="stroke" fontFamily="Montserrat">
            {c.t > yapped - 1.2 ? n : 1}
          </text>
        </>
      ),
      shake: 3,
    };
  },
  // "At six, Quill stood at the church door. "Knock twice," I said. "Then wait.""
  door: (c) => {
    const knock = c.at("knock", 2.6) - 0.15;
    if (c.t < knock)
      return {
        cam: lerpCam({ x: 1200, y: G - 760, z: 1.0 }, { x: 1200, y: G - 520, z: 1.5 }, ease(c.t, 0, knock)),
        set: <Church frame={c.frame} time={6} />,
        actors: (
          <>
            {quill(c, 1210, { mood: "sad" })}
            {pip(c, 1010, { mood: "happy", hat: "🧢" })}
          </>
        ),
      };
    return {
      cam: lerpCam({ x: 1100, y: pipFace(c) - 30, z: 2.0 }, { x: 1120, y: pipFace(c) - 30, z: 2.4 }, ease(c.t, knock, end(c))),
      set: <Church frame={c.frame} time={6} />,
      actors: (
        <>
          {quill(c, 1220, { mood: "sad", flip: true })}
          {pip(c, 1000, { mood: "smug", talk: c.t < c.dur })}
        </>
      ),
    };
  },
  // "She knocked. Twice. The doors opened. Every pew was full."
  full: (c) => {
    const k1 = c.at("knocked", 0.7);
    const k2 = c.at("twice", 1.5);
    const doors = c.at("doors", 2.4);
    const every = c.at("every", 3.4) - 0.1;
    if (c.t < every)
      return {
        cam: lerpCam({ x: 1180, y: G - 380, z: 1.5 }, { x: 1180, y: G - 380, z: 1.9 }, ease(c.t, 0, every)),
        set: <Church frame={c.frame} time={6} door={ease(c.t, doors, doors + 0.7)} />,
        actors: (
          <>
            {quill(c, 1190, { mood: "sad", flip: true })}
            {[k1, k2].map((k, i) => (c.t > k && c.t < k + 0.4 ? <circle key={i} cx={1050} cy={G - 250} r={20 + 70 * (c.t - k)} fill="none" stroke="#fff" strokeWidth={8} opacity={1 - (c.t - k) * 2.2} /> : null))}
          </>
        ),
        shake: (c.t > k1 && c.t < k1 + 0.15) || (c.t > k2 && c.t < k2 + 0.15) ? 5 : 0,
      };
    return {
      cam: lerpCam({ x: 1200, y: G - 150, z: 1.0 }, { x: 1200, y: G - 250, z: 1.3 }, ease(c.t, every, end(c))),
      set: <Nave frame={c.frame} full={ease(c.t, every, every + 1.2)} />,
      actors: joss(c, 1200, { s: 1.0, mood: "happy", flip: true }),
      warm: true,
    };
  },
  // ""Mind the window," said Joss."
  joss: (c) => ({
    cam: lerpCam({ x: 1200, y: pipFace(c, 1.3) - 20, z: 2.2 }, { x: 1200, y: pipFace(c, 1.3) - 20, z: 2.8 }, ease(c.t, 0, end(c))),
    set: <Nave frame={c.frame} full={1} />,
    actors: joss(c, 1200, { s: 1.4, mood: "smug", talk: c.t < c.dur }),
    warm: true,
  }),
  // "So don't ever ask me to open that window..." (loops to the first line)
  end: (c) => ({
    cam: lerpCam({ x: 1200, y: G - 620, z: 1.05 }, winClose(3.4), ease(c.t, 0.9, end(c) + 0.8)),
    set: <Front frame={c.frame} />,
    actors: pip(c, 1780, { flip: true, mood: "smug", hold: "✉️", talk: c.t < 1.8 }),
  }),
};

export const film: Film = {
  shots,
  beats: [
    { scene: "pages", word: "forty", sound: "tick", volume: 0.4 },
    { scene: "pip", word: "twice", sound: "mouseClick", volume: 0.5 },
    { scene: "latch", word: "lifted", sound: "mouseClick", volume: 0.7 },
    { scene: "latch", word: "whoosh", sound: "whoosh", volume: 0.8 },
    { scene: "wind", word: "pages", sound: "swish", volume: 0.5 },
    { scene: "six", word: "six", sound: "tick", volume: 0.4 },
    { scene: "past", word: "took", sound: "whoosh", volume: 0.5 },
    { scene: "try", word: "mud", sound: "thud", volume: 0.7 },
    { scene: "run", word: "quill's", sound: "mouseClick", volume: 0.6 },
    { scene: "doors", word: "forty", sound: "pop", volume: 0.4 },
    { scene: "full", word: "knocked", sound: "mouseClick", volume: 0.8 },
    { scene: "full", word: "twice", sound: "mouseClick", volume: 0.8 },
    { scene: "full", word: "doors", sound: "ding", volume: 0.6 },
  ],
};
