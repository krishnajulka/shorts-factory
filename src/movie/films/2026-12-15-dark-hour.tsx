import React from "react";
import { interpolate, random } from "remotion";
import { Ctx, Film, TAIL, WhoOptions, ease, lerpCam, pipFace, who } from "../kit";
import { Cobbles, GROUND } from "../sets";

// "The Street of Black Hats": Moon Street goes dark at nine for a comet, and Pip switches on a light.
const INK = "#15121c";
const G = GROUND;
const clampO = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const end = (c: Ctx) => c.dur + TAIL;
const lin = (t: number, a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], clampO);

// ------------------------------------------------------------------ the night sky
const STARS = Array.from({ length: 260 }).map((_, i) => ({
  x: random(`dsx${i}`) * 3800 - 700,
  y: -1500 + random(`dsy${i}`) * (G + 1250),
  r: 2.2 + random(`dsr${i}`) * 3.6,
  ph: random(`dsp${i}`) * 6.28,
}));

const Sky: React.FC<{ frame: number; wash?: number; wx?: number; wy?: number; stars?: number }> = ({ frame, wash = 0, wx = 0, wy = 0, stars = 1 }) => (
  <g>
    <defs>
      <linearGradient id="dh-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#03061f" />
        <stop offset="0.6" stopColor="#0f1952" />
        <stop offset="1" stopColor="#2e3a8c" />
      </linearGradient>
      <radialGradient id="dh-wash">
        <stop offset="0" stopColor="#fff2b8" stopOpacity={0.9} />
        <stop offset="0.45" stopColor="#dcd9ff" stopOpacity={0.45} />
        <stop offset="1" stopColor="#b0b8ff" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-1600} y={-2600} width={6400} height={G + 2800} fill="url(#dh-sky)" />
    {STARS.map((s, i) => {
      const d = Math.hypot(s.x - wx, s.y - wy);
      const vis = Math.max(0, Math.min(1, 1 - wash * (1.3 - d / 1500)));
      const o = (0.55 + 0.45 * Math.sin(frame / 14 + s.ph)) * vis * stars;
      return o < 0.03 ? null : <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fffbe8" opacity={o} />;
    })}
    {wash > 0 ? <circle cx={wx} cy={wy} r={1500} fill="url(#dh-wash)" opacity={wash} /> : null}
  </g>
);

// ------------------------------------------------------------------ Moon Street
const HOUSE = ["#3b4590", "#443f8c", "#36508f", "#4a4290", "#38468a", "#40408c"];
const LAMPS = [300, 760, 1220, 1680, 2140];

const HatLamp: React.FC<{ x: number; frame: number; hat?: number }> = ({ x, frame, hat = 1 }) => {
  const sway = Math.sin(frame / 16 + x) * 2.4;
  return (
    <g>
      <rect x={x - 12} y={G - 600} width={24} height={600} fill="#2d2a3a" stroke={INK} strokeWidth={4} />
      <rect x={x - 46} y={G - 690} width={92} height={100} rx={12} fill="#3b3f66" stroke={INK} strokeWidth={6} />
      {hat > 0 ? (
        <g transform={`translate(${x} ${G - 690 - (1 - hat) * 460}) rotate(${sway} 0 100)`} opacity={Math.min(1, hat * 4)}>
          <path d="M-82,104 L-82,10 C-82,-74 -42,-106 0,-106 C42,-106 82,-74 82,10 L82,104 Z" fill="#383852" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-74,-20 Q0,-42 74,-20 M-80,14 Q0,-8 80,14 M-80,46 Q0,24 80,46" fill="none" stroke="#8284b4" strokeWidth={4} />
          <path d="M-30,-98 L-34,6 M0,-104 L0,8 M30,-98 L34,6 M-58,-70 L-62,6 M58,-70 L62,6" fill="none" stroke="#8284b4" strokeWidth={3} opacity={0.7} />
          <rect x={-90} y={72} width={180} height={34} rx={10} fill="#2a2a40" stroke={INK} strokeWidth={6} />
          {[-60, -30, 0, 30, 60].map((k) => <line key={k} x1={k} y1={78} x2={k} y2={100} stroke="#8284b4" strokeWidth={3} />)}
          <circle cx={0} cy={-114 + Math.sin(frame / 9 + x) * 3} r={24} fill="#a2a3c8" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
    </g>
  );
};

const Moth: React.FC<{ frame: number; x: number; y: number }> = ({ frame, x, y }) => {
  const mx = x + Math.cos(frame / 5) * 92;
  const my = y + Math.sin(frame / 7) * 44;
  const flap = 0.35 + 0.65 * Math.abs(Math.sin(frame * 1.1));
  return (
    <g transform={`translate(${mx} ${my})`}>
      <ellipse cx={-14} cy={-4} rx={16} ry={10 * flap} fill="#efe6cf" stroke={INK} strokeWidth={3} transform="rotate(-20 -14 -4)" />
      <ellipse cx={14} cy={-4} rx={16} ry={10 * flap} fill="#efe6cf" stroke={INK} strokeWidth={3} transform="rotate(20 14 -4)" />
      <ellipse cx={0} cy={2} rx={5} ry={12} fill="#6b5a48" stroke={INK} strokeWidth={3} />
    </g>
  );
};

type StreetOpts = { wash?: number; wx?: number; wy?: number; peel?: number; lamps?: number[]; hat?: (x: number) => number; moth?: boolean; stars?: number };
const NightStreet: React.FC<StreetOpts & { frame: number }> = ({ frame, wash = 0, wx = 1830, wy = G - 450, peel = 0, lamps = LAMPS, hat, moth, stars = 1 }) => (
  <>
    <Sky frame={frame} wash={wash} wx={wx} wy={wy} stars={stars} />
    <path d={`M-600,${G - 640} Q300,${G - 980} 1000,${G - 760} T2400,${G - 820} T3200,${G - 640} V${G} H-600 Z`} fill="#0a1040" />
    <Cobbles mood="dusk" />
    {HOUSE.map((w, k) => {
      const x = -60 + k * 420;
      const h = 1010 + (k % 3) * 70;
      return (
        <g key={k}>
          <polygon points={`${x - 14},${G - h} ${x + 210},${G - h - 170} ${x + 434},${G - h}`} fill="#4a2f6a" stroke={INK} strokeWidth={8} />
          <rect x={x} y={G - h} width={420} height={h - 20} fill={w} stroke={INK} strokeWidth={8} />
          <path d={`M${x - 14},${G - h} L${x + 210},${G - h - 170} L${x + 434},${G - h}`} fill="none" stroke="#8b78c8" strokeWidth={4} />
          {[0, 1, 2].map((r) =>
            [0, 1].map((cc) => {
              if (r === 2 && cc === 0) return null;
              const wx0 = x + 65 + cc * 180;
              const wy0 = G - 930 + r * 290;
              const open = Math.max(0, Math.min(1, peel * 1.4 - random(`pl${k}${r}${cc}`) * 0.4));
              return (
                <g key={`${r}${cc}`}>
                  <rect x={wx0 - 10} y={wy0 - 10} width={130} height={160} rx={8} fill="#59629e" stroke={INK} strokeWidth={6} />
                  <rect x={wx0} y={wy0} width={110} height={140} fill="#07091c" />
                  {open > 0.35 ? (
                    <g>
                      <rect x={wx0} y={wy0} width={110} height={140} fill="#2b2650" />
                      <ellipse cx={wx0 + 36} cy={wy0 + 56} rx={15} ry={21} fill="#fff" stroke={INK} strokeWidth={3} />
                      <ellipse cx={wx0 + 76} cy={wy0 + 56} rx={15} ry={21} fill="#fff" stroke={INK} strokeWidth={3} />
                      <circle cx={wx0 + 42} cy={wy0 + 60} r={7} fill={INK} />
                      <circle cx={wx0 + 82} cy={wy0 + 60} r={7} fill={INK} />
                    </g>
                  ) : null}
                  <path d={`M${wx0},${wy0} h110 v${140 * (1 - open)} h-110 Z`} fill="#05071a" stroke="#05071a" />
                  {open < 1 ? (
                    <g fill="#9aa1d6" opacity={0.85}>
                      {[[0, 0], [88, 0], [0, 140 * (1 - open) - 12], [88, 140 * (1 - open) - 12]].map(([dx, dy], q) => <rect key={q} x={wx0 + dx} y={wy0 + dy} width={24} height={12} rx={2} />)}
                    </g>
                  ) : null}
                  <path d={`M${wx0 + 10},${wy0 + 14} l24,-4`} stroke="#252a58" strokeWidth={4} opacity={0.8} />
                </g>
              );
            }),
          )}
          <rect x={x + 55} y={G - 330} width={150} height={310} rx={70} fill={["#2d3a78", "#5a3a48", "#2d6a68"][k % 3]} stroke={INK} strokeWidth={8} />
          <circle cx={x + 178} cy={G - 165} r={9} fill="#cfc07a" />
        </g>
      );
    })}
    {lamps.map((x) => <HatLamp key={x} x={x} frame={frame} hat={hat ? hat(x) : 1} />)}
    {moth ? <Moth frame={frame} x={1220} y={G - 770} /> : null}
  </>
);
const street = (c: Ctx, o: StreetOpts = {}) => <NightStreet frame={c.frame} {...o} />;
const tint = (a: number) => <rect x={-1600} y={-2600} width={6400} height={5200} fill="#0b1450" opacity={a} />;

// ------------------------------------------------------------------ the post office
const PX = 1500;
const LX = PX + 330; // the lantern
const LY = G - 450;
const MX = LX - 183; // the mailbox Pip stands on (his hand reaches the lantern)
const MTOP = G - 270;
const SWX = PX - 5;

const WallClock: React.FC<{ x: number; y: number; h: number; m: number; r?: number }> = ({ x, y, h, m, r = 68 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#f3ecd0" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + (i % 3 ? 16 : 24)} stroke={INK} strokeWidth={i % 3 ? 3 : 5} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={6} fill={INK} />
  </g>
);

const SockCap: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-62,70 L-62,-30 Q-62,-80 0,-80 Q62,-80 62,-30 L62,70 Z" fill="#f2e8a0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-62,-30 L62,-30 M-62,6 L62,6 M-62,40 L62,40" stroke="#7c5cc4" strokeWidth={12} />
    <rect x={-68} y={56} width={136} height={30} rx={8} fill="#5b3fa0" stroke={INK} strokeWidth={6} />
  </g>
);

const Sock: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-34,-70 L34,-70 L34,10 Q36,44 76,46 Q112,48 108,76 Q104,98 66,98 L-8,98 Q-38,96 -36,60 Z" fill="#f2e8a0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-34,-40 L34,-40 M-34,-8 L34,-8 M-30,24 L36,24" stroke="#7c5cc4" strokeWidth={10} />
    <rect x={-40} y={-90} width={80} height={28} rx={8} fill="#5b3fa0" stroke={INK} strokeWidth={6} />
  </g>
);

// on: how bright the lantern is (0..1). sock: how far the sock is pulled over it (0..1). lever: the wall switch.
const PostOffice: React.FC<{ frame: number; on: number; sock: number; lever: "up" | "off"; time: [number, number] }> = ({ frame, on, sock, lever, time }) => (
  <g>
    <rect x={PX - 400} y={G - 780} width={840} height={780} fill="#86443f" stroke={INK} strokeWidth={9} />
    <polygon points={`${PX - 430},${G - 780} ${PX + 20},${G - 960} ${PX + 470},${G - 780}`} fill="#3e2a58" stroke={INK} strokeWidth={9} />
    <rect x={PX - 300} y={G - 735} width={640} height={104} rx={10} fill="#e9d7a8" stroke={INK} strokeWidth={7} />
    <text x={PX + 20} y={G - 655} fontSize={80} fontWeight={900} textAnchor="middle" fill="#5a2f2a" fontFamily="Montserrat">
      POST
    </text>
    <rect x={PX - 360} y={G - 560} width={110} height={150} fill="#07091c" stroke={INK} strokeWidth={6} />
    <rect x={PX - 372} y={G - 572} width={134} height={174} rx={6} fill="none" stroke="#59629e" strokeWidth={10} />
    <rect x={PX - 200} y={G - 340} width={140} height={320} rx={8} fill="#5a3a48" stroke={INK} strokeWidth={8} />
    <circle cx={PX - 80} cy={G - 180} r={10} fill="#e8cf7a" />
    <WallClock x={PX + 110} y={G - 520} h={time[0]} m={time[1]} />
    {/* the wall switch */}
    <rect x={SWX - 28} y={G - 215} width={56} height={90} rx={8} fill="#e8e2cf" stroke={INK} strokeWidth={5} />
    {lever === "up" ? <rect x={SWX - 8} y={G - 205} width={16} height={44} rx={5} fill="#3a3a48" stroke={INK} strokeWidth={4} /> : <rect x={SWX - 9} y={G - 176} width={18} height={12} rx={3} fill="#3a3a48" stroke={INK} strokeWidth={4} />}
    {/* mailbox */}
    <g>
      <rect x={MX - 75} y={MTOP} width={150} height={G - MTOP} rx={14} fill="#2f6fcb" stroke={INK} strokeWidth={8} />
      <rect x={MX - 55} y={MTOP + 36} width={110} height={16} rx={7} fill={INK} />
      <rect x={MX - 75} y={MTOP} width={150} height={20} rx={8} fill="#5a95e6" stroke={INK} strokeWidth={6} />
    </g>
    {/* the lantern, on its bracket */}
    {on > 0 ? (
      <>
        <polygon points={`${LX - 40},${LY + 30} ${LX + 40},${LY + 30} ${LX + 420},${G} ${LX - 420},${G}`} fill="#ffe9a0" opacity={0.2 * on} />
        <ellipse cx={LX} cy={G + 24} rx={420} ry={60} fill="#ffe9a0" opacity={0.28 * on} />
        <circle cx={LX} cy={LY} r={520} fill="url(#dh-wash)" opacity={0.75 * on + 0.03 * Math.sin(frame / 3)} />
      </>
    ) : null}
    <rect x={LX - 12} y={LY - 90} width={24} height={60} fill="#2d2a3a" stroke={INK} strokeWidth={4} />
    <rect x={LX - 52} y={LY - 36} width={104} height={14} rx={6} fill="#2d2a3a" stroke={INK} strokeWidth={4} />
    <circle cx={LX} cy={LY} r={44} fill={on > 0.05 ? "#fff3b0" : "#3b3f66"} stroke={INK} strokeWidth={7} />
    <path d={`M${LX - 44},${LY} h88`} stroke={INK} strokeWidth={4} opacity={0.5} />
    {sock > 0 ? (
      <g transform={`translate(${LX} ${LY - 6 - (1 - sock) * 300})`}>
        <SockCap s={0.9} />
      </g>
    ) : null}
  </g>
);

const Postcard: React.FC<{ read?: boolean; s?: number }> = ({ read, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-120} y={-76} width={240} height={152} rx={8} fill="#f6edd0" stroke={INK} strokeWidth={6} />
    <rect x={72} y={-62} width={34} height={40} fill="#4aa3d9" stroke={INK} strokeWidth={3} />
    {read ? (
      <>
        <text x={-12} y={-12} fontSize={21} fontWeight={900} textAnchor="middle" fill="#2a2a55" fontFamily="Montserrat">
          COMET TONIGHT
        </text>
        <text x={-12} y={42} fontSize={50} fontWeight={900} textAnchor="middle" fill="#2a2a55" fontFamily="Montserrat">
          9:42
        </text>
      </>
    ) : (
      <>
        <path d="M-96,-30 q18,-12 36,0 t36,0 t36,0 t36,0 M-96,4 q22,-10 44,0 t44,0 t44,0 M-96,38 q16,-10 32,0 t32,0 t32,0" fill="none" stroke="#5c5a72" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
      </>
    )}
  </g>
);

const Bike: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {[-120, 120].map((o) => (
      <g key={o}>
        <circle cx={x + o} cy={G - 76} r={76} fill="none" stroke={INK} strokeWidth={14} />
        <circle cx={x + o} cy={G - 76} r={76} fill="none" stroke="#9aa0c8" strokeWidth={6} />
        <circle cx={x + o} cy={G - 76} r={12} fill={INK} />
      </g>
    ))}
    <path d={`M${x - 120},${G - 76} L${x - 30},${G - 200} L${x + 90},${G - 200} L${x + 120},${G - 76} M${x - 30},${G - 200} L${x + 20},${G - 76} L${x - 120},${G - 76} M${x + 90},${G - 200} L${x + 80},${G - 280} M${x + 50},${G - 284} L${x + 120},${G - 284}`} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M${x - 120},${G - 76} L${x - 30},${G - 200} L${x + 90},${G - 200} L${x + 120},${G - 76} M${x - 30},${G - 200} L${x + 20},${G - 76} L${x - 120},${G - 76} M${x + 90},${G - 200} L${x + 80},${G - 280} M${x + 50},${G - 284} L${x + 120},${G - 284}`} fill="none" stroke="#e0a43a" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={x - 66} y={G - 222} width={74} height={20} rx={9} fill={INK} />
    <circle cx={x + 136} cy={G - 268} r={24} fill="#d7dff0" stroke={INK} strokeWidth={6} />
  </g>
);

// ------------------------------------------------------------------ the hill, the peaks and the comet
const TX = 1000; // the telescope
const SCOPE_Y = G - 380;
const eyepiece = (deg: number) => ({ x: TX - Math.cos((deg * Math.PI) / 180) * 170, y: SCOPE_Y + Math.sin((deg * Math.PI) / 180) * 170 });

const Telescope: React.FC<{ deg: number }> = ({ deg }) => (
  <g>
    <g strokeLinecap="round" fill="none">
      {[[-150, 0], [150, 0], [0, 26]].map(([dx, dy], i) => (
        <g key={i}>
          <line x1={TX} y1={SCOPE_Y} x2={TX + dx} y2={G + dy} stroke={INK} strokeWidth={20} />
          <line x1={TX} y1={SCOPE_Y} x2={TX + dx} y2={G + dy} stroke="#8a6a46" strokeWidth={10} />
        </g>
      ))}
    </g>
    <g transform={`translate(${TX} ${SCOPE_Y}) rotate(${-deg})`}>
      <rect x={-170} y={-14} width={80} height={28} rx={8} fill="#6b6b80" stroke={INK} strokeWidth={6} />
      <rect x={-100} y={-34} width={620} height={68} rx={10} fill="#c4bfae" stroke={INK} strokeWidth={7} />
      <rect x={-100} y={-34} width={620} height={16} fill="#e6e1d0" opacity={0.7} />
      <rect x={60} y={-38} width={26} height={76} fill="#b8863a" stroke={INK} strokeWidth={5} />
      <rect x={440} y={-38} width={26} height={76} fill="#b8863a" stroke={INK} strokeWidth={5} />
      <rect x={500} y={-46} width={34} height={92} rx={8} fill="#6b6b80" stroke={INK} strokeWidth={6} />
    </g>
    <circle cx={TX} cy={SCOPE_Y} r={22} fill="#b8863a" stroke={INK} strokeWidth={6} />
  </g>
);

// A comet: bright head at (x, y), tail streaming down and to the left.
const Comet: React.FC<{ x: number; y: number; s?: number; frame: number; o?: number; rot?: number }> = ({ x, y, s = 1, frame, o = 1, rot = -62 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <defs>
      <linearGradient id="dh-tail" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
        <stop offset="0.35" stopColor="#bcd4ff" stopOpacity={0.55} />
        <stop offset="1" stopColor="#7fa0ff" stopOpacity={0} />
      </linearGradient>
      <radialGradient id="dh-head">
        <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
        <stop offset="0.4" stopColor="#e3efff" stopOpacity={0.85} />
        <stop offset="1" stopColor="#9bb8ff" stopOpacity={0} />
      </radialGradient>
    </defs>
    <g transform={`rotate(${rot})`}>
      <path d="M0,-34 Q-330,-96 -780,-210 Q-360,40 0,34 Z" fill="url(#dh-tail)" />
      <path d="M0,-12 Q-300,-8 -640,60 Q-300,34 0,14 Z" fill="url(#dh-tail)" opacity={0.7} />
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-120 - i * 95} cy={-14 + Math.sin(i * 2.1) * 28} r={4 + (i % 3) * 2} fill="#fff" opacity={0.7 - i * 0.09} />)}
    </g>
    <circle r={96 + Math.sin(frame / 5) * 5} fill="url(#dh-head)" />
    <circle r={26} fill="#fff" />
    <g stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85}>
      <line x1={-58} y1={0} x2={58} y2={0} />
      <line x1={0} y1={-58} x2={0} y2={58} />
    </g>
  </g>
);
const cometAt = (p: number) => ({ x: 1120 + 220 * p, y: G - 520 - 600 * p });

type HillOpts = { frame: number; comet?: number; cometO?: number; wash?: number; wx?: number; wy?: number; window?: boolean; deg?: number; scope?: boolean };
const Hilltop: React.FC<HillOpts> = ({ frame, comet, cometO = 1, wash = 0, wx = 200, wy = G - 250, window: win, deg = 52, scope = true }) => {
  const cm = comet === undefined ? null : cometAt(comet);
  return (
    <>
      <Sky frame={frame} />
      <path d={`M-1200,${G - 250} L-300,${G - 640} L350,${G - 960} L640,${G - 790} L860,${G - 560} L1040,${G - 380} L1130,${G - 300} L1270,${G - 300} L1360,${G - 380} L1560,${G - 500} L1800,${G - 880} L2060,${G - 700} L2400,${G - 520} L3400,${G - 250} V${G} H-1200 Z`} fill="#070b2b" stroke="#1d2a7a" strokeWidth={6} />
      <path d={`M-1200,${G - 250} Q300,${G - 330} 1000,${G - 240} T2400,${G - 260} T3400,${G - 230} V${G} H-1200 Z`} fill="#050823" />
      {[760, 900, 1040, 1180, 1330, 1470, 1620, 1760].map((x, i) => (
        <g key={x}>
          <rect x={x} y={G - 290 + (i % 3) * 8} width={96} height={52} fill="#0a0e2e" />
          <polygon points={`${x - 10},${G - 290 + (i % 3) * 8} ${x + 48},${G - 326 + (i % 3) * 8} ${x + 106},${G - 290 + (i % 3) * 8}`} fill="#0a0e2e" />
        </g>
      ))}
      {win ? <rect x={1470} y={G - 276} width={34} height={30} fill="#ffe27a" /> : null}
      {cm ? <Comet x={cm.x} y={cm.y} frame={frame} o={cometO} s={1} /> : null}
      {wash > 0 ? <circle cx={wx} cy={wy} r={1100} fill="url(#dh-wash)" opacity={wash} /> : null}
      <path d={`M-1200,${G - 20} Q-300,${G - 140} 300,${G - 50} T1500,${G - 60} T2700,${G - 70} V${G + 900} H-1200 Z`} fill="#0e183e" stroke="#243088" strokeWidth={5} />
      {[200, 560, 1500, 1900, 2250].map((x) => <path key={x} d={`M${x},${G - 30} l-14,-44 l24,34 l10,-50 l12,52 l24,-30 l-6,44 Z`} fill="#16255a" />)}
      {scope ? <Telescope deg={deg} /> : null}
    </>
  );
};
const hill = (c: Ctx, o: Partial<HillOpts> = {}) => <Hilltop frame={c.frame} {...o} />;

// ------------------------------------------------------------------ people
const pip = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "pip", x, { hat: "🧢", ...o });
const orr = (c: Ctx, x: number, o: WhoOptions = {}) => who(c, "orr", x, { hat: "👒", ...o });

// ------------------------------------------------------------------ the shots
const shots: Film["shots"] = {
  // "Nobody here may switch on a light after nine. Last night, I did."
  rule: (c) => {
    const last = c.at("last", c.dur * 0.62);
    if (c.t < last)
      return {
        cam: lerpCam({ x: 1220, y: G - 712, z: 3.9 }, { x: 1180, y: G - 640, z: 0.95 }, ease(c.t, 0.55, last - 0.15)),
        set: street(c, { moth: true }),
        actors: (
          <>
            {who(c, "baker", 520 + c.t * 40, { mood: "happy", step: c.frame / 9, hold: "🥖", s: 1.4 })}
            {who(c, "a", 1560 - c.t * 36, { mood: "happy", step: c.frame / 9, flip: true, s: 1.4 })}
          </>
        ),
        fx: tint(0.22),
      };
    return {
      cam: lerpCam({ x: 800, y: pipFace(c), z: 2.5 }, { x: 800, y: pipFace(c), z: 3.1 }, ease(c.t, last, end(c))),
      set: street(c),
      actors: pip(c, 800, { mood: "sad", talk: c.t < c.dur }),
      fx: tint(0.2),
    };
  },
  // "Ninety lamps on Moon Street wear black wool hats. Every window wears black paper."
  lamps: (c) => {
    const every = c.at("every", c.dur * 0.55) - 0.1;
    if (c.t < every)
      return {
        cam: lerpCam({ x: 420, y: G - 660, z: 1.5 }, { x: 1560, y: G - 660, z: 1.5 }, ease(c.t, 0, every)),
        set: street(c, { hat: (x) => ease(c.t, x / 1500, x / 1500 + 0.25) }),
        actors: null,
        fx: tint(0.2),
      };
    return {
      cam: lerpCam({ x: 1075, y: G - 560, z: 2.6 }, { x: 1075, y: G - 560, z: 3.3 }, ease(c.t, every, end(c))),
      set: street(c),
      actors: null,
      fx: tint(0.2),
    };
  },
  // "I'm Pip, the mailman. I asked Mrs. Orr why. "It only takes one light," she said, and gave me a sock for my lamp." + Yap! Yap! YAP!
  pip: (c) => {
    const asked = c.at("asked", 1.5);
    const it = c.at("it", 3.1) - 0.15;
    const sockW = c.at("sock", 5.3);
    const gave = c.at("gave", 4.6);
    const hand = ease(c.t, gave, sockW + 0.2);
    const sockX = 850 + 38 * hand;
    const sockY = G - 175 - 40 * Math.sin(hand * Math.PI);
    const scene = (pipO: WhoOptions, orrO: WhoOptions, showSock: boolean) => (
      <>
        <Bike x={420} />
        {orr(c, 1030, { flip: true, hold: "🧶", ...orrO })}
        {pip(c, 700, pipO)}
        {showSock ? (
          <g transform={`translate(${sockX} ${sockY}) rotate(${-10 + 10 * hand})`}>
            <Sock s={0.42} />
          </g>
        ) : null}
      </>
    );
    if (c.t >= c.dur)
      return {
        cam: lerpCam({ x: 700, y: pipFace(c), z: 3 }, { x: 700, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: street(c, { lamps: [300, 1220, 1680] }),
        actors: pip(c, 700, { mood: "happy", talk: true }),
        shake: 5,
        fx: tint(0.15),
      };
    return {
      cam:
        c.t < asked
          ? lerpCam({ x: 640, y: G - 330, z: 1.7 }, { x: 640, y: G - 330, z: 1.95 }, ease(c.t, 0, asked))
          : c.t < it
            ? lerpCam({ x: 870, y: G - 330, z: 1.35 }, { x: 870, y: G - 330, z: 1.5 }, ease(c.t, asked, it))
            : lerpCam({ x: 1030, y: pipFace(c), z: 2.2 }, { x: 860, y: G - 330, z: 1.45 }, ease(c.t, it, gave)),
      set: street(c, { lamps: [300, 1220, 1680] }),
      actors: scene({ mood: "happy", talk: c.t < asked, hold: c.t < asked ? "✉️" : undefined }, { mood: c.t > it - 0.1 ? "smug" : "happy", talk: c.t > it && c.t < gave - 0.1 }, c.t > gave - 0.1),
      fx: tint(0.15),
    };
  },
  // "Then I found one last postcard, too dark to read. So I switched on the post office lamp. Click."
  click: (c) => {
    const so = c.at("so", c.dur * 0.5);
    const click = c.at("click", c.dur - 0.3);
    const px = PX - 210;
    if (c.t < so - 0.1)
      return {
        cam: lerpCam({ x: px + 150, y: G - 250, z: 2.2 }, { x: px + 250, y: G - 250, z: 3.1 }, ease(c.t, 0, so)),
        set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} /><PostOffice frame={c.frame} on={0} sock={0} lever="up" time={[9, 36]} /></>,
        actors: (
          <>
            {pip(c, px, { mood: "sad" })}
            <g transform={`translate(${px + 250} ${G - 250}) rotate(${Math.sin(c.frame / 20) * 3})`}>
              <Postcard s={0.8} />
            </g>
          </>
        ),
        fx: tint(0.3),
      };
    if (c.t < click)
      return {
        cam: lerpCam({ x: px + 100, y: G - 220, z: 2.0 }, { x: SWX - 20, y: G - 190, z: 3.0 }, ease(c.t, so, click)),
        set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} /><PostOffice frame={c.frame} on={0} sock={0} lever="up" time={[9, 36]} /></>,
        actors: pip(c, px + 70 * ease(c.t, so, click - 0.2), { mood: "angry", hold: undefined }),
        fx: tint(0.3),
      };
    const flare = ease(c.t, click, click + 0.2);
    return {
      cam: lerpCam({ x: LX - 100, y: LY + 40, z: 1.5 }, { x: LX - 80, y: LY + 40, z: 1.8 }, ease(c.t, click, end(c))),
      set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} wash={0.5 * flare} wx={LX} wy={LY} /><PostOffice frame={c.frame} on={flare} sock={0} lever="up" time={[9, 36]} /></>,
      actors: pip(c, px + 70, { mood: "shock" }),
      fx: tint(0.3 * (1 - flare)),
      shake: c.t < click + 0.25 ? 6 : 0,
    };
  },
  // "Comet tonight," it said. "Nine forty-two." I looked up. The stars above the lamp were gone.
  card: (c) => {
    const looked = c.at("looked", c.dur * 0.55) - 0.1;
    const stars = c.at("stars", c.dur * 0.75);
    const px = PX - 210;
    const wash = ease(c.t, looked, stars + 0.5) * 0.95;
    const wide = ease(c.t, looked, looked + 0.9);
    return {
      cam: c.t < looked ? lerpCam({ x: px + 130, y: G - 260, z: 2.3 }, { x: px + 130, y: G - 260, z: 2.5 }, ease(c.t, 0, looked)) : lerpCam({ x: px + 130, y: G - 260, z: 2.5 }, { x: 1700, y: G - 760, z: 0.9 }, wide),
      set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} wash={wash} wx={LX} wy={LY} /><PostOffice frame={c.frame} on={1} sock={0} lever="up" time={[9, 36]} /></>,
      actors: (
        <>
          {pip(c, px, { mood: c.t < looked ? "shock" : "sad" })}
          <g transform={`translate(${px + 250} ${G - 250})`}>
            <Postcard read s={0.8} />
          </g>
        </>
      ),
    };
  },
  // "Every window peeled back its paper. On the hill, Mrs. Orr lowered her telescope."
  peel: (c) => {
    const hillW = c.at("hill", c.dur * 0.55) - 0.1;
    const lowered = c.at("lowered", c.dur * 0.8);
    if (c.t < hillW)
      return {
        cam: lerpCam({ x: 1160, y: G - 640, z: 1.05 }, { x: 1160, y: G - 600, z: 1.3 }, ease(c.t, 0, hillW)),
        set: street(c, { peel: ease(c.t, 0.35, hillW - 0.3), wash: 0.9, wx: LX, wy: LY }),
        actors: null,
      };
    const dg = lin(c.t, lowered - 0.3, lowered + 0.3, 52, 14);
    const back = ease(c.t, lowered - 0.1, lowered + 0.5);
    return {
      cam: lerpCam({ x: 760, y: G - 360, z: 1.5 }, { x: 740, y: G - 340, z: 1.8 }, ease(c.t, hillW, end(c))),
      set: hill(c, { deg: dg, wash: 0.6 * ease(c.t, hillW, hillW + 0.5), wx: 150, wy: G - 250 }),
      actors: orr(c, eyepiece(52).x - 55 - 70 * back, { mood: back > 0.4 ? "shock" : "happy", flip: back > 0.4 }),
    };
  },
  // "It was nine thirty-six. "Six minutes," whispered the baker. "Then it's gone.""
  clock: (c) => {
    const mins = c.at("minutes", c.dur * 0.4);
    const then = c.at("then", c.dur * 0.72);
    const px = PX - 210;
    const lamp = (extra: React.ReactNode = null) => <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} wash={0.9} wx={LX} wy={LY} /><PostOffice frame={c.frame} on={1} sock={0} lever="up" time={[9, 36]} />{extra}</>;
    if (c.t < 1.1)
      return { cam: lerpCam({ x: PX + 110, y: G - 520, z: 3.4 }, { x: PX + 110, y: G - 520, z: 3.9 }, ease(c.t, 0, 1.1)), set: lamp(), actors: null };
    return {
      cam: c.t < then ? lerpCam({ x: 1150, y: pipFace(c), z: 1.8 }, { x: 1130, y: pipFace(c), z: 2.1 }, ease(c.t, 1.1, then)) : lerpCam({ x: 1100, y: G - 330, z: 1.35 }, { x: 1180, y: G - 330, z: 1.2 }, ease(c.t, then, end(c))),
      set: lamp(),
      actors: (
        <>
          {who(c, "b", 900, { mood: "shock", s: 1.3 })}
          {who(c, "baker", 1040, { mood: "shock", hat: "chefhat", talk: c.t > mins - 0.2 && c.t < then - 0.1 })}
          {who(c, "a", 1180, { mood: "shock", s: 1.35, flip: true })}
          {pip(c, px, { mood: "sad" })}
        </>
      ),
    };
  },
  // "Sixty years ago, Mrs. Orr climbed that hill to see a comet. She was nine."
  girl: (c) => {
    const climbed = c.at("climbed", 1.9);
    const x = interpolate(c.t, [0.6, c.dur], [250, 640], clampO);
    return {
      cam: lerpCam({ x: x + 220, y: G - 330, z: 1.35 }, { x: x + 120, y: G - 250, z: 1.9 }, ease(c.t, climbed - 0.2, end(c))),
      set: hill(c, { scope: false }),
      sepia: true,
      warm: true,
      actors: orr(c, x, { s: 0.9, hold: "🔭", step: c.t < c.dur - 0.2 ? c.frame / 8 : undefined, mood: "happy" }),
    };
  },
  // "The sky was black. The comet rose. Then someone switched on a lamp. It was gone."
  gone: (c) => {
    const black = c.at("black", 1.4);
    const comet = c.at("comet", 2);
    const sw = c.at("switched", 3.1);
    const gone = c.at("gone", 4.3);
    const p = ease(c.t, comet, sw + 0.4);
    const w = ease(c.t, sw + 0.1, gone + 0.5);
    const fade = 1 - ease(c.t, gone - 0.2, gone + 0.7);
    return {
      cam: c.t < sw - 0.2 ? lerpCam({ x: 900, y: G - 520, z: 1.25 }, { x: 1180, y: G - 760, z: 1.0 }, ease(c.t, black - 0.6, sw)) : lerpCam({ x: 1180, y: G - 760, z: 1.0 }, { x: 1400, y: G - 420, z: 1.5 }, ease(c.t, sw, gone)),
      set: hill(c, { scope: false, comet: c.t >= comet - 0.1 ? p * 0.9 : undefined, cometO: fade, wash: w * 0.95, wx: 1487, wy: G - 262, window: c.t > sw }),
      sepia: true,
      warm: true,
      actors: orr(c, 560, { s: 0.9, hold: "🔭", flip: false, mood: c.t > sw ? "shock" : "happy" }),
    };
  },
  // "She made the whole street promise. Next time, no lights."
  swore: (c) => {
    const promise = c.at("promise", 1.7);
    const lights = c.at("lights", 3.3);
    return {
      cam: lerpCam({ x: 1100, y: G - 330, z: 1.0 }, { x: 1100, y: G - 300, z: 1.15 }, ease(c.t, 0, end(c))),
      set: street(c, { lamps: [300, 760, 1220, 1680], hat: (x) => (x === 1220 ? ease(c.t, lights - 0.2, lights + 0.2) : 0) }),
      sepia: true,
      warm: true,
      actors: (
        <>
          {who(c, "baker", 640, { mood: "happy", hold: "🧶", s: 1.35, hat: "chefhat" })}
          {who(c, "a", 880, { mood: "happy", hold: "🧶", s: 1.3 })}
          {orr(c, 1100, { s: 0.9, mood: c.t > promise - 0.2 ? "angry" : "sad", talk: c.t > 0.4 && c.t < promise })}
          {who(c, "b", 1330, { mood: "happy", hold: "🧶", s: 1.3, flip: true })}
          {who(c, "c", 1560, { mood: "happy", hold: "🧶", s: 1.35, flip: true })}
        </>
      ),
    };
  },
  // "I ran for the switch. It came off in my hand."
  switch: (c) => {
    const off = c.at("off", c.dur * 0.7);
    const x = interpolate(c.t, [0, off - 0.15], [900, PX - 210 + 70], clampO);
    const broke = c.t >= off;
    if (c.t < off - 0.5)
      return {
        cam: lerpCam({ x: 1100, y: G - 360, z: 1.35 }, { x: 1300, y: G - 340, z: 1.5 }, ease(c.t, 0, off - 0.5)),
        set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} wash={0.9} wx={LX} wy={LY} /><PostOffice frame={c.frame} on={1} sock={0} lever="up" time={[9, 38]} /></>,
        actors: pip(c, x, { mood: "shock", step: c.frame / 6 }),
      };
    return {
      cam: lerpCam({ x: SWX - 40, y: G - 220, z: 2.2 }, { x: SWX - 30, y: G - 220, z: 2.6 }, ease(c.t, off - 0.5, end(c))),
      set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} wash={0.9} wx={LX} wy={LY} /><PostOffice frame={c.frame} on={1} sock={0} lever={broke ? "off" : "up"} time={[9, 38]} /></>,
      actors: (
        <>
          {pip(c, PX - 210 + 70, { mood: broke ? "shock" : "angry" })}
          {broke ? (
            <g transform={`translate(${PX - 210 + 70 + 183} ${G - 200 - 18 * Math.sin(Math.min(1, (c.t - off) * 3) * Math.PI)})`}>
              <rect x={-8} y={-22} width={16} height={44} rx={5} fill="#3a3a48" stroke={INK} strokeWidth={4} />
            </g>
          ) : null}
        </>
      ),
      shake: broke && c.t < off + 0.3 ? 6 : 0,
    };
  },
  // "Nine forty-one. I threw my cap. It bounced off."
  cap: (c) => {
    const threw = c.at("threw", 1.3);
    const bounced = c.at("bounced", 2.3);
    const px = LX - 380;
    if (c.t < 0.9)
      return { cam: lerpCam({ x: PX + 110, y: G - 520, z: 3.4 }, { x: PX + 110, y: G - 520, z: 3.9 }, ease(c.t, 0, 0.9)), set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} wash={0.9} wx={LX} wy={LY} /><PostOffice frame={c.frame} on={1} sock={0} lever="off" time={[9, 41]} /></>, actors: null };
    const fly = ease(c.t, threw, bounced);
    const back = ease(c.t, bounced, bounced + 0.7);
    const capX = px + 60 + (LX - 40 - px - 60) * fly - 150 * back;
    const y = G - 330 + (LY - (G - 330)) * fly + (G - LY) * back * back * 0.9 - Math.sin(fly * Math.PI) * 140;
    return {
      cam: lerpCam({ x: LX - 160, y: G - 330, z: 1.5 }, { x: LX - 160, y: G - 380, z: 1.65 }, ease(c.t, 0.9, end(c))),
      set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} wash={0.9} wx={LX} wy={LY} /><PostOffice frame={c.frame} on={1} sock={0} lever="off" time={[9, 41]} /></>,
      actors: (
        <>
          {pip(c, px, { mood: "angry", hat: c.t < threw ? "🧢" : undefined })}
          {c.t >= threw ? (
            <text x={capX} y={y} fontSize={90} textAnchor="middle" transform={`rotate(${fly * 540} ${capX} ${y - 30})`}>
              🧢
            </text>
          ) : null}
        </>
      ),
      shake: Math.abs(c.t - bounced) < 0.1 ? 5 : 0,
    };
  },
  // "Then I remembered the sock. I climbed the mailbox, and pulled it over the lamp."
  sock: (c) => {
    const sockW = c.at("sock", 1.4);
    const climbed = c.at("climbed", 2.4);
    const pulled = c.at("pulled", 3.6);
    const home = LX - 380;
    const toBox = ease(c.t, climbed - 0.1, climbed + 0.6);
    const up = ease(c.t, climbed + 0.35, climbed + 0.85);
    const x = home + (MX - home) * toBox;
    const y = G - (G - MTOP) * up;
    const cover = ease(c.t, pulled, pulled + 0.35);
    const sockFly = ease(c.t, pulled - 0.2, pulled + 0.35);
    return {
      cam: c.t < climbed - 0.2 ? lerpCam({ x: home + 120, y: G - 280, z: 2.2 }, { x: home + 120, y: G - 260, z: 2.5 }, ease(c.t, 0, climbed)) : lerpCam({ x: MX + 60, y: G - 420, z: 1.5 }, { x: MX + 110, y: LY + 10, z: 1.9 }, ease(c.t, climbed - 0.2, end(c))),
      set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} wash={0.9 * (1 - cover)} wx={LX} wy={LY} /><PostOffice frame={c.frame} on={1 - cover} sock={cover} lever="off" time={[9, 41]} /></>,
      actors: (
        <>
          {pip(c, x, { y, mood: cover > 0.5 ? "happy" : "shock", step: toBox > 0 && toBox < 1 ? c.frame / 6 : undefined, hat: undefined })}
          {c.t >= sockW && sockFly < 0.02 ? (
            <g transform={`translate(${x + 190} ${y - 170})`}>
              <Sock s={0.5} />
            </g>
          ) : null}
        </>
      ),
      fx: <>{c.t >= sockW && sockFly >= 0.02 && cover < 1 ? <g transform={`translate(${MX + 190 + (LX - MX - 190) * sockFly} ${LY - 150 + 150 * sockFly})`}><Sock s={0.5} /></g> : null}{tint(0.3 * cover)}</>,
    };
  },
  // "Dark."
  dark: (c) => {
    const p = ease(c.t, 0, end(c));
    return {
      cam: lerpCam({ x: LX - 60, y: LY + 50, z: 1.7 }, { x: LX - 160, y: G - 700, z: 0.95 }, p),
      set: <><NightStreet frame={c.frame} lamps={[300, 760, 1000, 2140]} wash={0.7 * (1 - p)} wx={LX} wy={LY} /><PostOffice frame={c.frame} on={0} sock={1} lever="off" time={[9, 41]} /></>,
      actors: pip(c, MX, { y: MTOP, mood: "happy", hat: undefined }),
      fx: tint(0.5),
    };
  },
  // "Nine forty-two. Between the peaks, a small white smudge climbed, its tail behind it."
  comet: (c) => {
    const between = c.at("between", 1.2);
    const p = ease(c.t, between - 0.6, end(c));
    return {
      cam: lerpCam({ x: 1180, y: G - 700, z: 1.1 }, { x: 1230, y: G - 820, z: 1.2 }, ease(c.t, 0, end(c))),
      set: hill(c, { scope: false, comet: p * 0.85 }),
      actors: null,
    };
  },
  // "Mrs. Orr didn't move. "One light," she whispered."
  orr: (c) => {
    const one = c.at("one", c.dur * 0.5) - 0.1;
    if (c.t < one)
      return {
        cam: lerpCam({ x: 880, y: pipFace(c), z: 2.2 }, { x: 880, y: pipFace(c), z: 2.6 }, ease(c.t, 0, one)),
        set: hill(c, { comet: 0.85, deg: 52 }),
        actors: orr(c, eyepiece(52).x - 55, { mood: "happy" }),
      };
    const q = 0.85 + 0.1 * ease(c.t, one, end(c));
    const cm = cometAt(q);
    return {
      cam: lerpCam({ x: cm.x - 70, y: cm.y + 50, z: 2.6 }, { x: cm.x - 60, y: cm.y + 40, z: 3.2 }, ease(c.t, one, end(c))),
      set: hill(c, { comet: q, scope: false }),
      actors: null,
    };
  },
  // "She let me look. For one whole minute, I didn't say a word."
  look: (c) => {
    const word = c.at("word", c.dur - 0.4);
    const ep = eyepiece(52);
    return {
      cam: lerpCam({ x: ep.x - 120, y: G - 330, z: 1.6 }, { x: ep.x - 70, y: G - 300, z: 2.1 }, ease(c.t, 0, end(c))),
      set: hill(c, { comet: 0.95 }),
      actors: (
        <>
          {orr(c, ep.x - 330, { mood: "happy" })}
          {pip(c, ep.x - 55, { mood: "happy", hold: c.t > word - 0.2 ? "🤫" : undefined })}
        </>
      ),
    };
  },
  // "So I don't care how dark it gets..." (loops to the first line)
  end: (c) => ({
    cam: lerpCam({ x: 1060, y: pipFace(c), z: 1.9 }, { x: 1220, y: G - 712, z: 3.9 }, ease(c.t, 0.6, end(c) + 0.8)),
    set: street(c, { moth: true }),
    actors: pip(c, 1060, { mood: "smug", hat: "🧢", talk: c.t < 1.6 }),
    fx: tint(0.22),
  }),
};

export const film: Film = {
  shots,
  beats: [
    { scene: "click", word: "click", sound: "mouseClick", volume: 0.9 },
    { scene: "card", word: "gone", sound: "slideDown", volume: 0.3 },
    { scene: "clock", word: "minutes", sound: "tick", volume: 0.5 },
    { scene: "gone", word: "switched", sound: "mouseClick", volume: 0.6 },
    { scene: "gone", word: "comet", sound: "sparkle", volume: 0.35 },
    { scene: "swore", word: "lights", sound: "pop", volume: 0.5 },
    { scene: "switch", word: "off", sound: "thud", volume: 0.5 },
    { scene: "cap", word: "bounced", sound: "thud", volume: 0.4 },
    { scene: "sock", word: "pulled", sound: "swish", volume: 0.5 },
    { scene: "dark", word: "dark", sound: "slideDown", volume: 0.5 },
    { scene: "comet", word: "smudge", sound: "sparkle", volume: 0.5 },
    { scene: "orr", word: "one", sound: "ding", volume: 0.3 },
  ],
};
