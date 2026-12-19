import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene06Signature: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 240], [1.0, 1.18], { easing: EASE, extrapolateRight: "clamp" });
  const ringScale = interpolate(frame % 50, [0, 50], [0.55, 2.3]);
  const ringOp = interpolate(frame % 50, [0, 50], [0.95, 0]);
  const cardY = interpolate(frame, [0, 22], [80, 0], { easing: EASE, extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.ivory, flexDirection: "column" }}>
      {/* Top 40%: Crisp Real Satellite Map of Khartoum Bahri */}
      <div style={{ width: "100%", height: "40%", position: "relative", overflow: "hidden", backgroundColor: FILM.palette.obsidian }}>
        <Img
          src={staticFile("map_zoom.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
          }}
        />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,8,0.45) 0%, transparent 45%, rgba(5,6,8,0.55) 100%)" }} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: "50%",
              border: `4px solid ${FILM.palette.crimson}`,
              transform: `scale(${ringScale})`,
              opacity: ringOp,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 30,
              height: 30,
              borderRadius: "50%",
              backgroundColor: FILM.palette.crimson,
              border: `5px solid #FFFFFF`,
              boxShadow: "0 0 28px rgba(184,56,42,0.95)",
            }}
          />
        </AbsoluteFill>
        <div
          style={{
            position: "absolute",
            top: 98,
            right: 52,
            backgroundColor: "rgba(5,6,8,0.78)",
            color: FILM.palette.ivory,
            padding: "10px 24px",
            borderRadius: 999,
            fontSize: 28,
            fontWeight: 800,
            border: `1.5px solid ${FILM.palette.brass}`,
          }}
        >
          الخرطوم بحري
        </div>
      </div>

      {/* Bottom 60%: Solid 100% Opaque High-Contrast Ivory End-Card */}
      <div
        style={{
          width: "100%",
          height: "60%",
          backgroundColor: FILM.palette.ivory,
          borderTop: `8px solid ${FILM.palette.crimson}`,
          padding: "44px 60px 180px",
          direction: "rtl",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          textAlign: "center",
          transform: `translateY(${cardY}px)`,
        }}
      >
        <div>
          <div style={{ color: FILM.palette.crimson, fontSize: 28, fontWeight: 900, direction: "ltr" }}>
            2001 — 2026
          </div>
          <div style={{ color: FILM.palette.obsidian, fontSize: 98, fontWeight: 900, lineHeight: 1.08 }}>
            مطبعة رقم
          </div>
          <div style={{ color: "#3A404A", fontSize: 30, fontWeight: 700, marginTop: 4 }}>
            نحوّل الأفكار إلى واقع… ونترك لكل عمل بصمته
          </div>
        </div>

        <div style={{ display: "flex", gap: 44, justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ backgroundColor: "#FFFFFF", padding: 12, borderRadius: 16, border: `2.5px solid ${FILM.palette.obsidian}` }}>
              <Img src={staticFile("qr_whatsapp.png")} style={{ width: 224, height: 224 }} />
            </div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 28, fontWeight: 800, marginTop: 10 }}>واتساب مباشر</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ backgroundColor: "#FFFFFF", padding: 12, borderRadius: 16, border: `2.5px solid ${FILM.palette.obsidian}` }}>
              <Img src={staticFile("qr_maps.png")} style={{ width: 224, height: 224 }} />
            </div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 28, fontWeight: 800, marginTop: 10 }}>موقع المطبعة</div>
          </div>
        </div>

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ backgroundColor: FILM.palette.obsidian, color: FILM.palette.ivory, padding: "18px 34px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#25D366", fontSize: 30, fontWeight: 800 }}>واتساب واتصال</span>
            <span style={{ fontSize: 44, fontWeight: 900, direction: "ltr" }}>0912431693</span>
          </div>
          <div style={{ border: `2.5px solid ${FILM.palette.obsidian}`, backgroundColor: "#FFFFFF", color: FILM.palette.obsidian, padding: "16px 34px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#3A404A", fontSize: 30, fontWeight: 800 }}>اتصال فقط</span>
            <span style={{ fontSize: 44, fontWeight: 900, direction: "ltr" }}>0121212414</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
