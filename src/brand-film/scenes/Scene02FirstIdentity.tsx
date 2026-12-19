import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const SNAP = Easing.bezier(0.2, 0.9, 0.25, 1);

export const Scene02FirstIdentity: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 390], [1.02, 1.14], { extrapolateRight: "clamp" });
  const textY = interpolate(frame, [10, 44], [54, 0], { easing: SNAP, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const yrOp = interpolate(frame, [70, 110], [0, 1], { easing: SNAP, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.white, flexDirection: "column" }}>
      {/* Top 46%: Bright offset press photo framed by cobalt stripe */}
      <div style={{ width: "100%", height: "46%", position: "relative", overflow: "hidden", borderBottom: `14px solid ${FILM.palette.cobalt}` }}>
        <Img
          src={staticFile("bg_press2.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, filter: "contrast(1.06) brightness(1.02)" }}
        />
        <div style={{ position: "absolute", top: 100, right: 56, backgroundColor: FILM.palette.cobalt, color: FILM.palette.white, padding: "10px 26px", borderRadius: 999, fontSize: 28, fontWeight: 800 }}>
          02 / 06
        </div>
      </div>

      {/* Bottom 54%: Pure white editorial block */}
      <div
        style={{
          width: "100%",
          height: "54%",
          padding: "56px 64px 220px",
          direction: "rtl",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ transform: `translateY(${textY}px)` }}>
          <div style={{ color: FILM.palette.cobalt, fontSize: 32, fontWeight: 800 }}>الهوية الأولى</div>
          <div style={{ color: FILM.palette.slate, fontSize: 74, fontWeight: 900, lineHeight: 1.22, marginTop: 12 }}>
            طارق لخدمات الطباعة
          </div>
          <div style={{ color: FILM.palette.muted, fontSize: 34, fontWeight: 500, marginTop: 14, lineHeight: 1.5 }}>
            سنوات من العمل، والتطوير، وصناعة التفاصيل.
          </div>
        </div>

        <div style={{ opacity: yrOp, display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: `2.5px solid ${FILM.palette.mist}`, paddingTop: 22 }}>
          <div style={{ color: FILM.palette.muted, fontSize: 30, fontWeight: 700 }}>استمرت حتى عام</div>
          <div style={{ color: FILM.palette.cobalt, fontSize: 124, fontWeight: 900, lineHeight: 0.9, direction: "ltr" }}>2023</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
