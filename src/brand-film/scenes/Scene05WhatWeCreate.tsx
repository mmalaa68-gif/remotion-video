import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const SERVICES = [
  { num: "01", label: "الطباعة التجارية والمؤسسية", sub: "حلول موثوقة للشركات والبنوك والمستشفيات", photo: "bg_press1.jpg", tint: "rgba(5,6,8,0.18)" },
  { num: "02", label: "التصميم الجرافيكي", sub: "إخراج بصري وهوية مطبوعة متناسقة", photo: "bg_press2.jpg", tint: "rgba(18,32,58,0.28)" },
  { num: "03", label: "الطباعة والتجهيز والتشطيب", sub: "عناية دقيقة بكل تفصيلة حتى التسليم", photo: "bg_press3.jpg", tint: "rgba(5,6,8,0.22)" },
  { num: "04", label: "صناعة الأختام والأدوات المرتبطة بها", sub: "تجهيزات مكتبية ومؤسسية متكاملة", photo: "bg_press2.jpg", tint: "rgba(184,56,42,0.34)" },
];

export const Scene05WhatWeCreate: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.min(SERVICES.length - 1, Math.floor(frame / 105));
  const lf = frame - idx * 105;
  const svc = SERVICES[idx];
  const zoom = interpolate(lf, [0, 105], [1.04, 1.14], { extrapolateRight: "clamp" });
  const textOp = interpolate(lf, [0, 10, 96, 105], [0.45, 1, 1, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(lf, [0, 14], [24, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.void }}>
      <Img
        src={staticFile(svc.photo)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom})`,
          filter: idx === 3 ? "sepia(0.45) contrast(1.2) brightness(0.9)" : "grayscale(0.22) contrast(1.12) brightness(0.95)",
        }}
      />
      <AbsoluteFill style={{ backgroundColor: svc.tint }} />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(5,6,8,0.62) 0%, rgba(5,6,8,0.12) 44%, rgba(5,6,8,0.88) 100%)",
          padding: "160px 72px 260px",
          direction: "rtl",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid rgba(229,201,137,0.55)", paddingBottom: 20 }}>
          <span style={{ color: FILM.palette.brassLight, fontSize: 36, fontWeight: 800 }}>ماذا نصنع؟</span>
          <span style={{ color: FILM.palette.ivory, fontSize: 34, fontWeight: 900, direction: "ltr" }}>{svc.num} / 04</span>
        </div>

        <div
          style={{
            opacity: textOp,
            transform: `translateY(${textY}px)`,
            backgroundColor: "rgba(5,6,8,0.68)",
            borderRight: `8px solid ${FILM.palette.crimson}`,
            padding: "28px 34px",
            borderRadius: "14px 0 0 14px",
          }}
        >
          <div style={{ color: FILM.palette.ivory, fontSize: 66, fontWeight: 900, lineHeight: 1.22 }}>
            {svc.label}
          </div>
          <div style={{ color: FILM.palette.brassLight, fontSize: 34, fontWeight: 600, marginTop: 12, lineHeight: 1.45 }}>
            {svc.sub}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
