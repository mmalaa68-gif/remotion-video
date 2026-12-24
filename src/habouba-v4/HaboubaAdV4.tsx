import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import { COFFEE, textGradient } from "./tokens";
import { CupSteamCanvas } from "./CupSteamCanvas";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["400", "600", "700", "900"],
  subsets: ["arabic", "latin"],
});
const { fontFamily: amiri } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

// Smooth crossfade envelope
const FadeScene: React.FC<{ dur: number; fadeIn?: number; fadeOut?: number; children: React.ReactNode }> = ({
  dur,
  fadeIn = 18,
  fadeOut = 18,
  children,
}) => {
  const frame = useCurrentFrame();
  const inO = interpolate(frame, [0, fadeIn], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const outO = interpolate(frame, [dur - fadeOut, dur], [1, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
  });
  return <AbsoluteFill style={{ opacity: Math.min(inO, outO) }}>{children}</AbsoluteFill>;
};

// Balanced editorial bottom caption (consistent across all scenes)
const SceneCaption: React.FC<{
  eyebrow?: string;
  title: string;
  subtitle: string;
  isBrand?: boolean;
  delay?: number;
}> = ({ eyebrow, title, subtitle, isBrand = false, delay = 10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 88 } });
  const lineW = interpolate(frame, [delay, delay + 26], [0, 120], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        bottom: 235,
        textAlign: "center",
        direction: "rtl",
        opacity: p,
        transform: `translateY(${(1 - p) * 26}px)`,
      }}
    >
      {eyebrow && (
        <div
          style={{
            fontFamily: cairo,
            fontSize: 22,
            fontWeight: 700,
            color: COFFEE.copper,
            letterSpacing: 1,
            marginBottom: 8,
            textShadow: "0 4px 14px rgba(14,6,2,0.85)",
          }}
        >
          {eyebrow}
        </div>
      )}
      <div
        style={{
          ...textGradient,
          fontFamily: isBrand ? cairo : amiri,
          fontSize: isBrand ? 60 : 54,
          fontWeight: isBrand ? 900 : 700,
          lineHeight: 1.2,
          filter: "drop-shadow(0 8px 24px rgba(12,5,2,0.92))",
        }}
      >
        {title}
      </div>
      <div
        style={{
          width: lineW,
          height: 1.8,
          margin: "12px auto",
          background: `linear-gradient(90deg, transparent, ${COFFEE.caramel}, ${COFFEE.cream}, ${COFFEE.caramel}, transparent)`,
        }}
      />
      <div
        style={{
          fontFamily: cairo,
          fontSize: 28,
          fontWeight: 600,
          color: COFFEE.cream,
          opacity: 0.94,
          lineHeight: 1.4,
          textShadow: "0 5px 18px rgba(12,5,2,0.92)",
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};

// Soft bottom scrim only (preserves natural product colors above)
const BottomScrim: React.FC<{ strength?: number }> = ({ strength = 0.86 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(26,13,7,0.18) 0%, transparent 32%, transparent 56%, rgba(26,13,7,${strength}) 88%, rgba(20,9,4,0.95) 100%)`,
      pointerEvents: "none",
    }}
  />
);

// 1) HERO OPENING — Real product photo full-bleed + gentle cup steam (0.0s - 3.8s)
const Scene1Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 120], [1.09, 1.01], {
    easing: Easing.out(Easing.cubic),
  });
  return (
    <FadeScene dur={120} fadeIn={14} fadeOut={18}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/hero.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: "contrast(1.06) saturate(1.08)",
          }}
        />
        <CupSteamCanvas centerX={0.5} baseY={0.34} spread={0.14} intensity={0.48} />
        <BottomScrim strength={0.84} />
        <SceneCaption
          eyebrow="HABOUBA ROASTERY"
          title="محمصة بن حبوبة"
          subtitle="عبق البن السوداني الأصيل"
          isBrand
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 2) LIVE FOOTAGE clip_01 — Real motion + subtle steam (3.4s - 6.9s)
const Scene2LiveMotion: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 108], [1.01, 1.07], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <FadeScene dur={108}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <OffthreadVideo
          src={staticFile("bin-habouba/clip_01_norm.mp4")}
          playbackRate={0.85}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: "contrast(1.06) saturate(1.1) sepia(0.04)",
          }}
        />
        <CupSteamCanvas centerX={0.5} baseY={0.38} spread={0.16} intensity={0.42} />
        <BottomScrim strength={0.82} />
        <SceneCaption
          eyebrow="تحضير طازج"
          title="تحميص يومي بعناية"
          subtitle="من الحبة الأولى حتى الكوب"
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 3) PACKAGING wa_02 — Full-bleed crisp reveal (6.5s - 9.9s)
const Scene3PackagingA: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 108], [1.03, 1.1], {
    easing: Easing.out(Easing.cubic),
  });
  const ty = interpolate(frame, [0, 108], [14, -14], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <FadeScene dur={108}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_02.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale}) translateY(${ty}px)`,
            filter: "contrast(1.06) saturate(1.1)",
          }}
        />
        <BottomScrim strength={0.84} />
        <SceneCaption
          eyebrow="جودة التغليف"
          title="تغليف يحفظ النكهة"
          subtitle="جودة تصلك بطراوتها وعبقها"
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 4) PRODUCT DETAIL wa_03 — Horizontal drift (9.5s - 12.9s)
const Scene4PackagingB: React.FC = () => {
  const frame = useCurrentFrame();
  const tx = interpolate(frame, [0, 108], [-18, 18], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <FadeScene dur={108}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_03.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(1.08) translateX(${tx}px)`,
            filter: "contrast(1.07) saturate(1.1)",
          }}
        />
        <BottomScrim strength={0.84} />
        <SceneCaption
          eyebrow="مذاق متوازن"
          title="اختيار يبدأ من الرائحة"
          subtitle="مذاق غني ومتوازن في كل تحضير"
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 5) CUP MOMENT wa_04 — Dedicated rich rising GLSL steam directly from cup (12.5s - 16.3s)
const Scene5CupSteam: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 120], [1.08, 1.02], {
    easing: Easing.out(Easing.cubic),
  });
  return (
    <FadeScene dur={120}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_04.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: "contrast(1.07) saturate(1.12)",
          }}
        />
        {/* Realistic rising coffee steam anchored above the cup center */}
        <CupSteamCanvas centerX={0.5} baseY={0.33} spread={0.13} intensity={0.78} />
        <BottomScrim strength={0.82} />
        <SceneCaption
          eyebrow="دفء الفنجان"
          title="لحظة قهوتك"
          subtitle="رغوة دافئة وبخار يشبع الحواس"
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 6) ROASTERY INTERIOR wa_01_sq — Smooth architectural pan (15.9s - 19.3s)
const Scene6Shop: React.FC = () => {
  const frame = useCurrentFrame();
  const panX = interpolate(frame, [0, 108], [-78, 78], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <FadeScene dur={108}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_01_sq.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(1.22) translateX(${panX}px)`,
            filter: "contrast(1.06) saturate(1.1)",
          }}
        />
        <BottomScrim strength={0.86} />
        <SceneCaption
          eyebrow="زورونا"
          title="أصالة المكان"
          subtitle="تفاصيل سودانية وضيافة دافئة"
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 7) LOCATION CLIP clip_02 + Balanced Finale Signature (18.9s - 24.0s)
const Scene7LocationFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 153], [1.0, 1.08], {
    easing: Easing.out(Easing.cubic),
  });
  const p = spring({ frame: frame - 10, fps, config: { damping: 18, stiffness: 86 } });
  const ruleW = interpolate(frame, [10, 44], [0, 260], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <FadeScene dur={153} fadeIn={18} fadeOut={20}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <OffthreadVideo
          src={staticFile("bin-habouba/clip_02_norm.mp4")}
          playbackRate={0.34}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "contrast(1.06) saturate(1.08) brightness(0.92)",
          }}
        />
        <BottomScrim strength={0.92} />
        <div
          style={{
            position: "absolute",
            left: 64,
            right: 64,
            bottom: 235,
            textAlign: "center",
            direction: "rtl",
            opacity: p,
            transform: `translateY(${(1 - p) * 28}px)`,
          }}
        >
          <div
            style={{
              ...textGradient,
              fontFamily: cairo,
              fontSize: 60,
              fontWeight: 900,
              lineHeight: 1.15,
              filter: "drop-shadow(0 10px 26px rgba(12,5,2,0.92))",
            }}
          >
            محمصة بن حبوبة
          </div>
          <div
            style={{
              fontFamily: cairo,
              fontSize: 21,
              fontWeight: 700,
              color: COFFEE.copper,
              letterSpacing: 6,
              marginTop: 6,
              direction: "ltr",
              unicodeBidi: "isolate",
            }}
          >
            HABOUBA ROASTERY
          </div>
          <div
            style={{
              width: ruleW,
              height: 2,
              margin: "16px auto",
              background: `linear-gradient(90deg, transparent, ${COFFEE.caramel}, ${COFFEE.cream}, ${COFFEE.caramel}, transparent)`,
            }}
          />
          <div
            style={{
              fontFamily: cairo,
              fontSize: 32,
              fontWeight: 700,
              color: COFFEE.latte,
              textShadow: "0 6px 20px rgba(12,5,2,0.95)",
            }}
          >
            شرق محطة وقود ماثيو – شمبات
          </div>
        </div>
      </AbsoluteFill>
    </FadeScene>
  );
};

export const HaboubaAdV4: React.FC = () => (
  <AbsoluteFill style={{ background: COFFEE.espresso }}>
    <Audio src={staticFile("bin-habouba/soundtrack_v2.mp3")} volume={0.95} />

    <Sequence from={0} durationInFrames={120}>
      <Scene1Hero />
    </Sequence>
    <Sequence from={102} durationInFrames={108}>
      <Scene2LiveMotion />
    </Sequence>
    <Sequence from={192} durationInFrames={108}>
      <Scene3PackagingA />
    </Sequence>
    <Sequence from={282} durationInFrames={108}>
      <Scene4PackagingB />
    </Sequence>
    <Sequence from={372} durationInFrames={120}>
      <Scene5CupSteam />
    </Sequence>
    <Sequence from={474} durationInFrames={108}>
      <Scene6Shop />
    </Sequence>
    <Sequence from={567} durationInFrames={153}>
      <Scene7LocationFinale />
    </Sequence>
  </AbsoluteFill>
);
