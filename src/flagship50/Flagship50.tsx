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

const FONT_FAMILY = "AlexandriaFlagship";
const EASE_OUT = Easing.out(Easing.cubic);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

const PaperGrainAndVignette: React.FC = () => (
  <>
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: 0.045,
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        mixBlendMode: "multiply",
      }}
    />
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background:
          "radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(7,22,58,0.22) 100%)",
      }}
    />
  </>
);

const StepBadge: React.FC<{ label: string; dark?: boolean }> = ({ label, dark = false }) => (
  <span
    style={{
      direction: "ltr",
      unicodeBidi: "isolate",
      display: "inline-block",
      backgroundColor: dark ? COLORS.cobalt : "rgba(255,255,255,0.18)",
      color: COLORS.white,
      padding: "10px 24px",
      borderRadius: 999,
      fontSize: 24,
      fontWeight: 700,
      letterSpacing: 1,
    }}
  >
    {label}
  </span>
);

const PressPhoto25D: React.FC<{
  src: string;
  opacity?: number;
  startScale?: number;
  endScale?: number;
  rotateY?: number;
  dur?: number;
}> = ({ src, opacity = 1, startScale = 1.05, endScale = 1.18, rotateY = 0, dur = 300 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, dur], [startScale, endScale], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panY = interpolate(frame, [0, dur], [12, -26], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `perspective(1200px) rotateY(${rotateY}deg) scale(${scale}) translateY(${panY}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Act1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const yearVal = Math.round(
    interpolate(frame, [8, 56], [1985, 2001], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const barWidth = interpolate(frame, [26, 76], [0, 290], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glowX = interpolate(frame, [0, 240], [20, 75], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [218, 240], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.cobaltDeep, opacity: fadeOut }}>
      <PressPhoto25D src="flagship_press1.jpg" opacity={0.48} startScale={1.06} endScale={1.2} dur={240} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${glowX}% 32%, rgba(56,189,248,0.22) 0%, rgba(11,70,198,0.48) 45%, rgba(7,45,133,0.92) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          padding: "160px 76px 220px",
          justifyContent: "space-between",
          direction: "rtl",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: COLORS.white,
            fontSize: 28,
            fontWeight: 600,
            opacity: interpolate(frame, [0, 18], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" }),
          }}
        >
          <span>الخرطوم · السوق العربي</span>
          <StepBadge label="01 / 05" />
        </div>

        <div style={{ transform: `translateY(${(1 - enter) * 68}px)`, opacity: enter }}>
          <div style={{ color: "#CFE0FF", fontSize: 38, fontWeight: 600, marginBottom: 14 }}>
            كل علامة راسخة تبدأ بخطوة
          </div>
          <div
            style={{
              color: COLORS.white,
              fontSize: 204,
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: -4,
              textShadow: "0 12px 42px rgba(0,0,0,0.28)",
            }}
          >
            {yearVal}
          </div>
          <div
            style={{
              width: barWidth,
              height: 10,
              borderRadius: 99,
              backgroundColor: COLORS.accent,
              marginTop: 28,
              marginBottom: 28,
            }}
          />
          <div style={{ color: COLORS.white, fontSize: 44, fontWeight: 700, lineHeight: 1.38 }}>
            البداية الأولى… وخبرة طباعية تمتد عبر الزمن
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Act2Roots: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 18], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const cardIn = spring({ frame: frame - 6, fps, config: { damping: 18, stiffness: 120 } });
  const barW = interpolate(frame, [20, 130], [0, 100], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pauseNote = interpolate(frame, [65, 100], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const curtain = interpolate(frame, [274, 300], [0, 1], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.mist, direction: "rtl", opacity: fadeIn }}>
      <div style={{ position: "relative", height: "41%", overflow: "hidden" }}>
        <PressPhoto25D src="flagship_press2.jpg" startScale={1.06} endScale={1.16} rotateY={-2} dur={300} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(7,45,133,0.28), rgba(15,23,42,0.52))",
          }}
        />
        <div style={{ position: "absolute", top: 150, left: 68 }}>
          <StepBadge label="02 / 05" dark />
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "68px 76px 210px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transform: `translateY(${(1 - cardIn) * 52}px)`,
          opacity: cardIn,
        }}
      >
        <div>
          <div style={{ color: COLORS.cobalt, fontSize: 31, fontWeight: 800, marginBottom: 14 }}>
            الهوية الأولى
          </div>
          <div style={{ color: COLORS.ink, fontSize: 70, fontWeight: 900, lineHeight: 1.24 }}>
            طارق لخدمات الطباعة
          </div>
          <div style={{ color: COLORS.muted, fontSize: 35, fontWeight: 500, marginTop: 22, lineHeight: 1.55 }}>
            سنوات من العمل المتواصل والتطوير وصناعة التفاصيل التجارية والمؤسسية.
          </div>
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
            <span style={{ fontSize: 64, fontWeight: 900, color: COLORS.cobalt }}>2001</span>
            <span style={{ fontSize: 64, fontWeight: 900, color: COLORS.ink }}>2023</span>
          </div>
          <div style={{ width: "100%", height: 20, backgroundColor: "#D6E0F5", borderRadius: 999, overflow: "hidden" }}>
            <div style={{ width: `${barW}%`, height: "100%", backgroundColor: COLORS.cobalt, borderRadius: 999 }} />
          </div>
          <div
            style={{
              marginTop: 32,
              padding: "18px 26px",
              borderRadius: 18,
              backgroundColor: COLORS.white,
              border: "2px solid #D6E0F5",
              color: "#1E293B",
              fontSize: 30,
              fontWeight: 700,
              textAlign: "center",
              opacity: pauseNote,
            }}
          >
            توقف مؤقت بسبب ظروف استثنائية… قبل انطلاقة متجددة
          </div>
        </div>
      </div>

      <AbsoluteFill style={{ backgroundColor: COLORS.cobalt, opacity: curtain }} />
    </AbsoluteFill>
  );
};

const STEPS = [
  { n: "01", title: "التصميم", sub: "صياغة بصرية احترافية متقنة" },
  { n: "02", title: "التجهيز", sub: "إعداد ملفات الطباعة بدقة عالية" },
  { n: "03", title: "الطباعة", sub: "أوفست ورقمي وكتب وفواتير" },
  { n: "04", title: "التشطيب", sub: "قص وتجليد وتغليف وحافظات" },
];

const Act3Rebirth: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const activeIdx = Math.min(3, Math.max(0, Math.floor((frame - 62) / 56)));
  const fadeOut = interpolate(frame, [306, 330], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cobalt,
        padding: "152px 72px 190px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: COLORS.white }}>
        <span style={{ fontSize: 28, fontWeight: 600 }}>2026 · الخرطوم بحري</span>
        <StepBadge label="03 / 05" />
      </div>

      <div style={{ transform: `scale(${0.92 + titleIn * 0.08})`, opacity: titleIn, textAlign: "center" }}>
        <div style={{ color: "#CFE0FF", fontSize: 33, fontWeight: 600, marginBottom: 16 }}>
          انطلاقة بهوية جديدة
        </div>
        <div style={{ color: COLORS.white, fontSize: 124, fontWeight: 900, lineHeight: 1.28 }}>
          مطبعة رقم
        </div>
        <div style={{ color: COLORS.accent, fontSize: 34, fontWeight: 700, letterSpacing: 5, marginTop: 10 }}>
          MATBAAT RAQAM
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ color: "#E2ECFF", fontSize: 31, fontWeight: 700, marginBottom: 4 }}>
          من الفكرة… إلى المنتج النهائي
        </div>
        {STEPS.map((st, idx) => {
          const isActive = idx === activeIdx;
          const rowIn = spring({
            frame: frame - (40 + idx * 14),
            fps,
            config: { damping: 18, stiffness: 120 },
          });
          return (
            <div
              key={st.n}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                padding: "26px 32px",
                borderRadius: 24,
                backgroundColor: isActive ? COLORS.white : "rgba(255,255,255,0.12)",
                color: isActive ? COLORS.cobaltDeep : COLORS.white,
                transform: `translateX(${(1 - rowIn) * 60}px)`,
                opacity: rowIn,
              }}
            >
              <div
                style={{
                  direction: "ltr",
                  fontSize: 34,
                  fontWeight: 900,
                  color: isActive ? COLORS.cobalt : "#BFD4FF",
                  minWidth: 58,
                }}
              >
                {st.n}
              </div>
              <div>
                <div style={{ fontSize: 37, fontWeight: 800, lineHeight: 1.2 }}>{st.title}</div>
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 500,
                    marginTop: 4,
                    color: isActive ? COLORS.muted : "#D9E6FF",
                  }}
                >
                  {st.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SERVICES = [
  { n: "01", label: "طباعة تجارية ومؤسسية" },
  { n: "02", label: "التصميم الجرافيكي والكتالوجات" },
  { n: "03", label: "القص والتجليد والتغليف" },
  { n: "04", label: "الأطقم الرياضية والترقيم" },
  { n: "05", label: "تصميم وإنتاج الأختام" },
];

const SECTORS = ["حكومي", "مصرفي", "صحي", "تعليمي", "صناعي", "إنشائي", "منظمات", "ضيافة", "رياضي"];

const Act4Proof: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 18], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [306, 330], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const count = Math.round(
    interpolate(frame, [10, 78], [0, 25], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.white, direction: "rtl", opacity: fadeIn * fadeOut }}>
      <div style={{ position: "relative", height: "31%", overflow: "hidden" }}>
        <PressPhoto25D src="flagship_press3.jpg" startScale={1.06} endScale={1.16} rotateY={2} dur={330} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(7,45,133,0.45), rgba(7,45,133,0.72))",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 146,
            left: 68,
            right: 68,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: COLORS.white,
          }}
        >
          <span style={{ fontSize: 30, fontWeight: 700 }}>ماذا نقدّم ولمن؟</span>
          <StepBadge label="04 / 05" dark />
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "46px 68px 180px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          gap: 34,
          opacity: enter,
          transform: `translateY(${(1 - enter) * 36}px)`,
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.mist,
            borderRadius: 28,
            padding: "32px 36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            border: "2px solid #D6E0F5",
          }}
        >
          <div>
            <div style={{ color: COLORS.cobalt, fontSize: 88, fontWeight: 900, lineHeight: 1 }}>
              +{count}
            </div>
            <div style={{ color: COLORS.ink, fontSize: 31, fontWeight: 800, marginTop: 8 }}>
              جهة ومؤسسة نخدمها
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, maxWidth: 460, justifyContent: "flex-end" }}>
            {SECTORS.map((sec) => (
              <span
                key={sec}
                style={{
                  backgroundColor: COLORS.white,
                  color: COLORS.cobaltDeep,
                  padding: "9px 18px",
                  borderRadius: 999,
                  fontSize: 22,
                  fontWeight: 700,
                  border: "1px solid #C7D7F5",
                }}
              >
                {sec}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {SERVICES.map((srv, idx) => {
            const p = spring({
              frame: frame - (38 + idx * 12),
              fps,
              config: { damping: 18, stiffness: 120 },
            });
            return (
              <div
                key={srv.n}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  padding: "28px 34px",
                  borderRadius: 22,
                  backgroundColor: COLORS.mist,
                  borderRight: `8px solid ${COLORS.cobalt}`,
                  transform: `translateX(${(1 - p) * 50}px)`,
                  opacity: p,
                }}
              >
                <span style={{ direction: "ltr", color: COLORS.cobalt, fontSize: 30, fontWeight: 900 }}>
                  {srv.n}
                </span>
                <span style={{ color: COLORS.ink, fontSize: 36, fontWeight: 800 }}>{srv.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Act5Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 20], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const mapScale = interpolate(frame, [0, 150], [1.26, 1.0], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardIn = spring({ frame: frame - 14, fps, config: { damping: 16, stiffness: 110 } });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.white, direction: "rtl", opacity: fadeIn }}>
      <div style={{ position: "relative", height: "41%", overflow: "hidden" }}>
        <Img
          src={staticFile("flagship_map.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${mapScale})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(7,45,133,0.16), rgba(7,45,133,0.06) 68%, rgba(255,255,255,0.96) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 146,
            left: 64,
            right: 64,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              backgroundColor: COLORS.cobalt,
              color: COLORS.white,
              padding: "10px 26px",
              borderRadius: 999,
              fontSize: 26,
              fontWeight: 700,
              boxShadow: "0 8px 24px rgba(11,70,198,0.3)",
            }}
          >
            الخرطوم بحري
          </span>
          <StepBadge label="05 / 05" dark />
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "20px 68px 168px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          textAlign: "center",
          transform: `translateY(${(1 - cardIn) * 42}px)`,
          opacity: cardIn,
        }}
      >
        <div>
          <div style={{ direction: "ltr", color: COLORS.cobalt, fontSize: 27, fontWeight: 800, marginBottom: 6 }}>
            2001 — 2026
          </div>
          <div style={{ color: COLORS.ink, fontSize: 96, fontWeight: 900, lineHeight: 1.32 }}>
            مطبعة رقم
          </div>
          <div style={{ color: COLORS.muted, fontSize: 30, fontWeight: 600, marginTop: 6 }}>
            نحوّل الأفكار إلى واقع… ونترك لكل عمل بصمته
          </div>
        </div>

        <div style={{ display: "flex", gap: 60, justifyContent: "center", alignItems: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ padding: 14, borderRadius: 24, backgroundColor: COLORS.mist, border: "2px solid #D6E0F5" }}>
              <Img src={staticFile("flagship_qr_wa.png")} style={{ width: 204, height: 204 }} />
            </div>
            <div style={{ color: COLORS.ink, fontSize: 26, fontWeight: 800, marginTop: 12 }}>
              واتساب مباشر
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ padding: 14, borderRadius: 24, backgroundColor: COLORS.mist, border: "2px solid #D6E0F5" }}>
              <Img src={staticFile("flagship_qr_map.png")} style={{ width: 204, height: 204 }} />
            </div>
            <div style={{ color: COLORS.ink, fontSize: 26, fontWeight: 800, marginTop: 12 }}>
              موقع المطبعة
            </div>
          </div>
        </div>

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              backgroundColor: COLORS.cobalt,
              color: COLORS.white,
              borderRadius: 20,
              padding: "20px 36px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 35,
              fontWeight: 800,
            }}
          >
            <span>واتساب واتصال</span>
            <span style={{ direction: "ltr", letterSpacing: 1 }}>0912431693</span>
          </div>
          <div
            style={{
              backgroundColor: COLORS.mist,
              color: COLORS.ink,
              borderRadius: 20,
              padding: "20px 36px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 35,
              fontWeight: 800,
              border: "2px solid #D6E0F5",
            }}
          >
            <span>اتصال فقط</span>
            <span style={{ direction: "ltr", letterSpacing: 1 }}>0121212414</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Flagship50: React.FC = () => {
  const [fontHandle] = useState(() => delayRender("Loading Alexandria font"));

  useEffect(() => {
    const face = new FontFace(FONT_FAMILY, `url(${staticFile("Alexandria.ttf")})`, {
      weight: "100 900",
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
    <AbsoluteFill style={{ fontFamily: `${FONT_FAMILY}, sans-serif`, backgroundColor: COLORS.cobaltDeep }}>
      <Sequence from={ACTS.a1.from} durationInFrames={ACTS.a1.dur}>
        <Act1Hook />
      </Sequence>
      <Sequence from={ACTS.a2.from} durationInFrames={ACTS.a2.dur}>
        <Act2Roots />
      </Sequence>
      <Sequence from={ACTS.a3.from} durationInFrames={ACTS.a3.dur}>
        <Act3Rebirth />
      </Sequence>
      <Sequence from={ACTS.a4.from} durationInFrames={ACTS.a4.dur}>
        <Act4Proof />
      </Sequence>
      <Sequence from={ACTS.a5.from} durationInFrames={ACTS.a5.dur}>
        <Act5Outro />
      </Sequence>
      <PaperGrainAndVignette />
    </AbsoluteFill>
  );
};
