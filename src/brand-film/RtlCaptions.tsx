import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CAPTIONS_DATA } from "./captionsData";
import { FILM } from "./types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const RtlCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = (frame / fps) * 1000;

  // Hide on S6 end-card (67s+) so QR codes & phone numbers stay 100% uncluttered
  if (nowMs >= 66800) return null;

  const cue = CAPTIONS_DATA.find((c) => nowMs >= c.startMs && nowMs < c.endMs);
  if (!cue) return null;

  const dur = Math.max(1, cue.endMs - cue.startMs);
  const progress = (nowMs - cue.startMs) / dur;
  const enterOp = interpolate(progress, [0, 0.08, 0.9, 1], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const enterY = interpolate(progress, [0, 0.1], [16, 0], {
    easing: EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const barPct = interpolate(progress, [0, 1], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        bottom: 132,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        direction: "rtl",
      }}
    >
      <div
        style={{
          opacity: enterOp,
          transform: `translateY(${enterY}px)`,
          backgroundColor: "rgba(5, 6, 8, 0.78)",
          border: "1.5px solid rgba(200, 161, 90, 0.45)",
          borderRadius: 16,
          padding: "16px 30px 20px",
          maxWidth: "96%",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            color: FILM.palette.ivory,
            fontSize: 34,
            fontWeight: 800,
            lineHeight: 1.38,
          }}
        >
          {cue.text}
        </div>
        {/* RTL sweeping progress underline */}
        <div
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            height: 5,
            width: `${barPct}%`,
            backgroundColor: FILM.palette.brass,
          }}
        />
      </div>
    </div>
  );
};
