import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const SNAP = Easing.bezier(0.2, 0.9, 0.25, 1);

const SERVICES = [
  { n: "01", label: "الطباعة التجارية والمؤسسية", sub: "حلول موثوقة للشركات والبنوك والمستشفيات", photo: "bg_press1.jpg" },
  { n: "02", label: "التصميم الجرافيكي", sub: "إخراج بصري وهوية مطبوعة متناسقة", photo: "bg_press2.jpg" },
  { n: "03", label: "الطباعة والتجهيز والتشطيب", sub: "عناية دقيقة بكل تفصيلة حتى التسليم", photo: "bg_press3.jpg" },
  { n: "04", label: "صناعة الأختام والأدوات المرتبطة بها", sub: "تجهيزات مكتبية ومؤسسية متكاملة", photo: "bg_press2.jpg" },
];

export const Scene05WhatWeCreate: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.min(SERVICES.length - 1, Math.floor(frame / 105));
  const lf = frame - idx * 105;
  const svc = SERVICES[idx];
  const zoom = interpolate(lf, [0, 105], [1.02, 1.12], { extrapolateRight: "clamp" });
  const slideY = interpolate(lf, [0, 14], [28, 0], { easing: SNAP, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.white, flexDirection: "column" }}>
      {/* Top 62%: Crisp bright macro photo */}
      <div style={{ width: "100%", height: "62%", position: "relative", overflow: "hidden", backgroundColor: FILM.palette.slate }}>
        <Img
          src={staticFile(svc.photo)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: idx === 3 ? "contrast(1.1) brightness(1.0) hue-rotate(190deg) saturate(0.75)" : "contrast(1.06) brightness(1.04)",
          }}
        />
        <div style={{ position: "absolute", top: 100, right: 56, backgroundColor: FILM.palette.cobalt, color: FILM.palette.white, padding: "10px 26px", borderRadius: 999, fontSize: 28, fontWeight: 800 }}>
          ماذا نصنع؟
        </div>
        <div style={{ position: "absolute", top: 100, left: 56, backgroundColor: "rgba(255,255,255,0.92)", color: FILM.palette.cobalt, padding: "10px 22px", borderRadius: 999, fontSize: 28, fontWeight: 900, direction: "ltr" }}>
          {svc.n} / 04
        </div>
      </div>

      {/* Bottom 38%: Pure white high-contrast title bar */}
      <div
        style={{
          width: "100%",
          height: "38%",
          backgroundColor: FILM.palette.white,
          borderTop: `12px solid ${FILM.palette.cobalt}`,
          padding: "46px 64px 220px",
          direction: "rtl",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          transform: `translateY(${slideY}px)`,
        }}
      >
        <div style={{ color: FILM.palette.slate, fontSize: 64, fontWeight: 900, lineHeight: 1.24 }}>
          {svc.label}
        </div>
        <div style={{ color: FILM.palette.muted, fontSize: 34, fontWeight: 500, marginTop: 14, lineHeight: 1.45 }}>
          {svc.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};
