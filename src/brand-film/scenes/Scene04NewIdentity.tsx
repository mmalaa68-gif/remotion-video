import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const SNAP = Easing.bezier(0.2, 0.9, 0.25, 1);

export const Scene04NewIdentity: React.FC = () => {
  const frame = useCurrentFrame();
  const y26Op = interpolate(frame, [15, 55, 165, 200], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const brandOp = interpolate(frame, [205, 245], [0, 1], { easing: SNAP, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const brandScale = interpolate(frame, [205, 265], [0.88, 1], { easing: SNAP, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const barW = interpolate(frame, [230, 300], [0, 240], { easing: SNAP, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.cobalt, justifyContent: "center", alignItems: "center", direction: "rtl", textAlign: "center", padding: "0 64px" }}>
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "108px 108px",
          pointerEvents: "none",
        }}
      />
      <div style={{ position: "absolute", top: 140, left: 64, color: FILM.palette.mist, fontSize: 28, fontWeight: 800, direction: "ltr" }}>04 / 06</div>

      <div style={{ position: "absolute", opacity: y26Op }}>
        <div style={{ color: FILM.palette.mist, fontSize: 38, fontWeight: 700, marginBottom: 12 }}>تجددت الهوية</div>
        <div style={{ color: FILM.palette.white, fontSize: 230, fontWeight: 900, lineHeight: 0.9, direction: "ltr" }}>2026</div>
      </div>

      <div style={{ position: "absolute", opacity: brandOp, transform: `scale(${brandScale})` }}>
        <div style={{ color: FILM.palette.mist, fontSize: 34, fontWeight: 700, marginBottom: 16 }}>وُلدت الهوية الجديدة</div>
        <div style={{ color: FILM.palette.white, fontSize: 132, fontWeight: 900, lineHeight: 1.08 }}>مطبعة رقم</div>
        <div style={{ width: barW, height: 8, backgroundColor: FILM.palette.white, margin: "28px auto" }} />
        <div style={{ color: FILM.palette.white, fontSize: 36, fontWeight: 800, letterSpacing: 4, direction: "ltr" }}>MATBAAT RAQAM</div>
        <div style={{ color: FILM.palette.mist, fontSize: 32, fontWeight: 500, marginTop: 16 }}>خبرة تمتد عبر الزمن • الخرطوم بحري</div>
      </div>
    </AbsoluteFill>
  );
};
