import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene06Signature: React.FC = () => {
  const frame = useCurrentFrame();
  const zoomMap = interpolate(frame, [0, 120], [1.0, 1.24], { easing: EASE, extrapolateRight: "clamp" });
  const fadeToZoom = interpolate(frame, [28, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const panelOp = interpolate(frame, [85, 118], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringScale = interpolate(frame % 48, [0, 48], [0.6, 2.4]);
  const ringOp = interpolate(frame % 48, [0, 48], [0.9, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.void, overflow: "hidden" }}>
      {/* Part A: Real Satellite Map Dive to Khartoum Bahri */}
      <Img
        src={staticFile("map_wide.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoomMap})`,
        }}
      />
      <Img
        src={staticFile("map_zoom.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: fadeToZoom,
          transform: `scale(${interpolate(frame, [28, 120], [0.96, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,8,0.55) 0%, transparent 45%, rgba(5,6,8,0.88) 100%)" }} />

      {/* Pulsing exact location marker */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - panelOp }}>
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: "50%",
            border: `4px solid ${FILM.palette.crimson}`,
            transform: `scale(${ringScale})`,
            opacity: ringOp,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 34,
            height: 34,
            borderRadius: "50%",
            backgroundColor: FILM.palette.crimson,
            border: `5px solid ${FILM.palette.ivory}`,
            boxShadow: "0 0 36px rgba(184,56,42,0.95)",
          }}
        />
      </AbsoluteFill>

      {/* Part B: Clean End-Card with Dual QR & Contacts */}
      <AbsoluteFill
        style={{
          backgroundColor: FILM.palette.ivory,
          opacity: panelOp,
          padding: "150px 64px 230px",
          direction: "rtl",
          justifyContent: "space-between",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div>
          <div style={{ color: FILM.palette.crimson, fontSize: 32, fontWeight: 800 }}>الخرطوم بحري • 2001 — 2026</div>
          <div style={{ color: FILM.palette.obsidian, fontSize: 112, fontWeight: 900, lineHeight: 1.08, marginTop: 10 }}>
            مطبعة رقم
          </div>
          <div style={{ color: "#4A515E", fontSize: 32, fontWeight: 600, marginTop: 8 }}>
            نحوّل الأفكار إلى واقع… ونترك لكل عمل بصمته
          </div>
        </div>

        <div style={{ display: "flex", gap: 38, justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ backgroundColor: "#FFFFFF", padding: 14, borderRadius: 16, border: `2px solid ${FILM.palette.obsidian}` }}>
              <Img src={staticFile("qr_whatsapp.png")} style={{ width: 240, height: 240 }} />
            </div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 28, fontWeight: 800, marginTop: 10 }}>واتساب مباشر</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ backgroundColor: "#FFFFFF", padding: 14, borderRadius: 16, border: `2px solid ${FILM.palette.obsidian}` }}>
              <Img src={staticFile("qr_maps.png")} style={{ width: 240, height: 240 }} />
            </div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 28, fontWeight: 800, marginTop: 10 }}>موقع المطبعة</div>
          </div>
        </div>

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ backgroundColor: FILM.palette.obsidian, color: FILM.palette.ivory, padding: "20px 34px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#25D366", fontSize: 30, fontWeight: 800 }}>واتساب واتصال</span>
            <span style={{ fontSize: 44, fontWeight: 900, direction: "ltr" }}>0912431693</span>
          </div>
          <div style={{ border: `2px solid ${FILM.palette.obsidian}`, color: FILM.palette.obsidian, padding: "18px 34px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#4A515E", fontSize: 30, fontWeight: 700 }}>اتصال فقط</span>
            <span style={{ fontSize: 44, fontWeight: 900, direction: "ltr" }}>0121212414</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
