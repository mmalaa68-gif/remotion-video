import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const NAVY = "#0B162C";
const NAVY_DEEP = "#050A14";
const GOLD = "#C9A45C";
const GOLD_LIGHT = "#E6C987";
const WHITE = "#F8FAFC";
const SLATE = "#94A3B8";

const DUST = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 211 + 83) % 1920,
  y: (i * 157 + 41) % 1080,
  r: 1.4 + (i % 4) * 0.9,
  speed: 0.25 + (i % 5) * 0.14,
  phase: i * 0.85,
}));

const FilmBackground: React.FC<{ warmness: number; dim: number }> = ({
  warmness,
  dim,
}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 110) * 90;
  const driftY = Math.cos(frame / 130) * 60;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${NAVY_DEEP} 0%, ${NAVY} 55%, #060C18 100%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 980,
          height: 980,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(201,164,92,${0.14 * warmness * dim}) 0%, transparent 70%)`,
          top: -260 + driftY,
          right: -140 + driftX,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 860,
          height: 860,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(56,112,180,${0.16 * dim}) 0%, transparent 70%)`,
          bottom: -240 - driftY,
          left: -160 - driftX,
        }}
      />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {DUST.map((d, i) => {
          const py = (d.y - frame * d.speed * 1.4 + 1080 * 4) % 1080;
          const op = (0.12 + 0.35 * (0.5 + 0.5 * Math.sin(frame / 28 + d.phase))) * dim;
          return (
            <circle key={i} cx={d.x} cy={py} r={d.r} fill={i % 3 === 0 ? GOLD_LIGHT : WHITE} opacity={op} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const PrintHUD: React.FC<{ progress: number }> = ({ progress }) => {
  const markColor = "rgba(201,164,92,0.42)";
  const corners = [
    { top: 44, left: 48 },
    { top: 44, right: 48 },
    { bottom: 44, left: 48 },
    { bottom: 44, right: 48 },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 34,
          border: "1px solid rgba(201,164,92,0.16)",
        }}
      />
      {corners.map((pos, i) => (
        <svg
          key={i}
          width={24}
          height={24}
          style={{ position: "absolute", ...pos }}
        >
          <line x1={12} y1={0} x2={12} y2={24} stroke={markColor} strokeWidth={1.5} />
          <line x1={0} y1={12} x2={24} y2={12} stroke={markColor} strokeWidth={1.5} />
        </svg>
      ))}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 5,
          backgroundColor: "rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${GOLD}, ${GOLD_LIGHT})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* المشهد 1: القطرة الأولى — 2001 (0–12ث) */
const Scene1Founding: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dropY = interpolate(frame, [0, 52], [-120, 460], CLAMP);
  const dropScaleY = interpolate(frame, [0, 42, 54], [1.25, 1.45, 0.2], CLAMP);
  const dropOp = interpolate(frame, [50, 58], [1, 0], CLAMP);

  const ripple = interpolate(frame, [50, 120], [0, 1], CLAMP);
  const lineSpread = interpolate(frame, [52, 130], [0, 1480], CLAMP);
  const cylinderIn = spring({ frame: Math.max(0, frame - 65), fps, config: { damping: 16 } });
  const yearIn = spring({ frame: Math.max(0, frame - 85), fps, config: { damping: 14 } });
  const titleIn = spring({ frame: Math.max(0, frame - 115), fps, config: { damping: 15 } });
  const subIn = spring({ frame: Math.max(0, frame - 140), fps, config: { damping: 16 } });

  const outOp = interpolate(frame, [320, 358], [1, 0], CLAMP);
  const rollerRot = frame * 0.9;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: outOp, direction: "rtl" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={`translate(960, ${dropY}) scale(1, ${dropScaleY})`} opacity={dropOp}>
          <path d="M0 -28 C16 -4, 18 16, 0 24 C-18 16, -16 -4, 0 -28 Z" fill={GOLD} />
        </g>

        <circle
          cx={960}
          cy={460}
          r={20 + ripple * 260}
          fill="none"
          stroke={GOLD}
          strokeWidth={2}
          opacity={(1 - ripple) * 0.75}
        />
        <circle
          cx={960}
          cy={460}
          r={10 + ripple * 160}
          fill="none"
          stroke={WHITE}
          strokeWidth={1}
          opacity={(1 - ripple) * 0.45}
        />

        <line
          x1={960 - lineSpread / 2}
          y1={460}
          x2={960 + lineSpread / 2}
          y2={460}
          stroke={GOLD}
          strokeWidth={2.5}
          opacity={0.9}
        />

        <g transform={`translate(960, 460) rotate(${rollerRot})`} opacity={0.18 * cylinderIn}>
          <circle cx={0} cy={0} r={220} fill="none" stroke={GOLD_LIGHT} strokeWidth={2} strokeDasharray="16 14" />
          <circle cx={0} cy={0} r={175} fill="none" stroke={WHITE} strokeWidth={1.2} strokeDasharray="80 30" />
          <line x1={-250} y1={0} x2={250} y2={0} stroke={GOLD} strokeWidth={1} />
          <line x1={0} y1={-250} x2={0} y2={250} stroke={GOLD} strokeWidth={1} />
        </g>
      </svg>

      <div style={{ textAlign: "center", marginTop: -120 }}>
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              fontSize: 168,
              fontWeight: 900,
              color: GOLD_LIGHT,
              letterSpacing: 12,
              transform: `translateY(${(1 - yearIn) * 140}px)`,
              opacity: yearIn,
              direction: "ltr",
              lineHeight: 1.05,
            }}
          >
            2001
          </div>
        </div>

        <div style={{ height: 110 }} />

        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: WHITE,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 38}px)`,
          }}
        >
          طارق لخدمات الطباعة
        </div>
        <div
          style={{
            fontSize: 38,
            fontWeight: 500,
            color: SLATE,
            marginTop: 18,
            opacity: subIn,
            transform: `translateY(${(1 - subIn) * 24}px)`,
          }}
        >
          البداية — الخرطوم
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* المشهد 2: سنوات البناء والخبرة (11–26ث) */
const Scene2Legacy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inOp = interpolate(frame, [0, 30], [0, 1], CLAMP);
  const outOp = interpolate(frame, [410, 448], [1, 0], CLAMP);
  const trackMove = interpolate(frame, [0, 450], [0, -180], CLAMP);
  const headIn = spring({ frame: Math.max(0, frame - 15), fps, config: { damping: 14 } });

  const pillars = [
    { title: "إتقان الحرفة", sub: "جودة تأسست على الممارسة اليومية" },
    { title: "بناء الخبرة", sub: "استمرارية راسخة عبر السنوات" },
    { title: "ثقة العملاء", sub: "شراكات طويلة ومخرجات دقيقة" },
  ];

  const cmyk = ["#00AEEF", "#EC008C", "#FFF200", "#1E293B"];

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: inOp * outOp, direction: "rtl" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", opacity: 0.25 }}>
        <line x1={0} y1={540} x2={1920} y2={540} stroke={GOLD} strokeWidth={1.5} />
        {Array.from({ length: 18 }).map((_, i) => {
          const x = i * 140 + trackMove;
          return (
            <g key={i} transform={`translate(${x}, 540)`}>
              <line x1={0} y1={-18} x2={0} y2={18} stroke={GOLD} strokeWidth={1.5} />
              <rect x={-36} y={-220 + (i % 3) * 35} width={72} height={96} rx={4} fill="none" stroke={WHITE} strokeWidth={0.9} opacity={0.4} />
            </g>
          );
        })}
      </svg>

      <div style={{ display: "flex", gap: 16, position: "absolute", top: 150, opacity: 0.75 }}>
        {cmyk.map((c, idx) => (
          <div
            key={idx}
            style={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              backgroundColor: c,
              border: "1px solid rgba(255,255,255,0.35)",
              transform: `scale(${spring({ frame: Math.max(0, frame - idx * 8), fps })})`,
            }}
          />
        ))}
      </div>

      <div style={{ textAlign: "center", marginBottom: 70, opacity: headIn, transform: `translateY(${(1 - headIn) * 35}px)` }}>
        <div style={{ fontSize: 32, color: GOLD, letterSpacing: 4, fontWeight: 700, marginBottom: 14 }}>
          رحلة البناء والاستمرارية
        </div>
        <div style={{ fontSize: 70, fontWeight: 800, color: WHITE }}>
          خبرةٌ تتراكم… عاماً بعد عام
        </div>
      </div>

      <div style={{ display: "flex", gap: 44, padding: "0 120px" }}>
        {pillars.map((p, idx) => {
          const cardIn = spring({
            frame: Math.max(0, frame - 55 - idx * 24),
            fps,
            config: { damping: 14 },
          });
          const drift = Math.sin((frame + idx * 40) / 38) * 8;
          return (
            <div
              key={idx}
              style={{
                width: 480,
                padding: "46px 40px",
                borderRadius: 18,
                backgroundColor: "rgba(11, 22, 44, 0.84)",
                border: `1.5px solid rgba(201, 164, 92, 0.45)`,
                opacity: cardIn,
                transform: `translateY(${(1 - cardIn) * 60 + drift}px)`,
                boxShadow: "0 30px 70px rgba(0,0,0,0.45)",
              }}
            >
              <div style={{ width: 56, height: 4, backgroundColor: GOLD, marginBottom: 26, borderRadius: 2 }} />
              <div style={{ fontSize: 44, fontWeight: 800, color: WHITE, marginBottom: 16 }}>
                {p.title}
              </div>
              <div style={{ fontSize: 28, color: SLATE, lineHeight: 1.55 }}>{p.sub}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* المشهد 3: تغير الظروف — لحظة وقار دون صخب (25–38ث) */
const Scene3Transition: React.FC = () => {
  const frame = useCurrentFrame();
  const inOp = interpolate(frame, [0, 38], [0, 1], CLAMP);
  const outOp = interpolate(frame, [350, 388], [1, 0], CLAMP);
  const beamX = interpolate(frame, [30, 340], [-300, 2200], CLAMP);
  const tremor = Math.sin(frame / 4.5) * interpolate(frame, [90, 150, 220], [0, 5, 0], CLAMP);
  const txtOp = interpolate(frame, [70, 120, 300, 355], [0, 1, 1, 0], CLAMP);
  const scale = interpolate(frame, [0, 390], [1.04, 0.96], CLAMP);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity: inOp * outOp,
        backgroundColor: "rgba(3, 7, 16, 0.55)",
        direction: "rtl",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: beamX,
          width: 240,
          background: "linear-gradient(90deg, transparent, rgba(226,232,240,0.09), transparent)",
          transform: "skewX(-18deg)",
        }}
      />

      <div
        style={{
          width: 560,
          height: 360,
          borderRadius: 6,
          background: "linear-gradient(145deg, rgba(248,250,252,0.10), rgba(15,23,42,0.55))",
          border: "1px solid rgba(255,255,255,0.22)",
          transform: `scale(${scale}) rotate(-1.5deg)`,
          boxShadow: "0 45px 90px rgba(0,0,0,0.65)",
          position: "relative",
        }}
      />

      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <line
          x1={0}
          y1={540 + tremor}
          x2={1920}
          y2={540 - tremor}
          stroke={GOLD}
          strokeWidth={2.5}
          opacity={0.78}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          textAlign: "center",
          opacity: txtOp,
          padding: "0 160px",
        }}
      >
        <div style={{ fontSize: 68, fontWeight: 800, color: WHITE, lineHeight: 1.35 }}>
          تتغيّر الظروف… ويبقى الأثر
        </div>
        <div style={{ fontSize: 34, color: "#CBD5E1", marginTop: 22 }}>
          ما يُبنى على خبرةٍ حقيقية، لا يبدأ من الصفر
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* المشهد 4: العبور إلى الخرطوم بحري 2026 (37–50ث) */
const Scene4Journey: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inOp = interpolate(frame, [0, 30], [0, 1], CLAMP);
  const outOp = interpolate(frame, [350, 388], [1, 0], CLAMP);
  const draw = interpolate(frame, [35, 195], [0, 1], CLAMP);
  const pulse = (frame % 60) / 60;
  const yearIn = spring({ frame: Math.max(0, frame - 180), fps, config: { damping: 14 } });
  const labelIn = spring({ frame: Math.max(0, frame - 205), fps, config: { damping: 15 } });

  const pathD = "M 1380 610 C 1180 590, 1060 470, 960 460 C 860 450, 740 420, 560 410";

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: inOp * outOp, direction: "rtl" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* مسار مائي تجريدي هادئ يمثل الملتقى بدون تفاصيل مختلقة */}
        <path
          d="M 1080 0 C 1020 260, 980 420, 920 560 C 860 720, 760 880, 680 1080"
          fill="none"
          stroke="rgba(56,112,180,0.28)"
          strokeWidth={64}
          strokeLinecap="round"
        />
        <path
          d="M 1920 740 C 1540 680, 1260 600, 940 540"
          fill="none"
          stroke="rgba(56,112,180,0.24)"
          strokeWidth={46}
          strokeLinecap="round"
        />

        {/* مسار الخيط الذهبي العابر */}
        <path
          d={pathD}
          fill="none"
          stroke={GOLD}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={1000}
          strokeDashoffset={1000 * (1 - draw)}
        />

        {/* نقطة البداية: الخرطوم */}
        <circle cx={1380} cy={610} r={14} fill={NAVY} stroke={GOLD_LIGHT} strokeWidth={4} />
        <text x={1380} y={668} textAnchor="middle" fill={SLATE} fontSize={32} fontWeight={600}>
          الخرطوم • 2001
        </text>

        {/* نقطة الوجهة: الخرطوم بحري */}
        <circle cx={560} cy={410} r={16 + pulse * 68} fill="none" stroke={GOLD} strokeWidth={2} opacity={draw > 0.85 ? (1 - pulse) * 0.8 : 0} />
        <circle cx={560} cy={410} r={18} fill={GOLD} opacity={draw > 0.82 ? 1 : 0.25} />
        <text x={560} y={358} textAnchor="middle" fill={WHITE} fontSize={38} fontWeight={800} opacity={draw > 0.82 ? 1 : 0.35}>
          الخرطوم بحري
        </text>
      </svg>

      <div style={{ position: "absolute", bottom: 135, textAlign: "center" }}>
        <div
          style={{
            fontSize: 138,
            fontWeight: 900,
            color: GOLD_LIGHT,
            direction: "ltr",
            letterSpacing: 10,
            opacity: yearIn,
            transform: `translateY(${(1 - yearIn) * 40}px)`,
          }}
        >
          2026
        </div>
        <div
          style={{
            fontSize: 46,
            fontWeight: 700,
            color: WHITE,
            opacity: labelIn,
            transform: `translateY(${(1 - labelIn) * 20}px)`,
          }}
        >
          انتقال المكان… وتجدّد الهوية
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* المشهد 5: فصل جديد — خدمات مطبعة رقم المؤكدة (49–63ث) */
const Scene5Capabilities: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inOp = interpolate(frame, [0, 30], [0, 1], CLAMP);
  const outOp = interpolate(frame, [380, 418], [1, 0], CLAMP);
  const headIn = spring({ frame, fps, config: { damping: 14 } });

  const services = [
    { num: "01", title: "الطباعة", desc: "أوفست • ديجيتال • مطبوعات تجارية وكتب" },
    { num: "02", title: "التصميم", desc: "إخراج فني وهوية بصرية دقيقة للطباعة" },
    { num: "03", title: "التجهيزات الطباعية", desc: "قص • تجليد • تغليف وتشطيب احترافي" },
  ];

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: inOp * outOp, direction: "rtl", padding: "0 110px" }}>
      <div style={{ textAlign: "center", marginBottom: 74, opacity: headIn, transform: `translateY(${(1 - headIn) * 32}px)` }}>
        <div style={{ fontSize: 30, color: GOLD, fontWeight: 700, letterSpacing: 4, marginBottom: 14 }}>
          فصل جديد
        </div>
        <div style={{ fontSize: 68, fontWeight: 900, color: WHITE }}>
          مطبعة رقم — الخرطوم بحري
        </div>
      </div>

      <div style={{ display: "flex", gap: 40, width: "100%", justifyContent: "center" }}>
        {services.map((s, idx) => {
          const cardIn = spring({
            frame: Math.max(0, frame - 35 - idx * 20),
            fps,
            config: { damping: 13 },
          });
          const sheenX = interpolate(frame, [75 + idx * 25, 165 + idx * 25], [-100, 180], CLAMP);
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                padding: "54px 40px",
                borderRadius: 20,
                backgroundColor: "rgba(11, 22, 44, 0.90)",
                border: `1.5px solid rgba(201,164,92,0.55)`,
                opacity: cardIn,
                transform: `translateY(${(1 - cardIn) * 70}px) scale(${0.94 + cardIn * 0.06})`,
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 30px 70px rgba(0,0,0,0.48)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: `linear-gradient(120deg, transparent ${sheenX - 25}%, rgba(230,201,135,0.16) ${sheenX}%, transparent ${sheenX + 25}%)`,
                  pointerEvents: "none",
                }}
              />
              <div style={{ fontSize: 34, fontWeight: 800, color: GOLD, fontFamily: "monospace", marginBottom: 22, direction: "ltr", textAlign: "right" }}>
                {s.num}
              </div>
              <div style={{ fontSize: 48, fontWeight: 900, color: WHITE, marginBottom: 18 }}>
                {s.title}
              </div>
              <div style={{ fontSize: 27, color: SLATE, lineHeight: 1.6 }}>{s.desc}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* المشهد 6: الكشف النهائي عن شعار مطبعة رقم (62–75ث) */
const Scene6LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drawFrame = interpolate(frame, [0, 75], [0, 1], CLAMP);
  const logoIn = spring({ frame: Math.max(0, frame - 48), fps, config: { damping: 14, stiffness: 90 } });
  const sheen = interpolate(frame, [105, 195], [-160, 260], CLAMP);
  const tagIn = spring({ frame: Math.max(0, frame - 105), fps, config: { damping: 16 } });
  const infoIn = spring({ frame: Math.max(0, frame - 135), fps, config: { damping: 16 } });
  const fadeOut = interpolate(frame, [352, 388], [1, 0], CLAMP);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fadeOut, direction: "rtl" }}>
      <svg width={820} height={420} viewBox="0 0 820 420" style={{ position: "absolute" }}>
        <rect
          x={40}
          y={40}
          width={740}
          height={340}
          rx={12}
          fill="none"
          stroke={GOLD}
          strokeWidth={2.5}
          strokeDasharray={2200}
          strokeDashoffset={2200 * (1 - drawFrame)}
        />
        <line x1={12} y1={40} x2={68} y2={40} stroke={GOLD_LIGHT} strokeWidth={1.5} opacity={drawFrame} />
        <line x1={40} y1={12} x2={40} y2={68} stroke={GOLD_LIGHT} strokeWidth={1.5} opacity={drawFrame} />
        <line x1={752} y1={380} x2={808} y2={380} stroke={GOLD_LIGHT} strokeWidth={1.5} opacity={drawFrame} />
        <line x1={780} y1={352} x2={780} y2={408} stroke={GOLD_LIGHT} strokeWidth={1.5} opacity={drawFrame} />
      </svg>

      <div
        style={{
          textAlign: "center",
          transform: `scale(${0.86 + logoIn * 0.14})`,
          opacity: logoIn,
          position: "relative",
          padding: "40px 80px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(115deg, transparent ${sheen - 35}%, rgba(255,255,255,0.22) ${sheen}%, transparent ${sheen + 35}%)`,
            pointerEvents: "none",
          }}
        />
        <div style={{ fontSize: 122, fontWeight: 900, color: WHITE, letterSpacing: 2, lineHeight: 1.15 }}>
          مطبعة <span style={{ color: GOLD_LIGHT }}>رقم</span>
        </div>
        <div
          style={{
            height: 4,
            width: 300 * logoIn,
            background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
            margin: "24px auto",
          }}
        />
        <div
          style={{
            fontSize: 40,
            fontWeight: 600,
            color: "#E2E8F0",
            opacity: tagIn,
            transform: `translateY(${(1 - tagIn) * 20}px)`,
          }}
        >
          إرثُ خبرة… ورؤيةُ مستقبل
        </div>
        <div
          style={{
            fontSize: 28,
            color: GOLD_LIGHT,
            marginTop: 22,
            opacity: infoIn,
            letterSpacing: 1.5,
          }}
        >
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

  const warmness = interpolate(frame, [0, 760, 1080, 1480, 2250], [1.1, 1.0, 0.35, 1.05, 1.35], CLAMP);
  const dim = interpolate(frame, [0, 760, 1080, 1480, 2250], [1.0, 1.0, 0.45, 1.0, 1.15], CLAMP);

  return (
    <AbsoluteFill style={{ fontFamily: "sans-serif", backgroundColor: NAVY_DEEP }}>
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
        <Scene4Journey />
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
