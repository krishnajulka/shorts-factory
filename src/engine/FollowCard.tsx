import React from "react";
import { Easing, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// The follow ask over the last moments of a Short (story.followCard). It sits at
// the top like the hook card, so it never covers the captions or the faces.
const SECONDS = 1.6;

const Card: React.FC<{ text: string; fontFamily: string }> = ({ text, fontFamily }) => {
  const frame = useCurrentFrame();
  const slideIn = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top: 150,
        textAlign: "center",
        fontFamily,
        fontWeight: 400,
        fontSize: 72,
        lineHeight: 1.35,
        color: "#fff",
        textTransform: "uppercase",
        WebkitTextStroke: "12px #000",
        paintOrder: "stroke fill",
        translate: `0 ${(1 - slideIn) * -60}px`,
        opacity: slideIn,
      }}
    >
      <span style={{ background: "#2b8a3e", padding: "4px 22px", borderRadius: 18, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{text}</span>
    </div>
  );
};

export const FollowCard: React.FC<{ text: string; fontFamily: string }> = ({ text, fontFamily }) => {
  const { durationInFrames, fps } = useVideoConfig();
  const frames = Math.min(durationInFrames, Math.round(SECONDS * fps));
  return (
    <Sequence from={durationInFrames - frames} durationInFrames={frames} name="follow card" layout="none">
      <Card text={text} fontFamily={fontFamily} />
    </Sequence>
  );
};
