import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene02FirstIdentity: React.FC = () => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [0, 22], [100, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pan = interpolate(frame, [0, 390], [-25, 25], { extrapolateRight: "clamp" });
  const nameOp = interpolate(frame, [26, 68], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const yrOp = interpolate(frame, [235, 280], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.obsidian }}>
      <AbsoluteFill style={{ clipPath: `inset(0% 0% 0% ${wipe}%)`, flexDirection: "row" }}>
        {/* Left editorial photo */}
        <div style={{ width: "44%", height: "100%", overflow: "hidden", position: "relative" }}>
          <Img
            src={staticFile("bg_press2.jpg")}
            style={{
              width: "120%",
              height: "100%",
              objectFit: "cover",
              transform: `translateX(${pan}px)`,
              filter: "grayscale(0.35) contrast(1.18) brightness(0.82)",
            }}
          />
          <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,15,20,0.05) 0%, rgba(12,15,20,0.75) 100%)" }} />
        </div>

        {/* Right clean typography */}
        <div
          style={{
            width: "56%",
            backgroundColor: FILM.palette.ivory,
            padding: "160px 54px 230px",
            direction: "rtl",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ opacity: nameOp }}>
            <div style={{ color: FILM.palette.crimson, fontSize: 30, fontWeight: 900 }}>الهوية الأولى</div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 68, fontWeight: 900, lineHeight: 1.2, marginTop: 18 }}>
              طارق لخدمات الطباعة
            </div>
            <div style={{ width: 96, height: 6, backgroundColor: FILM.palette.brass, margin: "24px 0" }} />
            <div style={{ color: "#3A404A", fontSize: 32, fontWeight: 600, lineHeight: 1.5 }}>
              سنوات من العمل، والتطوير، وصناعة التفاصيل.
            </div>
          </div>

          <div style={{ opacity: yrOp, borderTop: "2px solid rgba(12,15,20,0.18)", paddingTop: 24 }}>
            <div style={{ color: FILM.palette.crimson, fontSize: 30, fontWeight: 800 }}>استمرت حتى عام</div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 138, fontWeight: 900, lineHeight: 0.95, direction: "ltr", textAlign: "right" }}>
              2023
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
