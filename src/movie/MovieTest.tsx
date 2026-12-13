import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "../engine/Captions";
import { CharacterView, ToonDefs, characterHeight } from "../engine/characters";
import { cue } from "../engine/SceneView";
import { Character, Mood, RenderScene, RenderStory } from "../engine/types";
import { Bakery, Cobbles, Crutch, FENCE_SHOES, Fence, Fog, GROUND, Houses, LampPost, Mill, NINA_DOOR_X, Notice, Shoe, ShoeShop, Sky, Skyline, TAKEN_SHOE } from "./sets";

// MOVIE TEST (not used by the posting pipeline). The lone-shoes opening as a
// short animated film: a drawn set for each place, a moving camera, close-ups
// and a cut on each line, all in code. Render: node scripts/movie-test.mjs

const FPS = 30;
const captionFont = "Luckiest Guy";
loadFont({ family: "Montserrat", url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900" });
loadFont({ family: captionFont, url: staticFile("fonts/LuckiestGuy-Regular.ttf"), weight: "400" });

const TAIL = 0.35; // seconds of picture after each line before the cut
const CATCHPHRASE = 1.15; // "Yap! Yap! YAP!" (public/sfx/catchphrase.wav, 0.96 s) plus a beat
const sceneSeconds = (s: RenderScene) => s.duration + TAIL + (s.catchphrase === "after" ? CATCHPHRASE : 0);

export const movieMetadata: CalculateMetadataFunction<{ story: RenderStory }> = ({ props }) => ({
  durationInFrames: Math.ceil(props.story.scenes.reduce((n, s) => n + sceneSeconds(s), 0) * FPS) + FPS,
});

type Cam = { x: number; y: number; z: number };
const lerpCam = (a: Cam, b: Cam, p: number): Cam => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, z: a.z + (b.z - a.z) * p });
const ease = (t: number, from: number, to: number) => interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

type Shot = { cam: Cam; set: React.ReactNode; actors: React.ReactNode; fx?: React.ReactNode; shake?: number; warm?: boolean; grey?: boolean; sepia?: boolean };
type Ctx = { t: number; dur: number; frame: number; scene: RenderScene; cast: Record<string, Character>; at: (word: string, fallback: number) => number };

const Square: React.FC<{ mood: "day" | "dusk"; frame: number; taken?: number; wind?: number }> = ({ mood, frame, taken, wind }) => (
  <>
    <Sky mood={mood} frame={frame} />
    <Skyline mood={mood} />
    <Cobbles mood={mood} />
    <LampPost x={900} mood={mood} frame={frame} />
    <Fence frame={frame} mood={mood} taken={taken} wind={wind} />
    <Notice x={1830} y={GROUND - 520} />
  </>
);

// The story: Mr. Ode lost his right leg at the mill; Nina was born without a left foot.
const LEGS: Record<string, "left" | "right" | undefined> = { ode: "right", nina: "left" };

const who = (ctx: Ctx, id: string, x: number, o: { s?: number; flip?: boolean; mood?: Mood; hat?: string; hold?: string; step?: number; talk?: boolean; y?: number; rot?: number }) => (
  <CharacterView
    key={id}
    character={ctx.cast[id]}
    x={x}
    y={o.y ?? GROUND}
    groundY={GROUND}
    s={o.s ?? 1.5}
    flip={o.flip}
    mood={o.mood}
    hat={o.hat}
    hold={o.hold}
    step={o.step}
    rot={o.rot}
    missingLeg={LEGS[id]}
    cane={id === "ode"}
    talk={o.talk ? 0.35 + 0.35 * Math.abs(Math.sin(ctx.frame / 3)) : 0}
  />
);

// One function per line of the story: where the camera is, what's on set,
// and who moves, at `t` seconds into that line.
// Camera centre for a Pip close-up that keeps his mouth well above the captions (screen y ~1500).
const pipFace = (c: Ctx, s = 1.5) => GROUND - characterHeight(c.cast.pip) * s * 0.6;

const Bubble: React.FC<{ x: number; y: number; p: number; text: string }> = ({ x, y, p, text }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1, p * 3)})`}>
      <ellipse cx={0} cy={0} rx={90} ry={66} fill="#fff" stroke="#15121c" strokeWidth={6} />
      <polygon points="-20,50 10,58 -30,100" fill="#fff" stroke="#15121c" strokeWidth={6} />
      <text x={0} y={22} fontSize={64} fontWeight={900} textAnchor="middle" fill="#e63946" fontFamily="Montserrat">
        {text}
      </text>
    </g>
  );

const SHOTS: Record<string, (c: Ctx) => Shot> = {
  // "Every lone shoe in Yapton must hang on one fence. Bin one, and you owe the king a gold coin." + Yap! Yap! YAP!
  rule: (c) => {
    const bin = c.at("bin", c.dur * 0.5);
    if (c.t >= c.dur) {
      // The catchphrase: Pip, close up, right in the lens.
      return {
        cam: lerpCam({ x: 640, y: pipFace(c), z: 3.0 }, { x: 640, y: pipFace(c), z: 3.4 }, ease(c.t, c.dur, c.dur + 1)),
        set: <Square mood="day" frame={c.frame} />,
        actors: who(c, "pip", 640, { hat: "🧢", hold: "✉️", mood: "happy", talk: true }),
        shake: 5,
      };
    }
    if (c.t < bin) {
      // Opens on one shoe already swinging, then pulls back to the whole fence.
      const sh = FENCE_SHOES[12];
      return {
        cam: lerpCam({ x: sh.x, y: sh.y - 20, z: 3.4 }, { x: 1150, y: 1080, z: 1.0 }, ease(c.t, 0.1, bin)),
        set: <Square mood="day" frame={c.frame} wind={1.6} />,
        actors: who(c, "pip", interpolate(c.t, [0.4, bin], [-150, 640], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), { hat: "🧢", hold: "✉️", step: c.frame / 14, s: 1.4 }),
      };
    }
    // Cut: the king's notice, and a gold coin spinning in.
    const coin = c.at("coin", c.dur * 0.85);
    const q = ease(c.t, coin - 0.4, coin);
    return {
      cam: lerpCam({ x: 1830, y: GROUND - 520, z: 2.2 }, { x: 1830, y: GROUND - 540, z: 2.8 }, ease(c.t, bin, c.dur)),
      set: <Square mood="day" frame={c.frame} />,
      actors: (
        <g transform={`translate(${1830 + 150 - q * 40} ${GROUND - 380 - q * 60}) scale(${Math.abs(Math.cos(c.frame / 4)) * q} ${q})`}>
          <circle r={56} fill="#ffd23f" stroke="#b8860b" strokeWidth={8} />
          <text y={22} fontSize={60} fontWeight={900} textAnchor="middle" fill="#b8860b" fontFamily="Montserrat">
            1
          </text>
        </g>
      ),
      shake: c.t - bin < 0.25 ? 6 : 0,
    };
  },
  // "I'm Pip, the mailman, and the biggest yapper in town. Tell me a secret, and the whole town knows by lunch."
  pip: (c) => {
    const whole = c.at("whole", c.dur * 0.6);
    if (c.t < whole) {
      return {
        cam: lerpCam({ x: 640, y: GROUND - 260, z: 2.3 }, { x: 640, y: GROUND - 280, z: 1.9 }, ease(c.t, 0, whole)),
        set: <Square mood="day" frame={c.frame} />,
        actors: who(c, "pip", 640, { hat: "🧢", hold: "✉️", mood: "smug", talk: true }),
      };
    }
    // Cut wide: the news jumps from neighbour to neighbour.
    const p = (k: number) => ease(c.t, whole + k * 0.35, whole + k * 0.35 + 0.2);
    return {
      cam: lerpCam({ x: 1200, y: GROUND - 420, z: 1.15 }, { x: 1250, y: GROUND - 400, z: 1.25 }, ease(c.t, whole, c.dur + TAIL)),
      set: <Square mood="day" frame={c.frame} />,
      actors: (
        <>
          {who(c, "pip", 640, { hat: "🧢", hold: "✉️", mood: "happy", talk: true })}
          {who(c, "baker", 1050, { hat: "chefhat", mood: "shock", flip: true, s: 1.3 })}
          {who(c, "nina", 1450, { mood: "shock", s: 1.2 })}
          {who(c, "king", 1850, { hat: "crown", mood: "shock", flip: true, s: 1.4 })}
          <Bubble x={1110} y={GROUND - 420} p={p(0)} text="!" />
          <Bubble x={1500} y={GROUND - 400} p={p(1)} text="!!" />
          <Bubble x={1910} y={GROUND - 460} p={p(2)} text="?!" />
        </>
      ),
    };
  },
  // The baker laughed at the fence. "Who on earth needs one old shoe?"
  baker: (c) => {
    const who2 = c.at("who", c.dur * 0.45);
    const close = c.t >= who2;
    const laugh = Math.sin(c.frame / 2) * 8;
    return {
      cam: close ? lerpCam({ x: 1480, y: GROUND - 300, z: 2.5 }, { x: 1480, y: GROUND - 310, z: 2.8 }, ease(c.t, who2, c.dur)) : lerpCam({ x: 1200, y: GROUND - 450, z: 1.05 }, { x: 1320, y: GROUND - 380, z: 1.5 }, ease(c.t, 0, who2)),
      set: (
        <>
          <Sky mood="day" frame={c.frame} />
          <Cobbles mood="day" />
          <Bakery frame={c.frame} />
        </>
      ),
      actors: who(c, "baker", 1480, { hat: "chefhat", mood: "smug", flip: true, talk: close, rot: laugh }),
      fx: Array.from({ length: 6 }).map((_, i) => {
        const q = ((c.frame + i * 7) % 30) / 30;
        return <circle key={i} cx={1480 + Math.cos(i) * 120 * q} cy={GROUND - 330 - q * 160} r={18 + q * 30} fill="#ffffff" opacity={0.6 * (1 - q)} />;
      }),
    };
  },
  // "One foggy Thursday, old Mr. Ode limped to the fence and slipped a brown boot under his coat."
  ode: (c) => {
    const slipped = c.at("slipped", c.dur * 0.6);
    const sh = FENCE_SHOES[TAKEN_SHOE];
    // He stands beside the boot, so it never hangs in front of his face.
    const stand = sh.x + 160;
    const fog = <Fog frame={c.frame} />;
    if (c.t < slipped) {
      const odeX = interpolate(c.t, [0.2, slipped - 0.2], [2350, stand], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const walking = odeX > stand + 5;
      const limp = walking ? Math.abs(Math.sin(c.frame / 10)) * 18 : 0;
      return {
        cam: lerpCam({ x: 1500, y: GROUND - 520, z: 1.05 }, { x: 1400, y: GROUND - 380, z: 1.4 }, ease(c.t, 0, slipped)),
        set: <Square mood="day" frame={c.frame} wind={0.5} />,
        actors: (
          <>
            {who(c, "pip", 830, { hat: "🧢", mood: "shock", s: 1.0 })}
            {who(c, "ode", odeX, { mood: "happy", flip: true, step: walking ? c.frame / 20 : undefined, y: GROUND - limp, rot: walking ? Math.sin(c.frame / 10) * 6 : 0 })}
          </>
        ),
        fx: fog,
        grey: true,
      };
    }
    // Close-up: the boot comes down off its string into his hand on "boot", then slides in
    // behind his coat by "coat". It is drawn behind him, so the coat hides it.
    const under = c.at("under", c.dur * 0.85);
    const grab = ease(c.t, slipped + 0.1, c.at("boot", c.dur * 0.8) + 0.1);
    const tuck = ease(c.t, under, Math.max(under + 0.4, c.at("coat", c.dur * 0.95) + 0.1));
    const hand = { x: stand - 150, y: GROUND - 185 };
    const bootX = sh.x + (hand.x - sh.x) * grab + (stand - 20 - hand.x) * tuck;
    const bootY = sh.y + (hand.y - sh.y) * grab + 25 * tuck;
    return {
      cam: lerpCam({ x: sh.x + 150, y: GROUND - 230, z: 2.1 }, { x: sh.x + 150, y: GROUND - 240, z: 2.35 }, ease(c.t, slipped, c.dur + TAIL)),
      set: <Square mood="day" frame={c.frame} taken={TAKEN_SHOE} wind={0.4} />,
      actors: (
        <>
          {tuck < 1 ? (
            <g transform={`translate(${bootX} ${bootY}) rotate(${12 * (1 - grab) - 10 * tuck})`}>
              <Shoe color={sh.color} s={0.62} boot />
            </g>
          ) : null}
          {who(c, "ode", stand, { mood: "happy", flip: true })}
        </>
      ),
      fx: fog,
      grey: true,
    };
  },
  // "I followed him to Nina's blue door. She opened it on one crutch, holding a red sneaker."
  door: (c) => {
    const opened = c.at("opened", c.dur * 0.5);
    const odeX = interpolate(c.t, [0, opened - 0.2], [300, NINA_DOOR_X - 230], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    const pipX = odeX - 520;
    const open = ease(c.t, opened - 0.5, opened + 0.2);
    const walking = c.t < opened - 0.2;
    const cam = lerpCam({ x: odeX + 150, y: GROUND - 330, z: 1.5 }, { x: NINA_DOOR_X - 60, y: GROUND - 300, z: 1.9 }, ease(c.t, opened - 0.4, opened + 0.6));
    return {
      cam,
      set: (
        <>
          <Sky mood="day" frame={c.frame} />
          <Cobbles mood="day" />
          <Houses open={open} />
        </>
      ),
      actors: (
        <>
          {who(c, "pip", pipX, { hat: "🧢", mood: "shock", s: 1.0, step: walking ? c.frame / 7 : undefined })}
          {who(c, "ode", odeX, { mood: "happy", step: walking ? c.frame / 20 : undefined, y: GROUND - (walking ? Math.abs(Math.sin(c.frame / 10)) * 18 : 0) })}
          {open > 0.5 ? (
            <>
              <Crutch x={NINA_DOOR_X + 110} />
              {who(c, "nina", NINA_DOOR_X + 20, { mood: "happy", flip: true })}
              <g transform={`translate(${NINA_DOOR_X - 60} ${GROUND - 160})`}>
                <Shoe color="#e63946" s={0.62} left />
              </g>
            </>
          ) : null}
        </>
      ),
      fx: <Fog frame={c.frame} amount={0.5} />,
      grey: true,
    };
  },
  // "They swapped without a word. A right boot for her. A left sneaker for him."
  swap: (c) => {
    const swapped = c.at("swapped", 0.3);
    const right = c.at("right", c.dur * 0.45);
    const left = c.at("left", c.dur * 0.75);
    const odeX = NINA_DOOR_X - 230;
    const ninaX = NINA_DOOR_X + 20;
    const swap = ease(c.t, swapped, swapped + 0.8);
    const gap = ninaX - odeX - 140;
    const shoeA = { x: odeX + 70 + gap * swap, y: GROUND - 160 - Math.sin(swap * Math.PI) * 140 };
    const shoeB = { x: ninaX - 70 - gap * swap, y: GROUND - 160 - Math.sin(swap * Math.PI) * 180 };
    const two: Cam = { x: (odeX + ninaX) / 2, y: GROUND - 280, z: 2.0 };
    const cam = c.t < right ? two : c.t < left ? lerpCam({ x: ninaX, y: GROUND - 230, z: 2.6 }, { x: ninaX, y: GROUND - 220, z: 2.8 }, ease(c.t, right, left)) : lerpCam({ x: odeX, y: GROUND - 230, z: 2.6 }, { x: odeX, y: GROUND - 220, z: 2.8 }, ease(c.t, left, c.dur));
    return {
      cam,
      set: (
        <>
          <Sky mood="day" frame={c.frame} />
          <Cobbles mood="day" />
          <Houses open={1} />
        </>
      ),
      actors: (
        <>
          {who(c, "ode", odeX, { mood: "happy" })}
          <Crutch x={ninaX + 90} />
          {who(c, "nina", ninaX, { mood: "happy", flip: true })}
          <g transform={`translate(${shoeA.x} ${shoeA.y})`}>
            <Shoe color={FENCE_SHOES[TAKEN_SHOE].color} s={0.62} boot />
          </g>
          <g transform={`translate(${shoeB.x} ${shoeB.y})`}>
            <Shoe color="#e63946" s={0.62} left />
          </g>
        </>
      ),
      warm: true,
    };
  },
  // "Mr. Ode lost his right leg at the mill. Nina was born without a left foot. Shops only sell pairs."
  why: (c) => {
    const nina = c.at("nina", c.dur * 0.38);
    const shops = c.at("shops", c.dur * 0.72);
    if (c.t < nina) {
      return {
        cam: lerpCam({ x: 1300, y: GROUND - 500, z: 1.2 }, { x: 1500, y: GROUND - 450, z: 1.5 }, ease(c.t, 0, nina)),
        set: <Mill frame={c.frame} />,
        actors: who(c, "ode", 1000, { mood: "sad", s: 1.4 }),
        sepia: true,
      };
    }
    if (c.t < shops) {
      return {
        cam: lerpCam({ x: NINA_DOOR_X + 20, y: GROUND - 260, z: 2.4 }, { x: NINA_DOOR_X + 20, y: GROUND - 270, z: 2.7 }, ease(c.t, nina, shops)),
        set: (
          <>
            <Sky mood="day" frame={c.frame} />
            <Cobbles mood="day" />
            <Houses open={1} />
          </>
        ),
        actors: (
          <>
            <Crutch x={NINA_DOOR_X + 110} />
            {who(c, "nina", NINA_DOOR_X + 20, { mood: "sad", flip: true })}
          </>
        ),
      };
    }
    return {
      cam: lerpCam({ x: 1200, y: GROUND - 520, z: 1.3 }, { x: 1200, y: GROUND - 420, z: 2.2 }, ease(c.t, shops, c.dur + TAIL)),
      set: <ShoeShop />,
      actors: null,
    };
  },
  // "The king made that law for them years ago, and never told anyone why."
  king: (c) => ({
    cam: lerpCam({ x: 1500, y: GROUND - 480, z: 1.2 }, { x: 1620, y: GROUND - 380, z: 1.9 }, ease(c.t, 0, c.dur + TAIL)),
    set: <Square mood="dusk" frame={c.frame} wind={0.5} />,
    actors: who(c, "king", 1620, { hat: "crown", mood: "happy", flip: true, s: 1.6 }),
    warm: true,
  }),
  // "My mouth was already opening. "Yap, yap..." Then I saw them laughing together."
  yap: (c) => {
    const then = c.at("then", c.dur * 0.6);
    if (c.t < then) {
      return {
        cam: lerpCam({ x: 640, y: pipFace(c), z: 3.0 }, { x: 640, y: pipFace(c), z: 3.6 }, ease(c.t, 0, then)),
        set: <Square mood="dusk" frame={c.frame} />,
        actors: who(c, "pip", 640, { hat: "🧢", mood: "smug", talk: true }),
        shake: c.t > then - 0.8 ? 3 : 0,
      };
    }
    const hop = Math.abs(Math.sin((c.t - then) * 7)) * 30;
    return {
      cam: { x: NINA_DOOR_X - 105, y: GROUND - 300, z: 2.0 },
      set: (
        <>
          <Sky mood="dusk" frame={c.frame} />
          <Cobbles mood="dusk" />
          <Houses open={1} />
        </>
      ),
      actors: (
        <>
          {who(c, "ode", NINA_DOOR_X - 230, { mood: "happy", y: GROUND - hop })}
          <Crutch x={NINA_DOOR_X + 110} />
          {who(c, "nina", NINA_DOOR_X + 20, { mood: "happy", flip: true, y: GROUND - hop })}
        </>
      ),
      warm: true,
    };
  },
  // "For once, the biggest yapper in Yapton kept a secret. And that's why" (loops to the first line)
  end: (c) => {
    const sh = FENCE_SHOES[12];
    const p = ease(c.t, c.dur * 0.35, c.dur + TAIL);
    return {
      // Starts on Pip with his finger to his lips, ends on the same swinging shoe the Short opens on.
      cam: lerpCam({ x: 700, y: GROUND - 280, z: 2.0 }, { x: sh.x, y: sh.y - 20, z: 3.4 }, p),
      set: <Square mood="day" frame={c.frame} wind={1.6} />,
      actors: who(c, "pip", 700, { hat: "🧢", hold: "✉️", mood: "happy" }),
    };
  },
};

const SceneFilm: React.FC<{ scene: RenderScene; cast: Record<string, Character>; dur: number }> = ({ scene, cast, dur }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shot = (SHOTS[scene.id] ?? SHOTS.pip)({ t, dur, frame, scene, cast, at: (w, f) => cue(scene.words, w) ?? f });
  const sx = shot.shake ? Math.sin(frame * 2.3) * shot.shake : 0;
  const sy = shot.shake ? Math.cos(frame * 3.1) * shot.shake : 0;
  const { x, y, z } = shot.cam;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <ToonDefs />
      <defs>
        <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <g transform={`translate(${540 + sx} ${960 + sy}) scale(${z}) translate(${-x} ${-y})`}>
        {shot.set}
        {shot.actors}
        {shot.fx}
      </g>
      {shot.warm ? <rect width={1080} height={1920} fill="#ff9a3c" opacity={0.08} /> : null}
      {shot.grey ? <rect width={1080} height={1920} fill="#9aa3b5" opacity={0.18} /> : null}
      {shot.sepia ? <rect width={1080} height={1920} fill="#a0703c" opacity={0.3} /> : null}
      <rect width={1080} height={1920} fill="url(#vignette)" />
    </svg>
  );
};

// The channel catchphrase, big on screen while Pip shouts it.
const YapText: React.FC = () => {
  const frame = useCurrentFrame();
  const words = ["YAP!", "YAP!", "YAP!"];
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 900 }}>
      {words.map((w, i) => {
        const at = [0, 12, 23][i];
        const p = interpolate(frame - at, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ fontFamily: captionFont, fontSize: 150 + i * 40, color: i === 2 ? "#ffd23f" : "#ffffff", WebkitTextStroke: "10px #15121c", paintOrder: "stroke", transform: `scale(${p}) rotate(${(i - 1) * 6}deg)`, lineHeight: 1 }}>
            {w}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Sounds on the beats: a whoosh on every cut, and effects where things happen.
const beatSounds = (scene: RenderScene): { at: number; sound: string; volume: number }[] => {
  const at = (w: string) => cue(scene.words, w);
  const out = [{ at: 0, sound: "whoosh", volume: 0.25 }];
  const add = (w: string, sound: string, volume: number) => {
    const s = at(w);
    if (s !== null) out.push({ at: s, sound, volume });
  };
  if (scene.id === "rule") {
    add("bin", "thud", 0.45);
    add("coin", "ding", 0.35);
  }
  if (scene.id === "pip") add("whole", "pop", 0.35);
  if (scene.id === "baker") add("who", "recordScratch", 0.2);
  if (scene.id === "ode") add("slipped", "swish", 0.35);
  if (scene.id === "door") add("opened", "uiSwitch", 0.3);
  if (scene.id === "swap") add("swapped", "sparkle", 0.4);
  if (scene.id === "why") add("shops", "thud", 0.3);
  if (scene.id === "yap") add("then", "riser", 0.2);
  return out;
};

export const MovieTest: React.FC<{ story: RenderStory }> = ({ story }) => {
  const { durationInFrames } = useVideoConfig();
  let from = 0;
  const items = story.scenes.map((scene) => {
    const frames = Math.ceil(sceneSeconds(scene) * FPS);
    const item = { scene, from, frames };
    from += frames;
    return item;
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "#15121c" }}>
      {items.map(({ scene, from: f, frames }, i) => (
        <Sequence key={scene.id} from={f} durationInFrames={i === items.length - 1 ? durationInFrames - f : frames} name={scene.id}>
          <SceneFilm scene={scene} cast={story.cast} dur={scene.duration} />
          <Captions words={scene.words} fontFamily={captionFont} keywords={story.keywords} top={1500} />
          <Audio src={staticFile(scene.file)} />
          {scene.catchphrase === "after" ? (
            <Sequence from={Math.round(scene.duration * FPS)} durationInFrames={Math.round(CATCHPHRASE * FPS)} layout="none">
              <Audio src={staticFile("sfx/catchphrase.wav")} />
              <YapText />
            </Sequence>
          ) : null}
          {beatSounds(scene).map((b, k) => (
            <Sequence key={k} from={Math.round(b.at * FPS)} durationInFrames={2 * FPS} layout="none">
              <Audio src={staticFile(`sfx/${b.sound}.wav`)} volume={b.volume} />
            </Sequence>
          ))}
        </Sequence>
      ))}
      <Audio src={staticFile("music/mystery.wav")} loop volume={0.08} />
    </AbsoluteFill>
  );
};
