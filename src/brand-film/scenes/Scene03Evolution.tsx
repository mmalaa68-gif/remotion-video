import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FILM } from "../types";

const STEPS = [
  { n: "01", t: "التصميم", d: "من الفكرة الأولية إلى الإخراج الطباعي" },
  { n: "02", t: "التجهيز", d: "ضبط المقاسات والألوان والمواد بدقة" },
  { n: "03", t: "الطباعة", d: "تنفيذ تجاري ومؤسسي متقن" },
  { n: "04", t: "التشطيب", d: "لمسة نهائية جاهزة للاستخدام" },
];

export const Scene03Evolution: React.FC = () => {
  const frame = useCurrentFrame();
  const active = Math.min(3, Math.floor(interpolate(frame, [10, 390], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: FILM.palette.mist,
        padding: "145px 64px 220px",
        direction: "rtl",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid rgba(11,70,198,0.2)", paddingBottom: 18 }}>
          <span style={{ color: FILM.palette.cobalt, fontSize: 30, fontWeight: 800 }}>التطوّر والانتقال إلى بحري</span>
          <span style={{ color: FILM.palette.slate, fontSize: 28, fontWeight: 800, direction: "ltr" }}>03 / 06</span>
        </div>
        <div style={{ color: FILM.palette.slate, fontSize: 70, fontWeight: 900, lineHeight: 1.24, marginTop: 28 }}>
          من الفكرة… إلى المنتج النهائي
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {STEPS.map((st, i) => {
          const isAct = i === active;
          return (
            <div
              key={st.n}
              style={{
                backgroundColor: isAct ? FILM.palette.cobalt : FILM.palette.white,
                color: isAct ? FILM.palette.white : FILM.palette.slate,
                borderRadius: 22,
                padding: isAct ? "36px 40px" : "26px 36px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                border: isAct ? "none" : "1.5px solid rgba(15,23,42,0.1)",
                boxShadow: isAct ? "0 20px 55px rgba(11,70,198,0.32)" : "none",
              }}
            >
              <div>
                <div style={{ fontSize: isAct ? 56 : 42, fontWeight: 900 }}>{st.t}</div>
                {isAct ? (
                  <div style={{ color: FILM.palette.mist, fontSize: 30, fontWeight: 500, marginTop: 8 }}>{st.d}</div>
                ) : null}
              </div>
              <div style={{ fontSize: 40, fontWeight: 900, opacity: isAct ? 0.9 : 0.3, direction: "ltr" }}>{st.n}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
