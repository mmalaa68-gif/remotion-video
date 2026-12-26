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

const C = {
  obsidian: "#06101D",
  navy: "#0D1E35",
  gold: "#E8B86D",
  amber: "#C98A3A",
  emerald: "#2D8A68",
  teal: "#6BC8E8",
  ivory: "#F8F5EF",
  muted: "#B8C4D4",
};

const useCairo = () => {
  const [h] = useState(() => delayRender("load-cairo-dal-90"));
  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_URL;
    link.rel = "stylesheet";
    link.onload = () => continueRender(h);
    link.onerror = () => continueRender(h);
    document.head.appendChild(link);
  }, [h]);
};

const CinemaImg: React.FC<{
  src: string;
  duration: number;
  scaleFrom?: number;
  scaleTo?: number;
  panXFrom?: number;
  panXTo?: number;
  objectPosition?: string;
  opacity?: number;
  filter?: string;
}> = ({
  src,
  duration,
  scaleFrom = 1.03,
  scaleTo = 1.12,
  panXFrom = 0,
  panXTo = 0,
  objectPosition = "50% 50%",
  opacity = 1,
  filter = "contrast(1.06) saturate(0.95)",
}) => {
  const frame = useCurrentFrame();
  const [err, setErr] = useState(false);
  if (err) return null;
  const scale = interpolate(frame, [0, duration], [scaleFrom, scaleTo], { extrapolateRight: "clamp" });
  const tx = interpolate(frame, [0, duration], [panXFrom, panXTo], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        onError={() => setErr(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale}) translateX(${tx}px)`,
          filter,
        }}
      />
    </AbsoluteFill>
  );
};

const FadeEnvelope: React.FC<{ duration: number; children: React.ReactNode }> = ({
  duration,
  children,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [duration - 16, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>{children}</AbsoluteFill>;
};

const GrainOverlay: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at center, transparent 48%, rgba(3,8,16,0.58) 100%)",
    }}
  />
);

const Particles: React.FC<{ count?: number; color?: string; opacity?: number }> = ({
  count = 24,
  color = C.gold,
  opacity = 0.42,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const s = (i + 1) * 97.3;
        const x = ((s * 23.1 + frame * (0.22 + (i % 5) * 0.09)) % 1920 + 1920) % 1920;
        const y = ((s * 13.7 - frame * (0.26 + (i % 4) * 0.11)) % 1080 + 1080) % 1080;
        const r = 1.6 + (i % 4) * 1.1;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.035 + i));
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
              opacity: opacity * tw,
              boxShadow: `0 0 ${r * 6}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const TaglineChip: React.FC<{ num: string; title: string; accent?: string }> = ({
  num,
  title,
  accent = C.gold,
}) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [6, 26], [0, 1], { extrapolateRight: "clamp" });
  const tx = interpolate(frame, [6, 26], [24, 0], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 64,
        right: 88,
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity: op,
        transform: `translateX(${tx}px)`,
        direction: "rtl",
      }}
    >
      <div style={{ width: 42, height: 3, background: accent }} />
      <span style={{ fontSize: 21, fontWeight: 800, color: accent, letterSpacing: 1.5 }}>
        {num}
      </span>
      <span style={{ fontSize: 23, fontWeight: 400, color: C.ivory, opacity: 0.92 }}>
        {title}
      </span>
    </div>
  );
};

/* SCENE 1: A DAY BEGINS (0–450f = 15s) */
const Scene01DayBegins: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t1 = spring({ frame: frame - 24, fps, config: { damping: 24, stiffness: 62 } });
  const t2 = spring({ frame: frame - 78, fps, config: { damping: 26, stiffness: 58 } });
  const [breadErr, setBreadErr] = useState(false);

  return (
    <FadeEnvelope duration={450}>
      <AbsoluteFill style={{ background: C.obsidian, fontFamily: "Cairo, sans-serif" }}>
        <CinemaImg
          src="dal-closer/assets/environments/nile-sunrise.jpg"
          duration={450}
          scaleFrom={1.04}
          scaleTo={1.15}
          opacity={0.78}
          filter="contrast(1.08) saturate(1.06) brightness(0.72)"
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(6,16,29,0.55) 0%, rgba(6,16,29,0.22) 48%, rgba(6,16,29,0.82) 100%)",
          }}
        />
        <Particles count={28} color={C.gold} opacity={0.48} />
        <TaglineChip num="01" title="بداية اليوم — A Day Begins" />

        {/* Subtle warm-graded flatbread vignette accent */}
        {!breadErr && (
          <div
            style={{
              position: "absolute",
              left: 92,
              bottom: 96,
              width: 220,
              height: 220,
              borderRadius: "50%",
              overflow: "hidden",
              border: `2px solid ${C.gold}88`,
              boxShadow: "0 18px 46px rgba(0,0,0,0.55)",
              opacity: interpolate(frame, [95, 130], [0, 0.92], { extrapolateRight: "clamp" }),
            }}
          >
            <Img
              src={staticFile("dal-closer/assets/food/flatbread.jpg")}
              onError={() => setBreadErr(true)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "sepia(0.35) saturate(0.78) brightness(0.86) contrast(1.08)",
              }}
            />
          </div>
        )}

        <div
          style={{
            position: "absolute",
            right: 108,
            bottom: 138,
            width: 1120,
            direction: "rtl",
            textAlign: "right",
          }}
        >
          <div
            style={{
              fontSize: 78,
              fontWeight: 900,
              color: C.ivory,
              lineHeight: 1.2,
              opacity: t1,
              transform: `translateY(${(1 - t1) * 32}px)`,
              textShadow: "0 12px 36px rgba(0,0,0,0.65)",
            }}
          >
            كُلّ صباح…
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 36,
              fontWeight: 400,
              color: C.gold,
              opacity: t2,
              transform: `translateY(${(1 - t2) * 24}px)`,
              lineHeight: 1.5,
            }}
          >
            يبدأ من تفاصيل صغيرة نتقاسمها مع من نحب
          </div>
        </div>
        <GrainOverlay />
      </AbsoluteFill>
    </FadeEnvelope>
  );
};

/* SCENE 2: THE THINGS WE SHARE (450–900f = 15s) */
const Scene02ThingsWeShare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h1 = spring({ frame: frame - 18, fps, config: { damping: 24, stiffness: 68 } });
  const h2 = spring({ frame: frame - 85, fps, config: { damping: 24, stiffness: 68 } });
  const [capoErr, setCapoErr] = useState(false);
  const [safiaErr, setSafiaErr] = useState(false);

  return (
    <FadeEnvelope duration={450}>
      <AbsoluteFill style={{ background: C.obsidian, fontFamily: "Cairo, sans-serif" }}>
        {/* Controlled pan over wide 1920x630 official flour banner inside cinema band */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 185,
            height: 520,
            overflow: "hidden",
            borderTop: "1px solid rgba(232,184,109,0.28)",
            borderBottom: "1px solid rgba(232,184,109,0.28)",
          }}
        >
          <CinemaImg
            src="dal-closer/assets/food/flour-banner.jpg"
            duration={450}
            scaleFrom={1.12}
            scaleTo={1.18}
            panXFrom={-34}
            panXTo={34}
            opacity={0.9}
            filter="contrast(1.06) brightness(0.84) saturate(0.96)"
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(270deg, rgba(6,16,29,0.9) 0%, rgba(6,16,29,0.32) 52%, rgba(6,16,29,0.75) 100%)",
            }}
          />
        </div>

        <Particles count={18} color="#F7E3B5" opacity={0.35} />
        <TaglineChip num="02" title="ما نتقاسمه — The Things We Share" />

        <div
          style={{
            position: "absolute",
            right: 108,
            top: 295,
            width: 880,
            direction: "rtl",
            textAlign: "right",
          }}
        >
          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: C.ivory,
              lineHeight: 1.25,
              opacity: h1,
              transform: `translateY(${(1 - h1) * 26}px)`,
            }}
          >
            أكثر من مجرد غذاء
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 34,
              fontWeight: 700,
              color: C.gold,
              opacity: h2,
            }}
          >
            Sayga · Zadna · CAPO · Safia
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 27,
              color: C.ivory,
              opacity: h2 * 0.9,
              lineHeight: 1.55,
            }}
          >
            أسماء رافقت البيوت السودانية وصارت جزءاً من إيقاع اليوم
          </div>
        </div>

        {/* Restrained framed product accents (keeps lower-res references crisp) */}
        <div
          style={{
            position: "absolute",
            left: 104,
            bottom: 100,
            display: "flex",
            gap: 20,
            opacity: h2,
          }}
        >
          {!capoErr && (
            <div
              style={{
                width: 148,
                height: 178,
                borderRadius: 16,
                background: "rgba(248,245,239,0.94)",
                padding: 10,
                border: "1px solid rgba(232,184,109,0.45)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 16px 38px rgba(0,0,0,0.48)",
              }}
            >
              <Img
                src={staticFile("dal-closer/assets/food/capo-milk.png")}
                onError={() => setCapoErr(true)}
                style={{ width: "86%", height: "78%", objectFit: "contain" }}
              />
              <span style={{ fontSize: 13, fontWeight: 800, color: C.obsidian, marginTop: 4 }}>
                CAPO
              </span>
            </div>
          )}
          {!safiaErr && (
            <div
              style={{
                width: 148,
                height: 178,
                borderRadius: 16,
                background: "rgba(12,24,42,0.9)",
                padding: 10,
                border: "1px solid rgba(107,200,232,0.45)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 16px 38px rgba(0,0,0,0.48)",
              }}
            >
              <Img
                src={staticFile("dal-closer/assets/food/safia-bottle.jpg")}
                onError={() => setSafiaErr(true)}
                style={{
                  width: "100%",
                  height: "78%",
                  objectFit: "cover",
                  borderRadius: 10,
                }}
              />
              <span style={{ fontSize: 13, fontWeight: 800, color: C.ivory, marginTop: 4 }}>
                Safia
              </span>
            </div>
          )}
        </div>
        <GrainOverlay />
      </AbsoluteFill>
    </FadeEnvelope>
  );
};

/* SCENE 3: THE LAND THAT GIVES (900–1290f = 13s) */
const Scene03LandThatGives: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tIn = spring({ frame: frame - 18, fps, config: { damping: 24, stiffness: 64 } });
  const rot = interpolate(frame, [0, 390], [0, 96]);

  return (
    <FadeEnvelope duration={390}>
      <AbsoluteFill style={{ background: "#061511", fontFamily: "Cairo, sans-serif" }}>
        <CinemaImg
          src="dal-closer/assets/agriculture/sudan-sorghum-farmer.jpg"
          duration={390}
          scaleFrom={1.03}
          scaleTo={1.12}
          objectPosition="50% 25%"
          opacity={0.76}
          filter="contrast(1.06) brightness(0.76) saturate(0.95)"
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(270deg, rgba(6,21,17,0.92) 0%, rgba(6,21,17,0.44) 55%, rgba(6,21,17,0.68) 100%)",
          }}
        />
        {/* Stylized illustrative irrigation rings */}
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: 0.42 }}>
          <g transform="translate(360 540)">
            <circle r="245" fill="none" stroke={C.emerald} strokeWidth="2" />
            <circle r="170" fill="none" stroke={C.gold} strokeWidth="1.2" strokeDasharray="8 12" />
            <line
              x1="0"
              y1="0"
              x2={Math.cos((rot * Math.PI) / 180) * 245}
              y2={Math.sin((rot * Math.PI) / 180) * 245}
              stroke={C.gold}
              strokeWidth="3"
            />
            <circle r="7" fill={C.gold} />
          </g>
        </svg>

        <TaglineChip num="03" title="الأرض المعطاء — The Land That Gives" accent="#65D0A5" />

        <div
          style={{
            position: "absolute",
            right: 108,
            bottom: 165,
            width: 980,
            direction: "rtl",
            textAlign: "right",
            opacity: tIn,
            transform: `translateY(${(1 - tIn) * 28}px)`,
          }}
        >
          <div style={{ fontSize: 66, fontWeight: 900, color: C.ivory, lineHeight: 1.25 }}>
            حيث يبدأ الأثر… من الأرض
          </div>
          <div style={{ fontSize: 32, color: "#8EE4BE", marginTop: 18, lineHeight: 1.5 }}>
            سواعد المزارعين وتربة السودان المعطاء
          </div>
        </div>
        <GrainOverlay />
      </AbsoluteFill>
    </FadeEnvelope>
  );
};

/* SCENE 4: THE POWER TO MOVE (1290–1710f = 14s) */
const Scene04PowerToMove: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tIn = spring({ frame: frame - 16, fps, config: { damping: 24, stiffness: 66 } });
  const gearRot = interpolate(frame, [0, 420], [0, 62]);
  const [motorErr, setMotorErr] = useState(false);

  return (
    <FadeEnvelope duration={420}>
      <AbsoluteFill style={{ background: "#0A0E14", fontFamily: "Cairo, sans-serif" }}>
        <CinemaImg
          src="dal-closer/assets/engineering/sutrac-training.jpg"
          duration={420}
          scaleFrom={1.04}
          scaleTo={1.13}
          objectPosition="50% 25%"
          opacity={0.78}
          filter="contrast(1.1) brightness(0.72)"
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(270deg, rgba(10,14,20,0.92) 0%, rgba(10,14,20,0.38) 58%, rgba(10,14,20,0.72) 100%)",
          }}
        />
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: 0.28 }}>
          <g transform={`translate(320 540) rotate(${gearRot})`}>
            <circle r="220" fill="none" stroke={C.amber} strokeWidth="3" strokeDasharray="24 14" />
            <circle r="145" fill="none" stroke={C.gold} strokeWidth="1.2" />
          </g>
        </svg>
        <Particles count={22} color={C.amber} opacity={0.44} />
        <TaglineChip num="04" title="قوة تبني وتتحرك — The Power to Move" accent={C.amber} />

        {/* Cropped DAL Motors showroom preview (top half only to omit embedded slogan) */}
        {!motorErr && (
          <div
            style={{
              position: "absolute",
              left: 96,
              bottom: 92,
              width: 390,
              height: 175,
              borderRadius: 16,
              overflow: "hidden",
              border: `1.5px solid ${C.gold}66`,
              boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
              opacity: interpolate(frame, [70, 110], [0, 0.94], { extrapolateRight: "clamp" }),
            }}
          >
            <Img
              src={staticFile("dal-closer/assets/engineering/dal-motors-showroom.jpg")}
              onError={() => setMotorErr(true)}
              style={{
                width: "100%",
                height: "155%",
                objectFit: "cover",
                objectPosition: "50% 10%",
              }}
            />
          </div>
        )}

        <div
          style={{
            position: "absolute",
            right: 108,
            bottom: 165,
            width: 980,
            direction: "rtl",
            textAlign: "right",
            opacity: tIn,
            transform: `translateY(${(1 - tIn) * 28}px)`,
          }}
        >
          <div style={{ fontSize: 66, fontWeight: 900, color: C.ivory, lineHeight: 1.25 }}>
            عقول وسواعد تصون الحركة
          </div>
          <div style={{ fontSize: 32, color: C.gold, marginTop: 18, fontWeight: 700 }}>
            SUTRAC (تأسست 1966) · DAL Motors
          </div>
        </div>
        <GrainOverlay />
      </AbsoluteFill>
    </FadeEnvelope>
  );
};

/* SCENE 5: CARE THAT MATTERS (1710–2100f = 13s) */
const Scene05CareMatters: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tIn = spring({ frame: frame - 18, fps, config: { damping: 24, stiffness: 64 } });
  const pulse = 1 + Math.sin(frame * 0.06) * 0.04;

  return (
    <FadeEnvelope duration={390}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 30% 50%, #103247 0%, #091829 54%, ${C.obsidian} 100%)`,
          fontFamily: "Cairo, sans-serif",
        }}
      >
        <Particles count={22} color={C.teal} opacity={0.34} />
        <TaglineChip num="05" title="رعاية تهم الإنسان — Care That Matters" accent={C.teal} />

        {/* Clean stylized medical trust emblem (no broken HTML logo URL, no fake hospital photos) */}
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(390 540) scale(${pulse})`}>
            <circle r="190" fill="none" stroke={C.teal} strokeWidth="1.5" opacity="0.28" />
            <circle r="128" fill="rgba(107,200,232,0.08)" stroke={C.teal} strokeWidth="2.5" opacity="0.72" />
            <rect x="-14" y="-56" width="28" height="112" rx="8" fill={C.teal} opacity="0.88" />
            <rect x="-56" y="-14" width="112" height="28" rx="8" fill={C.teal} opacity="0.88" />
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            right: 112,
            top: 325,
            width: 980,
            direction: "rtl",
            textAlign: "right",
            opacity: tIn,
            transform: `translateY(${(1 - tIn) * 26}px)`,
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 900, color: C.ivory, lineHeight: 1.25 }}>
            الإنسان… القيمة الأسمى
          </div>
          <div style={{ fontSize: 34, color: C.teal, marginTop: 22, fontWeight: 700 }}>
            دال الطبية · DAL Medical
          </div>
          <div style={{ fontSize: 28, color: C.muted, marginTop: 18, lineHeight: 1.65 }}>
            رعاية دوائية ومسؤولية تضع الصحة والثقة أولاً
          </div>
        </div>
        <GrainOverlay />
      </AbsoluteFill>
    </FadeEnvelope>
  );
};

/* SCENE 6: CLOSER THAN YOU THINK (2100–2460f = 12s) */
const Scene06Closer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = interpolate(frame, [0, 220], [0, 1], { extrapolateRight: "clamp" });
  const nodes = [
    { label: "الغذاء", x: 960, y: 230, c: C.gold },
    { label: "الأرض", x: 1340, y: 460, c: "#65D0A5" },
    { label: "الهندسة", x: 1190, y: 760, c: C.amber },
    { label: "الرعاية", x: 730, y: 760, c: C.teal },
    { label: "الإنسان", x: 580, y: 460, c: C.ivory },
  ];

  return (
    <FadeEnvelope duration={360}>
      <AbsoluteFill style={{ background: C.obsidian, fontFamily: "Cairo, sans-serif" }}>
        {/* Archival Khartoum Bridge reference — clearly contextualized */}
        <CinemaImg
          src="dal-closer/assets/environments/khartoum-bridge.jpg"
          duration={360}
          scaleFrom={1.04}
          scaleTo={1.11}
          opacity={0.28}
          filter="grayscale(0.35) contrast(1.08) brightness(0.55)"
        />
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 50%, rgba(16,36,62,0.72) 0%, rgba(6,16,29,0.92) 78%)",
          }}
        />
        <Particles count={30} color={C.gold} opacity={0.45} />

        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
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
              strokeDashoffset={600 * (1 - prog)}
              opacity="0.78"
            />
          ))}
          <circle cx="960" cy="520" r="22" fill={C.gold} />
          <circle cx="960" cy="520" r="82" fill="none" stroke={C.gold} strokeWidth="1.5" opacity="0.45" />
        </svg>

        {nodes.map((n, i) => {
          const sp = spring({ frame: frame - 24 - i * 18, fps, config: { damping: 20, stiffness: 80 } });
          return (
            <div
              key={n.label}
              style={{
                position: "absolute",
                left: n.x - 95,
                top: n.y - 32,
                width: 190,
                padding: "10px 0",
                textAlign: "center",
                borderRadius: 999,
                border: `2px solid ${n.c}`,
                background: "rgba(6,16,29,0.88)",
                color: C.ivory,
                fontSize: 28,
                fontWeight: 800,
                opacity: sp,
                transform: `scale(${0.82 + sp * 0.18})`,
              }}
            >
              {n.label}
            </div>
          );
        })}

        <div
          style={{
            position: "absolute",
            bottom: 84,
            width: "100%",
            textAlign: "center",
            fontSize: 34,
            fontWeight: 700,
            color: C.gold,
            direction: "rtl",
            opacity: interpolate(frame, [90, 130], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          منظومة متصلة… جذورها منذ 1951
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 36,
            left: 56,
            fontSize: 16,
            color: C.muted,
            opacity: 0.7,
          }}
        >
          Background: Archival Khartoum Bridge (Wikimedia CC)
        </div>
        <GrainOverlay />
      </AbsoluteFill>
    </FadeEnvelope>
  );
};

/* SCENE 7: DAL GROUP SIGNATURE (2460–2700f = 8s) */
const Scene07Signature: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoIn = spring({ frame: frame - 14, fps, config: { damping: 22, stiffness: 60 } });
  const textIn = spring({ frame: frame - 58, fps, config: { damping: 24, stiffness: 64 } });
  const [logoErr, setLogoErr] = useState(false);

  return (
    <FadeEnvelope duration={240}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 46%, #132A48 0%, ${C.obsidian} 74%)`,
          fontFamily: "Cairo, sans-serif",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Particles count={34} color={C.gold} opacity={0.48} />

        <div
          style={{
            opacity: logoIn,
            transform: `scale(${0.9 + logoIn * 0.1})`,
            padding: "34px 54px",
            borderRadius: 28,
            background: C.ivory,
            border: `2px solid ${C.gold}`,
            boxShadow: "0 0 90px rgba(232,184,109,0.28), 0 30px 70px rgba(0,0,0,0.65)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minWidth: 540,
            minHeight: 175,
          }}
        >
          {!logoErr ? (
            <Img
              src={staticFile("dal-closer/assets/corporate/dal-logo.jpg")}
              onError={() => setLogoErr(true)}
              style={{ width: 500, height: "auto", objectFit: "contain" }}
            />
          ) : (
            <div style={{ fontSize: 60, fontWeight: 900, color: C.obsidian }}>DAL GROUP</div>
          )}
        </div>

        <div
          style={{
            marginTop: 44,
            fontSize: 50,
            fontWeight: 900,
            letterSpacing: 6,
            color: C.ivory,
            opacity: textIn,
            transform: `translateY(${(1 - textIn) * 20}px)`,
          }}
        >
          DAL GROUP
        </div>
        <div
          style={{
            marginTop: 10,
            fontSize: 30,
            fontWeight: 600,
            letterSpacing: 4.5,
            color: C.gold,
            opacity: textIn,
          }}
        >
          CLOSER THAN YOU THINK
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 28,
            fontWeight: 400,
            color: C.muted,
            opacity: textIn * 0.9,
            direction: "rtl",
          }}
        >
          أقرب مما تتخيل
        </div>
        <GrainOverlay />
      </AbsoluteFill>
    </FadeEnvelope>
  );
};

export const DalCloserFilm: React.FC = () => {
  useCairo();
  return (
    <AbsoluteFill style={{ backgroundColor: C.obsidian }}>
      <Audio src={staticFile("dal-closer/soundtrack.mp3")} />
      <Sequence from={0} durationInFrames={450}>
        <Scene01DayBegins />
      </Sequence>
      <Sequence from={450} durationInFrames={450}>
        <Scene02ThingsWeShare />
      </Sequence>
      <Sequence from={900} durationInFrames={390}>
        <Scene03LandThatGives />
      </Sequence>
      <Sequence from={1290} durationInFrames={420}>
        <Scene04PowerToMove />
      </Sequence>
      <Sequence from={1710} durationInFrames={390}>
        <Scene05CareMatters />
      </Sequence>
      <Sequence from={2100} durationInFrames={360}>
        <Scene06Closer />
      </Sequence>
      <Sequence from={2460} durationInFrames={240}>
        <Scene07Signature />
      </Sequence>
    </AbsoluteFill>
  );
};
