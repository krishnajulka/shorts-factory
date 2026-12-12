import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import React, { useMemo } from "react";
import { AbsoluteFill, CalculateMetadataFunction, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bottom, BottomKind, CLEAN_BOTTOMS, bottomSounds } from "../satisfying";
import { Captions, chunkStarts } from "./Captions";
import { FollowCard } from "./FollowCard";
import { ToonDefs } from "./characters";
import { SceneView, focusPoint } from "./SceneView";
import { MusicBed, RISER_SECONDS, SceneEffects, musicMood } from "./Soundtrack";
import { STAGE_H, STAGE_W } from "./settings";
import { Stickers, stickerTimes } from "./Stickers";
import { Character, RenderScene, RenderStory } from "./types";

// Font and sound effects ship in public/ so rendering never fetches from the
// internet (the cloud machine's proxy blocks downloads made by the renderer).
const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900" });
// Chunky cartoon font for captions and the hook (Luckiest Guy, Apache 2.0).
const captionFont = "Luckiest Guy";
loadFont({ family: captionFont, url: staticFile("fonts/LuckiestGuy-Regular.ttf"), weight: "400" });
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

export const FPS = 30;
// Cut each scene this long after its last word starts, dropping TTS dead air.
const TAIL = 0.7;
const END_PAD = 4; // no frozen tail: the loop restarts almost instantly

export const layout = (story: RenderStory) => {
  let from = 0;
  return story.scenes.map((scene, index) => {
    const last = scene.words[scene.words.length - 1]?.start ?? scene.duration;
    const frames = Math.ceil(Math.min(scene.duration, last + TAIL) * FPS);
    const item = { scene, from, frames, index };
    from += frames;
    return item;
  });
};

export const calculateMetadata: CalculateMetadataFunction<{ story: RenderStory }> = ({ props }) => {
  const items = layout(props.story);
  const last = items[items.length - 1];
  return { durationInFrames: last.from + last.frames + END_PAD };
};

const seedOf = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7);

// A hard cut to a new framing on every caption chunk.
const SHOTS = [
  { z: 1.0, f: 0, rot: 0 },
  { z: 1.55, f: 1, rot: 0 },
  { z: 1.2, f: 0.6, rot: -3 },
  { z: 1.8, f: 1, rot: 3 },
];

// Story-only Instagram layout: the story fills the whole 1080x1920 frame.
// The world is drawn 1080x960, so the camera shows a taller window
// (720x1280 world px at z=1) and the sky/wall above and the ground below are
// bled outward by stretching the world's top and bottom strips.
const FULL_W = 1080;
const FULL_H = 1920;
const FULL_BASE = 1.5; // screen px per world px at z=1
const BLEED_TOP = 700;
const BLEED_BOTTOM = 320;
const STRIP = 24; // world rows stretched into each bleed

const StoryStage: React.FC<{ scene: RenderScene; cast: Record<string, Character>; index: number; seconds: number; full?: boolean }> = ({
  scene,
  cast,
  index,
  seconds,
  full,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { words } = scene;
  const t = frame / fps;

  const starts = chunkStarts(words);
  const chunk = Math.max(0, starts.filter((s) => (words[s]?.start ?? Infinity) <= t).length - 1);
  const chunkStart = words[starts[chunk]]?.start ?? 0;
  // Never hold one framing longer than MAX_HOLD seconds: a long caption chunk
  // or a pause still gets a fresh cut (static shots are where viewers swipe).
  const extra = Math.floor(Math.max(0, t - chunkStart) / MAX_HOLD);
  const shot = SHOTS[(index + chunk + extra) % SHOTS.length];
  const shotStart = chunkStart + extra * MAX_HOLD;

  const lastWord = [...words].reverse().find((w) => w.start <= t);
  const punch = lastWord ? interpolate(t - lastWord.start, [0, 0.12], [1.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const whip = interpolate(frame, [0, 6], [1.3, 1], { extrapolateRight: "clamp" });
  const drift = 1 + Math.max(0, t - shotStart) * 0.07;
  // Cold open: the very first frame is a tight close-up on the hero's face
  // that snaps out to the scene in under half a second, with an impact hit
  // and a short shake: movement before the viewer can decide to swipe.
  const open = index === 0 ? interpolate(frame, [0, OPEN_FRAMES], [1, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 0;
  const z = shot.z * punch * (index === 0 ? 1 : whip) * drift * (shot.rot ? 1.06 : 1) * (1 + open * 0.9);
  const f = shot.f + (1 - shot.f) * open;

  const [fx, fy] = focusPoint(scene, cast);
  const OW = full ? FULL_W : STAGE_W;
  const OH = full ? FULL_H : STAGE_H;
  const scale = z * (full ? FULL_BASE : 1);
  const halfW = OW / (2 * scale);
  const halfH = OH / (2 * scale);
  const minY = full ? -BLEED_TOP : 0;
  const maxY = STAGE_H + (full ? BLEED_BOTTOM : 0);
  const cx = Math.min(Math.max(STAGE_W / 2 + (fx - STAGE_W / 2) * f, halfW), STAGE_W - halfW);
  // During the cold open, frame the face low so the hook card never covers it.
  // Full layout: the screen is twice as tall, so lift the focus less.
  const lift = (full ? 60 : 150) * open;
  const cy = Math.min(Math.max(STAGE_H / 2 + (fy - lift - STAGE_H / 2) * f, minY + halfH), maxY - halfH);
  const shake =
    // "shake": one camera jolt at the scene start that settles (not a constant vibration).
    (scene.effects?.includes("shake") ? Math.sin(t * 22) * 12 * Math.exp(-t * 4) : 0) +
    (index === 0 ? Math.sin(frame * 3.3) * 14 * Math.max(0, 1 - frame / OPEN_FRAMES) : 0) +
    // A gentle handheld sway so even a calm shot is never perfectly still.
    Math.sin(t * 1.7 + index) * 3;

  // Scene cuts whip-pan in from the right with horizontal motion blur. Never on
  // the very first scene: frame 0 is what viewers judge before swiping.
  const cut = index > 0 ? interpolate(frame, [0, WHIP_FRAMES], [1, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 0;
  const blurId = `whip-${scene.id}`;

  return (
    <svg width={OW} height={OH} viewBox={`0 0 ${OW} ${OH}`} style={{ display: "block", overflow: "hidden" }}>
      <ToonDefs />
      <defs>
        <filter id={blurId} x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${cut * 38} 0`} />
        </filter>
        <radialGradient id="cine-vignette" cx="0.5" cy="0.45" r="0.8">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.5} />
        </radialGradient>
      </defs>
      <g transform={`translate(${cut * 380} 0)`} filter={cut > 0.01 ? `url(#${blurId})` : undefined}>
        <g transform={`translate(${OW / 2 + shake} ${OH / 2}) rotate(${shot.rot}) scale(${scale}) translate(${-cx} ${-cy})`}>
          {full ? (
            <>
              <svg x={-60} y={-BLEED_TOP} width={STAGE_W + 120} height={BLEED_TOP + 6} viewBox={`0 6 ${STAGE_W} ${STRIP}`} preserveAspectRatio="none">
                <SceneView scene={scene} cast={cast} endSeconds={seconds} />
              </svg>
              <svg x={-60} y={STAGE_H - 6} width={STAGE_W + 120} height={BLEED_BOTTOM + 6} viewBox={`0 ${STAGE_H - STRIP - 6} ${STAGE_W} ${STRIP}`} preserveAspectRatio="none">
                <SceneView scene={scene} cast={cast} endSeconds={seconds} />
              </svg>
            </>
          ) : null}
          <SceneView scene={scene} cast={cast} endSeconds={seconds} />
        </g>
      </g>
      <rect width={OW} height={OH} fill="url(#cine-vignette)" />
    </svg>
  );
};

// The hook card stays until the first sentence has been said (1.6-2.6 s).
const hookSeconds = (scene?: RenderScene) => {
  const words = scene?.words ?? [];
  const end = words.findIndex((w) => /[.!?]["”]?$/.test(w.word));
  const at = end >= 0 ? (words[end + 1]?.start ?? words[end].start + 0.4) : 2.2;
  return Math.min(2.6, Math.max(1.6, at));
};

const WHIP_FRAMES = 7;
const OPEN_FRAMES = 13; // cold-open snap-out (~0.43 s)
const MAX_HOLD = 1.3; // longest a framing may stay before a fresh cut (s)

// Big suspense line on screen from frame 0. It slams in, stays only while the
// first sentence is said (so it never competes with the captions for long) and
// sits below Instagram's top bar.
const HookCard: React.FC<{ text: string; seconds: number }> = ({ text, seconds }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t > seconds) return null;
  const slam = interpolate(frame, [0, 5], [1.1, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return (
    <div
      style={{
        position: "absolute",
        top: 170,
        left: 50,
        right: 50,
        textAlign: "center",
        fontFamily: captionFont,
        fontWeight: 400,
        fontSize: 92,
        lineHeight: 1.05,
        color: "#fff",
        textTransform: "uppercase",
        WebkitTextStroke: "16px #000",
        paintOrder: "stroke fill",
        textShadow: "0 10px 0 rgba(0,0,0,0.6)",
        scale: slam * (1 + Math.sin(t * 6) * 0.03),
        rotate: `${interpolate(frame, [0, 5], [-3, -1], { extrapolateRight: "clamp" })}deg`,
        opacity: interpolate(t, [seconds - 0.25, seconds], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}
    >
      <span style={{ background: "#ff2d55", padding: "4px 22px", borderRadius: 18, WebkitTextStroke: "10px #000" }}>{text}</span>
    </div>
  );
};

// Quiet pitched blips for the bottom loop's events (ring breaks, landings...).
const BottomSounds: React.FC<{ kind: BottomKind; seed: number; racers?: string[] }> = ({ kind, seed, racers }) => {
  const { durationInFrames } = useVideoConfig();
  const sounds = useMemo(() => bottomSounds(kind, durationInFrames, seed, racers), [kind, durationInFrames, seed, racers]);
  const src = sfx(
    kind === "race" ? "whip" : kind === "soap" ? "whoosh" : kind === "parkour" || kind === "parkour3d" ? "thud" : kind === "growball" ? "pop" : kind === "sandcut" ? "thud" : kind === "jarfill" ? "tick" : ["plinko", "wheel", "territory", "stack", "dominoes", "obby"].includes(kind) ? "mouseClick" : "ding",
  );
  const volume = kind === "parkour" || kind === "parkour3d" ? 0.16 : kind === "plinko" ? 0.25 : kind === "growball" ? 0.22 : kind === "sandcut" ? 0.14 : 0.18;
  return (
    <>
      {sounds.map((s, i) => (
        <Sequence key={i} from={s.frame} durationInFrames={FPS} name={`bottom ${i}`} layout="none">
          <Audio src={src} volume={volume} playbackRate={s.rate} />
        </Sequence>
      ))}
    </>
  );
};

export const StoryShort: React.FC<{ story: RenderStory; full?: boolean }> = ({ story, full }) => {
  const items = layout(story);
  const seed = seedOf(story.id);
  const bottom = story.bottom ?? CLEAN_BOTTOMS[seed % CLEAN_BOTTOMS.length];
  const mood = musicMood(story, seed);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ top: 0, height: full ? FULL_H : STAGE_H, overflow: "hidden" }}>
        {items.map(({ scene, from, frames, index }) => (
          <Sequence key={scene.id} from={from} durationInFrames={frames} name={scene.id}>
            <StoryStage scene={scene} cast={story.cast} index={index} seconds={frames / FPS} full={full} />
            <Stickers stickers={scene.stickers} words={scene.words} seed={scene.id} />
          </Sequence>
        ))}
      </AbsoluteFill>
      {full ? null : (
        <>
          <AbsoluteFill style={{ top: STAGE_H, height: STAGE_H }}>
            <Bottom kind={bottom} seed={seed} racers={story.racers} />
          </AbsoluteFill>
          <BottomSounds kind={bottom} seed={seed} racers={story.racers} />
        </>
      )}
      {mood ? <MusicBed mood={mood} items={items} /> : null}
      {items.length > 2 ? (
        <Sequence from={Math.max(0, items[items.length - 1].from - Math.round(RISER_SECONDS * FPS))} durationInFrames={Math.round(RISER_SECONDS * FPS)} name="riser">
          <Audio src={sfx("riser")} volume={0.25} />
        </Sequence>
      ) : null}
      {items.map(({ scene, from, frames, index }) => (
        <Sequence key={`a-${scene.id}`} from={from} durationInFrames={frames} name={`voice ${scene.id}`}>
          <Audio src={staticFile(scene.file)} />
          {index > 0 ? <Audio src={sfx("whoosh")} volume={0.3} /> : null}
          {/* Frame-0 impact: a hit plus a swish under the cold-open snap. */}
          {index === 0 ? <Audio src={sfx("thud")} volume={0.55} /> : null}
          {index === 0 ? <Audio src={sfx("swish")} volume={0.4} /> : null}
          {scene.sfx ? <Audio src={sfx(scene.sfx)} volume={0.35} /> : null}
          <SceneEffects scene={scene} fps={FPS} />
          {stickerTimes(scene.stickers, scene.words).map((s) => (
            <Sequence key={s.word} from={Math.round(s.at * FPS)} durationInFrames={FPS} layout="none">
              <Audio src={sfx("pop")} volume={0.45} />
            </Sequence>
          ))}
          <Captions words={scene.words} fontFamily={captionFont} keywords={story.keywords} top={full ? 640 : 960} />
        </Sequence>
      ))}
      {story.hook && story.hookCard !== false ? <HookCard text={story.hook} seconds={hookSeconds(items[0]?.scene)} /> : null}
      {story.followCard ? <FollowCard text={story.followCard} fontFamily={captionFont} /> : null}
    </AbsoluteFill>
  );
};
