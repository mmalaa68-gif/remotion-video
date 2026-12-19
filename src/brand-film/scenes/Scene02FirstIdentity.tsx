import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene02FirstIdentity: React.FC = () => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [0, 20], [100, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pan = interpolate(frame, [0, 390], [-20, 20], { extrapolateRight: "clamp" });
  const nameOp = interpolate(frame, [16, 54], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const yrOp = interpolate(frame, [85, 130], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.obsidian }}>
      <AbsoluteFill style={{ clipPath: `inset(0% 0% 0% ${wipe}%)`, flexDirection: "row" }}>
        <div style={{ width: "44%", height: "100%", overflow: "hidden", position: "relative" }}>
          <Img
            src={staticFile("bg_press2.jpg")}
            style={{
              width: "122%",
              height: "100%",
              objectFit: "cover",
              transform: `translateX(${pan}px)`,
              filter: "grayscale(0.25) contrast(1.12) brightness(0.95)",
            }}
          />
          <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,15,20,0.08) 0%, rgba(12,15,20,0.42) 100%)" }} />
        </div>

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
            <div style={{ color: FILM.palette.crimson, fontSize: 32, fontWeight: 900 }}>الهوية الأولى</div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 68, fontWeight: 900, lineHeight: 1.24, marginTop: 18 }}>
              طارق لخدمات الطباعة
            </div>
            <div style={{ width: 96, height: 6, backgroundColor: FILM.palette.brass, margin: "24px 0" }} />
            <div style={{ color: "#2D333D", fontSize: 34, fontWeight: 600, lineHeight: 1.55 }}>
              سنوات من العمل، والتطوير، وصناعة التفاصيل.
            </div>
          </div>

          <div style={{ opacity: yrOp, borderTop: "2px solid rgba(12,15,20,0.22)", paddingTop: 28 }}>
            <div style={{ color: FILM.palette.crimson, fontSize: 30, fontWeight: 800 }}>مسيرة امتدت حتى</div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 136, fontWeight: 900, lineHeight: 0.96, direction: "ltr", textAlign: "right", marginTop: 6 }}>
              2023
            </div>
            <div style={{ color: "#4A515E", fontSize: 28, fontWeight: 700, direction: "ltr", textAlign: "right", marginTop: 8 }}>
              2001 — 2023
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
