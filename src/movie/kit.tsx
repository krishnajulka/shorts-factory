import React from "react";
import { Easing, interpolate } from "remotion";
import { CharacterView, characterHeight } from "../engine/characters";
import { Character, Mood, RenderScene } from "../engine/types";
import { Cobbles, Fence, GROUND, LampPost, Notice, Sky, Skyline } from "./sets";

// THE MOVIE KIT: everything a film in src/movie/films/ needs besides its own drawings.
// A film gives one function per line of the story: where the camera is, what set is
// drawn, and who moves, at `t` seconds into that line. See the MOVIE STYLE section of
// STORY_GUIDE.md and the model film films/2026-12-13-lone-shoes-movie.tsx.

export const FPS = 30;
export const TAIL = 0.35; // seconds of picture after each line before the cut; Shorts from 2026-12-27 use 0.1 (scene.tail, set by make.mjs)

export type Cam = { x: number; y: number; z: number }; // world point at the centre of the frame, and zoom
export type Shot = { cam: Cam; set: React.ReactNode; actors: React.ReactNode; fx?: React.ReactNode; shake?: number; warm?: boolean; grey?: boolean; sepia?: boolean };
// t: seconds into the line; dur: length of the line; at("word", fallback): when that word is said.
export type Ctx = { t: number; dur: number; frame: number; scene: RenderScene; cast: Record<string, Character>; at: (word: string, fallback: number) => number };
// Plays public/sfx/<sound>.wav when `word` is said in scene `scene`.
export type Beat = { scene: string; word: string; sound: string; volume: number };
export type Film = { shots: Record<string, (c: Ctx) => Shot>; beats?: Beat[] };

export const lerpCam = (a: Cam, b: Cam, p: number): Cam => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, z: a.z + (b.z - a.z) * p });
export const ease = (t: number, from: number, to: number) => interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

// Yapton's square: the shoe fence, houses, clock tower and lamp.
export const Square: React.FC<{ mood: "day" | "dusk"; frame: number; taken?: number; wind?: number }> = ({ mood, frame, taken, wind }) => (
  <>
    <Sky mood={mood} frame={frame} />
    <Skyline mood={mood} />
    <Cobbles mood={mood} />
    <LampPost x={900} mood={mood} frame={frame} />
    <Fence frame={frame} mood={mood} taken={taken} wind={wind} />
    <Notice x={1830} y={GROUND - 520} />
  </>
);

export type WhoOptions = { s?: number; flip?: boolean; mood?: Mood; hat?: string; hold?: string; step?: number; talk?: boolean; y?: number; rot?: number; missingLeg?: "left" | "right"; cane?: boolean };
// Draws a cast member standing at world x. Pass `step` (c.frame / 7 to / 20) while walking.
export const who = (ctx: Ctx, id: string, x: number, o: WhoOptions = {}) => (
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
    missingLeg={o.missingLeg}
    cane={o.cane}
    talk={o.talk ? 0.35 + 0.35 * Math.abs(Math.sin(ctx.frame / 3)) : 0}
  />
);

// Camera centre for a close-up of Pip that keeps his mouth well above the captions (screen y ~1500).
export const pipFace = (c: Ctx, s = 1.5) => GROUND - characterHeight(c.cast.pip) * s * 0.6;

// A speech bubble with a short mark in it ("!", "?!"); p 0..1 pops it in.
export const Bubble: React.FC<{ x: number; y: number; p: number; text: string }> = ({ x, y, p, text }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1, p * 3)})`}>
      <ellipse cx={0} cy={0} rx={90} ry={66} fill="#fff" stroke="#15121c" strokeWidth={6} />
      <polygon points="-20,50 10,58 -30,100" fill="#fff" stroke="#15121c" strokeWidth={6} />
      <text x={0} y={22} fontSize={64} fontWeight={900} textAnchor="middle" fill="#e63946" fontFamily="Montserrat">
        {text}
      </text>
    </g>
  );
