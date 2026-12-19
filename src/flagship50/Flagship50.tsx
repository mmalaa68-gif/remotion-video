import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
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

const PressPhoto25D: React.FC<{
  src: string;
  opacity?: number;
  startScale?: number;
  endScale?: number;
  rotateY?: number;
}> = ({ src, opacity = 1, startScale = 1.04, endScale = 1.16, rotateY = 0 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 300], [startScale, endScale], {
    extrapolateRight: "clamp",
  });
  const panY = interpolate(frame, [0, 300], [0, -28], {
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
    interpolate(frame, [10, 62], [1985, 2001], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const fadeOut = interpolate(frame, [220, 240], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.cobaltDeep, opacity: fadeOut }}>
      <PressPhoto25D src="flagship_press1.jpg" opacity={0.42} startScale={1.06} endScale={1.18} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(7,45,133,0.78) 0%, rgba(11,70,198,0.52) 48%, rgba(7,45,133,0.92) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          padding: "130px 76px",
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
            opacity: interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          <span>الخرطوم · السوق العربي</span>
          <span
            style={{
              backgroundColor: "rgba(255,255,255,0.16)",
              padding: "8px 22px",
              borderRadius: 999,
              fontSize: 24,
            }}
          >
            01 / 05
          </span>
        </div>

        <div style={{ transform: `translateY(${(1 - enter) * 70}px)`, opacity: enter }}>
          <div style={{ color: "#CFE0FF", fontSize: 36, fontWeight: 500, marginBottom: 14 }}>
            كل علامة راسخة تبدأ بخطوة
          </div>
          <div
            style={{
              color: COLORS.white,
              fontSize: 196,
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: -4,
            }}
          >
            {yearVal}
          </div>
          <div
            style={{
              width: interpolate(frame, [28, 72], [0, 260], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              height: 10,
              borderRadius: 99,
              backgroundColor: COLORS.accent,
              marginTop: 28,
              marginBottom: 28,
            }}
          />
          <div style={{ color: COLORS.white, fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>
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
  const cardIn = spring({ frame: frame - 8, fps, config: { damping: 18, stiffness: 120 } });
  const barW = interpolate(frame, [30, 155], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pauseNote = interpolate(frame, [145, 175], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const curtain = interpolate(frame, [270, 298], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.mist, direction: "rtl" }}>
      <div style={{ position: "relative", height: "42%", overflow: "hidden" }}>
        <PressPhoto25D src="flagship_press2.jpg" startScale={1.08} endScale={1.16} rotateY={-2} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(11,70,198,0.22), rgba(15,23,42,0.52))",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 90,
            left: 68,
            backgroundColor: COLORS.cobalt,
            color: COLORS.white,
            padding: "8px 22px",
            borderRadius: 999,
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          02 / 05
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "70px 76px 110px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transform: `translateY(${(1 - cardIn) * 60}px)`,
          opacity: cardIn,
        }}
      >
        <div>
          <div style={{ color: COLORS.cobalt, fontSize: 30, fontWeight: 700, marginBottom: 14 }}>
            الهوية الأولى
          </div>
          <div style={{ color: COLORS.ink, fontSize: 68, fontWeight: 900, lineHeight: 1.2 }}>
            طارق لخدمات الطباعة
          </div>
          <div style={{ color: COLORS.muted, fontSize: 34, fontWeight: 500, marginTop: 22, lineHeight: 1.5 }}>
            سنوات من العمل المتواصل والتطوير وصناعة التفاصيل التجارية والمؤسسية.
          </div>
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
            <span style={{ fontSize: 62, fontWeight: 900, color: COLORS.cobalt }}>2001</span>
            <span style={{ fontSize: 62, fontWeight: 900, color: COLORS.ink }}>2023</span>
          </div>
          <div style={{ width: "100%", height: 18, backgroundColor: "#D6E0F5", borderRadius: 999, overflow: "hidden" }}>
            <div style={{ width: `${barW}%`, height: "100%", backgroundColor: COLORS.cobalt, borderRadius: 999 }} />
          </div>
          <div
            style={{
              marginTop: 28,
              color: COLORS.muted,
              fontSize: 30,
              fontWeight: 600,
              opacity: pauseNote,
            }}
          >
            توقف مؤقت بسبب ظروف استثنائية… قبل انطلاقة متجددة
          </div>
        </div>
      </div>

      <AbsoluteFill style={{ backgroundColor: COLORS.cobaltDeep, opacity: curtain }} />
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
  const activeIdx = Math.min(3, Math.max(0, Math.floor((frame - 70) / 56)));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cobalt,
        padding: "110px 72px 100px",
        justifyContent: "space-between",
        direction: "rtl",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: COLORS.white }}>
        <span style={{ fontSize: 28, fontWeight: 600 }}>2026 · الخرطوم بحري</span>
        <span
          style={{
            backgroundColor: "rgba(255,255,255,0.18)",
            padding: "8px 22px",
            borderRadius: 999,
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          03 / 05
        </span>
      </div>

      <div style={{ transform: `scale(${0.92 + titleIn * 0.08})`, opacity: titleIn, textAlign: "center" }}>
        <div style={{ color: "#CFE0FF", fontSize: 32, fontWeight: 600, marginBottom: 18 }}>
          انطلاقة بهوية جديدة
        </div>
        <div style={{ color: COLORS.white, fontSize: 122, fontWeight: 900, lineHeight: 1.25 }}>
          مطبعة رقم
        </div>
        <div style={{ color: COLORS.accent, fontSize: 34, fontWeight: 700, letterSpacing: 5, marginTop: 10 }}>
          MATBAAT RAQAM
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ color: "#E2ECFF", fontSize: 30, fontWeight: 700, marginBottom: 6 }}>
          من الفكرة… إلى المنتج النهائي
        </div>
        {STEPS.map((st, idx) => {
          const isActive = idx === activeIdx;
          const rowIn = spring({
            frame: frame - (48 + idx * 14),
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
                padding: "24px 30px",
                borderRadius: 24,
                backgroundColor: isActive ? COLORS.white : "rgba(255,255,255,0.12)",
                color: isActive ? COLORS.cobaltDeep : COLORS.white,
                transform: `translateX(${(1 - rowIn) * 60}px)`,
                opacity: rowIn,
              }}
            >
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 900,
                  color: isActive ? COLORS.cobalt : "#BFD4FF",
                  minWidth: 56,
                }}
              >
                {st.n}
              </div>
              <div>
                <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.2 }}>{st.title}</div>
                <div
                  style={{
                    fontSize: 24,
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
  "طباعة تجارية ومؤسسية",
  "التصميم الجرافيكي والكتالوجات",
  "القص والتجليد والتغليف",
  "الأطقم الرياضية والترقيم",
  "تصميم وإنتاج الأختام",
];

const SECTORS = ["حكومي", "مصرفي", "صحي", "تعليمي", "صناعي", "إنشائي", "منظمات", "ضيافة", "رياضي"];

const Act4Proof: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const count = Math.round(
    interpolate(frame, [12, 85], [0, 25], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.white, direction: "rtl" }}>
      <div style={{ position: "relative", height: "34%", overflow: "hidden" }}>
        <PressPhoto25D src="flagship_press3.jpg" startScale={1.06} endScale={1.16} rotateY={2} />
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
            top: 86,
            left: 68,
            right: 68,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: COLORS.white,
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 700 }}>ماذا نقدّم ولمن؟</span>
          <span
            style={{
              backgroundColor: COLORS.cobalt,
              padding: "8px 22px",
              borderRadius: 999,
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            04 / 05
          </span>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "56px 72px 92px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: enter,
          transform: `translateY(${(1 - enter) * 40}px)`,
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.mist,
            borderRadius: 28,
            padding: "30px 36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ color: COLORS.cobalt, fontSize: 82, fontWeight: 900, lineHeight: 1 }}>
              +{count}
            </div>
            <div style={{ color: COLORS.ink, fontSize: 30, fontWeight: 700, marginTop: 6 }}>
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
                  padding: "8px 16px",
                  borderRadius: 999,
                  fontSize: 21,
                  fontWeight: 700,
                  border: "1px solid #D6E0F5",
                }}
              >
                {sec}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {SERVICES.map((srv, idx) => {
            const p = spring({
              frame: frame - (50 + idx * 14),
              fps,
              config: { damping: 18, stiffness: 120 },
            });
            return (
              <div
                key={srv}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: "20px 28px",
                  borderRadius: 20,
                  backgroundColor: COLORS.white,
                  border: `2px solid ${COLORS.mist}`,
                  transform: `translateX(${(1 - p) * 50}px)`,
                  opacity: p,
                }}
              >
                <div
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 99,
                    backgroundColor: COLORS.cobalt,
                    flexShrink: 0,
                  }}
                />
                <span style={{ color: COLORS.ink, fontSize: 33, fontWeight: 700 }}>{srv}</span>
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
  const mapScale = interpolate(frame, [0, 140], [1.28, 1.0], {
    extrapolateRight: "clamp",
  });
  const cardIn = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 110 } });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.white, direction: "rtl" }}>
      <div style={{ position: "relative", height: "42%", overflow: "hidden" }}>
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
            background: "linear-gradient(180deg, rgba(7,45,133,0.18), rgba(7,45,133,0.08) 70%, rgba(255,255,255,0.95) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 84,
            right: 64,
            backgroundColor: COLORS.cobalt,
            color: COLORS.white,
            padding: "10px 26px",
            borderRadius: 999,
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          الخرطوم بحري
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "26px 68px 86px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          textAlign: "center",
          transform: `translateY(${(1 - cardIn) * 45}px)`,
          opacity: cardIn,
        }}
      >
        <div>
          <div style={{ color: COLORS.cobalt, fontSize: 26, fontWeight: 700, marginBottom: 8 }}>
            2001 — 2026
          </div>
          <div style={{ color: COLORS.ink, fontSize: 96, fontWeight: 900, lineHeight: 1.32 }}>
            مطبعة رقم
          </div>
          <div style={{ color: COLORS.muted, fontSize: 30, fontWeight: 600, marginTop: 8 }}>
            نحوّل الأفكار إلى واقع… ونترك لكل عمل بصمته
          </div>
        </div>

        <div style={{ display: "flex", gap: 60, justifyContent: "center", alignItems: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                padding: 14,
                borderRadius: 24,
                backgroundColor: COLORS.mist,
                border: `2px solid #D6E0F5`,
              }}
            >
              <Img src={staticFile("flagship_qr_wa.png")} style={{ width: 205, height: 205 }} />
            </div>
            <div style={{ color: COLORS.ink, fontSize: 25, fontWeight: 700, marginTop: 12 }}>
              واتساب مباشر
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                padding: 14,
                borderRadius: 24,
                backgroundColor: COLORS.mist,
                border: `2px solid #D6E0F5`,
              }}
            >
              <Img src={staticFile("flagship_qr_map.png")} style={{ width: 205, height: 205 }} />
            </div>
            <div style={{ color: COLORS.ink, fontSize: 25, fontWeight: 700, marginTop: 12 }}>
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
              padding: "18px 34px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 34,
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
              padding: "18px 34px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 34,
              fontWeight: 800,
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
    </AbsoluteFill>
  );
};
