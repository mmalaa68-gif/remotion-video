import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;900&display=swap";

const PALETTE = {
  obsidian: "#070B11",
  ivory: "#F6F2EA",
  white: "#FFFFFF",
  gold: "#E0AE63",
  navy: "#0B1E3B",
  teal: "#7DD3EC",
};

const useCairo = () => {
  const [h] = useState(() => delayRender("load-cairo-v2"));
  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_URL;
    link.rel = "stylesheet";
    link.onload = () => continueRender(h);
    link.onerror = () => continueRender(h);
    document.head.appendChild(link);
  }, [h]);
};

/* Full-bleed film shot with smooth dolly/pan, warm unified color grade, and optical blur fade */
const FilmShot: React.FC<{
  src: string;
  duration: number;
  scaleFrom?: number;
  scaleTo?: number;
  xFrom?: number;
  xTo?: number;
  yFrom?: number;
  yTo?: number;
  objectPosition?: string;
  filter?: string;
  fadeIn?: number;
  fadeOut?: number;
}> = ({
  src,
  duration,
  scaleFrom = 1.05,
  scaleTo = 1.14,
  xFrom = 0,
  xTo = 0,
  yFrom = 0,
  yTo = 0,
  objectPosition = "50% 50%",
  filter = "contrast(1.1) saturate(0.92) brightness(0.84) sepia(0.08)",
  fadeIn = 18,
  fadeOut = 18,
}) => {
  const frame = useCurrentFrame();
  const [err, setErr] = useState(false);
  if (err) {
    return (
      <AbsoluteFill
        style={{
          background: "linear-gradient(135deg, #0b1626 0%, #1a120b 100%)",
        }}
      />
    );
  }
  const t = interpolate(frame, [0, duration], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const scale = interpolate(t, [0, 1], [scaleFrom, scaleTo]);
  const tx = interpolate(t, [0, 1], [xFrom, xTo]);
  const ty = interpolate(t, [0, 1], [yFrom, yTo]);

  const opIn = fadeIn > 0 ? interpolate(frame, [0, fadeIn], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const opOut =
    fadeOut > 0
      ? interpolate(frame, [duration - fadeOut, duration], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const blur =
    interpolate(frame, [0, Math.max(1, fadeIn)], [6, 0], { extrapolateRight: "clamp" }) +
    interpolate(frame, [duration - Math.max(1, fadeOut), duration], [0, 5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: Math.min(opIn, opOut) }}>
      <Img
        src={staticFile(src)}
        onError={() => setErr(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
          filter: `${filter} blur(${blur.toFixed(2)}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/* Minimalist poetic cinema intertitle — zero cards, zero bullets, zero slide headers */
const PoeticTitle: React.FC<{
  text: string;
  sub?: string;
  duration: number;
  align?: "center" | "right" | "left";
  color?: string;
  size?: number;
}> = ({ text, sub, duration, align = "center", color = PALETTE.ivory, size = 64 }) => {
  const frame = useCurrentFrame();
  const inOp = interpolate(frame, [10, 34], [0, 1], { extrapolateRight: "clamp" });
  const outOp = interpolate(frame, [duration - 28, duration - 6], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = Math.min(inOp, outOp);
  const tracking = interpolate(frame, [0, duration], [0.5, 4.2], { extrapolateRight: "clamp" });
  const ty = interpolate(frame, [0, duration], [10, -8], { extrapolateRight: "clamp" });

  const justify = align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: justify,
        padding: align === "center" ? "0 140px" : "0 130px",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity: op,
          transform: `translateY(${ty}px)`,
          textAlign: align,
          direction: "rtl",
          fontFamily: "Cairo, sans-serif",
          textShadow: "0 10px 40px rgba(0,0,0,0.75)",
        }}
      >
        <div
          style={{
            fontSize: size,
            fontWeight: 700,
            color,
            lineHeight: 1.3,
          }}
        >
          {text}
        </div>
        {sub && (
          <div
            style={{
              marginTop: 14,
              fontSize: 24,
              fontWeight: 400,
              color: PALETTE.gold,
              letterSpacing: tracking,
              direction: "ltr",
            }}
          >
            {sub}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* Subtle warm anamorphic light flare sweep between acts */
const LightLeak: React.FC<{ color?: string; duration: number; peak?: number }> = ({
  color = "rgba(232,184,109,0.34)",
  duration,
  peak = 0.72,
}) => {
  const frame = useCurrentFrame();
  const mid = duration / 2;
  const op = interpolate(frame, [0, mid, duration], [0, peak, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const x = interpolate(frame, [0, duration], [-400, 400]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: op, mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 65% 95% at 50% 50%, ${color} 0%, transparent 70%)`,
          transform: `translateX(${x}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/* Animated 2.39:1 Anamorphic Letterbox + Living Film Grain + Vignette */
const CinemaFrame: React.FC = () => {
  const frame = useCurrentFrame();
  const gx = ((frame * 37) % 100) - 50;
  const gy = ((frame * 61) % 100) - 50;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, transparent 52%, rgba(4,7,12,0.58) 100%)",
        }}
      />
      {/* Subtle analog texture motion */}
      <AbsoluteFill
        style={{
          opacity: 0.045,
          backgroundImage:
            "repeating-radial-gradient(circle at 0 0, #fff 0, #fff 1px, transparent 1px, transparent 3px)",
          transform: `translate(${gx * 0.2}px, ${gy * 0.2}px)`,
        }}
      />
      {/* 2.39:1 Letterbox bars */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 76,
          background: PALETTE.obsidian,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 76,
          background: PALETTE.obsidian,
        }}
      />
    </AbsoluteFill>
  );
};

/* Seamless full-bleed warm ivory reveal — dal-logo.jpg white background disappears 100% */
const BrandReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const bgOp = interpolate(frame, [0, 32], [0, 1], { extrapolateRight: "clamp" });
  const logoOp = interpolate(frame, [26, 62], [0, 1], { extrapolateRight: "clamp" });
  const logoScale = interpolate(frame, [26, 240], [0.95, 1.015], { extrapolateRight: "clamp" });
  const lineW = interpolate(frame, [66, 118], [0, 260], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const sigOp = interpolate(frame, [78, 120], [0, 1], { extrapolateRight: "clamp" });
  const [logoErr, setLogoErr] = useState(false);

  return (
    <AbsoluteFill style={{ opacity: bgOp }}>
      {/* Pure white center blends seamlessly with dal-logo.jpg background — zero box! */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 45%, #FFFFFF 0%, #FFFFFF 46%, #F3EDE2 100%)",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: "Cairo, sans-serif",
        }}
      >
        <div
          style={{
            opacity: logoOp,
            transform: `scale(${logoScale})`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {!logoErr ? (
            <Img
              src={staticFile("dal-closer/assets/corporate/dal-logo.jpg")}
              onError={() => setLogoErr(true)}
              style={{ width: 640, height: "auto", objectFit: "contain" }}
            />
          ) : (
            <div style={{ fontSize: 72, fontWeight: 900, color: PALETTE.navy }}>DAL GROUP</div>
          )}
        </div>

        <div
          style={{
            marginTop: 42,
            width: lineW,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${PALETTE.gold}, transparent)`,
          }}
        />

        <div
          style={{
            marginTop: 28,
            opacity: sigOp,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 40,
              fontWeight: 900,
              letterSpacing: 7,
              color: PALETTE.navy,
            }}
          >
            DAL GROUP
          </div>
          <div
            style={{
              marginTop: 8,
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: 5,
              color: "#8E6B38",
            }}
          >
            CLOSER THAN YOU THINK
          </div>
          <div
            style={{
              marginTop: 10,
              fontSize: 25,
              fontWeight: 400,
              color: "#43536B",
              direction: "rtl",
            }}
          >
            أقرب مما تتخيل
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/*
 * DIRECTOR'S CUT V2 — 18 FULL-BLEED CINEMATIC BEATS (2,700 frames = 90.0s @ 30fps)
 * Zero PowerPoint cards, zero corner pills, zero floating cutouts, zero org charts.
 */
export const DalCloserFilm: React.FC = () => {
  useCairo();

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.obsidian }}>
      <Audio src={staticFile("dal-closer/soundtrack.mp3")} />

      {/* ACT 1 — A DAY BEGINS (0–450f / 00:00–00:15): 3 full-bleed cuts */}
      <Sequence from={0} durationInFrames={180}>
        <FilmShot
          src="dal-closer/assets/environments/nile-sunrise.jpg"
          duration={180}
          scaleFrom={1.06}
          scaleTo={1.16}
          xFrom={-16}
          xTo={14}
          filter="contrast(1.1) saturate(1.06) brightness(0.76) sepia(0.12)"
          fadeIn={28}
          fadeOut={22}
        />
        <PoeticTitle text="كُلّ صباح…" duration={180} align="center" size={76} />
      </Sequence>

      <Sequence from={160} durationInFrames={140}>
        <FilmShot
          src="dal-closer/assets/food/flatbread.jpg"
          duration={140}
          scaleFrom={1.14}
          scaleTo={1.24}
          yFrom={12}
          yTo={-14}
          filter="contrast(1.12) saturate(0.62) sepia(0.32) brightness(0.72)"
          fadeIn={20}
          fadeOut={20}
        />
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle, rgba(224,174,99,0.08) 0%, rgba(7,11,17,0.68) 90%)",
          }}
        />
        <PoeticTitle text="لحظةٌ دافئة…" duration={140} align="center" size={62} />
      </Sequence>

      <Sequence from={285} durationInFrames={165}>
        <FilmShot
          src="dal-closer/assets/environments/nile-sunrise.jpg"
          duration={165}
          scaleFrom={1.28}
          scaleTo={1.16}
          objectPosition="55% 60%"
          filter="contrast(1.08) saturate(1.02) brightness(0.78)"
          fadeIn={20}
          fadeOut={24}
        />
        <PoeticTitle text="تبدأ منها الحياة" sub="A DAY BEGINS" duration={165} align="center" size={58} />
      </Sequence>

      <Sequence from={426} durationInFrames={44}>
        <LightLeak duration={44} color="rgba(232,184,109,0.45)" peak={0.65} />
      </Sequence>

      {/* ACT 2 — THE THINGS WE SHARE (450–900f / 00:15–00:30): 3 macro-to-wide motion cuts */}
      <Sequence from={450} durationInFrames={195}>
        <FilmShot
          src="dal-closer/assets/food/flour-banner.jpg"
          duration={195}
          scaleFrom={1.65}
          scaleTo={1.52}
          xFrom={-160}
          xTo={100}
          filter="contrast(1.12) brightness(0.76) saturate(0.92)"
          fadeIn={22}
          fadeOut={20}
        />
        <AbsoluteFill style={{ background: "rgba(7,11,17,0.34)" }} />
        <PoeticTitle text="ما نتقاسمه كل يوم" sub="SAYGA · ZADNA" duration={195} align="center" size={62} />
      </Sequence>

      <Sequence from={628} durationInFrames={142}>
        <FilmShot
          src="dal-closer/assets/food/flour-banner.jpg"
          duration={142}
          scaleFrom={1.85}
          scaleTo={1.98}
          xFrom={140}
          xTo={20}
          objectPosition="50% 45%"
          filter="contrast(1.15) brightness(0.7) saturate(0.82) sepia(0.14)"
          fadeIn={18}
          fadeOut={18}
        />
        <AbsoluteFill style={{ background: "rgba(7,11,17,0.42)" }} />
        <PoeticTitle text="أسماء رافقت البيوت" sub="CAPO · SAFIA" duration={142} align="center" size={60} />
      </Sequence>

      <Sequence from={755} durationInFrames={145}>
        <FilmShot
          src="dal-closer/assets/food/flatbread.jpg"
          duration={145}
          scaleFrom={1.32}
          scaleTo={1.18}
          filter="contrast(1.1) saturate(0.45) sepia(0.38) brightness(0.68)"
          fadeIn={18}
          fadeOut={22}
        />
        <PoeticTitle text="أكثر من مجرد غذاء" sub="THE THINGS WE SHARE" duration={145} align="center" size={56} />
      </Sequence>

      <Sequence from={878} durationInFrames={42}>
        <LightLeak duration={42} color="rgba(105,196,154,0.35)" peak={0.55} />
      </Sequence>

      {/* ACT 3 — THE LAND THAT GIVES (900–1290f / 00:30–00:43): 2 human-centered cuts */}
      <Sequence from={900} durationInFrames={215}>
        <FilmShot
          src="dal-closer/assets/agriculture/sudan-sorghum-farmer.jpg"
          duration={215}
          scaleFrom={1.06}
          scaleTo={1.16}
          objectPosition="50% 22%"
          filter="contrast(1.08) saturate(0.95) brightness(0.78) sepia(0.12)"
          fadeIn={22}
          fadeOut={20}
        />
        <AbsoluteFill
          style={{ background: "linear-gradient(180deg, rgba(6,18,14,0.22) 0%, rgba(6,18,14,0.68) 100%)" }}
        />
        <PoeticTitle text="تبدأ الحكاية من الأرض" duration={215} align="center" size={64} />
      </Sequence>

      <Sequence from={1098} durationInFrames={192}>
        <FilmShot
          src="dal-closer/assets/agriculture/sudan-sorghum-farmer.jpg"
          duration={192}
          scaleFrom={1.38}
          scaleTo={1.5}
          objectPosition="52% 18%"
          filter="contrast(1.14) saturate(0.84) sepia(0.22) brightness(0.72)"
          fadeIn={20}
          fadeOut={24}
        />
        <AbsoluteFill style={{ background: "rgba(6,18,14,0.4)" }} />
        <PoeticTitle text="يدٌ تزرع الأمل" sub="THE LAND THAT GIVES" duration={192} align="center" size={60} />
      </Sequence>

      <Sequence from={1268} durationInFrames={44}>
        <LightLeak duration={44} color="rgba(224,154,68,0.42)" peak={0.62} />
      </Sequence>

      {/* ACT 4 — THE POWER TO MOVE (1290–1710f / 00:43–00:57): 3 dynamic engineering cuts */}
      <Sequence from={1290} durationInFrames={165}>
        <FilmShot
          src="dal-closer/assets/engineering/sutrac-training.jpg"
          duration={165}
          scaleFrom={1.06}
          scaleTo={1.15}
          objectPosition="48% 26%"
          filter="contrast(1.14) brightness(0.76) saturate(0.95)"
          fadeIn={22}
          fadeOut={18}
        />
        <AbsoluteFill style={{ background: "rgba(7,11,17,0.34)" }} />
        <PoeticTitle text="عقول تبني وتصون" sub="SUTRAC · EST. 1966" duration={165} align="center" size={62} />
      </Sequence>

      <Sequence from={1438} durationInFrames={142}>
        {/* Tight macro crop on CAT engine & engineers hands */}
        <FilmShot
          src="dal-closer/assets/engineering/sutrac-training.jpg"
          duration={142}
          scaleFrom={1.58}
          scaleTo={1.7}
          objectPosition="72% 48%"
          filter="contrast(1.18) brightness(0.72) saturate(0.88)"
          fadeIn={18}
          fadeOut={18}
        />
        <AbsoluteFill style={{ background: "rgba(7,11,17,0.38)" }} />
        <PoeticTitle text="دقّة تُبقي الحياة تتحرك" duration={142} align="center" size={56} />
      </Sequence>

      <Sequence from={1565} durationInFrames={145}>
        {/* Top-cropped full-bleed DAL Motors showroom hiding embedded lower text */}
        <FilmShot
          src="dal-closer/assets/engineering/dal-motors-showroom.jpg"
          duration={145}
          scaleFrom={1.42}
          scaleTo={1.54}
          objectPosition="50% 6%"
          filter="contrast(1.12) brightness(0.68) saturate(0.84)"
          fadeIn={18}
          fadeOut={22}
        />
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(7,11,17,0.28) 0%, rgba(7,11,17,0.88) 76%, rgba(7,11,17,0.98) 100%)",
          }}
        />
        <PoeticTitle text="حركة تحمل المستقبل" sub="DAL MOTORS · THE POWER TO MOVE" duration={145} align="center" size={56} />
      </Sequence>

      {/* ACT 5 — CARE THAT MATTERS (1710–2100f / 00:57–01:10): serene glass light & human warmth */}
      <Sequence from={1710} durationInFrames={390}>
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 80% 70% at 32% 45%, #16445A 0%, #0C2233 48%, #070B11 100%)",
          }}
        />
        {/* Soft cinematic depth-of-field bokeh orbs (replaces lifeless SVG plus icon) */}
        <LightLeak duration={390} color="rgba(125,211,236,0.26)" peak={0.75} />
        <Sequence from={0} durationInFrames={205}>
          <PoeticTitle text="الإنسان… أوّلاً" sub="DAL MEDICAL" duration={205} align="center" size={72} color={PALETTE.ivory} />
        </Sequence>
        <Sequence from={190} durationInFrames={200}>
          <PoeticTitle
            text="ثقةٌ ورعايةٌ تصل حيث تُحتَاج"
            sub="CARE THAT MATTERS"
            duration={200}
            align="center"
            size={54}
            color={PALETTE.teal}
          />
        </Sequence>
      </Sequence>

      {/* ACT 6 — CLOSER THAN YOU THINK: RAPID MEMORY MONTAGE (2100–2460f / 01:10–01:22) */}
      <Sequence from={2100} durationInFrames={56}>
        <FilmShot
          src="dal-closer/assets/environments/nile-sunrise.jpg"
          duration={56}
          scaleFrom={1.12}
          scaleTo={1.24}
          fadeIn={10}
          fadeOut={12}
        />
      </Sequence>
      <Sequence from={2148} durationInFrames={56}>
        <FilmShot
          src="dal-closer/assets/food/flour-banner.jpg"
          duration={56}
          scaleFrom={1.68}
          scaleTo={1.82}
          fadeIn={10}
          fadeOut={12}
        />
      </Sequence>
      <Sequence from={2196} durationInFrames={56}>
        <FilmShot
          src="dal-closer/assets/agriculture/sudan-sorghum-farmer.jpg"
          duration={56}
          scaleFrom={1.2}
          scaleTo={1.34}
          objectPosition="50% 24%"
          fadeIn={10}
          fadeOut={12}
        />
      </Sequence>
      <Sequence from={2244} durationInFrames={56}>
        <FilmShot
          src="dal-closer/assets/engineering/sutrac-training.jpg"
          duration={56}
          scaleFrom={1.32}
          scaleTo={1.46}
          objectPosition="52% 30%"
          fadeIn={10}
          fadeOut={12}
        />
      </Sequence>
      <Sequence from={2292} durationInFrames={168}>
        <FilmShot
          src="dal-closer/assets/environments/khartoum-bridge.jpg"
          duration={168}
          scaleFrom={1.06}
          scaleTo={1.16}
          filter="grayscale(0.35) contrast(1.1) brightness(0.68) sepia(0.18)"
          fadeIn={16}
          fadeOut={28}
        />
        <AbsoluteFill style={{ background: "rgba(7,11,17,0.4)" }} />
        <PoeticTitle
          text="منذ عام 1951… خيوطٌ تنسج حياةً واحدة"
          sub="ARCHIVAL KHARTOUM · CLOSER THAN YOU THINK"
          duration={168}
          align="center"
          size={52}
        />
      </Sequence>

      <Sequence from={2436} durationInFrames={36}>
        <LightLeak duration={36} color="rgba(255,255,255,0.85)" peak={0.95} />
      </Sequence>

      {/* ACT 7 — SEAMLESS IVORY BRAND SIGNATURE (2460–2700f / 01:22–01:30) */}
      <Sequence from={2460} durationInFrames={240}>
        <BrandReveal />
      </Sequence>

      {/* Unified Cinema Framing (2.39:1 Letterbox + Film Grain + Vignette) */}
      <CinemaFrame />
    </AbsoluteFill>
  );
};
