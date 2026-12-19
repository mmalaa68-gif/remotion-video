import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const SNAP = Easing.bezier(0.2, 0.9, 0.25, 1);

export const Scene01Beginning: React.FC = () => {
  const frame = useCurrentFrame();
  const winInset = interpolate(frame, [10, 46], [50, 0], { easing: SNAP, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 360], [1.12, 1.0], { easing: SNAP, extrapolateRight: "clamp" });
  const numY = interpolate(frame, [120, 160], [80, 0], { easing: SNAP, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const numOp = interpolate(frame, [120, 155], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.cobalt, padding: "140px 64px 200px", direction: "rtl", justifyContent: "space-between" }}>
      {/* Subtle architectural grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.09) 1px, transparent 1px)",
          backgroundSize: "108px 108px",
          pointerEvents: "none",
        }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid rgba(255,255,255,0.35)", paddingBottom: 18 }}>
        <span style={{ color: FILM.palette.white, fontSize: 30, fontWeight: 700 }}>البداية • الخرطوم</span>
        <span style={{ color: FILM.palette.mist, fontSize: 28, fontWeight: 800, direction: "ltr" }}>01 / 06</span>
      </div>

      {/* Bright framed printing press window */}
      <div
        style={{
          width: "100%",
          height: 680,
          borderRadius: 24,
          overflow: "hidden",
          clipPath: `inset(${winInset}% 0% ${winInset}% 0% round 24px)`,
          border: "4px solid rgba(255,255,255,0.92)",
          boxShadow: "0 30px 80px rgba(7,45,133,0.45)",
        }}
      >
        <Img
          src={staticFile("bg_press1.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, filter: "contrast(1.06) brightness(1.02) saturate(0.85)" }}
        />
      </div>

      <div style={{ opacity: numOp, transform: `translateY(${numY}px)`, textAlign: "right" }}>
        <div style={{ color: FILM.palette.mist, fontSize: 36, fontWeight: 600 }}>كل فكرة عظيمة… تبدأ بخطوة</div>
        <div style={{ color: FILM.palette.white, fontSize: 204, fontWeight: 900, lineHeight: 0.92, direction: "ltr", textAlign: "right", marginTop: 8 }}>
          2001
        </div>
      </div>
    </AbsoluteFill>
  );
};
