import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene04NewIdentity: React.FC = () => {
  const frame = useCurrentFrame();
  const y26Op = interpolate(frame, [20, 62, 175, 210], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const brandOp = interpolate(frame, [215, 260], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const brandScale = interpolate(frame, [215, 280], [0.9, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const barW = interpolate(frame, [240, 310], [0, 220], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.ivory }}>
      <Img
        src={staticFile("bg_press1.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.08,
          filter: "grayscale(1)",
        }}
      />
      <div style={{ position: "absolute", inset: "110px 56px 190px", border: "2px solid rgba(12,15,20,0.14)", pointerEvents: "none" }} />

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", textAlign: "center", padding: "0 72px" }}>
        <div style={{ position: "absolute", opacity: y26Op }}>
          <div style={{ color: FILM.palette.crimson, fontSize: 38, fontWeight: 800, marginBottom: 14 }}>
            تجددت الهوية
          </div>
          <div style={{ color: FILM.palette.obsidian, fontSize: 230, fontWeight: 900, lineHeight: 0.9, direction: "ltr" }}>
            2026
          </div>
        </div>

        <div style={{ position: "absolute", opacity: brandOp, transform: `scale(${brandScale})` }}>
          <div style={{ color: FILM.palette.crimson, fontSize: 34, fontWeight: 800, marginBottom: 18 }}>
            وُلدت الهوية الجديدة
          </div>
          <div style={{ color: FILM.palette.obsidian, fontSize: 138, fontWeight: 900, lineHeight: 1.06 }}>
            مطبعة رقم
          </div>
          <div style={{ width: barW, height: 8, backgroundColor: FILM.palette.crimson, margin: "28px auto" }} />
          <div style={{ color: FILM.palette.obsidian, fontSize: 38, fontWeight: 800, letterSpacing: 4, direction: "ltr" }}>
            MATBAAT RAQAM
          </div>
          <div style={{ color: "#4A515E", fontSize: 34, fontWeight: 600, marginTop: 18 }}>
            خبرة تمتد عبر الزمن • الخرطوم بحري
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
