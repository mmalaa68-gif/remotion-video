import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene01Beginning: React.FC = () => {
  const frame = useCurrentFrame();
  const split = interpolate(frame, [0, 26], [48, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 360], [1.18, 1.03], { easing: EASE, extrapolateRight: "clamp" });
  const subOp = interpolate(frame, [28, 70, 165, 200], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleOp = interpolate(frame, [195, 235], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleY = interpolate(frame, [195, 245], [56, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.void }}>
      <AbsoluteFill style={{ clipPath: `inset(${split}% 0% ${split}% 0%)`, overflow: "hidden" }}>
        <Img
          src={staticFile("bg_press1.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "grayscale(0.6) contrast(1.25) brightness(0.55)",
          }}
        />
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(5,6,8,0.72) 0%, rgba(5,6,8,0.28) 45%, rgba(5,6,8,0.92) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* Subtle hairline print registration frame */}
      <div style={{ position: "absolute", inset: "110px 56px 190px", border: "1px solid rgba(200,161,90,0.28)", pointerEvents: "none" }} />

      <AbsoluteFill
        style={{
          padding: "160px 72px 240px",
          justifyContent: "space-between",
          alignItems: "center",
          direction: "rtl",
          textAlign: "center",
        }}
      >
        <div style={{ opacity: subOp, color: FILM.palette.brassLight, fontSize: 38, fontWeight: 700 }}>
          كل فكرة عظيمة… تبدأ بخطوة
        </div>

        <div style={{ opacity: titleOp, transform: `translateY(${titleY}px)` }}>
          <div style={{ color: FILM.palette.brass, fontSize: 32, fontWeight: 800, marginBottom: 12 }}>
            البداية • الخرطوم
          </div>
          <div style={{ color: FILM.palette.ivory, fontSize: 224, fontWeight: 900, lineHeight: 0.9, direction: "ltr" }}>
            2001
          </div>
          <div style={{ width: 140, height: 6, backgroundColor: FILM.palette.crimson, margin: "24px auto 0" }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
