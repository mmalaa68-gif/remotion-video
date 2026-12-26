import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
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

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;900&display=swap";

const COLORS = {
  obsidian: "#07111F",
  navy: "#0D1E35",
  gold: "#E8B86D",
  amber: "#C98A3A",
  emerald: "#2D8A68",
  teal: "#6BC8E8",
  ivory: "#F8F5EF",
  muted: "#B6C2D1",
};

const useArabicFont = () => {
  const [handle] = useState(() => delayRender("load-cairo-dal"));
  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_URL;
    link.rel = "stylesheet";
    link.onload = () => continueRender(handle);
    link.onerror = () => continueRender(handle);
    document.head.appendChild(link);
  }, [handle]);
};

const DustParticles: React.FC<{ count?: number; color?: string; opacity?: number }> = ({
  count = 26,
  color = COLORS.gold,
  opacity = 0.45,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seed = (i + 1) * 137.5;
        const x = ((seed * 19.3 + frame * (0.25 + (i % 5) * 0.11)) % 1920 + 1920) % 1920;
        const y = ((seed * 11.7 - frame * (0.3 + (i % 4) * 0.14)) % 1080 + 1080) % 1080;
        const r = 1.8 + (i % 4) * 1.4;
        const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.04 + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: color,
              opacity: opacity * twinkle,
              boxShadow: `0 0 ${r * 6}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const SafeBgImg: React.FC<{
  src: string;
  scaleFrom?: number;
  scaleTo?: number;
  duration: number;
  opacity?: number;
  filter?: string;
}> = ({
  src,
  scaleFrom = 1.04,
  scaleTo = 1.15,
  duration,
  opacity = 0.42,
  filter = "contrast(1.08) saturate(0.92)",
}) => {
  const frame = useCurrentFrame();
  const [failed, setFailed] = useState(false);
  const scale = interpolate(frame, [0, duration], [scaleFrom, scaleTo], {
    extrapolateRight: "clamp",
  });
  if (failed) return null;
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        onError={() => setFailed(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter,
        }}
      />
    </AbsoluteFill>
  );
};

const SceneBadge: React.FC<{ index: string; label: string; color?: string }> = ({
  index,
  label,
  color = COLORS.gold,
}) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 22], [0, 1], { extrapolateRight: "clamp" });
  const tx = interpolate(frame, [0, 22], [28, 0], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 68,
        right: 92,
        display: "flex",
        alignItems: "center",
        gap: 16,
        opacity: op,
        transform: `translateX(${tx}px)`,
        direction: "rtl",
      }}
    >
      <div
        style={{
          width: 44,
          height: 3,
          background: color,
          boxShadow: `0 0 12px ${color}`,
        }}
      />
      <span
        style={{
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: 1.5,
          color,
        }}
      >
        {index}
      </span>
      <span style={{ fontSize: 24, fontWeight: 400, color: COLORS.ivory, opacity: 0.9 }}>
        {label}
      </span>
    </div>
  );
};

const MatchCutAperture: React.FC<{
  duration: number;
  color: string;
}> = ({ duration, color }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [duration - 28, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (p <= 0) return null;
  const r = interpolate(p, [0, 1], [60, 1300]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          border: `3px solid ${color}`,
          opacity: (1 - p) * 0.85,
          boxShadow: `0 0 80px ${color}`,
        }}
      />
    </AbsoluteFill>
  );
};

/* SCENE 1: SUDANESE MORNING (0–450f = 15s) */
const SceneMorning: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleIn = spring({ frame: frame - 18, fps, config: { damping: 24, stiffness: 65 } });
  const subIn = spring({ frame: frame - 68, fps, config: { damping: 26, stiffness: 60 } });
  const sunScale = interpolate(frame, [0, 450], [0.85, 1.35]);
  const ringRot = interpolate(frame, [0, 450], [0, 42]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 62%, #3A2616 0%, #141E2E 48%, ${COLORS.obsidian} 100%)`,
        fontFamily: "Cairo, sans-serif",
      }}
    >
      {/* Golden sunrise aperture */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          width: 760,
          height: 760,
          transform: `translate(-50%, -50%) scale(${sunScale})`,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(232,184,109,0.28) 0%, rgba(201,138,58,0.08) 45%, transparent 72%)",
        }}
      />
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, opacity: 0.35 }}
      >
        <g transform={`translate(960 560) rotate(${ringRot})`}>
          <circle r="310" fill="none" stroke={COLORS.gold} strokeWidth="1.5" strokeDasharray="10 14" />
          <circle r="415" fill="none" stroke={COLORS.ivory} strokeWidth="1" opacity="0.45" />
          <circle r="210" fill="none" stroke={COLORS.amber} strokeWidth="2" opacity="0.65" />
        </g>
      </svg>

      <DustParticles count={34} color={COLORS.gold} opacity={0.55} />
      <SceneBadge index="01" label="بداية اليوم السوداني" />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          direction: "rtl",
          textAlign: "center",
          padding: "0 160px",
        }}
      >
        <div
          style={{
            fontSize: 82,
            fontWeight: 900,
            color: COLORS.ivory,
            lineHeight: 1.25,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 38}px)`,
            textShadow: "0 12px 40px rgba(0,0,0,0.65)",
          }}
        >
          صباح سوداني عادي...
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 38,
            fontWeight: 400,
            color: COLORS.gold,
            opacity: subIn,
            transform: `translateY(${(1 - subIn) * 28}px)`,
            maxWidth: 1180,
            lineHeight: 1.6,
          }}
        >
          لكن خلف رغيف المائدة وكوب الحليب… منظومة أقرب مما تتخيل
        </div>
      </AbsoluteFill>
      <MatchCutAperture duration={450} color={COLORS.gold} />
    </AbsoluteFill>
  );
};

/* SCENE 2: FOOD & DAILY STAPLES (450–930f = 16s) */
const SceneFood: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k1 = spring({ frame: frame - 16, fps, config: { damping: 24, stiffness: 70 } });
  const k2 = spring({ frame: frame - 120, fps, config: { damping: 24, stiffness: 70 } });
  const [capoErr, setCapoErr] = useState(false);

  return (
    <AbsoluteFill style={{ background: COLORS.obsidian, fontFamily: "Cairo, sans-serif" }}>
      <SafeBgImg
        src="dal-closer/flour-banner.jpg"
        duration={480}
        opacity={0.46}
        filter="contrast(1.12) brightness(0.72) saturate(0.95)"
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(270deg, rgba(7,17,31,0.92) 0%, rgba(7,17,31,0.58) 55%, rgba(7,17,31,0.85) 100%)",
        }}
      />
      <DustParticles count={22} color="#F7E3B5" opacity={0.42} />
      <SceneBadge index="02" label="الغذاء والمائدة" color={COLORS.gold} />

      <div
        style={{
          position: "absolute",
          right: 110,
          top: 230,
          width: 1080,
          direction: "rtl",
          textAlign: "right",
        }}
      >
        <div
          style={{
            fontSize: 66,
            fontWeight: 900,
            color: COLORS.ivory,
            lineHeight: 1.25,
            opacity: k1,
            transform: `translateY(${(1 - k1) * 32}px)`,
          }}
        >
          من القمح والدقيق… إلى كل بيت
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: 34,
            fontWeight: 600,
            color: COLORS.gold,
            opacity: k1,
          }}
        >
          سيقا (Sayga) · زادنا (Zadna) · كابو (CAPO)
        </div>

        <div
          style={{
            marginTop: 58,
            display: "flex",
            gap: 44,
            opacity: k2,
            transform: `translateY(${(1 - k2) * 26}px)`,
          }}
        >
          <div style={{ borderRight: `4px solid ${COLORS.gold}`, paddingRight: 26 }}>
            <div style={{ fontSize: 54, fontWeight: 900, color: COLORS.ivory, direction: "ltr", textAlign: "right" }}>
              2,000 MT/day
            </div>
            <div style={{ fontSize: 24, color: COLORS.muted, marginTop: 6 }}>
              طاقة مجمع سيقا — بورتسودان (توسعة 2025)
            </div>
          </div>
          <div style={{ borderRight: `4px solid ${COLORS.emerald}`, paddingRight: 26 }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: COLORS.ivory, marginTop: 10 }}>
              بحري: عودة الإنتاج
            </div>
            <div style={{ fontSize: 24, color: COLORS.muted, marginTop: 10 }}>
              استئناف سيقا وكابو (2025–2026) رغم التحديات
            </div>
          </div>
        </div>
      </div>

      {/* CAPO product accent */}
      {!capoErr && (
        <div
          style={{
            position: "absolute",
            left: 110,
            bottom: 120,
            width: 300,
            height: 360,
            borderRadius: 24,
            overflow: "hidden",
            border: "1px solid rgba(232,184,109,0.45)",
            background: "rgba(248,245,239,0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: k2,
            boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
          }}
        >
          <Img
            src={staticFile("dal-closer/capo-milk.png")}
            onError={() => setCapoErr(true)}
            style={{ width: "86%", height: "86%", objectFit: "contain" }}
          />
        </div>
      )}
      <MatchCutAperture duration={480} color={COLORS.emerald} />
    </AbsoluteFill>
  );
};

/* SCENE 3: AGRICULTURE & ABU HAMAD (930–1410f = 16s) */
const SceneAgriculture: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pivotAngle = interpolate(frame, [0, 480], [0, 128]);
  const fade = spring({ frame: frame - 18, fps, config: { damping: 24, stiffness: 65 } });

  return (
    <AbsoluteFill style={{ background: "#061512", fontFamily: "Cairo, sans-serif" }}>
      <SafeBgImg
        src="dal-closer/pivot-aerial.jpg"
        duration={480}
        opacity={0.52}
        filter="contrast(1.08) brightness(0.76)"
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 28% 52%, rgba(45,138,104,0.22) 0%, rgba(6,21,18,0.88) 72%)",
        }}
      />
      {/* CGI Rotating Center-Pivot Irrigation Overlay */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <g transform="translate(470 540)">
          <circle r="290" fill="none" stroke={COLORS.emerald} strokeWidth="2" opacity="0.55" />
          <circle r="215" fill="none" stroke={COLORS.gold} strokeWidth="1.2" strokeDasharray="8 12" opacity="0.45" />
          <circle r="130" fill="none" stroke={COLORS.emerald} strokeWidth="1.5" opacity="0.65" />
          <line
            x1="0"
            y1="0"
            x2={Math.cos((pivotAngle * Math.PI) / 180) * 290}
            y2={Math.sin((pivotAngle * Math.PI) / 180) * 290}
            stroke={COLORS.gold}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle r="9" fill={COLORS.gold} />
        </g>
      </svg>

      <SceneBadge index="03" label="الأرض والزراعة المستدامة" color={COLORS.emerald} />

      <div
        style={{
          position: "absolute",
          right: 110,
          top: 255,
          width: 960,
          direction: "rtl",
          textAlign: "right",
          opacity: fade,
          transform: `translateY(${(1 - fade) * 32}px)`,
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 900, color: COLORS.ivory, lineHeight: 1.25 }}>
          حيث يبدأ الأثر… من الأرض
        </div>
        <div style={{ fontSize: 32, color: "#7CE0B6", marginTop: 18, fontWeight: 600 }}>
          أبو حمد — ولاية نهر النيل · مبادرة 2025–2026 (بدعم AfDB)
        </div>
        <div style={{ marginTop: 48, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36 }}>
          <div>
            <div style={{ fontSize: 48, fontWeight: 900, color: COLORS.gold }}>5,000</div>
            <div style={{ fontSize: 24, color: COLORS.muted }}>شجرة لمكافحة التصحر</div>
          </div>
          <div>
            <div style={{ fontSize: 48, fontWeight: 900, color: COLORS.gold }}>1,000</div>
            <div style={{ fontSize: 24, color: COLORS.muted }}>شاب وشابة (مهارات ذكاء اصطناعي)</div>
          </div>
          <div>
            <div style={{ fontSize: 48, fontWeight: 900, color: COLORS.ivory }}>400</div>
            <div style={{ fontSize: 24, color: COLORS.muted }}>رأس ماعز لدعم الأسر الشابة</div>
          </div>
          <div>
            <div style={{ fontSize: 48, fontWeight: 900, color: COLORS.ivory }}>وحدتان</div>
            <div style={{ fontSize: 24, color: COLORS.muted }}>لمعالجة مياه الشرب بقريتين</div>
          </div>
        </div>
      </div>
      <MatchCutAperture duration={480} color={COLORS.amber} />
    </AbsoluteFill>
  );
};

/* SCENE 4: ENGINEERING & SUTRAC (1410–1890f = 16s) */
const SceneEngineering: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame: frame - 14, fps, config: { damping: 24, stiffness: 68 } });
  const gearRot = interpolate(frame, [0, 480], [0, 58]);

  return (
    <AbsoluteFill style={{ background: "#0A0E14", fontFamily: "Cairo, sans-serif" }}>
      <SafeBgImg
        src="dal-closer/sutrac-training.jpg"
        duration={480}
        opacity={0.48}
        filter="contrast(1.14) brightness(0.68)"
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(270deg, rgba(10,14,20,0.92) 0%, rgba(10,14,20,0.45) 60%, rgba(10,14,20,0.82) 100%)",
        }}
      />
      {/* Precision blueprint arc CGI */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        <g transform={`translate(340 540) rotate(${gearRot})`}>
          <circle r="240" fill="none" stroke={COLORS.amber} strokeWidth="3" strokeDasharray="24 14" />
          <circle r="170" fill="none" stroke={COLORS.gold} strokeWidth="1.5" />
          <circle r="85" fill="none" stroke={COLORS.ivory} strokeWidth="1" strokeDasharray="6 10" />
        </g>
      </svg>
      <DustParticles count={28} color={COLORS.amber} opacity={0.5} />
      <SceneBadge index="04" label="الهندسة والمعدات والحركة" color={COLORS.amber} />

      <div
        style={{
          position: "absolute",
          right: 110,
          top: 270,
          width: 1020,
          direction: "rtl",
          textAlign: "right",
          opacity: reveal,
          transform: `translateY(${(1 - reveal) * 30}px)`,
        }}
      >
        <div style={{ fontSize: 66, fontWeight: 900, color: COLORS.ivory, lineHeight: 1.25 }}>
          قوة تبني وتصون
        </div>
        <div style={{ fontSize: 34, color: COLORS.gold, marginTop: 18, fontWeight: 700 }}>
          SUTRAC · Caterpillar · DAL Motors
        </div>
        <div
          style={{
            marginTop: 44,
            fontSize: 32,
            color: COLORS.ivory,
            lineHeight: 1.65,
            opacity: 0.92,
            maxWidth: 920,
          }}
        >
          صيانة المعدات الثقيلة وقطع الغيار وخدمات السيارات بين محورَي{" "}
          <span style={{ color: COLORS.gold, fontWeight: 800 }}>الخرطوم ⇄ بورتسودان</span>{" "}
          لضمان استمرار الحركة والإنتاج.
        </div>
        <div
          style={{
            marginTop: 38,
            display: "inline-block",
            padding: "12px 26px",
            borderRight: `4px solid ${COLORS.amber}`,
            background: "rgba(255,255,255,0.05)",
            fontSize: 23,
            color: COLORS.muted,
          }}
        >
          توظيف ونشاط مؤكد: ورشة بورتسودان (مايو 2026) · SUTRAC (نوفمبر 2026)
        </div>
      </div>
      <MatchCutAperture duration={480} color={COLORS.teal} />
    </AbsoluteFill>
  );
};

/* SCENE 5: HEALTH, LEGACY & GOVERNANCE (1890–2370f = 16s) */
const SceneHealthLegacy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const states = ["نهر النيل", "النيل الأبيض", "سنار", "الشمالية", "البحر الأحمر"];
  const titleIn = spring({ frame: frame - 12, fps, config: { damping: 24, stiffness: 65 } });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 25% 45%, #0F2B3F 0%, #091829 52%, ${COLORS.obsidian} 100%)`,
        fontFamily: "Cairo, sans-serif",
      }}
    >
      <DustParticles count={24} color={COLORS.teal} opacity={0.35} />
      <SceneBadge index="05" label="الرعاية، الإرث التعليمي، والحوكمة" color={COLORS.teal} />

      <div
        style={{
          position: "absolute",
          right: 110,
          top: 230,
          width: 1120,
          direction: "rtl",
          textAlign: "right",
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            color: COLORS.ivory,
            lineHeight: 1.25,
            opacity: titleIn,
          }}
        >
          الإنسان… قلب المنظومة
        </div>
        <div style={{ fontSize: 32, color: COLORS.teal, marginTop: 18, fontWeight: 700, opacity: titleIn }}>
          دال ميديكال (DAL Medical Services) — تغطية نشطة لخمس ولايات (2026)
        </div>

        <div style={{ marginTop: 46, display: "flex", flexWrap: "wrap", gap: 20 }}>
          {states.map((st, idx) => {
            const sp = spring({
              frame: frame - 52 - idx * 18,
              fps,
              config: { damping: 22, stiffness: 80 },
            });
            return (
              <div
                key={st}
                style={{
                  padding: "16px 32px",
                  borderRadius: 999,
                  border: `1.5px solid ${COLORS.teal}`,
                  background: "rgba(107,200,232,0.10)",
                  color: COLORS.ivory,
                  fontSize: 28,
                  fontWeight: 700,
                  opacity: sp,
                  transform: `scale(${0.86 + sp * 0.14})`,
                }}
              >
                {st}
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 72,
            display: "flex",
            gap: 54,
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: 34,
            opacity: interpolate(frame, [130, 175], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          <div>
            <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.gold }}>إرث التعليم</div>
            <div style={{ fontSize: 23, color: COLORS.muted, marginTop: 6 }}>
              تأسيس مدرسة الخرطوم العالمية (KICS) عام 2004
            </div>
          </div>
          <div>
            <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.gold }}>الحوكمة والشفافية</div>
            <div style={{ fontSize: 23, color: COLORS.muted, marginTop: 6 }}>
              برنامج التحديث المالي وفق معيار IAS 29 (يوليو 2026)
            </div>
          </div>
        </div>
      </div>
      <MatchCutAperture duration={480} color={COLORS.gold} />
    </AbsoluteFill>
  );
};

/* SCENE 6: UNIFIED ECOSYSTEM (2370–2790f = 14s) */
const SceneEcosystem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, 260], [0, 1], { extrapolateRight: "clamp" });
  const nodes = [
    { label: "الغذاء", x: 960, y: 230, c: COLORS.gold },
    { label: "الزراعة", x: 1360, y: 420, c: COLORS.emerald },
    { label: "الهندسة", x: 1220, y: 760, c: COLORS.amber },
    { label: "الحركة", x: 700, y: 760, c: "#E39B6D" },
    { label: "الرعاية", x: 560, y: 420, c: COLORS.teal },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, #10243E 0%, ${COLORS.obsidian} 75%)`,
        fontFamily: "Cairo, sans-serif",
      }}
    >
      <DustParticles count={38} color={COLORS.gold} opacity={0.48} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {/* Connecting golden filaments */}
        {nodes.map((n, i) => (
          <line
            key={i}
            x1="960"
            y1="520"
            x2={n.x}
            y2={n.y}
            stroke={n.c}
            strokeWidth="2.5"
            strokeDasharray="600"
            strokeDashoffset={600 * (1 - progress)}
            opacity="0.72"
          />
        ))}
        <circle
          cx="960"
          cy="520"
          r={24 + Math.sin(frame * 0.08) * 5}
          fill={COLORS.gold}
          opacity="0.92"
        />
        <circle cx="960" cy="520" r="95" fill="none" stroke={COLORS.gold} strokeWidth="1.5" opacity="0.4" />
      </svg>

      {nodes.map((n, idx) => {
        const sp = spring({
          frame: frame - 30 - idx * 20,
          fps,
          config: { damping: 20, stiffness: 80 },
        });
        return (
          <div
            key={n.label}
            style={{
              position: "absolute",
              left: n.x - 105,
              top: n.y - 36,
              width: 210,
              textAlign: "center",
              padding: "12px 0",
              borderRadius: 999,
              border: `2px solid ${n.c}`,
              background: "rgba(7,17,31,0.88)",
              color: COLORS.ivory,
              fontSize: 30,
              fontWeight: 800,
              opacity: sp,
              transform: `scale(${0.8 + sp * 0.2})`,
              boxShadow: `0 0 28px ${n.c}44`,
            }}
          >
            {n.label}
          </div>
        );
      })}

      <div
        style={{
          position: "absolute",
          bottom: 92,
          width: "100%",
          textAlign: "center",
          fontSize: 40,
          fontWeight: 800,
          color: COLORS.gold,
          direction: "rtl",
          opacity: interpolate(frame, [100, 145], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        منظومة واحدة… جذورها تمتد منذ 1951
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 7: BRAND REVEAL (2790–3150f = 12s) */
const SceneReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoIn = spring({ frame: frame - 18, fps, config: { damping: 22, stiffness: 60 } });
  const tagIn = spring({ frame: frame - 75, fps, config: { damping: 24, stiffness: 65 } });
  const [logoErr, setLogoErr] = useState(false);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 48%, #132844 0%, ${COLORS.obsidian} 72%)`,
        fontFamily: "Cairo, sans-serif",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <DustParticles count={36} color={COLORS.gold} opacity={0.5} />

      <div
        style={{
          opacity: logoIn,
          transform: `scale(${0.88 + logoIn * 0.12})`,
          padding: "36px 56px",
          borderRadius: 28,
          background: COLORS.ivory,
          border: `2px solid ${COLORS.gold}`,
          boxShadow: "0 0 90px rgba(232,184,109,0.28), 0 30px 70px rgba(0,0,0,0.65)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minWidth: 560,
          minHeight: 190,
        }}
      >
        {!logoErr ? (
          <Img
            src={staticFile("dal-closer/dal-logo.jpg")}
            onError={() => setLogoErr(true)}
            style={{ width: 520, height: "auto", objectFit: "contain" }}
          />
        ) : (
          <div style={{ fontSize: 64, fontWeight: 900, color: COLORS.obsidian }}>
            DAL GROUP | مجموعة دال
          </div>
        )}
      </div>

      <div
        style={{
          marginTop: 48,
          fontSize: 54,
          fontWeight: 900,
          color: COLORS.ivory,
          opacity: tagIn,
          transform: `translateY(${(1 - tagIn) * 24}px)`,
          direction: "rtl",
        }}
      >
        أقرب مما تتخيل
      </div>
      <div
        style={{
          marginTop: 14,
          fontSize: 28,
          fontWeight: 400,
          color: COLORS.gold,
          letterSpacing: 1.8,
          opacity: tagIn,
        }}
      >
        Making Sudan a better place to live
      </div>
    </AbsoluteFill>
  );
};

export const DalCloserFilm: React.FC = () => {
  useArabicFont();
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.obsidian }}>
      <Audio src={staticFile("dal-closer/soundtrack.mp3")} />
      <Sequence from={0} durationInFrames={450}>
        <SceneMorning />
      </Sequence>
      <Sequence from={450} durationInFrames={480}>
        <SceneFood />
      </Sequence>
      <Sequence from={930} durationInFrames={480}>
        <SceneAgriculture />
      </Sequence>
      <Sequence from={1410} durationInFrames={480}>
        <SceneEngineering />
      </Sequence>
      <Sequence from={1890} durationInFrames={480}>
        <SceneHealthLegacy />
      </Sequence>
      <Sequence from={2370} durationInFrames={420}>
        <SceneEcosystem />
      </Sequence>
      <Sequence from={2790} durationInFrames={360}>
        <SceneReveal />
      </Sequence>
    </AbsoluteFill>
  );
};
