import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const SNAP = Easing.bezier(0.2, 0.9, 0.25, 1);

export const Scene06Signature: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 240], [1.0, 1.15], { easing: SNAP, extrapolateRight: "clamp" });
  const ringScale = interpolate(frame % 48, [0, 48], [0.55, 2.3]);
  const ringOp = interpolate(frame % 48, [0, 48], [0.95, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.white, flexDirection: "column" }}>
      {/* Top 36%: Real Satellite Map of Khartoum Bahri */}
      <div style={{ width: "100%", height: "36%", position: "relative", overflow: "hidden", backgroundColor: FILM.palette.slate }}>
        <Img
          src={staticFile("map_zoom.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 112, height: 112, borderRadius: "50%", border: `4px solid ${FILM.palette.cobalt}`, transform: `scale(${ringScale})`, opacity: ringOp }} />
          <div style={{ position: "absolute", width: 30, height: 30, borderRadius: "50%", backgroundColor: FILM.palette.cobalt, border: "5px solid #FFFFFF", boxShadow: "0 0 28px rgba(11,70,198,0.95)" }} />
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 96, right: 52, backgroundColor: FILM.palette.cobalt, color: FILM.palette.white, padding: "10px 26px", borderRadius: 999, fontSize: 28, fontWeight: 800 }}>
          الخرطوم بحري
        </div>
      </div>

      {/* Bottom 64%: Pure White End-Card (230px Safe Bottom) */}
      <div
        style={{
          width: "100%",
          height: "64%",
          backgroundColor: FILM.palette.white,
          borderTop: `10px solid ${FILM.palette.cobalt}`,
          padding: "36px 60px 230px",
          direction: "rtl",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div>
          <div style={{ color: FILM.palette.cobalt, fontSize: 26, fontWeight: 800, direction: "ltr" }}>2001 — 2026</div>
          <div style={{ color: FILM.palette.slate, fontSize: 90, fontWeight: 900, lineHeight: 1.08 }}>مطبعة رقم</div>
          <div style={{ color: FILM.palette.muted, fontSize: 28, fontWeight: 600, marginTop: 4 }}>
            نحوّل الأفكار إلى واقع… ونترك لكل عمل بصمته
          </div>
        </div>

        <div style={{ display: "flex", gap: 40, justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ backgroundColor: "#FFFFFF", padding: 10, borderRadius: 16, border: `3px solid ${FILM.palette.cobalt}` }}>
              <Img src={staticFile("qr_whatsapp.png")} style={{ width: 204, height: 204 }} />
            </div>
            <div style={{ color: FILM.palette.slate, fontSize: 26, fontWeight: 800, marginTop: 8 }}>واتساب مباشر</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ backgroundColor: "#FFFFFF", padding: 10, borderRadius: 16, border: `3px solid ${FILM.palette.cobalt}` }}>
              <Img src={staticFile("qr_maps.png")} style={{ width: 204, height: 204 }} />
            </div>
            <div style={{ color: FILM.palette.slate, fontSize: 26, fontWeight: 800, marginTop: 8 }}>موقع المطبعة</div>
          </div>
        </div>

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ backgroundColor: FILM.palette.cobalt, color: FILM.palette.white, padding: "16px 32px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 28, fontWeight: 700 }}>واتساب واتصال</span>
            <span style={{ fontSize: 42, fontWeight: 900, direction: "ltr" }}>0912431693</span>
          </div>
          <div style={{ border: `2.5px solid ${FILM.palette.slate}`, color: FILM.palette.slate, padding: "14px 32px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: FILM.palette.muted, fontSize: 28, fontWeight: 700 }}>اتصال فقط</span>
            <span style={{ fontSize: 42, fontWeight: 900, direction: "ltr" }}>0121212414</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
