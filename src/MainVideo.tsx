import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const NAVY_DEEP = "#050A14";
const NAVY = "#0B162C";
const GOLD = "#C9A45C";
const GOLD_LIGHT = "#E8CE8E";
const WHITE = "#F8FAFC";
const SLATE = "#CBD5E1";

const DUST = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 179 + 67) % 1080,
  y: (i * 257 + 43) % 1920,
  r: 1.8 + (i % 4) * 1.1,
  speed: 0.35 + (i % 5) * 0.2,
  phase: i * 0.9,
}));

const FilmBackground: React.FC<{ warmness: number; dim: number }> = ({ warmness, dim }) => {
  const frame = useCurrentFrame();
  const ox = Math.sin(frame / 95) * 100;
  const oy = Math.cos(frame / 115) * 80;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, ${NAVY_DEEP} 0%, ${NAVY} 52%, #060C18 100%)`, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 780,
          height: 780,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(201,164,92,${0.18 * warmness * dim}) 0%, transparent 70%)`,
          top: 120 + oy,
          right: -180 + ox,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(56,112,180,${0.20 * dim}) 0%, transparent 70%)`,
          bottom: 140 - oy,
          left: -180 - ox,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {DUST.map((d, i) => {
          const py = (d.y - frame * d.speed * 1.6 + 1920 * 4) % 1920;
          const op = (0.14 + 0.38 * (0.5 + 0.5 * Math.sin(frame / 24 + d.phase))) * dim;
          return <circle key={i} cx={d.x} cy={py} r={d.r} fill={i % 2 === 0 ? GOLD_LIGHT : WHITE} opacity={op} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const PrintHUD: React.FC<{ progress: number }> = ({ progress }) => {
  const c = "rgba(201,164,92,0.5)";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 26, border: "1.5px solid rgba(201,164,92,0.22)" }} />
      {[
        { top: 38, left: 38 },
        { top: 38, right: 38 },
        { bottom: 38, left: 38 },
        { bottom: 38, right: 38 },
      ].map((pos, i) => (
        <svg key={i} width={28} height={28} style={{ position: "absolute", ...pos }}>
          <line x1={14} y1={0} x2={14} y2={28} stroke={c} strokeWidth={2} />
          <line x1={0} y1={14} x2={28} y2={14} stroke={c} strokeWidth={2} />
        </svg>
      ))}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 8, backgroundColor: "rgba(255,255,255,0.08)" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: `linear-gradient(90deg, ${GOLD}, ${GOLD_LIGHT})` }} />
      </div>
    </AbsoluteFill>
  );
};

/* 1) التأسيس — 2001 (0–12ث) */
const Scene1Founding: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dropY = interpolate(frame, [0, 48], [-120, 920], CLAMP);
  const dropOp = interpolate(frame, [46, 54], [1, 0], CLAMP);
  const ripple = interpolate(frame, [48, 120], [0, 1], CLAMP);
  const lineW = interpolate(frame, [50, 130], [0, 860], CLAMP);
  const yearIn = spring({ frame: Math.max(0, frame - 78), fps, config: { damping: 14 } });
  const titleIn = spring({ frame: Math.max(0, frame - 105), fps, config: { damping: 15 } });
  const subIn = spring({ frame: Math.max(0, frame - 130), fps, config: { damping: 16 } });
  const outOp = interpolate(frame, [320, 358], [1, 0], CLAMP);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: outOp, direction: "rtl", padding: "0 60px" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540, ${dropY})`} opacity={dropOp}>
          <path d="M0 -38 C22 -6, 24 22, 0 34 C-24 22, -22 -6, 0 -38 Z" fill={GOLD} />
        </g>
        <circle cx={540} cy={920} r={24 + ripple * 280} fill="none" stroke={GOLD} strokeWidth={3} opacity={(1 - ripple) * 0.8} />
        <line x1={540 - lineW / 2} y1={920} x2={540 + lineW / 2} y2={920} stroke={GOLD} strokeWidth={4} />
        <g transform={`translate(540, 920) rotate(${frame * 0.9})`} opacity={0.18 * yearIn}>
          <circle cx={0} cy={0} r={340} fill="none" stroke={GOLD_LIGHT} strokeWidth={2.5} strokeDasharray="24 18" />
          <circle cx={0} cy={0} r={260} fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray="90 36" />
        </g>
      </svg>

      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontSize: 210,
            fontWeight: 900,
            color: GOLD_LIGHT,
            direction: "ltr",
            letterSpacing: 10,
            opacity: yearIn,
            transform: `translateY(${(1 - yearIn) * 60}px)`,
            lineHeight: 1.0,
            marginBottom: 120,
          }}
        >
          2001
        </div>
        <div
          style={{
            fontSize: 82,
            fontWeight: 900,
            color: WHITE,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 40}px)`,
            lineHeight: 1.3,
          }}
        >
          طارق لخدمات الطباعة
        </div>
        <div
          style={{
            fontSize: 48,
            fontWeight: 600,
            color: SLATE,
            marginTop: 26,
            opacity: subIn,
          }}
        >
          البداية — الخرطوم
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 2) سنوات البناء والخبرة (11–26ث) — بطاقات عمودية ضخمة بلا أي تداخل */
const Scene2Legacy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inOp = interpolate(frame, [0, 30], [0, 1], CLAMP);
  const outOp = interpolate(frame, [410, 448], [1, 0], CLAMP);
  const headIn = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14 } });

  const pillars = [
    { num: "01", title: "إتقان الحرفة", sub: "جودة تأسست على الممارسة اليومية" },
    { num: "02", title: "بناء الخبرة", sub: "استمرارية راسخة عبر السنوات" },
    { num: "03", title: "ثقة العملاء", sub: "شراكات طويلة ومخرجات دقيقة" },
  ];

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: inOp * outOp, direction: "rtl", padding: "0 70px" }}>
      <div style={{ textAlign: "center", marginBottom: 80, opacity: headIn, transform: `translateY(${(1 - headIn) * 35}px)` }}>
        <div style={{ fontSize: 42, color: GOLD_LIGHT, fontWeight: 700, marginBottom: 26 }}>
          رحلة البناء والاستمرارية
        </div>
        <div style={{ fontSize: 78, fontWeight: 900, color: WHITE, lineHeight: 1.28 }}>
          خبرةٌ تتراكم
          <br />
          عاماً بعد عام
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 38, width: "100%" }}>
        {pillars.map((p, idx) => {
          const cardIn = spring({ frame: Math.max(0, frame - 45 - idx * 24), fps, config: { damping: 14 } });
          return (
            <div
              key={idx}
              style={{
                width: "100%",
                padding: "46px 48px",
                borderRadius: 26,
                backgroundColor: "rgba(11, 22, 44, 0.90)",
                border: `2px solid rgba(201,164,92,0.55)`,
                opacity: cardIn,
                transform: `translateX(${(1 - cardIn) * 80}px)`,
                boxShadow: "0 24px 60px rgba(0,0,0,0.48)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 14 }}>
                <span style={{ fontSize: 38, fontWeight: 900, color: GOLD, fontFamily: "monospace", direction: "ltr" }}>
                  {p.num}
                </span>
                <div style={{ height: 3, flex: 1, backgroundColor: "rgba(201,164,92,0.3)" }} />
              </div>
              <div style={{ fontSize: 58, fontWeight: 900, color: WHITE, marginBottom: 14 }}>{p.title}</div>
              <div style={{ fontSize: 38, color: SLATE, lineHeight: 1.45, fontWeight: 500 }}>{p.sub}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 3) تغير الظروف (25–38ث) */
const Scene3Transition: React.FC = () => {
  const frame = useCurrentFrame();
  const inOp = interpolate(frame, [0, 38], [0, 1], CLAMP);
  const outOp = interpolate(frame, [350, 388], [1, 0], CLAMP);
  const beamX = interpolate(frame, [30, 340], [-300, 1300], CLAMP);
  const tremor = Math.sin(frame / 4.5) * interpolate(frame, [80, 140, 220], [0, 6, 0], CLAMP);
  const txtOp = interpolate(frame, [60, 110, 300, 355], [0, 1, 1, 0], CLAMP);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: inOp * outOp, backgroundColor: "rgba(3,7,16,0.62)", direction: "rtl", padding: "0 72px" }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: beamX,
          width: 240,
          background: "linear-gradient(90deg, transparent, rgba(226,232,240,0.12), transparent)",
          transform: "skewX(-16deg)",
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={0} y1={960 + tremor} x2={1080} y2={960 - tremor} stroke={GOLD} strokeWidth={3.5} opacity={0.85} />
      </svg>
      <div style={{ textAlign: "center", opacity: txtOp }}>
        <div style={{ fontSize: 82, fontWeight: 900, color: WHITE, lineHeight: 1.38 }}>
          تتغيّر الظروف
          <br />
          <span style={{ color: GOLD_LIGHT }}>ويبقى الأثر</span>
        </div>
        <div style={{ fontSize: 44, color: SLATE, marginTop: 44, lineHeight: 1.55, fontWeight: 500 }}>
          ما يُبنى على خبرةٍ حقيقية
          <br />
          لا يبدأ من الصفر
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 4) خريطة الأقمار الصناعية الحقيقية — الخرطوم إلى موقع مطبعة رقم 15.627336, 32.532690 (37–50ث) */
const Scene4RealMap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inOp = interpolate(frame, [0, 26], [0, 1], CLAMP);
  const outOp = interpolate(frame, [355, 388], [1, 0], CLAMP);

  // Smooth zoom from wide Nile confluence (frames 0–210) into exact Bahri site (frames 170–388)
  const wideScale = interpolate(frame, [0, 210], [1.0, 1.55], CLAMP);
  const zoomCross = interpolate(frame, [175, 225], [0, 1], CLAMP);
  const siteScale = interpolate(frame, [175, 388], [1.02, 1.24], CLAMP);

  const pulse = (frame % 48) / 48;
  const routeDraw = interpolate(frame, [45, 165], [0, 1], CLAMP);
  const badgeIn = spring({ frame: Math.max(0, frame - 220), fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: inOp * outOp, backgroundColor: NAVY_DEEP, overflow: "hidden" }}>
      {/* الخريطة الواسعة الحقيقية لملتقى النيلين */}
      <AbsoluteFill style={{ opacity: 1 - zoomCross, transform: `scale(${wideScale})` }}>
        <Img src={staticFile("map_wide.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* مسار ذهبي يربط الخرطوم بالخرطوم بحري فوق النيل الأزرق */}
          <path
            d="M 560 1160 C 570 1060, 560 980, 562 855"
            fill="none"
            stroke={GOLD_LIGHT}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={420}
            strokeDashoffset={420 * (1 - routeDraw)}
          />
          <circle cx={560} cy={1160} r={16} fill={NAVY} stroke={GOLD_LIGHT} strokeWidth={5} />
          <circle cx={562} cy={855} r={18 + pulse * 52} fill="none" stroke={GOLD} strokeWidth={4} opacity={routeDraw > 0.8 ? (1 - pulse) : 0} />
          <circle cx={562} cy={855} r={18} fill={GOLD} opacity={routeDraw > 0.75 ? 1 : 0.3} />
        </svg>
      </AbsoluteFill>

      {/* الخريطة المقربة الحقيقية لموقع مطبعة رقم (15.627336, 32.532690) */}
      <AbsoluteFill style={{ opacity: zoomCross, transform: `scale(${siteScale})` }}>
        <Img src={staticFile("map_zoom.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={540} cy={960} r={24 + pulse * 95} fill="none" stroke={GOLD_LIGHT} strokeWidth={5} opacity={(1 - pulse) * 0.9} />
          <circle cx={540} cy={960} r={24 + ((pulse + 0.5) % 1) * 95} fill="none" stroke={GOLD} strokeWidth={3} opacity={(1 - ((pulse + 0.5) % 1)) * 0.7} />
          <circle cx={540} cy={960} r={22} fill={GOLD} stroke={WHITE} strokeWidth={5} />
        </svg>
      </AbsoluteFill>

      {/* تدرج سينمائي علوي وسفلي لوضوح النصوص */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(5,10,20,0.88) 0%, rgba(5,10,20,0.18) 35%, rgba(5,10,20,0.18) 65%, rgba(5,10,20,0.92) 100%)",
        }}
      />

      {/* العنوان العلوي */}
      <div style={{ position: "absolute", top: 110, width: "100%", textAlign: "center", direction: "rtl", padding: "0 60px" }}>
        <div style={{ fontSize: 44, color: GOLD_LIGHT, fontWeight: 700, marginBottom: 14 }}>
          {zoomCross < 0.5 ? "من الخرطوم إلى الخرطوم بحري" : "الموقع الجديد — الخرطوم بحري"}
        </div>
        <div style={{ fontSize: 132, fontWeight: 900, color: WHITE, direction: "ltr", letterSpacing: 8, lineHeight: 1.0 }}>
          2026
        </div>
      </div>

      {/* بطاقة الموقع السفلية */}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 60,
          right: 60,
          padding: "38px 44px",
          borderRadius: 24,
          backgroundColor: "rgba(5, 10, 20, 0.88)",
          border: `2px solid ${GOLD}`,
          textAlign: "center",
          direction: "rtl",
          opacity: badgeIn,
          transform: `translateY(${(1 - badgeIn) * 40}px)`,
        }}
      >
        <div style={{ fontSize: 58, fontWeight: 900, color: WHITE, marginBottom: 12 }}>
          مطبعة رقم
        </div>
        <div style={{ fontSize: 38, color: GOLD_LIGHT, fontWeight: 600 }}>
          الخرطوم بحري — فصلٌ جديد
        </div>
        <div style={{ fontSize: 28, color: SLATE, marginTop: 12, fontFamily: "monospace", direction: "ltr" }}>
          15.627336, 32.532690
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 5) الخدمات المؤكدة (49–63ث) — بطاقات عمودية عريضة بخط ضخم */
const Scene5Capabilities: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inOp = interpolate(frame, [0, 30], [0, 1], CLAMP);
  const outOp = interpolate(frame, [380, 418], [1, 0], CLAMP);
  const headIn = spring({ frame, fps, config: { damping: 14 } });

  const services = [
    { num: "01", title: "الطباعة", desc: "أوفست • ديجيتال • كتب ومطبوعات تجارية" },
    { num: "02", title: "التصميم", desc: "إخراج فني وهوية بصرية دقيقة للطباعة" },
    { num: "03", title: "التجهيزات الطباعية", desc: "قص • تجليد • تغليف وتشطيب احترافي" },
  ];

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: inOp * outOp, direction: "rtl", padding: "0 70px" }}>
      <div style={{ textAlign: "center", marginBottom: 78, opacity: headIn, transform: `translateY(${(1 - headIn) * 32}px)` }}>
        <div style={{ fontSize: 42, color: GOLD_LIGHT, fontWeight: 700, marginBottom: 20 }}>فصل جديد</div>
        <div style={{ fontSize: 74, fontWeight: 900, color: WHITE, lineHeight: 1.25 }}>خدمات مطبعة رقم</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 38, width: "100%" }}>
        {services.map((s, idx) => {
          const cardIn = spring({ frame: Math.max(0, frame - 35 - idx * 22), fps, config: { damping: 13 } });
          const sheenX = interpolate(frame, [70 + idx * 28, 165 + idx * 28], [-100, 180], CLAMP);
          return (
            <div
              key={idx}
              style={{
                width: "100%",
                padding: "48px 48px",
                borderRadius: 26,
                backgroundColor: "rgba(11, 22, 44, 0.92)",
                border: `2px solid rgba(201,164,92,0.6)`,
                opacity: cardIn,
                transform: `translateY(${(1 - cardIn) * 60}px)`,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: `linear-gradient(120deg, transparent ${sheenX - 25}%, rgba(232,206,142,0.18) ${sheenX}%, transparent ${sheenX + 25}%)`,
                }}
              />
              <div style={{ fontSize: 38, fontWeight: 900, color: GOLD, fontFamily: "monospace", direction: "ltr", textAlign: "right", marginBottom: 12 }}>
                {s.num}
              </div>
              <div style={{ fontSize: 60, fontWeight: 900, color: WHITE, marginBottom: 14 }}>{s.title}</div>
              <div style={{ fontSize: 37, color: SLATE, lineHeight: 1.48 }}>{s.desc}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 6) Logo Reveal (62–75ث) */
const Scene6LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drawFrame = interpolate(frame, [0, 75], [0, 1], CLAMP);
  const logoIn = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 14, stiffness: 90 } });
  const sheen = interpolate(frame, [95, 195], [-160, 260], CLAMP);
  const tagIn = spring({ frame: Math.max(0, frame - 95), fps, config: { damping: 16 } });
  const infoIn = spring({ frame: Math.max(0, frame - 125), fps, config: { damping: 16 } });
  const fadeOut = interpolate(frame, [352, 388], [1, 0], CLAMP);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fadeOut, direction: "rtl", padding: "0 60px" }}>
      <svg width={900} height={540} viewBox="0 0 900 540" style={{ position: "absolute" }}>
        <rect
          x={36}
          y={36}
          width={828}
          height={468}
          rx={18}
          fill="none"
          stroke={GOLD}
          strokeWidth={3.5}
          strokeDasharray={2700}
          strokeDashoffset={2700 * (1 - drawFrame)}
        />
      </svg>

      <div style={{ textAlign: "center", transform: `scale(${0.86 + logoIn * 0.14})`, opacity: logoIn, position: "relative", padding: "40px 56px", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(115deg, transparent ${sheen - 35}%, rgba(255,255,255,0.24) ${sheen}%, transparent ${sheen + 35}%)`,
          }}
        />
        <div style={{ fontSize: 138, fontWeight: 900, color: WHITE, lineHeight: 1.2 }}>
          مطبعة <span style={{ color: GOLD_LIGHT }}>رقم</span>
        </div>
        <div style={{ height: 5, width: 340 * logoIn, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, margin: "32px auto" }} />
        <div style={{ fontSize: 48, fontWeight: 700, color: "#E2E8F0", opacity: tagIn }}>
          إرثُ خبرة… ورؤيةُ مستقبل
        </div>
        <div style={{ fontSize: 36, color: GOLD_LIGHT, marginTop: 28, opacity: infoIn, fontWeight: 600 }}>
          خبرة منذ 2001 • الخرطوم بحري
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = (frame / (durationInFrames - 1)) * 100;

  const warmness = interpolate(frame, [0, 760, 1080, 1480, 2250], [1.1, 1.0, 0.35, 1.1, 1.4], CLAMP);
  const dim = interpolate(frame, [0, 760, 1080, 1480, 2250], [1.0, 1.0, 0.45, 1.0, 1.15], CLAMP);

  return (
    <AbsoluteFill style={{ fontFamily: "sans-serif", backgroundColor: NAVY_DEEP }}>
      <Audio src={staticFile("soundtrack.wav")} volume={0.9} />
      <FilmBackground warmness={warmness} dim={dim} />

      <Sequence from={0} durationInFrames={360}>
        <Scene1Founding />
      </Sequence>
      <Sequence from={330} durationInFrames={450}>
        <Scene2Legacy />
      </Sequence>
      <Sequence from={750} durationInFrames={390}>
        <Scene3Transition />
      </Sequence>
      <Sequence from={1110} durationInFrames={390}>
        <Scene4RealMap />
      </Sequence>
      <Sequence from={1470} durationInFrames={420}>
        <Scene5Capabilities />
      </Sequence>
      <Sequence from={1860} durationInFrames={390}>
        <Scene6LogoReveal />
      </Sequence>

      <PrintHUD progress={progress} />
    </AbsoluteFill>
  );
};
