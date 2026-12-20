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

const FONT_FAMILY = "IBMPlexArabicBento";
const EASE_OUT = Easing.out(Easing.cubic);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

const LtrPill: React.FC<{ text: string; dark?: boolean }> = ({ text, dark = false }) => (
  <span
    style={{
      direction: "ltr",
      unicodeBidi: "isolate",
      display: "inline-block",
      backgroundColor: dark ? COLORS.ink : COLORS.accentSoft,
      color: dark ? COLORS.paper : COLORS.accent,
      padding: "8px 22px",
      borderRadius: 999,
      fontSize: 23,
      fontWeight: 700,
      letterSpacing: 0.8,
    }}
  >
    {text}
  </span>
);

const StaticGrain: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      opacity: 0.055,
      mixBlendMode: "overlay",
      backgroundImage: `url(${staticFile("bento/grain.png")})`,
      backgroundRepeat: "repeat",
      backgroundSize: "256px 256px",
    }}
  />
);

const PhotoTile: React.FC<{
  src: string;
  label: string;
  sub?: string;
  delay?: number;
  flex?: number;
  height?: number;
  darkTag?: boolean;
}> = ({ src, label, sub, delay = 0, flex, height, darkTag = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 120 } });
  const scale = interpolate(frame, [delay, delay + 210], [1.08, 1.0], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        flex,
        height,
        borderRadius: 30,
        overflow: "hidden",
        border: `2px solid ${COLORS.border}`,
        backgroundColor: COLORS.ink,
        transform: `translateY(${(1 - p) * 38}px) scale(${0.96 + p * 0.04})`,
        opacity: p,
        boxShadow: "0 18px 42px rgba(17,24,39,0.08)",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(17,24,39,0.05) 35%, rgba(17,24,39,0.86) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 24,
          right: 26,
          left: 26,
          direction: "rtl",
          color: COLORS.card,
        }}
      >
        <div
          style={{
            display: "inline-block",
            backgroundColor: darkTag ? COLORS.accent : COLORS.card,
            color: darkTag ? COLORS.card : COLORS.ink,
            padding: "6px 16px",
            borderRadius: 12,
            fontSize: 28,
            fontWeight: 700,
            marginBottom: sub ? 8 : 0,
          }}
        >
          {label}
        </div>
        {sub ? (
          <div style={{ fontSize: 22, fontWeight: 400, color: "#E5E7EB", lineHeight: 1.4 }}>
            {sub}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const Act1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleIn = spring({ frame: frame - 4, fps, config: { damping: 15, stiffness: 125 } });
  const fadeOut = interpolate(frame, [175, 195], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.paper,
        padding: "160px 64px 230px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <LtrPill text="2001 — 2026" dark />
        <LtrPill text="01 / 04" />
      </div>

      <div style={{ transform: `translateY(${(1 - titleIn) * 44}px)`, opacity: titleIn }}>
        <div style={{ color: COLORS.accent, fontSize: 32, fontWeight: 700, marginBottom: 12 }}>
          من الفكرة… إلى المنتج النهائي
        </div>
        <div style={{ color: COLORS.ink, fontSize: 120, fontWeight: 700, lineHeight: 1.18 }}>
          مطبعة رقم
        </div>
        <div
          style={{
            direction: "ltr",
            unicodeBidi: "isolate",
            color: COLORS.muted,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: 4,
            marginTop: 10,
            textAlign: "right",
          }}
        >
          MATBAAT RAQAM
        </div>
      </div>

      <PhotoTile
        src="bento/hero_press.jpg"
        label="الخرطوم بحري"
        sub="جودة طباعية متكاملة للشركات والمؤسسات والأفراد"
        delay={12}
        height={690}
      />
    </AbsoluteFill>
  );
};

const Act2BentoA: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [218, 240], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.paper,
        padding: "160px 58px 230px",
        direction: "rtl",
        display: "flex",
        flexDirection: "column",
        gap: 24,
        opacity: fadeIn * fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <span style={{ color: COLORS.ink, fontSize: 38, fontWeight: 700 }}>خدماتنا الأساسية</span>
        <LtrPill text="02 / 04" />
      </div>

      <PhotoTile
        src="bento/commercial.jpg"
        label="طباعة تجارية ومؤسسية"
        sub="أوفست ورقمي · كتب ومجلات · فواتير وإيصالات · أوراق رسمية"
        delay={6}
        flex={1.15}
      />

      <div style={{ display: "flex", gap: 22, flex: 1 }}>
        <PhotoTile
          src="bento/design.jpg"
          label="التصميم الجرافيكي"
          sub="بروشورات وكتالوجات وبوسترات"
          delay={24}
          flex={1}
          darkTag={false}
        />
        <PhotoTile
          src="bento/packaging.jpg"
          label="التشطيب والتغليف"
          sub="قص وتجليد وحافظات وملفات"
          delay={40}
          flex={1}
        />
      </div>
    </AbsoluteFill>
  );
};

const SECTORS = ["حكومي", "مصرفي", "صحي", "تعليمي", "صناعي", "إنشائي", "منظمات", "ضيافة", "رياضي"];

const Act3BentoB: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [202, 225], [1, 0], {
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
  const proofIn = spring({ frame: frame - 34, fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.paper,
        padding: "160px 58px 230px",
        direction: "rtl",
        display: "flex",
        flexDirection: "column",
        gap: 24,
        opacity: fadeIn * fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <span style={{ color: COLORS.ink, fontSize: 38, fontWeight: 700 }}>تخصصاتنا وثقة عملائنا</span>
        <LtrPill text="03 / 04" />
      </div>

      <div style={{ display: "flex", gap: 22, flex: 1.05 }}>
        <PhotoTile
          src="bento/sports.jpg"
          label="الأطقم الرياضية"
          sub="طباعة وترقيم بدقة عالية"
          delay={6}
          flex={1}
        />
        <PhotoTile
          src="bento/stamps.jpg"
          label="تصميم وإنتاج الأختام"
          sub="مع الأدوات المرتبطة بها"
          delay={22}
          flex={1}
          darkTag={false}
        />
      </div>

      <div
        style={{
          backgroundColor: COLORS.ink,
          color: COLORS.paper,
          borderRadius: 30,
          padding: "36px 38px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
          transform: `translateY(${(1 - proofIn) * 34}px)`,
          opacity: proofIn,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ direction: "ltr", unicodeBidi: "isolate", color: COLORS.accent, fontSize: 92, fontWeight: 700, lineHeight: 1 }}>
              +{count}
            </div>
            <div style={{ fontSize: 31, fontWeight: 700, marginTop: 6 }}>جهة ومؤسسة نخدمها</div>
          </div>
          <div style={{ fontSize: 23, color: "#D1D5DB", maxWidth: 260, textAlign: "left", lineHeight: 1.5 }}>
            ثقة ممتدة منذ عام 2001
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {SECTORS.map((sec, idx) => {
            const p = spring({
              frame: frame - (48 + idx * 6),
              fps,
              config: { damping: 18, stiffness: 140 },
            });
            return (
              <span
                key={sec}
                style={{
                  backgroundColor: "rgba(255,255,255,0.12)",
                  color: COLORS.paper,
                  padding: "9px 18px",
                  borderRadius: 999,
                  fontSize: 22,
                  fontWeight: 700,
                  opacity: p,
                  transform: `scale(${0.85 + p * 0.15})`,
                }}
              >
                {sec}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Act4Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 18], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const mapZoom = interpolate(frame, [0, 130], [1.22, 1.0], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardIn = spring({ frame: frame - 14, fps, config: { damping: 16, stiffness: 115 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.paper,
        padding: "160px 58px 230px",
        direction: "rtl",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 24,
        opacity: fadeIn,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: COLORS.ink, fontSize: 36, fontWeight: 700 }}>تواصل وزُرنا اليوم</span>
        <LtrPill text="04 / 04" />
      </div>

      <div
        style={{
          position: "relative",
          height: 520,
          borderRadius: 30,
          overflow: "hidden",
          border: `2px solid ${COLORS.border}`,
        }}
      >
        <Img
          src={staticFile("bento/bahri_map.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${mapZoom})` }}
        />
        <div
          style={{
            position: "absolute",
            top: 22,
            right: 22,
            backgroundColor: COLORS.accent,
            color: COLORS.card,
            padding: "8px 22px",
            borderRadius: 999,
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          الخرطوم بحري
        </div>
      </div>

      <div
        style={{
          backgroundColor: COLORS.card,
          borderRadius: 30,
          padding: "28px 30px",
          border: `2px solid ${COLORS.border}`,
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          transform: `translateY(${(1 - cardIn) * 32}px)`,
          opacity: cardIn,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <Img src={staticFile("bento/qr_wa.png")} style={{ width: 200, height: 200, borderRadius: 16 }} />
          <div style={{ color: COLORS.ink, fontSize: 25, fontWeight: 700, marginTop: 10 }}>واتساب مباشر</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <Img src={staticFile("bento/qr_map.png")} style={{ width: 200, height: 200, borderRadius: 16 }} />
          <div style={{ color: COLORS.ink, fontSize: 25, fontWeight: 700, marginTop: 10 }}>موقع المطبعة</div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            backgroundColor: COLORS.accent,
            color: COLORS.card,
            borderRadius: 20,
            padding: "20px 32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 34,
            fontWeight: 700,
          }}
        >
          <span>واتساب واتصال</span>
          <span style={{ direction: "ltr", unicodeBidi: "isolate", letterSpacing: 1 }}>0912431693</span>
        </div>
        <div
          style={{
            backgroundColor: COLORS.ink,
            color: COLORS.paper,
            borderRadius: 20,
            padding: "20px 32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 34,
            fontWeight: 700,
          }}
        >
          <span>اتصال فقط</span>
          <span style={{ direction: "ltr", unicodeBidi: "isolate", letterSpacing: 1 }}>0121212414</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Bento30: React.FC = () => {
  const [fontHandle] = useState(() => delayRender("Loading IBM Plex Sans Arabic"));

  useEffect(() => {
    Promise.all([
      new FontFace(FONT_FAMILY, `url(${staticFile("IBMPlexSansArabic-Regular.ttf")})`, { weight: "400" }).load(),
      new FontFace(FONT_FAMILY, `url(${staticFile("IBMPlexSansArabic-Bold.ttf")})`, { weight: "700" }).load(),
    ])
      .then((fonts) => {
        fonts.forEach((f) => document.fonts.add(f));
        continueRender(fontHandle);
      })
      .catch(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ fontFamily: `${FONT_FAMILY}, sans-serif`, backgroundColor: COLORS.paper }}>
      <Sequence from={ACTS.a1.from} durationInFrames={ACTS.a1.dur}>
        <Act1Hook />
      </Sequence>
      <Sequence from={ACTS.a2.from} durationInFrames={ACTS.a2.dur}>
        <Act2BentoA />
      </Sequence>
      <Sequence from={ACTS.a3.from} durationInFrames={ACTS.a3.dur}>
        <Act3BentoB />
      </Sequence>
      <Sequence from={ACTS.a4.from} durationInFrames={ACTS.a4.dur}>
        <Act4Outro />
      </Sequence>
      <StaticGrain />
    </AbsoluteFill>
  );
};
