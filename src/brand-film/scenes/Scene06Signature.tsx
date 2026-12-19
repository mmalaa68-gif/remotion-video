import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene06Signature: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 240], [1.0, 1.16], { easing: EASE, extrapolateRight: "clamp" });
  const ringScale = interpolate(frame % 50, [0, 50], [0.55, 2.3]);
  const ringOp = interpolate(frame % 50, [0, 50], [0.95, 0]);
  const cardY = interpolate(frame, [0, 22], [70, 0], { easing: EASE, extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.ivory, flexDirection: "column" }}>
      {/* Top 36%: Real Satellite Map of Khartoum Bahri */}
      <div style={{ width: "100%", height: "36%", position: "relative", overflow: "hidden", backgroundColor: FILM.palette.obsidian }}>
        <Img
          src={staticFile("map_zoom.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,8,0.45) 0%, transparent 45%, rgba(5,6,8,0.5) 100%)" }} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 112, height: 112, borderRadius: "50%", border: `4px solid ${FILM.palette.crimson}`, transform: `scale(${ringScale})`, opacity: ringOp }} />
          <div style={{ position: "absolute", width: 28, height: 28, borderRadius: "50%", backgroundColor: FILM.palette.crimson, border: "5px solid #FFFFFF", boxShadow: "0 0 28px rgba(184,56,42,0.95)" }} />
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 96, right: 52, backgroundColor: "rgba(5,6,8,0.8)", color: FILM.palette.ivory, padding: "10px 24px", borderRadius: 999, fontSize: 28, fontWeight: 800, border: `1.5px solid ${FILM.palette.brass}` }}>
          الخرطوم بحري
        </div>
      </div>

      {/* Bottom 64%: Opaque Ivory End-Card with 230px Reels Safe Bottom */}
      <div
        style={{
          width: "100%",
          height: "64%",
          backgroundColor: FILM.palette.ivory,
          borderTop: `8px solid ${FILM.palette.crimson}`,
          padding: "36px 60px 230px",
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
          <div style={{ color: FILM.palette.crimson, fontSize: 26, fontWeight: 900, direction: "ltr" }}>2001 — 2026</div>
          <div style={{ color: FILM.palette.obsidian, fontSize: 92, fontWeight: 900, lineHeight: 1.08 }}>مطبعة رقم</div>
          <div style={{ color: "#3A404A", fontSize: 28, fontWeight: 700, marginTop: 4 }}>
            نحوّل الأفكار إلى واقع… ونترك لكل عمل بصمته
          </div>
        </div>

        <div style={{ display: "flex", gap: 40, justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ backgroundColor: "#FFFFFF", padding: 10, borderRadius: 16, border: `2.5px solid ${FILM.palette.obsidian}` }}>
              <Img src={staticFile("qr_whatsapp.png")} style={{ width: 206, height: 206 }} />
            </div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 26, fontWeight: 800, marginTop: 8 }}>واتساب مباشر</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ backgroundColor: "#FFFFFF", padding: 10, borderRadius: 16, border: `2.5px solid ${FILM.palette.obsidian}` }}>
              <Img src={staticFile("qr_maps.png")} style={{ width: 206, height: 206 }} />
            </div>
            <div style={{ color: FILM.palette.obsidian, fontSize: 26, fontWeight: 800, marginTop: 8 }}>موقع المطبعة</div>
          </div>
        </div>

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ backgroundColor: FILM.palette.obsidian, color: FILM.palette.ivory, padding: "16px 32px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#25D366", fontSize: 28, fontWeight: 800 }}>واتساب واتصال</span>
            <span style={{ fontSize: 42, fontWeight: 900, direction: "ltr" }}>0912431693</span>
          </div>
          <div style={{ border: `2.5px solid ${FILM.palette.obsidian}`, backgroundColor: "#FFFFFF", color: FILM.palette.obsidian, padding: "14px 32px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#3A404A", fontSize: 28, fontWeight: 800 }}>اتصال فقط</span>
            <span style={{ fontSize: 42, fontWeight: 900, direction: "ltr" }}>0121212414</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
