import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "../engine/Captions";
import { ToonDefs } from "../engine/characters";
import { cue } from "../engine/SceneView";
import { Character, RenderScene, RenderStory } from "../engine/types";
import { films } from "./films";
import { FPS, Film, TAIL } from "./kit";

// THE MOVIE STYLE (owner decision 2026-12-13): every Short is a small animated film, full
// screen: a drawn set for each place, a moving camera, close-ups and a cut on each line.
// The film itself (sets, camera, actors) is src/movie/films/<story id>.tsx.

const captionFont = "Luckiest Guy";
loadFont({ family: "Montserrat", url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900" });
loadFont({ family: captionFont, url: staticFile("fonts/LuckiestGuy-Regular.ttf"), weight: "400" });

const CATCHPHRASE = 1.15; // "Yap! Yap! YAP!" (public/sfx/catchphrase.wav, 0.96 s) plus a beat
// About 10 dB under the voice: clearly heard, never over the words (owner, 2026-12-22; 0.08 was inaudible).
// The mystery tune is recorded louder than the other two.
const MUSIC_VOLUME = { playful: 0.25, mystery: 0.19, tense: 0.25 };
const sceneSeconds = (s: RenderScene) => s.duration + (s.tail ?? TAIL) + (s.catchphrase === "after" ? CATCHPHRASE : 0);

export const movieMetadata: CalculateMetadataFunction<{ story: RenderStory }> = ({ props }) => ({
  durationInFrames: Math.ceil(props.story.scenes.reduce((n, s) => n + sceneSeconds(s), 0) * FPS) + FPS,
});

const SceneFilm: React.FC<{ film: Film; scene: RenderScene; cast: Record<string, Character>; dur: number }> = ({ film, scene, cast, dur }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const draw = film.shots[scene.id];
  if (!draw) throw new Error(`The film has no shot for scene "${scene.id}"`);
  const shot = draw({ t, dur, frame, scene, cast, at: (w, f) => cue(scene.words, w) ?? f });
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

// Sounds on the beats: a whoosh on every cut, and the film's own effects on its words.
const beatSounds = (film: Film, scene: RenderScene): { at: number; sound: string; volume: number }[] => [
  { at: 0, sound: "whoosh", volume: 0.25 },
  ...(film.beats ?? []).flatMap((b) => {
    const at = b.scene === scene.id ? cue(scene.words, b.word) : null;
    return at === null ? [] : [{ at, sound: b.sound, volume: b.volume }];
  }),
];

export const StoryMovie: React.FC<{ story: RenderStory }> = ({ story }) => {
  const film = films[story.id];
  if (!film) throw new Error(`No film for "${story.id}" in src/movie/films/`);
  const music = story.music ?? "mystery";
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
          <SceneFilm film={film} scene={scene} cast={story.cast} dur={scene.duration} />
          <Captions words={scene.words} fontFamily={captionFont} keywords={story.keywords} top={1500} />
          <Audio src={staticFile(scene.file)} />
          {scene.catchphrase === "after" ? (
            <Sequence from={Math.round(scene.duration * FPS)} durationInFrames={Math.round(CATCHPHRASE * FPS)} layout="none">
              <Audio src={staticFile("sfx/catchphrase.wav")} />
              <YapText />
            </Sequence>
          ) : null}
          {beatSounds(film, scene).map((b, k) => (
            <Sequence key={k} from={Math.round(b.at * FPS)} durationInFrames={2 * FPS} layout="none">
              <Audio src={staticFile(`sfx/${b.sound}.wav`)} volume={b.volume} />
            </Sequence>
          ))}
        </Sequence>
      ))}
      {music === "none" ? null : <Audio src={staticFile(`music/${music}.wav`)} loop volume={MUSIC_VOLUME[music]} />}
    </AbsoluteFill>
  );
};
