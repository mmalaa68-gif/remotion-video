import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const STAGES = [
  { num: "01", label: "التصميم", desc: "من الفكرة الأولية إلى الإخراج الطباعي" },
  { num: "02", label: "التجهيز", desc: "ضبط المقاسات والألوان والمواد بدقة" },
  { num: "03", label: "الطباعة", desc: "تنفيذ تجاري ومؤسسي متقن" },
  { num: "04", label: "التشطيب", desc: "لمسة نهائية جاهزة للاستخدام" },
];

export const Scene03Evolution: React.FC = () => {
  const frame = useCurrentFrame();
  const cross = interpolate(frame, [180, 240], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 420], [1.04, 1.16], { extrapolateRight: "clamp" });
  const active = Math.min(3, Math.floor(interpolate(frame, [15, 390], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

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
          filter: "grayscale(0.5) contrast(1.18) brightness(0.5)",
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
          filter: "grayscale(0.45) contrast(1.2) brightness(0.52)",
        }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(5,6,8,0.82) 0%, rgba(5,6,8,0.38) 45%, rgba(5,6,8,0.92) 100%)",
          padding: "160px 72px 230px",
          direction: "rtl",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ color: FILM.palette.brass, fontSize: 32, fontWeight: 800 }}>التطوّر والانتقال إلى الخرطوم بحري</div>
          <div style={{ color: FILM.palette.ivory, fontSize: 68, fontWeight: 900, lineHeight: 1.2, marginTop: 12 }}>
            من الفكرة… إلى المنتج النهائي
          </div>
          <div style={{ width: 120, height: 6, backgroundColor: FILM.palette.crimson, marginTop: 22 }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {STAGES.map((st, i) => {
            const isAct = i === active;
            return (
              <div
                key={st.num}
                style={{
                  borderRight: `6px solid ${isAct ? FILM.palette.brass : "rgba(244,239,230,0.2)"}`,
                  paddingRight: 28,
                  paddingTop: 12,
                  paddingBottom: 12,
                  opacity: isAct ? 1 : 0.36,
                  transform: `translateX(${isAct ? -10 : 0}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                  <span style={{ color: FILM.palette.brassLight, fontSize: 30, fontWeight: 900, direction: "ltr" }}>{st.num}</span>
                  <span style={{ color: FILM.palette.ivory, fontSize: isAct ? 58 : 44, fontWeight: 900 }}>{st.label}</span>
                </div>
                {isAct ? (
                  <div style={{ color: FILM.palette.muted, fontSize: 32, fontWeight: 600, marginTop: 6 }}>{st.desc}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
