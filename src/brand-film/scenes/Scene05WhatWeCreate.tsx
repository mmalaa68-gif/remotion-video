import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const SERVICES = [
  { num: "01", label: "الطباعة التجارية والمؤسسية", sub: "حلول موثوقة للشركات والبنوك والمستشفيات", photo: "bg_press1.jpg" },
  { num: "02", label: "التصميم الجرافيكي", sub: "إخراج بصري وهوية مطبوعة متناسقة", photo: "bg_press2.jpg" },
  { num: "03", label: "الطباعة والتجهيز والتشطيب", sub: "عناية دقيقة بكل تفصيلة حتى التسليم", photo: "bg_press3.jpg" },
  { num: "04", label: "صناعة الأختام والأدوات المرتبطة بها", sub: "تجهيزات مكتبية ومؤسسية متكاملة", photo: "bg_press1.jpg" },
];

export const Scene05WhatWeCreate: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.min(SERVICES.length - 1, Math.floor(frame / 105));
  const lf = frame - idx * 105;
  const svc = SERVICES[idx];
  const zoom = interpolate(lf, [0, 105], [1.04, 1.15], { extrapolateRight: "clamp" });
  const textOp = interpolate(lf, [0, 14, 90, 105], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(lf, [0, 18], [44, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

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
          filter: "grayscale(0.35) contrast(1.18) brightness(0.62)",
        }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(5,6,8,0.8) 0%, rgba(5,6,8,0.18) 46%, rgba(5,6,8,0.92) 100%)",
          padding: "160px 72px 240px",
          direction: "rtl",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1.5px solid rgba(200,161,90,0.45)", paddingBottom: 20 }}>
          <span style={{ color: FILM.palette.brassLight, fontSize: 34, fontWeight: 800 }}>ماذا نصنع؟</span>
          <span style={{ color: FILM.palette.ivory, fontSize: 32, fontWeight: 900, direction: "ltr" }}>{svc.num} / 04</span>
        </div>

        <div style={{ opacity: textOp, transform: `translateY(${textY}px)` }}>
          <div style={{ width: 96, height: 7, backgroundColor: FILM.palette.crimson, marginBottom: 22 }} />
          <div style={{ color: FILM.palette.ivory, fontSize: 70, fontWeight: 900, lineHeight: 1.2 }}>
            {svc.label}
          </div>
          <div style={{ color: FILM.palette.brassLight, fontSize: 36, fontWeight: 600, marginTop: 14, lineHeight: 1.45 }}>
            {svc.sub}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
