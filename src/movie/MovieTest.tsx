import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "../engine/Captions";
import { CharacterView, ToonDefs } from "../engine/characters";
import { cue } from "../engine/SceneView";
import { Character, Mood, RenderScene, RenderStory } from "../engine/types";
import { Bakery, Cobbles, FENCE_SHOES, Fence, GROUND, Houses, LampPost, NINA_DOOR_X, Notice, Shoe, Sky, Skyline, TAKEN_SHOE } from "./sets";

// MOVIE TEST (not used by the posting pipeline). The lone-shoes opening as a
// short animated film: a drawn set for each place, a moving camera, close-ups
// and a cut on each line, all in code. Render: node scripts/movie-test.mjs

const FPS = 30;
const captionFont = "Luckiest Guy";
loadFont({ family: "Montserrat", url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900" });
loadFont({ family: captionFont, url: staticFile("fonts/LuckiestGuy-Regular.ttf"), weight: "400" });

const TAIL = 0.35; // seconds of picture after each line before the cut

export const movieMetadata: CalculateMetadataFunction<{ story: RenderStory }> = ({ props }) => ({
  durationInFrames: Math.ceil(props.story.scenes.reduce((n, s) => n + s.duration + TAIL, 0) * FPS) + FPS,
});

type Cam = { x: number; y: number; z: number };
const lerpCam = (a: Cam, b: Cam, p: number): Cam => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, z: a.z + (b.z - a.z) * p });
const ease = (t: number, from: number, to: number) => interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

type Shot = { cam: Cam; set: React.ReactNode; actors: React.ReactNode; fx?: React.ReactNode; shake?: number; warm?: boolean };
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
    talk={o.talk ? 0.35 + 0.35 * Math.abs(Math.sin(ctx.frame / 3)) : 0}
  />
);

// One function per line of the story: where the camera is, what's on set,
// and who moves, at `t` seconds into that line.
const SHOTS: Record<string, (c: Ctx) => Shot> = {
  // "In our town, nobody ever throws away a single shoe. The king made it law."
  hook: (c) => {
    const king = c.at("king", c.dur * 0.6);
    if (c.t < king) {
      // Opens on one shoe already swinging, then pulls back to the whole fence.
      const sh = FENCE_SHOES[12];
      const p = ease(c.t, 0.2, king);
      const walk = interpolate(c.t, [0.6, king], [-150, 520], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return {
        cam: lerpCam({ x: sh.x, y: sh.y - 20, z: 3.4 }, { x: 1150, y: 1080, z: 1.0 }, p),
        set: <Square mood="day" frame={c.frame} wind={1.6} />,
        actors: who(c, "pip", walk, { hat: "🧢", hold: "✉️", mood: "shock", step: c.frame / 14, s: 1.4 }),
      };
    }
    // Cut: push in on the king's notice.
    const p = ease(c.t, king, c.dur + TAIL);
    return {
      cam: lerpCam({ x: 1830, y: GROUND - 520, z: 2.2 }, { x: 1830, y: GROUND - 540, z: 2.8 }, p),
      set: <Square mood="day" frame={c.frame} />,
      actors: null,
      shake: c.t - king < 0.25 ? 6 : 0,
    };
  },
  // "I'm Pip, Yapton's mailman. Old shoes hang by the hundreds on the fence by the square."
  fence: (c) => {
    const old = c.at("old", c.dur * 0.45);
    const p = ease(c.t, old - 0.2, c.dur + TAIL);
    return {
      // Medium shot on Pip, then the camera slides along the fence.
      cam: lerpCam({ x: 560, y: GROUND - 260, z: 2.1 }, { x: 1500, y: GROUND - 300, z: 1.45 }, p),
      set: <Square mood="day" frame={c.frame} />,
      actors: who(c, "pip", 520, { hat: "🧢", hold: "✉️", mood: "happy", talk: c.t < old }),
    };
  },
  // The baker snorted, "Who would want old shoes? Nobody wears just one!"
  mock: (c) => {
    const nobody = c.at("nobody", c.dur * 0.55);
    const close = c.t >= nobody;
    const p = ease(c.t, 0, nobody);
    const shake = close ? Math.sin(c.frame / 2) * 10 : 0;
    return {
      cam: close ? { x: 1480, y: GROUND - 300, z: 2.6 } : lerpCam({ x: 1200, y: GROUND - 450, z: 1.05 }, { x: 1320, y: GROUND - 380, z: 1.5 }, p),
      set: (
        <>
          <Sky mood="day" frame={c.frame} />
          <Cobbles mood="day" />
          <Bakery frame={c.frame} />
        </>
      ),
      actors: (
        <>
          {who(c, "pip", 820, { hat: "🧢", hold: "✉️", mood: "happy", s: 1.3 })}
          {who(c, "baker", 1480, { hat: "👨‍🍳", mood: "smug", flip: true, talk: true, rot: shake })}
        </>
      ),
      fx: close
        ? Array.from({ length: 6 }).map((_, i) => {
            const q = ((c.frame + i * 7) % 30) / 30;
            return <circle key={i} cx={1480 + Math.cos(i) * 120 * q} cy={GROUND - 330 - q * 160} r={18 + q * 30} fill="#ffffff" opacity={0.7 * (1 - q)} />;
          })
        : null,
    };
  },
  // "Somebody did wear one. Thursday at dusk, old Mr. Ode took a single left shoe from the fence."
  ode: (c) => {
    const took = c.at("took", c.dur * 0.65);
    const sh = FENCE_SHOES[TAKEN_SHOE];
    if (c.t < took) {
      // Dusk falls; Mr. Ode shuffles in. Pip watches from behind the lamp post.
      const p = ease(c.t, 0, took);
      const odeX = interpolate(c.t, [0.3, took], [2350, sh.x + 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return {
        cam: lerpCam({ x: 1500, y: GROUND - 520, z: 1.05 }, { x: 1400, y: GROUND - 380, z: 1.4 }, p),
        set: <Square mood="dusk" frame={c.frame} wind={0.6} />,
        actors: (
          <>
            {who(c, "pip", 830, { hat: "🧢", mood: "shock", s: 1.0 })}
            {who(c, "ode", odeX, { mood: "happy", flip: true, step: odeX > sh.x + 95 ? c.frame / 18 : undefined })}
          </>
        ),
        warm: true,
      };
    }
    // Cut: close-up as the single shoe comes off its string.
    const lift = ease(c.t, took, took + 0.7);
    const fx = sh.x;
    const fy = sh.y - lift * 120;
    return {
      cam: lerpCam({ x: sh.x + 40, y: sh.y - 80, z: 2.7 }, { x: sh.x + 50, y: sh.y - 110, z: 3.0 }, ease(c.t, took, c.dur + TAIL)),
      set: <Square mood="dusk" frame={c.frame} taken={TAKEN_SHOE} wind={0.4} />,
      actors: (
        <>
          {who(c, "ode", sh.x + 90, { mood: "happy", flip: true })}
          <g transform={`translate(${fx} ${fy}) rotate(${(1 - lift) * 12})`}>
            <Shoe color={sh.color} s={0.62} left />
          </g>
        </>
      ),
      warm: true,
    };
  },
  // "He hurried to young Nina's door with the shoe. She handed him a right shoe, and they swapped, grinning."
  nina: (c) => {
    const handed = c.at("handed", c.dur * 0.45);
    const swapped = c.at("swapped", c.dur * 0.75);
    const odeX = interpolate(c.t, [0, handed - 0.2], [300, NINA_DOOR_X - 230], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    const open = ease(c.t, handed - 0.9, handed - 0.2);
    const ninaX = interpolate(c.t, [handed - 0.3, handed + 0.3], [NINA_DOOR_X + 80, NINA_DOOR_X + 20], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const swap = ease(c.t, swapped, swapped + 0.6);
    const grin = c.t > swapped + 0.5;
    const hop = grin ? Math.abs(Math.sin((c.t - swapped) * 7)) * 30 : 0;
    // Tracking shot that follows Mr. Ode, settling into a two-shot at the door.
    const follow: Cam = { x: odeX + 250, y: GROUND - 330, z: 1.6 };
    const two: Cam = { x: (odeX + ninaX) / 2, y: GROUND - 300, z: 1.9 };
    const cam = lerpCam(follow, two, ease(c.t, handed - 0.4, handed + 0.6));
    const shoeA = { x: odeX + 70 + (ninaX - odeX - 140) * swap, y: GROUND - 150 - Math.sin(swap * Math.PI) * 120 };
    const shoeB = { x: ninaX - 70 - (ninaX - odeX - 140) * swap, y: GROUND - 150 - Math.sin(swap * Math.PI) * 160 };
    return {
      cam,
      set: (
        <>
          <Sky mood="dusk" frame={c.frame} />
          <Cobbles mood="dusk" />
          <Houses open={open} />
        </>
      ),
      actors: (
        <>
          {who(c, "ode", odeX, { mood: "happy", step: c.t < handed - 0.2 ? c.frame / 9 : undefined, y: GROUND - hop })}
          {open > 0.5 ? who(c, "nina", ninaX, { mood: "happy", flip: true, y: GROUND - hop }) : null}
          <g transform={`translate(${shoeA.x} ${shoeA.y})`}>
            <Shoe color={FENCE_SHOES[TAKEN_SHOE].color} s={0.62} left />
          </g>
          {open > 0.5 ? (
            <g transform={`translate(${shoeB.x} ${shoeB.y})`}>
              <Shoe color="#f15bb5" s={0.62} />
            </g>
          ) : null}
        </>
      ),
      fx: grin
        ? Array.from({ length: 8 }).map((_, i) => {
            const q = Math.min(1, (c.t - swapped - 0.5) * 1.5);
            return <circle key={i} cx={(odeX + ninaX) / 2 + Math.cos(i * 0.8) * 260 * q} cy={GROUND - 420 - Math.sin(i * 0.8) * 200 * q} r={10} fill="#ffe066" opacity={1 - q * 0.7} />;
          })
        : null,
      warm: true,
    };
  },
};

const SceneFilm: React.FC<{ scene: RenderScene; cast: Record<string, Character>; dur: number }> = ({ scene, cast, dur }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shot = (SHOTS[scene.id] ?? SHOTS.fence)({ t, dur, frame, scene, cast, at: (w, f) => cue(scene.words, w) ?? f });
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
      <rect width={1080} height={1920} fill="url(#vignette)" />
    </svg>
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
  if (scene.id === "hook") add("king", "thud", 0.45);
  if (scene.id === "mock") add("nobody", "recordScratch", 0.25);
  if (scene.id === "ode") add("took", "pop", 0.4);
  if (scene.id === "nina") {
    add("handed", "uiSwitch", 0.3);
    add("swapped", "sparkle", 0.4);
  }
  return out;
};

export const MovieTest: React.FC<{ story: RenderStory }> = ({ story }) => {
  const { durationInFrames } = useVideoConfig();
  let from = 0;
  const items = story.scenes.map((scene) => {
    const frames = Math.ceil((scene.duration + TAIL) * FPS);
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
