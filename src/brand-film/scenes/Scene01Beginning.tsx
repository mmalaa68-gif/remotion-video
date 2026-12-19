import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene01Beginning: React.FC = () => {
  const frame = useCurrentFrame();
  const split = interpolate(frame, [0, 22], [44, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 360], [1.14, 1.02], { easing: EASE, extrapolateRight: "clamp" });
  const subOp = interpolate(frame, [16, 52, 165, 195], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleOp = interpolate(frame, [180, 220], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleY = interpolate(frame, [180, 232], [48, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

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
            filter: "grayscale(0.32) contrast(1.12) brightness(0.95)",
          }}
        />
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(5,6,8,0.62) 0%, rgba(5,6,8,0.18) 46%, rgba(5,6,8,0.82) 100%)",
          }}
        />
      </AbsoluteFill>

      <div style={{ position: "absolute", inset: "110px 56px 190px", border: "1.5px solid rgba(229,201,137,0.4)", pointerEvents: "none" }} />

      <AbsoluteFill
        style={{
          padding: "160px 72px 240px",
          justifyContent: "space-between",
          alignItems: "center",
          direction: "rtl",
          textAlign: "center",
        }}
      >
        <div style={{ opacity: subOp, color: FILM.palette.brassLight, fontSize: 42, fontWeight: 800, textShadow: "0 4px 20px rgba(0,0,0,0.65)" }}>
          كل فكرة عظيمة… تبدأ بخطوة
        </div>

        <div style={{ opacity: titleOp, transform: `translateY(${titleY}px)` }}>
          <div style={{ color: FILM.palette.brassLight, fontSize: 36, fontWeight: 800, marginBottom: 12 }}>
            البداية • الخرطوم
          </div>
          <div style={{ color: FILM.palette.ivory, fontSize: 232, fontWeight: 900, lineHeight: 0.9, direction: "ltr", textShadow: "0 12px 48px rgba(0,0,0,0.75)" }}>
            2001
          </div>
          <div style={{ width: 160, height: 7, backgroundColor: FILM.palette.crimson, margin: "24px auto 0" }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
