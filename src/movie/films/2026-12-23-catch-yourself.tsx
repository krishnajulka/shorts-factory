import React from "react";
import { random } from "remotion";
import { CharacterView } from "../../engine/characters";
import { Character } from "../../engine/types";
import { Ctx, Film, Shot, WhoOptions, ease, lerpCam } from "../kit";
import { Bakery, Cobbles, GROUND, Sky, Skyline } from "../sets";

// 2026-12-23: Pip is the thief AND the detective. The post office, the baker's street, a goose.
const INK = "#15121c";
const G = GROUND;
const GOLD = "#ffd23f";
const RED = "#d8263c";
const KRAFT = ["#c8975a", "#b8854a", "#d9a86c", "#c0824a", "#e0b57a"];
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type PO = WhoOptions & { sq?: number; mouth?: number; tears?: boolean };
const P: React.FC<{ c: Ctx; ch: Character; x: number; y?: number; o?: PO }> = ({ c, ch, x, y = G, o = {} }) => (
  <CharacterView character={ch} x={x} y={y} s={o.s ?? 1.5} flip={o.flip} mood={o.mood} hat={o.hat} hold={o.hold} step={o.step} rot={o.rot} squash={o.sq} tears={o.tears} talk={o.mouth ?? (o.talk ? 0.3 + 0.55 * Math.abs(Math.sin(c.frame / 2.6)) : 0)} />
);
const pip = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="pip" c={c} ch={c.cast.pip} x={x} y={y} o={{ hat: "🧢", ...o }} />;
const boss = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="boss" c={c} ch={c.cast.boss} x={x} y={y} o={{ hat: "🎩", ...o }} />;
const baker = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="baker" c={c} ch={c.cast.baker} x={x} y={y} o={{ hat: "chefhat", ...o }} />;
const baby = (c: Ctx, x: number, y: number, o: PO = {}) => <P key="baby" c={c} ch={c.cast.baby} x={x} y={y} o={{ ...o }} />;

const Cookie: React.FC<{ x: number; y: number; r?: number; rot?: number; bite?: boolean }> = ({ x, y, r = 40, rot = 0, bite }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 40})`}>
    <circle r={40} fill="#c98a4b" {...st} strokeWidth={6} />
    {bite ? <circle cx={34} cy={-26} r={20} fill="#f1dfb8" stroke={INK} strokeWidth={5} /> : null}
    {[[-14, -12], [12, 12], [-6, 18], [14, -16], [-20, 10]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={6} fill="#4a2a18" />)}
  </g>
);
const Crumbs: React.FC<{ x: number; y: number; n?: number; spread?: number; frame: number; fall?: number }> = ({ x, y, n = 8, spread = 120, frame, fall = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <circle key={i} cx={x + (random(`cr${i}`) - 0.5) * spread} cy={y + (random(`cq${i}`) - 0.3) * spread * 0.5 + fall * ((frame * (2 + (i % 3))) % 90)} r={5 + (i % 3) * 2.5} fill="#c98a4b" stroke={INK} strokeWidth={2} />
    ))}
  </g>
);
const Badge: React.FC<{ x: number; y: number; s?: number; rot?: number; crumbs?: boolean }> = ({ x, y, s = 1, rot = 0, crumbs }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <polygon points="0,-62 17,-22 60,-20 26,8 38,50 0,26 -38,50 -26,8 -60,-20 -17,-22" fill={GOLD} {...st} strokeWidth={6} />
    <circle r={14} fill="#ff9d2e" stroke={INK} strokeWidth={4} />
    {crumbs ? [[-14, -30, 6], [20, -4, 7], [-30, 14, 5], [8, 30, 6], [30, -30, 5]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#c98a4b" stroke={INK} strokeWidth={2} />) : null}
  </g>
);

const Parcel: React.FC<{ x: number; y: number; w: number; h: number; i: number; torn?: boolean }> = ({ x, y, w, h, i, torn }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} fill={KRAFT[i % 5]} {...st} strokeWidth={5} />
    <rect x={-w / 8} y={-h} width={w / 4} height={h} fill="#f3e3b8" opacity={0.7} />
    <path d={`M${-w / 2},${-h / 2} H${w / 2}`} stroke="#6b4a28" strokeWidth={4} />
    <rect x={-w / 2 + 8} y={-h + 8} width={w * 0.32} height={h * 0.22} fill="#fffaf0" stroke={INK} strokeWidth={3} />
    {torn ? (
      <g>
        <path d={`M${-w / 2},${-h} L${-w / 4},${-h * 0.55} L0,${-h} L${w / 4},${-h * 0.5} L${w / 2},${-h} Z`} fill="#4a2f1a" {...st} strokeWidth={5} />
        <Cookie x={-w * 0.2} y={-h * 0.8} r={26} rot={-20} /><Cookie x={w * 0.18} y={-h * 0.82} r={24} rot={30} />
      </g>
    ) : null}
  </g>
);

const Goose: React.FC<{ x: number; y: number; s?: number; flip?: boolean; frame: number; walk?: number; cookie?: boolean; front?: boolean; look?: number }> = ({ x, y, s = 1, flip, frame, walk = 1, cookie, front, look = 0 }) => {
  const w = Math.sin(frame / 3) * walk;
  if (front)
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={0} cy={-90} rx={150} ry={110} fill="#fff" {...st} />
        <path d="M-40,-150 C-70,-300 -60,-420 -30,-470 L30,-470 C60,-420 70,-300 40,-150 Z" fill="#fff" {...st} />
        <ellipse cx={0} cy={-500} rx={78} ry={66} fill="#fff" {...st} />
        <circle cx={-34} cy={-520} r={17} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={34} cy={-520} r={17} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={-34 + look * 6} cy={-518} r={8} fill={INK} /><circle cx={34 + look * 6} cy={-518} r={8} fill={INK} />
        <path d="M-64,-546 L-16,-560 M64,-546 L16,-560" {...st} strokeWidth={6} />
        <path d="M-44,-480 Q0,-440 44,-480 L0,-450 Z" fill="#ff9d2e" {...st} strokeWidth={6} />
        {cookie ? <Cookie x={0} y={-454} r={42} bite /> : null}
        <path d="M-70,0 l-26,34 h60 Z M70,0 l26,34 h-60 Z" fill="#ff9d2e" {...st} strokeWidth={5} />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M-30,-60 l${-14 + w * 10},60 h-50 Z`} fill="#ff9d2e" {...st} strokeWidth={5} />
      <path d={`M40,-60 l${-14 - w * 10},60 h-50 Z`} fill="#ff9d2e" {...st} strokeWidth={5} />
      <path d="M-180,-120 Q-250,-200 -210,-250 Q-120,-170 -60,-230 Q120,-290 190,-170 Q150,-80 40,-60 Q-80,-50 -180,-120 Z" fill="#fff" {...st} />
      <path d={`M120,-190 C190,-260 120,-340 150,-${380 + w * 4} L170,-${380 + w * 4} C215,-330 250,-250 190,-170 Z`} fill="#fff" {...st} />
      <ellipse cx={176} cy={-396 - w * 4} rx={46} ry={36} fill="#fff" {...st} />
      <path d={`M210,-406 L290,-390 L214,-372 Z`} fill="#ff9d2e" {...st} strokeWidth={5} />
      <circle cx={186} cy={-410 - w * 4} r={7} fill={INK} />
      {cookie ? <Cookie x={282} y={-380} r={30} bite /> : null}
    </g>
  );
};

type OfficeOpts = { frame: number; hour?: number; min?: number; torn?: boolean; drawer?: number; bolt?: number; closed?: boolean; gooseX?: number; dusk?: number; ring?: number };
const Office: React.FC<OfficeOpts> = ({ frame, hour = 1, min = 30, torn, drawer = 0, bolt = 0, closed, gooseX, dusk = 0, ring = 0 }) => {
  const ha = (hour % 12) * 30 + min * 0.5;
  const ma = min * 6;
  return (
    <>
      <rect x={-500} y={-700} width={3400} height={G + 700} fill="#f1dfb8" />
      {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={-300 + i * 220} y={-700} width={90} height={G + 400} fill="#e8d3a2" opacity={0.6} />)}
      <rect x={-500} y={G - 300} width={3400} height={304} fill="#a7683d" {...st} strokeWidth={8} />
      <rect x={-500} y={G} width={3400} height={900} fill="#b07a4a" />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M-500,${G + 40 + i * 90} H2900`} stroke="#8c5c34" strokeWidth={5} />)}
      {/* door */}
      <g>
        <rect x={20} y={G - 800} width={340} height={800} fill="#6b3f22" {...st} strokeWidth={9} />
        <rect x={60} y={G - 760} width={260} height={760} fill="#8a4b2f" {...st} />
        <rect x={100} y={G - 720} width={180} height={300} fill={dusk > 0.5 ? "#ff8a5c" : "#bfe6f7"} {...st} />
        {dusk > 0.5 ? <circle cx={190} cy={G - 520} r={50} fill="#ffd27a" /> : null}
        <rect x={100} y={G - 720} width={180} height={300} fill="#ff6a3d" opacity={dusk * 0.4} />
        <circle cx={92 + 0} cy={G - 330} r={12} fill={GOLD} stroke={INK} strokeWidth={4} />
        <rect x={50 + bolt * 0} y={G - 400} width={30 + bolt * 120} height={24} rx={8} fill="#7e848c" {...st} strokeWidth={5} />
        <g transform={`translate(${200} ${G - 880}) rotate(${closed ? 0 : -6}) scale(1.3)`}>
          <rect x={-80} y={-26} width={160} height={52} rx={8} fill={closed ? RED : "#4fd1a5"} {...st} strokeWidth={5} />
          <text y={12} fontSize={34} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Montserrat">{closed ? "CLOSED" : "OPEN"}</text>
        </g>
      </g>
      {/* clock over the door */}
      <g transform={`translate(190 ${G - 1070}) rotate(${Math.sin(frame * 2.2) * ring * 4})`}>
        {ring > 0 ? [-1, 1].map((d) => <circle key={d} cx={d * 118} cy={-128} r={32} fill={GOLD} {...st} strokeWidth={5} />) : null}
        <circle r={134} fill="#fffaf0" {...st} strokeWidth={12} />
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d="M0,-112 v20" {...st} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
        <path d="M0,0 V-92" {...st} strokeWidth={9} transform={`rotate(${ma})`} />
        <path d="M0,0 V-62" {...st} strokeWidth={14} transform={`rotate(${ha})`} stroke={RED} />
        <circle r={10} fill={INK} />
      </g>
      {/* parcel shelves */}
      <g>
        <rect x={400} y={G - 1300} width={780} height={1160} fill="#8a4b2f" {...st} strokeWidth={9} />
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3, 4].map((k) => {
            const i = r * 5 + k;
            const cx = 480 + k * 150;
            const cy = G - 1260 + r * 270 + 250;
            const w = 100 + random(`pw${i}`) * 34;
            const h = 80 + random(`ph${i}`) * 70;
            return (
              <g key={i}>
                <rect x={cx - 70} y={cy - 250} width={140} height={250} fill="#5a3320" />
                <Parcel x={cx} y={cy - 6} w={w} h={h} i={i} torn={torn && r === 1 && k === 2} />
                {random(`p2${i}`) > 0.4 ? <Parcel x={cx + 4} y={cy - 6 - h - 4} w={w * 0.8} h={60 + random(`p3${i}`) * 40} i={i + 2} /> : null}
              </g>
            );
          }),
        )}
        {[0, 1, 2, 3].map((r) => <rect key={r} x={400} y={G - 1010 + r * 270} width={780} height={20} fill="#a5623a" {...st} strokeWidth={5} />)}
      </g>
      {/* window to the street */}
      <g>
        <rect x={1240} y={G - 1000} width={310} height={540} fill="#6b3f22" {...st} strokeWidth={9} />
        <clipPath id="winclip"><rect x={1262} y={G - 978} width={266} height={496} /></clipPath>
        <g clipPath="url(#winclip)">
          <rect x={1262} y={G - 978} width={266} height={500} fill={dusk > 0.5 ? "#ff9a6a" : "#bfe6f7"} />
          <rect x={1262} y={G - 640} width={266} height={170} fill="#c9b79c" />
          <rect x={1262} y={G - 700} width={266} height={90} fill="#e8b48a" />
          {gooseX !== undefined ? <Goose x={gooseX} y={G - 480} s={0.52} frame={frame} cookie={false} /> : null}
        </g>
        <path d={`M1395,${G - 978} V${G - 482} M1262,${G - 730} H1528`} {...st} strokeWidth={6} />
        <rect x={1226} y={G - 470} width={338} height={30} fill="#a5623a" {...st} strokeWidth={6} />
      </g>
      {/* poster */}
      <g transform={`translate(1830 ${G - 960}) rotate(-2)`}>
        <rect x={-130} y={-120} width={260} height={240} fill="#fffaf0" {...st} strokeWidth={6} />
        <circle cy={-30} r={52} fill="#c98a4b" stroke={INK} strokeWidth={5} />
        <path d="M-70,-90 L70,30 M70,-90 L-70,30" stroke={RED} strokeWidth={16} strokeLinecap="round" />
        <text y={86} fontSize={32} fontWeight={900} textAnchor="middle" fill={RED} fontFamily="Montserrat">NO EATING</text>
      </g>
      {/* desk */}
      <g>
        <rect x={1620} y={G - 340} width={770} height={56} rx={10} fill="#c98a4b" {...st} />
        <rect x={1650} y={G - 290} width={710} height={290} fill="#8a4b2f" {...st} strokeWidth={9} />
        <rect x={1700} y={G - 262} width={600} height={30} fill="#6b3f22" />
        {drawer > 0 ? (
          <g>
            <rect x={1720} y={G - 262} width={560} height={120} fill="#2a1a10" />
            <g>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Cookie key={i} x={1770 + i * 62} y={G - 262 - drawer * (16 + (i % 3) * 22)} r={34} rot={i * 40} bite={i % 3 === 0} />)}
              {[0, 1, 2, 3, 4].map((i) => <Cookie key={`u${i}`} x={1800 + i * 110} y={G - 262 - drawer * 54 - (i % 2) * 20} r={34} rot={i * 70 + 10} />)}
            </g>
            <g transform={`translate(0 ${drawer * 46}) rotate(${drawer * 3} 2000 ${G - 200})`}>
              <rect x={1700} y={G - 232} width={600} height={104} rx={10} fill="#a5623a" {...st} strokeWidth={8} />
              <circle cx={2000} cy={G - 178} r={16} fill={GOLD} stroke={INK} strokeWidth={4} />
            </g>
          </g>
        ) : (
          <g>
            <rect x={1700} y={G - 232} width={600} height={104} rx={10} fill="#a5623a" {...st} strokeWidth={8} />
            <circle cx={2000} cy={G - 180} r={16} fill={GOLD} stroke={INK} strokeWidth={4} />
          </g>
        )}
        <rect x={1900} y={G - 392} width={180} height={52} fill={GOLD} {...st} strokeWidth={5} />
        <text x={1990} y={G - 354} fontSize={34} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Montserrat">BOSS</text>
      </g>
    </>
  );
};

const Street: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Sky mood="day" frame={frame} />
    <Skyline mood="day" />
    <Cobbles mood="day" />
    {/* washing lines and flower boxes */}
    <path d="M-100,330 Q600,480 1300,330 T2500,330" fill="none" stroke={INK} strokeWidth={6} />
    {[100, 380, 620, 900, 1180, 1500, 1760, 2050].map((x, i) => (
      <g key={x} transform={`translate(${x} ${420 + Math.sin(x / 300) * 10}) rotate(${Math.sin(frame / 12 + i) * 6})`}>
        <path d="M-50,0 h100 v130 h-100 Z" fill={["#ff7eb6", "#5cc8e8", "#ffd166", "#9b8cff"][i % 4]} {...st} strokeWidth={5} />
      </g>
    ))}
    {[200, 760, 1500, 2060].map((x) => (
      <g key={x} transform={`translate(${x} ${G - 560})`}>
        <rect x={-110} width={220} height={60} fill="#8a4b2f" {...st} strokeWidth={6} />
        {[-70, -20, 30, 80].map((a, i) => <circle key={a} cx={a} cy={-18 - (i % 2) * 10} r={24} fill={["#ff7eb6", "#ffd166", "#ff6b6b", "#fff"][i]} {...st} strokeWidth={4} />)}
      </g>
    ))}
  </>
);

const Pram: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-170,-220 Q-170,-330 -60,-360 L60,-360 Q170,-330 170,-220 Z" fill="#ff7eb6" {...st} />
    <path d="M-190,-230 H190 Q170,-90 100,-70 H-100 Q-170,-90 -190,-230 Z" fill="#9b8cff" {...st} />
    <path d="M190,-230 L270,-300 V-100" fill="none" {...st} strokeWidth={14} />
    {[-110, 110].map((a) => <g key={a}><circle cx={a} cy={-34} r={44} fill="#fff" {...st} /><circle cx={a} cy={-34} r={10} fill={INK} /></g>)}
  </g>
);
const Crate: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-200} width={220} height={200} fill="#c98a4b" {...st} />
    <path d="M-110,-134 H110 M-110,-68 H110 M-110,-200 L110,0" stroke="#7a4a22" strokeWidth={8} />
  </g>
);
const Tray: React.FC<{ x: number; y: number; n?: number; rot?: number }> = ({ x, y, n = 5, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-150} y={0} width={300} height={22} rx={8} fill="#cfd4dc" {...st} strokeWidth={5} />
    {Array.from({ length: n }).map((_, i) => <Cookie key={i} x={-110 + i * 55} y={-22 + (i % 2) * 6} r={28} rot={i * 50} />)}
  </g>
);
const Ding: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) =>
  t < 0 || t > 0.5 ? null : (
    <g transform={`translate(${x} ${y})`} stroke={GOLD} strokeWidth={10} strokeLinecap="round" opacity={1 - t * 1.6}>
      {Array.from({ length: 8 }).map((_, i) => <path key={i} d="M0,-90 v-50" transform={`rotate(${i * 45}) scale(${0.6 + t})`} />)}
    </g>
  );

const sweat = (c: Ctx, x: number, y: number, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((k) => {
      const p = ((c.frame + k * 9) % 27) / 27;
      return <path key={k} d="M0,-18 C9,-4 13,3 13,9 A13,13 0 1 1 -13,9 C-13,3 -9,-4 0,-18 Z" fill="#7fd3ff" stroke={INK} strokeWidth={3} transform={`translate(${(k - 1) * 70} ${p * 90})`} opacity={1 - p * 0.7} />;
    })}
  </g>
);

const film_shots: Record<string, (c: Ctx) => Shot> = {
  // The badge is pinned on a guilty Pip (crumbs round his mouth); pull back.
  badge: (c) => {
    const pin = c.at("paid", 1.0);
    const fly = ease(c.t, pin - 0.5, pin);
    const bx = 1180 + (985 - 1180) * fly;
    const by = G - 330 + (G - 215 - (G - 330)) * fly - Math.sin(fly * Math.PI) * 140;
    return {
      cam: lerpCam({ x: 1040, y: G - 330, z: 2.3 }, { x: 1150, y: G - 470, z: 1.3 }, ease(c.t, 1.1, 2.5)),
      set: <Office frame={c.frame} hour={1} min={30} gooseX={1300 - ((c.frame * 3) % 200)} />,
      actors: (
        <>
          {pip(c, 930, G, { s: 2.7, mood: "shock", mouth: 0.3, hold: "🍪" })}
          <Crumbs x={990} y={G - 310} n={9} spread={120} frame={c.frame} fall={0.6} />
          {boss(c, 1340, G, { s: 2.7, flip: true, mood: "smug", rot: -6 })}
          <Badge x={bx} y={by} s={fly < 1 ? 1.1 : 1} rot={fly < 1 ? fly * 340 : 0} />
          <Ding x={985} y={G - 215} t={c.t - pin} />
        </>
      ),
    };
  },
  // The trouble itself: the parcels, the torn one, cookies flying.
  cookies: (c) => {
    const burst = c.at("cookies", 1.2);
    const p = Math.max(0, c.t - burst);
    return {
      cam: lerpCam({ x: 900, y: G - 520, z: 1.05 }, { x: 960, y: G - 470, z: 1.25 }, ease(c.t, 0, 2.4)),
      set: <Office frame={c.frame} hour={1} min={30} torn gooseX={1560 - ((c.frame * 4) % 330)} />,
      actors: (
        <>
          {boss(c, 1130, G, { s: 2.2, flip: true, mood: "angry", mouth: c.t > 0.3 ? 0.5 : 0 })}
          {pip(c, 720, G, { s: 2.0, mood: "shock", rot: Math.sin(c.frame / 5) * 3 })}
          <Crumbs x={790} y={G - 255} n={6} spread={70} frame={c.frame} fall={0.5} />
          {sweat(c, 740, G - 410)}
          {p > 0
            ? Array.from({ length: 7 }).map((_, i) => <Cookie key={i} x={780 + i * 40 + p * (160 + i * 40)} y={G - 920 - p * 120 + p * p * (500 + i * 40)} r={30} rot={i * 60 + p * 300} />)
            : null}
        </>
      ),
    };
  },
  // It was me: slam in on his stuffed cheeks.
  me: (c) => {
    const on = c.at("me", 0.5);
    const b = ease(c.t, on - 0.2, on + 0.2);
    return {
      cam: lerpCam({ x: 1120, y: G - 420, z: 2.1 }, { x: 1120, y: G - 440, z: 3.1 }, ease(c.t, 0, 0.35)),
      shake: b > 0 ? 6 : 0,
      set: <Office frame={c.frame} hour={1} min={31} torn />,
      actors: (
        <>
          {pip(c, 1050, G, { s: 3.0, mood: b > 0.5 ? "shock" : "smug", mouth: 0.3 + 0.5 * Math.abs(Math.sin(c.frame / 2.4)), hold: "🍪" })}
          <Crumbs x={1150} y={G - 340} n={14} spread={170} frame={c.frame} fall={1.2} />
          {b > 0.3 ? <Cookie x={1260} y={G - 190 + b * 260} r={46} rot={b * 200} bite /> : null}
        </>
      ),
    };
  },
  // He gets the badge, then the deadline.
  fired: (c) => {
    const cut = c.at("find", 1.7) - 0.05;
    if (c.t < cut) {
      const fly = ease(c.t, 0.2, 0.9);
      const bx = 1900 + (1500 - 1900) * fly;
      const by = G - 420 - Math.sin(fly * Math.PI) * 240;
      return {
        cam: lerpCam({ x: 1700, y: G - 430, z: 1.2 }, { x: 1700, y: G - 420, z: 1.35 }, ease(c.t, 0, cut)),
        set: <Office frame={c.frame} hour={1} min={32} drawer={0} />,
        actors: (
          <>
            {boss(c, 1950, G, { s: 2.3, flip: true, mood: "smug", mouth: 0.4 + 0.4 * Math.sin(c.frame / 3), rot: -5 + fly * 8 })}
            {pip(c, 1440, G, { s: 2.2, mood: "shock", sq: fly >= 1 ? -0.15 * (1 - ease(c.t, 0.9, 1.3)) : 0 })}
            {fly < 1 ? <Badge x={bx} y={by} s={1.1} rot={fly * 500} /> : <Badge x={1512} y={G - 250} s={0.9} />}
            <Ding x={1512} y={G - 250} t={c.t - 0.9} />
          </>
        ),
      };
    }
    const t = c.t - cut;
    const five = c.at("five", cut + 1.0) - cut;
    const tick = ease(t, five - 0.1, five + 0.5);
    return {
      cam: lerpCam({ x: 400, y: G - 640, z: 1.2 }, { x: 400, y: G - 580, z: 1.3 }, ease(t, 0, 2.5)),
      shake: tick > 0 && tick < 1 ? 5 : 0,
      set: <Office frame={c.frame} hour={1 + tick * 4} min={tick > 0 ? 0 : 32} ring={tick > 0.5 ? 1 : 0} />,
      actors: (
        <>
          {boss(c, 700, G, { s: 2.4, flip: true, mood: "angry", mouth: 0.3 + 0.6 * Math.abs(Math.sin(c.frame / 3)) })}
          {pip(c, 250, G, { s: 2.2, mood: "shock", rot: Math.sin(c.frame / 2) * 2 })}
          <Badge x={282} y={G - 250} s={0.8} />
          {sweat(c, 290, G - 440)}
        </>
      ),
    };
  },
  // Three quick tries in three places, cut on the words.
  search: (c) => {
    const tb = c.at("baby", 2.1) - 0.05;
    const tg = c.at("goose", 4.2) - 0.05;
    if (c.t < tb) {
      const t = c.t;
      const steal = ease(t, 1.0, 1.5);
      return {
        cam: lerpCam({ x: 1180, y: G - 480, z: 1.1 }, { x: 1230, y: G - 460, z: 1.3 }, ease(t, 0, tb)),
        set: (
          <>
            <Sky mood="day" frame={c.frame} />
            <Skyline mood="day" />
            <Cobbles mood="day" />
            <g transform="translate(-200 0)"><Bakery frame={c.frame} /></g>
          </>
        ),
        actors: (
          <>
            {baker(c, 1500, G, { s: 2.2, flip: true, mood: t < 0.5 ? "happy" : "shock", mouth: t > 0.5 ? 0.8 : 0.3, rot: t > 0.5 ? -6 : 0 })}
            <Tray x={1330} y={G - 250} n={4} rot={t > 0.5 ? -4 : 0} />
            {pip(c, 900 + ease(t, 0.2, 0.7) * 120, G, { s: 2.2, mood: "angry", hold: "🔍", rot: 6 * ease(t, 0.2, 0.7) })}
            <Badge x={980 + ease(t, 0.2, 0.7) * 120} y={G - 200} s={0.8} />
            <Crate x={560} y={G} s={1.3} />
            {steal > 0 && steal < 1 ? <Cookie x={1300 - 330 * steal} y={G - 270 - Math.sin(steal * Math.PI) * 200} r={28} rot={steal * 400} /> : null}
          </>
        ),
      };
    }
    if (c.t < tg) {
      const t = c.t - tb;
      const shake = Math.sin(t * 14) * 0.5;
      return {
        cam: lerpCam({ x: 1050, y: G - 480, z: 1.3 }, { x: 1080, y: G - 520, z: 1.5 }, ease(t, 0, 1.8)),
        set: <Street frame={c.frame} />,
        actors: (
          <>
            <Pram x={1450} y={G} s={1.3} />
            {/* the baby is held upside down and shaken */}
            {pip(c, 800, G, { s: 2.2, mood: "smug", rot: -5, mouth: 0.2 })}
            <Badge x={832} y={G - 200} s={0.8} />
            {baby(c, 1060, G - 470 - Math.abs(shake) * 40, { s: 1.7, rot: 180 + shake * 8, mood: "happy" })}
            {Array.from({ length: 5 }).map((_, i) => {
              const p = Math.max(0, t - 0.2 - i * 0.18);
              return p > 0 ? <text key={i} x={1000 - 80 + i * 40} y={G - 700 + p * 700 * (1 + i * 0.1)} fontSize={80} transform={`rotate(${p * 500} ${1000 + i * 40} ${G - 700})`}>{["🧸", "🔔", "🧦", "🍼", "🪀"][i]}</text> : null;
            })}
            <Crate x={1900} y={G} s={1.3} />
          </>
        ),
      };
    }
    const t = c.t - tg;
    const gx = 1250 + t * 130;
    const looks = t > 0.9;
    return {
      cam: lerpCam({ x: 1050, y: G - 480, z: 1.15 }, { x: 1250, y: G - 480, z: 1.2 }, ease(t, 0, 2.2)),
      set: <Street frame={c.frame} />,
      actors: (
        <>
          <Goose x={gx + 150} y={G} s={0.85} frame={c.frame} walk={looks ? 0.3 : 1} />
          {pip(c, 760 + t * 130, G, { s: 2.1, mood: looks ? "shock" : "smug", hold: "🔍", step: looks ? undefined : c.frame / 11, sq: looks ? -0.2 : 0 })}
          <Badge x={790 + t * 130} y={G - 190} s={0.8} />
          <Crate x={1010 + t * 130} y={G} s={1.3} />
        </>
      ),
    };
  },
  // The door is locked at five.
  five: (c) => {
    const lock = c.at("locked", 1.8);
    const b = ease(c.t, lock - 0.2, lock + 0.15);
    return {
      cam: lerpCam({ x: 520, y: G - 540, z: 1.1 }, { x: 500, y: G - 560, z: 1.3 }, ease(c.t, 0, 2.0)),
      shake: b > 0 && b < 1 ? 8 : 0,
      set: <Office frame={c.frame} hour={5} min={0} bolt={b} closed={b >= 1} dusk={1} ring={c.t < 0.8 ? 1 : 0} />,
      actors: (
        <>
          {boss(c, 470, G, { s: 2.4, flip: true, mood: "angry", hold: "🔑", rot: -4 })}
          {pip(c, 810, G, { s: 2.2, mood: "shock", rot: Math.sin(c.frame / 2) * 2 })}
          <Badge x={842} y={G - 250} s={0.8} />
          {sweat(c, 850, G - 450)}
        </>
      ),
    };
  },
  // Crumbs on the badge.
  crumbs: (c) => {
    const w = c.at("crumbs", 0.9);
    const p = ease(c.t, w - 0.2, w + 0.3);
    return {
      cam: lerpCam({ x: 1620, y: G - 440, z: 1.35 }, { x: 1560, y: G - 350, z: 1.85 }, ease(c.t, 0, 1.8)),
      set: <Office frame={c.frame} hour={5} min={0} dusk={1} />,
      actors: (
        <>
          {pip(c, 1470, G, { s: 2.4, mood: "shock", rot: -2 })}
          <Badge x={1512} y={G - 275} s={1.2} crumbs />
          {boss(c, 1860, G, { s: 2.6, flip: true, mood: "angry", hold: "🔍", rot: 3 + p * 6 })}
          {sweat(c, 1500, G - 500)}
          {p > 0 ? Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={1512 + (i - 3) * 22 + p * 40} cy={G - 250 + p * (80 + i * 22)} r={9} fill="#c98a4b" stroke={INK} strokeWidth={3} />) : null}
        </>
      ),
    };
  },
  // Eyes shut: Pip's lids come down over his eyes while the boss's shadow grows.
  eyes: (c) => {
    const sh = c.at("shut", 0.6);
    const lid = ease(c.t, sh - 0.1, sh + 0.25);
    const cam = lerpCam({ x: 1500, y: G - 440, z: 2.7 }, { x: 1500, y: G - 450, z: 3.1 }, ease(c.t, 0, 1.4));
    const ey = G - 3.0 * 175;
    return {
      cam,
      set: <Office frame={c.frame} hour={5} min={0} dusk={1} />,
      actors: (
        <>
          <path d={`M1240,${G - 1100} Q1400,${G - 1250} 1560,${G - 1100} L1640,${G - 600} L1180,${G - 600} Z`} fill={INK} opacity={0.35 + 0.1 * Math.sin(c.frame / 5)} />
          {pip(c, 1500, G, { s: 3.0, mood: "shock", rot: Math.sin(c.frame * 1.6) * 1.2 })}
          {[1425, 1590].map((ex, k) => (
            <g key={k}>
              <clipPath id={`lid${k}`}><circle cx={ex} cy={ey} r={62} /></clipPath>
              <g clipPath={`url(#lid${k})`}><rect x={ex - 70} y={ey - 70} width={140} height={140 * lid} fill="#69db7c" /></g>
              {lid > 0.6 ? <path d={`M${ex - 50},${ey + 6} Q${ex},${ey + 52} ${ex + 50},${ey + 6}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" /> : null}
            </g>
          ))}
          <Badge x={1550} y={G - 220} s={1.3} crumbs />
          {sweat(c, 1530, G - 560, 1.3)}
        </>
      ),
    };
  },
  // The drawer: stolen cookies spill out.
  drawer: (c) => {
    const o = c.at("opened", 0.8);
    const d = ease(c.t, o - 0.25, o + 0.35);
    const full = c.at("full", 2.0);
    const spill = ease(c.t, full - 0.1, full + 0.6);
    return {
      cam: lerpCam({ x: 1700, y: G - 600, z: 1.1 }, { x: 1860, y: G - 330, z: 1.65 }, ease(c.t, 0.1, 1.6)),
      shake: d > 0 && d < 1 ? 5 : 0,
      set: <Office frame={c.frame} hour={5} min={0} dusk={1} drawer={d + spill * 0.8} />,
      actors: (
        <>
          {boss(c, 2090, G - 330 * 0, { s: 2.3, flip: true, mood: "shock", rot: 5, mouth: 0.1 })}
          {pip(c, 1560, G, { s: 2.2, mood: "shock", mouth: 0.15 + 0.6 * spill })}
          <Badge x={1592} y={G - 250} s={0.8} crumbs />
          {spill > 0 ? Array.from({ length: 6 }).map((_, i) => <Cookie key={i} x={1780 - spill * (60 + i * 40) + i * 90} y={G - 180 + spill * 60 - Math.sin(spill * Math.PI) * 120} r={34} rot={i * 90 + spill * 200} bite={i % 2 === 0} />) : null}
          <Crumbs x={1900} y={G - 120} n={14} spread={400} frame={c.frame} />
          <Crumbs x={2085} y={G - 270} n={7} spread={90} frame={c.frame} fall={0.4} />
        </>
      ),
    };
  },
  // The final deal; the goose watches from the window.
  goose: (c) => {
    const w = c.at("mouth", 0.8);
    const g = c.at("goose", 3.0);
    const sw = ease(c.t, g - 0.4, g + 0.4);
    const pop = ease(c.t, g - 0.6, g - 0.2);
    return {
      cam: lerpCam({ x: 1850, y: G - 450, z: 1.5 }, { x: 1620, y: G - 560, z: 1.0 }, sw),
      set: <Office frame={c.frame} hour={5} min={1} dusk={1} drawer={1.6} />,
      actors: (
        <>
          <g transform={`translate(0 ${(1 - pop) * 700})`}><Goose x={1395} y={G - 440} s={0.9} frame={c.frame} front cookie look={0} /></g>
          {pip(c, 1720, G, { s: 2.2, mood: "smug", mouth: c.t > g ? 0.2 : 0 })}
          <Badge x={1752} y={G - 250} s={0.8} crumbs />
          {boss(c, 2000, G, { s: 2.6, flip: true, mood: "smug", rot: c.t > w ? -8 : 0, mouth: 0.4 })}
          {c.t > w && c.t < w + 0.7 ? <Crumbs x={1940} y={G - 290} n={10} spread={160} frame={c.frame} fall={1} /> : null}
        </>
      ),
    };
  },
};

export const film: Film = {
  shots: film_shots,
  beats: [
    { scene: "badge", word: "paid", sound: "ding", volume: 0.6 },
    { scene: "cookies", word: "cookies", sound: "pop", volume: 0.5 },
    { scene: "me", word: "me", sound: "vineBoom", volume: 0.5 },
    { scene: "fired", word: "badge", sound: "ding", volume: 0.5 },
    { scene: "fired", word: "five", sound: "riser", volume: 0.4 },
    { scene: "search", word: "baby", sound: "boing", volume: 0.5 },
    { scene: "search", word: "goose", sound: "whoosh", volume: 0.4 },
    { scene: "five", word: "locked", sound: "thud", volume: 0.8 },
    { scene: "crumbs", word: "crumbs", sound: "tick", volume: 0.5 },
    { scene: "drawer", word: "opened", sound: "swish", volume: 0.6 },
    { scene: "drawer", word: "full", sound: "pop", volume: 0.5 },
    { scene: "goose", word: "goose", sound: "recordScratch", volume: 0.5 },
  ],
};
