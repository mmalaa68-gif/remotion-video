import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const STAGES = [
  { num: "01", label: "التصميم", desc: "من الفكرة الأولية إلى الإخراج الطباعي" },
  { num: "02", label: "التجهيز", desc: "ضبط المقاسات والألوان والمواد بدقة" },
  { num: "03", label: "الطباعة", desc: "تنفيذ تجاري ومؤسسي متقن" },
  { num: "04", label: "التشطيب", desc: "لمسة نهائية جاهزة للاستخدام" },
];

export const Scene03Evolution: React.FC = () => {
  const frame = useCurrentFrame();
  const cross = interpolate(frame, [180, 240], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 420], [1.04, 1.14], { extrapolateRight: "clamp" });
  const active = Math.min(3, Math.floor(interpolate(frame, [12, 390], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.void }}>
      <Img
        src={staticFile("bg_press2.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom})`,
          filter: "grayscale(0.28) contrast(1.12) brightness(0.9)",
        }}
      />
      <Img
        src={staticFile("bg_press3.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: cross,
          transform: `scale(${zoom})`,
          filter: "grayscale(0.28) contrast(1.12) brightness(0.9)",
        }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(5,6,8,0.68) 0%, rgba(5,6,8,0.28) 42%, rgba(5,6,8,0.88) 100%)",
          padding: "160px 72px 230px",
          direction: "rtl",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ color: FILM.palette.brassLight, fontSize: 34, fontWeight: 800 }}>التطوّر والانتقال إلى الخرطوم بحري</div>
          <div style={{ color: FILM.palette.ivory, fontSize: 70, fontWeight: 900, lineHeight: 1.22, marginTop: 12, textShadow: "0 6px 26px rgba(0,0,0,0.6)" }}>
            من الفكرة… إلى المنتج النهائي
          </div>
          <div style={{ width: 130, height: 6, backgroundColor: FILM.palette.crimson, marginTop: 22 }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {STAGES.map((st, i) => {
            const isAct = i === active;
            return (
              <div
                key={st.num}
                style={{
                  borderRight: `7px solid ${isAct ? FILM.palette.brass : "rgba(244,239,230,0.32)"}`,
                  paddingRight: 28,
                  paddingTop: 14,
                  paddingBottom: 14,
                  backgroundColor: isAct ? "rgba(5,6,8,0.58)" : "transparent",
                  borderRadius: "8px 0 0 8px",
                  opacity: isAct ? 1 : 0.62,
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
                  <span style={{ color: FILM.palette.brassLight, fontSize: 32, fontWeight: 900, direction: "ltr" }}>{st.num}</span>
                  <span style={{ color: FILM.palette.ivory, fontSize: isAct ? 62 : 46, fontWeight: 900 }}>{st.label}</span>
                </div>
                {isAct ? (
                  <div style={{ color: FILM.palette.ivory, opacity: 0.88, fontSize: 34, fontWeight: 600, marginTop: 6 }}>{st.desc}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
