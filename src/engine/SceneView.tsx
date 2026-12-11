import React from "react";
import { Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterView, Item, characterHeight } from "./characters";
import { Backdrop, GROUND_Y, LIGHTS, RIVER_Y, STAGE_H, STAGE_W, deckSag } from "./settings";
import { ActorSpec, Character, Mood, RenderScene, TimedWord } from "./types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);
const FEET_Y = GROUND_Y + 30;

export const cleanWord = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");

// Seconds into the scene when `word` is first spoken, or null.
export const cue = (words: TimedWord[], word?: string) => {
  if (!word) return null;
  const hit = words.find((w) => cleanWord(w.word) === cleanWord(word));
  return hit ? hit.start : null;
};

type ActorState = {
  spec: ActorSpec;
  character: Character;
  x: number;
  y: number;
  s: number;
  rot: number;
  flip: boolean;
  mood: Mood;
  hold: string | null;
  hat: string | null;
  step?: number;
  squash: number;
  dust?: number; // seconds since the body hit the ground (dust puff)
  tears?: boolean;
};

// Mouth openness 0..1 at time t: syllable-ish flaps across the word being said.
const talkAt = (words: TimedWord[], t: number, active?: (i: number) => boolean) => {
  for (let i = words.length - 1; i >= 0; i--) {
    if (words[i].start > t) continue;
    if (active && !active(i)) return 0;
    const dur = Math.min((words[i + 1]?.start ?? words[i].start + 0.4) - words[i].start, 0.45);
    const since = t - words[i].start;
    if (since > dur) return 0;
    const syllables = Math.max(1, (cleanWord(words[i].word).match(/[aeiouy]+/g) ?? []).length);
    return Math.abs(Math.sin((Math.PI * since * syllables) / dur));
  }
  return 0;
};

// Which words are inside quotation marks (dialogue).
const quotedWords = (words: TimedWord[]) => {
  let inside = false;
  return words.map((w) => {
    const opens = /^["“]/.test(w.word);
    const closes = /["”][.,!?]*$/.test(w.word) && !(opens && w.word.length === 1);
    const was = inside || opens;
    if (opens) inside = true;
    if (closes) inside = false;
    return was;
  });
};

// Springy jiggle that decays: used after landings and mood changes.
const jiggle = (since: number, amount: number) => (since < 0 || since > 0.6 ? 0 : amount * Math.exp(-since * 7) * Math.cos(since * 28));

const SWING_L = 380;
const SWING_PIVOT_Y = FEET_Y - 520;

// A fall that reads as a real fall: a stumble, gravity (slow then fast), a
// landing squash with dust, a beat lying there, then getting back up.
const tumble = (since: number, forward: boolean, s: number) => {
  const dir = forward ? 1 : -1;
  const LAND = forward ? 0.55 : 0.4;
  const UP = 1.6;
  const STOOD = 2.3;
  if (since < 0) return null;
  let rot: number;
  let lift = 0;
  if (since < LAND) {
    // forward: a little stumble then topple; backward: feet fly up in a quick arc
    rot = forward
      ? interpolate(since, [0, 0.14, LAND], [0, 14, 90], { ...clamp, easing: Easing.in(Easing.quad) })
      : interpolate(since, [0, LAND], [0, 90], { ...clamp, easing: Easing.in(Easing.cubic) });
    lift = forward ? interpolate(since, [0, 0.12, 0.3], [0, 22, 0], clamp) : interpolate(since, [0, 0.16, LAND], [0, 70, 0], clamp);
  } else if (since < UP) {
    rot = 90;
  } else {
    rot = interpolate(since, [UP, STOOD], [90, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  }
  // Lying down: lift by half the body's thickness so it rests on the ground.
  const lying = rot / 90;
  return {
    rot: rot * dir,
    y: -lift - lying * 72 * s,
    x: forward ? interpolate(since, [0, LAND], [0, 70], { ...clamp, easing: Easing.out(Easing.quad) }) : interpolate(since, [0, LAND], [0, -30], clamp),
    squash: jiggle(since - LAND, -0.55) + jiggle(since - STOOD, 0.3),
    dust: since >= LAND ? since - LAND : undefined,
    down: since < STOOD - 0.2,
  };
};

const actorState = (spec: ActorSpec, character: Character, t: number, end: number, words: TimedWord[]): ActorState => {
  const c = cue(words, spec.at);
  const trigger = c ?? 0;
  const since = t - trigger;
  let mood: Mood = spec.mood ?? "happy";
  let hold: string | null = spec.hold ?? null;
  let hat: string | null = spec.hat ?? null;
  for (const ch of spec.changes ?? []) {
    const at = cue(words, ch.at);
    if (at === null || t < at) continue;
    if (ch.mood) mood = ch.mood;
    if (ch.hold !== undefined) hold = ch.hold;
    if (ch.hat !== undefined) hat = ch.hat;
  }

  const moveEnd = c ?? end;
  let x = spec.toX === undefined ? spec.x : interpolate(t, [0, Math.max(moveEnd, 0.3)], [spec.x, spec.toX], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const moving = spec.toX !== undefined && t < moveEnd;
  let y = FEET_Y - (spec.lift ?? 0);
  let s = spec.size ?? 1;
  let rot = Math.sin(t * 4 + spec.x) * 2;
  let step: number | undefined = moving ? t * 3.5 : undefined;
  let squash = 0;
  let dust: number | undefined;
  for (const ch of spec.changes ?? []) {
    const at = cue(words, ch.at);
    if (ch.mood && at !== null) squash += jiggle(t - at, 0.45);
  }
  const dir = spec.face === "left" ? -1 : 1;

  switch (spec.action) {
    case "run":
      step = t * 4.5;
      y -= Math.abs(Math.sin(t * 13)) * 26;
      break;
    case "jump":
      // One hop on the cue word (or just after the scene starts), never endless bouncing.
      y -= interpolate(since - (c === null ? 0.25 : 0), [0, 0.22, 0.5], [0, 170, 0], clamp);
      // Crouch before take-off, stretch in the air, squash on landing.
      if (c !== null || since > 0) squash += since < 0 && since > -0.12 ? -0.5 : since >= 0 && since < 0.22 ? 0.55 * (1 - since / 0.22) : jiggle(since - 0.5, -0.7);
      break;
    case "bow":
      rot = interpolate(since, [0, 0.3], [0, 35], { ...clamp, easing: pop });
      break;
    case "shake": {
      // A head-shake ("no, no") on the cue word that settles in under a second.
      const st = since - (c === null ? 0.2 : 0);
      if (st > 0 && st < 0.9) rot = Math.sin(st * 16) * 7 * Math.exp(-st * 3);
      break;
    }
    case "nod": {
      const st = since - (c === null ? 0.2 : 0);
      if (st > 0 && st < 1) rot = Math.abs(Math.sin(st * 9)) * 9 * Math.exp(-st * 2.5);
      break;
    }
    case "turn":
      // Turn around on the cue word with a little squash, like a cartoon turn.
      if (since >= 0) squash += jiggle(since, 0.4);
      break;
    case "cry":
      if (since >= 0) mood = "sad";
      break;
    case "trip":
    case "slip": {
      const f = tumble(since, spec.action === "trip", s);
      if (f) {
        rot = f.rot;
        y += f.y;
        x += f.x * dir;
        squash += f.squash;
        dust = f.dust;
        if (f.down) mood = "shock";
        step = undefined;
      }
      break;
    }
    case "spin":
      rot = interpolate(since, [0, 0.5], [0, 360], clamp);
      break;
    case "grow":
      s *= interpolate(since, [0, 0.3], [1, 1.6], { ...clamp, easing: pop });
      squash += jiggle(since - 0.3, 0.35);
      break;
    case "enter": {
      const from = dir > 0 ? -300 : STAGE_W + 300;
      const arrive = c ?? 0.5;
      x = interpolate(t, [Math.max(0, arrive - 0.5), arrive], [from, x], { ...clamp, easing: Easing.out(Easing.quad) });
      if (t < arrive) step = t * 4.5;
      break;
    }
    case "exit":
      x = interpolate(since, [0, 0.5], [x, x + dir * 1400], { ...clamp, easing: Easing.in(Easing.quad) });
      if (since > 0) step = t * 4.5;
      break;
    case "float":
      y -= 60 + Math.sin(t * 3) * 30;
      break;
    case "fall":
      // Off the edge on the cue word: tip, then drop into whatever is below.
      if (since > 0) {
        y += interpolate(since, [0, 0.55], [0, 115], { ...clamp, easing: Easing.in(Easing.quad) });
        rot = interpolate(since, [0, 0.55], [0, dir * 22], clamp);
        mood = "shock";
        squash += jiggle(since - 0.55, -0.5);
      }
      break;
    case "swing": {
      const angle = Math.sin(t * 2.6 + spec.x) * 0.65;
      x = spec.x + Math.sin(angle) * SWING_L;
      y = SWING_PIVOT_Y + Math.cos(angle) * SWING_L;
      rot = (-angle * 180) / Math.PI;
      break;
    }
    case "faint":
      // A dizzy wobble, then a slow-to-fast topple onto the back that stays down.
      if (since > 0) {
        mood = "shock";
        const fall = interpolate(since, [0.25, 0.75], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
        rot = Math.sin(since * 14) * 6 * (1 - fall) * Math.min(1, since * 6) - fall * 90;
        y -= fall * 72 * s;
        squash += jiggle(since - 0.75, -0.5);
        if (since >= 0.75) dust = since - 0.75;
      }
      break;
    default:
      break;
  }
  if (spec.action === "spin" && since < 0) rot = 0;

  const turned = spec.action === "turn" && since >= 0;
  return { spec, character, x, y, s, rot, flip: (spec.face === "left") !== turned, mood, hold, hat, step, squash, dust, tears: spec.action === "cry" && since >= 0 };
};

const Rays: React.FC<{ color: string; spin: number; opacity: number }> = ({ color, spin, opacity }) => (
  <g transform={`translate(${STAGE_W / 2} ${GROUND_Y - 220}) rotate(${spin})`} opacity={opacity}>
    {new Array(16).fill(0).map((_, i) => (
      <polygon key={i} points="0,0 -70,-1400 70,-1400" fill={color} transform={`rotate(${i * 22.5})`} />
    ))}
  </g>
);

const Particles: React.FC<{ kind: "rain" | "snow" | "confetti"; frame: number }> = ({ kind, frame }) => (
  <g>
    {new Array(kind === "confetti" ? 50 : 40).fill(0).map((_, i) => {
      const speed = kind === "rain" ? 22 : kind === "snow" ? 3 : 7;
      const x = random(`px${i}`) * STAGE_W + (kind === "snow" ? Math.sin(frame / 20 + i) * 20 : 0);
      const y = (random(`py${i}`) * STAGE_H + frame * speed * (0.7 + random(`ps${i}`) * 0.6)) % STAGE_H;
      if (kind === "rain") return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 34} stroke="#9ad0ff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />;
      if (kind === "snow") return <circle key={i} cx={x} cy={y} r={5 + random(`pr${i}`) * 5} fill="#fff" opacity={0.9} />;
      return (
        <rect key={i} x={x} y={y} width={16} height={26} fill={`hsl(${random(`ph${i}`) * 360} 90% 60%)`} transform={`rotate(${frame * 8 + i * 40} ${x + 8} ${y + 13})`} />
      );
    })}
  </g>
);

// Always-on atmosphere so no shot looks flat: drifting dust by day, glowing
// fireflies at night/dusk/danger.
const Ambient: React.FC<{ frame: number; glow: boolean; color: string }> = ({ frame, glow, color }) => (
  <g>
    {new Array(18).fill(0).map((_, i) => {
      const x = (random(`ax${i}`) * STAGE_W + Math.sin(frame / 40 + i) * 30 + frame * 0.4) % STAGE_W;
      const y = (random(`ay${i}`) * (STAGE_H - 160) + Math.cos(frame / 33 + i * 2) * 24 - frame * 0.6 + STAGE_H * 4) % (STAGE_H - 120);
      const r = 3 + random(`ar${i}`) * 5;
      const twinkle = 0.35 + 0.35 * Math.sin(frame / 9 + i * 1.7);
      return glow ? (
        <g key={i} opacity={twinkle + 0.2}>
          <circle cx={x} cy={y} r={r * 3.2} fill={color} opacity={0.22} />
          <circle cx={x} cy={y} r={r} fill="#fff8d0" />
        </g>
      ) : (
        <circle key={i} cx={x} cy={y} r={r * 0.7} fill="#fff" opacity={twinkle * 0.5} />
      );
    })}
  </g>
);

export const SceneView: React.FC<{ scene: RenderScene; cast: Record<string, Character>; endSeconds: number }> = ({ scene, cast, endSeconds }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { words } = scene;
  const effects = new Set(scene.effects ?? []);
  const palette = LIGHTS[scene.light];

  const onBridge = scene.setting === "bridge" || scene.setting === "collapse";
  // Bouncing deck: grows stronger through the scene.
  const bob = effects.has("bounce") ? Math.sin(t * 9) * interpolate(t, [0, Math.max(endSeconds, 0.5)], [8, 48], clamp) : 0;
  const breakT = scene.setting === "collapse" ? interpolate(t, [0, 0.6], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }) : 0;
  const actors = scene.actors
    .filter((a) => cast[a.who])
    .map((a) => {
      const st = actorState(a, cast[a.who], t, endSeconds, words);
      if (onBridge && a.action !== "swing") st.y += deckSag(st.x, bob);
      return st;
    });
  // Who is talking: the scene's speaker for the whole narration, or the focus
  // actor (else the first) while quoted dialogue is being said.
  const quoted = quotedWords(words);
  const talker = scene.speaker ?? scene.focus ?? scene.actors[0]?.who;
  const talk = (who: string) => (who === scene.speaker ? talkAt(words, t) : who === talker ? talkAt(words, t, (i) => quoted[i]) : 0);

  // A dropped item ends up held by its target once it lands.
  const dropAt = scene.drop ? cue(words, scene.drop.at) : null;
  const dropTarget = scene.drop ? actors.find((a) => a.spec.who === scene.drop?.to) : undefined;
  if (scene.drop && dropTarget && dropAt !== null && t >= dropAt) dropTarget.hold = scene.drop.emoji;

  const burstAt = scene.burst ? cue(words, scene.burst.at) : null;
  const flashAt = cue(words, scene.flash);
  const crowdUntil = scene.crowd ? (cue(words, scene.crowd.until) ?? 1) : 0;

  return (
    <g>
      {/* Slightly soft background (depth of field) so characters pop. */}
      <g filter="url(#toon-dof)">
        <Backdrop setting={scene.setting} light={scene.light} scroll={effects.has("speed") ? frame * 28 : 0} id={scene.id} bob={bob} breakT={breakT} t={t} />
      </g>
      {effects.has("rays") ? <Rays color={palette.glow} spin={t * 25} opacity={0.35} /> : null}
      {effects.has("rain") || effects.has("snow") || effects.has("confetti") ? null : (
        <Ambient frame={frame} glow={scene.light !== "day" && scene.light !== "gold"} color={palette.glow} />
      )}

      {scene.crowd && cast[scene.crowd.who]
        ? (() => {
            const crowd = scene.crowd;
            const cols = 9;
            return new Array(Math.min(crowd.count, 63))
              .fill(0)
              .map((_, i) => {
                const r = Math.floor(i / cols);
                const col = i % cols;
                const appear = (i / Math.min(crowd.count, 63)) * Math.max(crowdUntil, 0.4);
                const sc = interpolate(t, [appear, appear + 0.2], [0, 0.55 - r * 0.04], { ...clamp, easing: pop });
                return (
                  <CharacterView
                    key={i}
                    character={cast[crowd.who]}
                    x={60 + col * 120 + (r % 2) * 60}
                    y={FEET_Y + 30 - r * 95}
                    s={Math.max(sc, 0.001)}
                    mood={crowd.mood ?? "angry"}
                    flip={col > cols / 2}
                    plain
                  />
                );
              })
              .reverse();
          })()
        : null}

      {effects.has("speed")
        ? new Array(10).fill(0).map((_, i) => (
            <rect key={i} x={STAGE_W - ((frame * 60 + i * 137) % (STAGE_W + 400))} y={120 + random(`sl${i}`) * 600} width={260} height={6} fill="#fff" opacity={0.5} />
          ))
        : null}

      {actors
        .filter((a) => a.spec.action === "swing")
        .map((a, i) => (
          <g key={`rope${i}`} stroke="#5b4636" strokeWidth={6}>
            <line x1={a.spec.x - 60} y1={SWING_PIVOT_Y - SWING_L * 0.15} x2={a.x - 45} y2={a.y - 120} />
            <line x1={a.spec.x + 60} y1={SWING_PIVOT_Y - SWING_L * 0.15} x2={a.x + 45} y2={a.y - 120} />
            <rect x={a.x - 70} y={a.y - 10} width={140} height={16} rx={6} fill="#8b5a2b" stroke="none" />
          </g>
        ))}
      {actors.map((a, i) =>
        a.dust !== undefined && a.dust < 0.7 ? (
          <g key={`dust${i}`} opacity={interpolate(a.dust, [0, 0.7], [0.85, 0], clamp)}>
            {new Array(7).fill(0).map((_, k) => {
              const d = a.dust ?? 0;
              const side = k % 2 ? 1 : -1;
              const spread = (60 + k * 22) * a.s * Easing.out(Easing.quad)(Math.min(1, d / 0.5));
              return <circle key={k} cx={a.x + side * spread} cy={FEET_Y - 10 - k * 4 - d * 40} r={(22 + k * 3) * a.s * (0.6 + d)} fill="#d8cbb3" />;
            })}
          </g>
        ) : null,
      )}
      {actors.map((a, i) => (
        <CharacterView
          key={i}
          character={a.character}
          x={a.x}
          y={a.y}
          s={a.s}
          flip={a.flip}
          mood={a.mood}
          hold={a.hold}
          hat={a.hat}
          rot={a.rot}
          step={a.step}
          squash={a.squash}
          tears={a.tears}
          talk={talk(a.spec.who)}
          groundY={FEET_Y - (a.spec.lift ?? 0)}
        />
      ))}

      {scene.setting === "collapse" ? (
        // River surface in front, so fallen characters are up to their chests in water.
        <g>
          <rect y={RIVER_Y} width={STAGE_W} height={STAGE_H - RIVER_Y} fill="#2f86c7" opacity={0.92} />
          {new Array(8).fill(0).map((_, i) => (
            <path key={i} d={`M${((i * 150 + t * 60) % 1230) - 150},${RIVER_Y + 6} q37,-16 75,0 t75,0`} stroke="#bfe6ff" strokeWidth={6} fill="none" />
          ))}
        </g>
      ) : null}
      {scene.drop && dropTarget && dropAt !== null && t < dropAt ? (
        <g
          transform={`translate(${dropTarget.x} ${interpolate(t, [Math.max(0, dropAt - 1.2), dropAt], [-120, dropTarget.y - characterHeight(dropTarget.character) * dropTarget.s * 0.7], {
            ...clamp,
            easing: Easing.in(Easing.quad),
          })}) rotate(${t * 220})`}
        >
          <circle r={80} fill={palette.glow} opacity={0.35} />
          <Item item={scene.drop.emoji} size={110} />
        </g>
      ) : null}

      {scene.burst && burstAt !== null && t >= burstAt
        ? new Array(40).fill(0).map((_, i) => {
            const since = t - burstAt;
            const a = random(`ba${i}`) * Math.PI * 2;
            const v = 500 + random(`bv${i}`) * 700;
            return (
              <g key={i} transform={`translate(${STAGE_W / 2 + Math.cos(a) * v * since} ${GROUND_Y - 200 + Math.sin(a) * v * since + 900 * since * since}) rotate(${since * 600 * (random(`br${i}`) - 0.5)})`}>
                <Item item={scene.burst!.emoji} size={56} />
              </g>
            );
          })
        : null}

      {effects.has("rain") ? <Particles kind="rain" frame={frame} /> : null}
      {effects.has("snow") ? <Particles kind="snow" frame={frame} /> : null}
      {effects.has("confetti") ? <Particles kind="confetti" frame={frame} /> : null}
      {effects.has("vignette") ? (
        <>
          <defs>
            <radialGradient id={`vig-${scene.id}`} cx="0.5" cy="0.5" r="0.75">
              <stop offset="0.55" stopColor={scene.light === "danger" ? "#ff0000" : "#000"} stopOpacity={0} />
              <stop offset="1" stopColor={scene.light === "danger" ? "#ff0000" : "#000"} stopOpacity={0.45 + Math.sin(t * 8) * 0.12} />
            </radialGradient>
          </defs>
          <rect width={STAGE_W} height={STAGE_H} fill={`url(#vig-${scene.id})`} />
        </>
      ) : null}
      {flashAt !== null && t >= flashAt ? <rect width={STAGE_W} height={STAGE_H} fill="#fff" opacity={interpolate(t - flashAt, [0, 0.25], [0.9, 0], clamp)} /> : null}
    </g>
  );
};

// Point the camera's close-ups frame: the focus actor's upper body.
export const focusPoint = (scene: RenderScene, cast: Record<string, Character>): [number, number] => {
  const spec = scene.actors.find((a) => a.who === scene.focus) ?? scene.actors[0];
  if (!spec || !cast[spec.who]) return [STAGE_W / 2, STAGE_H / 2];
  const h = characterHeight(cast[spec.who]) * (spec.size ?? 1);
  return [spec.toX ?? spec.x, FEET_Y - (spec.lift ?? 0) - h * 0.6];
};
