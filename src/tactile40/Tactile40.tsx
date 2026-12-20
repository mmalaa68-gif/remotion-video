import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ACTS, COLORS } from "./tokens";

const FONT_FAMILY = "ReadexProTactile";
const EASE_OUT = Easing.out(Easing.cubic);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

const Ltr: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{ direction: "ltr", unicodeBidi: "isolate", display: "inline-block", ...style }}>
    {children}
  </span>
);

const Badge: React.FC<{ text: string }> = ({ text }) => (
  <span
    style={{
      direction: "ltr",
      unicodeBidi: "isolate",
      display: "inline-block",
      border: `2px solid ${COLORS.forest}`,
      color: COLORS.forest,
      padding: "7px 20px",
      borderRadius: 999,
      fontSize: 22,
      fontWeight: 700,
    }}
  >
    {text}
  </span>
);

const PaperGrain: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      opacity: 0.065,
      mixBlendMode: "overlay",
      backgroundImage: `url(${staticFile("tactile/grain.png")})`,
      backgroundRepeat: "repeat",
      backgroundSize: "256px 256px",
    }}
  />
);

const PaperSheet: React.FC<{
  src: string;
  caption: string;
  targetRot?: number;
  delay?: number;
  height?: number;
}> = ({ src, caption, targetRot = 0, delay = 0, height = 560 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 105 } });
  const rot = interpolate(p, [0, 1], [targetRot * 2.5, targetRot]);
  const zoom = interpolate(frame, [delay, delay + 240], [1.06, 1.0], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        backgroundColor: COLORS.sheet,
        padding: "18px 18px 26px",
        borderRadius: 14,
        border: `1px solid ${COLORS.border}`,
        boxShadow: "0 24px 55px rgba(28,25,23,0.16)",
        transform: `translateY(${(1 - p) * 55}px) rotate(${rot}deg)`,
        opacity: p,
      }}
    >
      <div style={{ height, overflow: "hidden", borderRadius: 8 }}>
        <Img
          src={staticFile(src)}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
      </div>
      <div
        style={{
          marginTop: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: COLORS.charcoal,
          fontSize: 24,
          fontWeight: 600,
        }}
      >
        <span>{caption}</span>
        <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: COLORS.brass }} />
      </div>
    </div>
  );
};

const Act1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleIn = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  const fadeOut = interpolate(frame, [246, 270], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cotton,
        padding: "160px 68px 228px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: COLORS.muted, fontSize: 26, fontWeight: 600 }}>ملامس الحبر والورق</span>
        <Badge text="01 / 04" />
      </div>

      <div style={{ transform: `translateY(${(1 - titleIn) * 44}px)`, opacity: titleIn }}>
        <div style={{ color: COLORS.brass, fontSize: 30, fontWeight: 700, marginBottom: 14 }}>
          <Ltr>2001 — 2026</Ltr> · الخرطوم بحري
        </div>
        <div style={{ color: COLORS.forest, fontSize: 118, fontWeight: 700, lineHeight: 1.2 }}>
          مطبعة رقم
        </div>
        <div style={{ color: COLORS.charcoal, fontSize: 36, fontWeight: 500, marginTop: 14, lineHeight: 1.45 }}>
          للورق ملمس… وللحبر بصمة تدوم
        </div>
      </div>

      <PaperSheet src="tactile/ink_macro.jpg" caption="حبر · ورق · دقة طباعية" targetRot={-1.4} delay={14} height={580} />
    </AbsoluteFill>
  );
};

const Act2Story: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 18], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [306, 330], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lineW = interpolate(frame, [32, 165], [0, 100], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardIn = spring({ frame: frame - 12, fps, config: { damping: 16, stiffness: 115 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cotton,
        padding: "160px 68px 228px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeIn * fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: COLORS.forest, fontSize: 30, fontWeight: 700 }}>حكاية المسيرة</span>
        <Badge text="02 / 04" />
      </div>

      <PaperSheet src="tactile/paper_stack.jpg" caption="طارق لخدمات الطباعة — البداية 2001" targetRot={1.2} delay={6} height={500} />

      <div
        style={{
          backgroundColor: COLORS.sheet,
          borderRadius: 20,
          padding: "40px 42px",
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: "0 18px 40px rgba(28,25,23,0.08)",
          transform: `translateY(${(1 - cardIn) * 40}px)`,
          opacity: cardIn,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
          <Ltr style={{ color: COLORS.forest, fontSize: 54, fontWeight: 700 }}>2001</Ltr>
          <Ltr style={{ color: COLORS.brass, fontSize: 54, fontWeight: 700 }}>2023</Ltr>
          <Ltr style={{ color: COLORS.charcoal, fontSize: 54, fontWeight: 700 }}>2026</Ltr>
        </div>
        <div style={{ width: "100%", height: 14, backgroundColor: "#E5DDD0", borderRadius: 99, overflow: "hidden", marginBottom: 24 }}>
          <div style={{ width: `${lineW}%`, height: "100%", backgroundColor: COLORS.forest, borderRadius: 99 }} />
        </div>
        <div style={{ color: COLORS.charcoal, fontSize: 31, fontWeight: 700, lineHeight: 1.5 }}>
          انطلاقة أولى في الخرطوم، وتوقف مؤقت في 2023 بسبب ظروف استثنائية… ثم عودة متجددة باسم <span style={{ color: COLORS.forest }}>مطبعة رقم</span>.
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SAMPLES = [
  "طباعة تجارية ومؤسسية",
  "تصميم جرافيكي وكتالوجات",
  "قص وتجليد وتغليف وحافظات",
  "أطقم رياضية وترقيم",
  "تصميم وإنتاج الأختام",
];

const Act3Craft: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 18], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [276, 300], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const count = Math.round(
    interpolate(frame, [16, 86], [0, 25], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cotton,
        padding: "160px 64px 228px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeIn * fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: COLORS.forest, fontSize: 30, fontWeight: 700 }}>حرفية التنفيذ</span>
        <Badge text="03 / 04" />
      </div>

      <div style={{ display: "flex", gap: 22 }}>
        <div style={{ flex: 1 }}>
          <PaperSheet src="tactile/bookbind.jpg" caption="التجليد والتشطيب" targetRot={-1.8} delay={4} height={330} />
        </div>
        <div style={{ flex: 1 }}>
          <PaperSheet src="tactile/swatch.jpg" caption="دقة الألوان" targetRot={1.6} delay={16} height={330} />
        </div>
      </div>

      <div
        style={{
          backgroundColor: COLORS.forest,
          color: COLORS.sheet,
          borderRadius: 24,
          padding: "30px 38px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <Ltr style={{ fontSize: 78, fontWeight: 700, color: COLORS.brass, lineHeight: 1 }}>+{count}</Ltr>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 6 }}>جهة ومؤسسة نخدمها</div>
        </div>
        <div style={{ fontSize: 22, color: "#E5DFD3", maxWidth: 320, lineHeight: 1.55, textAlign: "left" }}>
          حكومي · مصرفي · صحي · تعليمي · صناعي · إنشائي · منظمات · ضيافة · رياضي
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {SAMPLES.map((s, idx) => {
          const p = spring({ frame: frame - (38 + idx * 10), fps, config: { damping: 18, stiffness: 125 } });
          return (
            <div
              key={s}
              style={{
                backgroundColor: COLORS.sheet,
                border: `1.5px solid ${COLORS.border}`,
                borderRight: `7px solid ${COLORS.brass}`,
                borderRadius: 16,
                padding: "20px 28px",
                color: COLORS.charcoal,
                fontSize: 30,
                fontWeight: 600,
                transform: `translateX(${(1 - p) * 44}px)`,
                opacity: p,
              }}
            >
              {s}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Act4Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 18], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 140], [1.22, 1.0], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardIn = spring({ frame: frame - 12, fps, config: { damping: 16, stiffness: 115 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cotton,
        padding: "160px 64px 228px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeIn,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: COLORS.forest, fontSize: 32, fontWeight: 700 }}>موقعنا وتواصلنا</span>
        <Badge text="04 / 04" />
      </div>

      <div
        style={{
          backgroundColor: COLORS.sheet,
          padding: 16,
          borderRadius: 20,
          border: `1px solid ${COLORS.border}`,
          boxShadow: "0 20px 45px rgba(28,25,23,0.12)",
        }}
      >
        <div style={{ position: "relative", height: 470, borderRadius: 12, overflow: "hidden" }}>
          <Img
            src={staticFile("tactile/bahri_map.png")}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
          />
          <div
            style={{
              position: "absolute",
              top: 20,
              right: 20,
              backgroundColor: COLORS.forest,
              color: COLORS.sheet,
              padding: "8px 22px",
              borderRadius: 999,
              fontSize: 23,
              fontWeight: 700,
            }}
          >
            الخرطوم بحري
          </div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: COLORS.sheet,
          borderRadius: 22,
          padding: "26px 28px",
          border: `1px solid ${COLORS.border}`,
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          transform: `translateY(${(1 - cardIn) * 32}px)`,
          opacity: cardIn,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <Img src={staticFile("tactile/qr_wa.png")} style={{ width: 196, height: 196, borderRadius: 12 }} />
          <div style={{ color: COLORS.charcoal, fontSize: 24, fontWeight: 700, marginTop: 10 }}>واتساب مباشر</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <Img src={staticFile("tactile/qr_map.png")} style={{ width: 196, height: 196, borderRadius: 12 }} />
          <div style={{ color: COLORS.charcoal, fontSize: 24, fontWeight: 700, marginTop: 10 }}>موقع المطبعة</div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            backgroundColor: COLORS.forest,
            color: COLORS.sheet,
            borderRadius: 18,
            padding: "20px 32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 33,
            fontWeight: 700,
          }}
        >
          <span>واتساب واتصال</span>
          <Ltr style={{ letterSpacing: 1 }}>0912431693</Ltr>
        </div>
        <div
          style={{
            backgroundColor: COLORS.charcoal,
            color: COLORS.cotton,
            borderRadius: 18,
            padding: "20px 32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 33,
            fontWeight: 700,
          }}
        >
          <span>اتصال فقط</span>
          <Ltr style={{ letterSpacing: 1 }}>0121212414</Ltr>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Tactile40: React.FC = () => {
  const [fontHandle] = useState(() => delayRender("Loading Readex Pro"));

  useEffect(() => {
    const face = new FontFace(FONT_FAMILY, `url(${staticFile("ReadexPro.ttf")})`, {
      weight: "200 700",
    });
    face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        continueRender(fontHandle);
      })
      .catch(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ fontFamily: `${FONT_FAMILY}, sans-serif`, backgroundColor: COLORS.cotton }}>
      <Sequence from={ACTS.c1.from} durationInFrames={ACTS.c1.dur}>
        <Act1Hook />
      </Sequence>
      <Sequence from={ACTS.c2.from} durationInFrames={ACTS.c2.dur}>
        <Act2Story />
      </Sequence>
      <Sequence from={ACTS.c3.from} durationInFrames={ACTS.c3.dur}>
        <Act3Craft />
      </Sequence>
      <Sequence from={ACTS.c4.from} durationInFrames={ACTS.c4.dur}>
        <Act4Outro />
      </Sequence>
      <PaperGrain />
    </AbsoluteFill>
  );
};
