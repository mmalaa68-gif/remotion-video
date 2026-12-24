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

const DiamondDivider: React.FC<{ progress: number; width?: number }> = ({
  progress,
  width = 280,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      width: width * progress,
      margin: "16px auto",
      overflow: "hidden",
      opacity: progress,
    }}
  >
    <div style={{ flex: 1, height: 1.5, background: `linear-gradient(90deg, transparent, ${COFFEE.caramel})` }} />
    <svg width={44} height={14} viewBox="0 0 44 14" style={{ flexShrink: 0 }}>
      <polygon points="7,2 12,7 7,12 2,7" fill="none" stroke={COFFEE.copper} strokeWidth={1.3} />
      <polygon points="22,1 28,7 22,13 16,7" fill={COFFEE.cream} />
      <polygon points="37,2 42,7 37,12 32,7" fill="none" stroke={COFFEE.copper} strokeWidth={1.3} />
    </svg>
    <div style={{ flex: 1, height: 1.5, background: `linear-gradient(90deg, ${COFFEE.caramel}, transparent)` }} />
  </div>
);

interface CaptionProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  titleSize: number;
  subSize: number;
  eyebrowSize?: number;
  isBrand?: boolean;
  eyebrowLtr?: boolean;
  delay?: number;
  bottom?: number;
}

const SceneCaption: React.FC<CaptionProps> = ({
  eyebrow,
  title,
  subtitle,
  titleSize,
  subSize,
  eyebrowSize = 21,
  isBrand = false,
  eyebrowLtr = false,
  delay = 10,
  bottom = 238,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 88 } });
  const lineW = interpolate(frame, [delay, delay + 26], [0, 110], {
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
        bottom,
        textAlign: "center",
        direction: "rtl",
        opacity: p,
        transform: `translateY(${(1 - p) * 24}px)`,
      }}
    >
      {eyebrow && (
        <div
          style={{
            fontFamily: cairo,
            fontSize: eyebrowSize,
            fontWeight: 700,
            color: COFFEE.copper,
            letterSpacing: eyebrowLtr ? 5 : 1,
            marginBottom: 8,
            direction: eyebrowLtr ? "ltr" : "rtl",
            unicodeBidi: "isolate",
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
          fontSize: titleSize,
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
          height: 1.6,
          margin: "12px auto",
          background: `linear-gradient(90deg, transparent, ${COFFEE.caramel}, ${COFFEE.cream}, ${COFFEE.caramel}, transparent)`,
        }}
      />
      <div
        style={{
          fontFamily: cairo,
          fontSize: subSize,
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

const BottomScrim: React.FC<{ strength?: number }> = ({ strength = 0.86 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(26,13,7,0.16) 0%, transparent 32%, transparent 56%, rgba(26,13,7,${strength}) 88%, rgba(20,9,4,0.95) 100%)`,
      pointerEvents: "none",
    }}
  />
);

// 1) HERO OPENING — 64px / 24px / 30px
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
        <BottomScrim strength={0.85} />
        <SceneCaption
          eyebrow="HABOUBA ROASTERY"
          eyebrowLtr
          eyebrowSize={24}
          title="محمصة بن حبوبة"
          titleSize={64}
          subtitle="عبق البن السوداني الأصيل"
          subSize={30}
          isBrand
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 2) LIVE FOOTAGE clip_01 — lighter 44px / 20px / 24px so footage breathes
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
        <BottomScrim strength={0.8} />
        <SceneCaption
          eyebrow="تحضير طازج"
          eyebrowSize={20}
          title="تحميص يومي بعناية"
          titleSize={44}
          subtitle="من الحبة الأولى حتى الكوب"
          subSize={24}
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 3) PACKAGING wa_02 — balanced 50px / 21px / 27px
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
          eyebrowSize={21}
          title="تغليف يحفظ النكهة"
          titleSize={50}
          subtitle="جودة تصلك بطراوتها وعبقها"
          subSize={27}
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 4) PRODUCT DETAIL wa_03 — balanced 50px / 21px / 27px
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
          eyebrowSize={21}
          title="اختيار يبدأ من الرائحة"
          titleSize={50}
          subtitle="مذاق غني ومتوازن في كل تحضير"
          subSize={27}
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 5) CUP MOMENT wa_04 — poetic 56px / 21px / 28px + rich rising GLSL steam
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
        <CupSteamCanvas centerX={0.5} baseY={0.33} spread={0.13} intensity={0.78} />
        <BottomScrim strength={0.82} />
        <SceneCaption
          eyebrow="دفء الفنجان"
          eyebrowSize={21}
          title="لحظة قهوتك"
          titleSize={56}
          subtitle="رغوة دافئة وبخار يشبع الحواس"
          subSize={28}
          delay={12}
          bottom={245}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 6) ROASTERY INTERIOR wa_01_sq — calm 48px / 20px / 26px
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
          eyebrowSize={20}
          title="أصالة المكان"
          titleSize={48}
          subtitle="تفاصيل سودانية وضيافة دافئة"
          subSize={26}
          delay={12}
        />
      </AbsoluteFill>
    </FadeScene>
  );
};

// 7) LOCATION CLIP clip_02 + Final Signature, 3-Diamond Divider & Confirmed Phones
const Scene7LocationFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 153], [1.0, 1.08], {
    easing: Easing.out(Easing.cubic),
  });
  const p = spring({ frame: frame - 10, fps, config: { damping: 18, stiffness: 86 } });
  const divP = interpolate(frame, [10, 44], [0, 1], {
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
            filter: "contrast(1.06) saturate(1.08) brightness(0.9)",
          }}
        />
        <BottomScrim strength={0.94} />
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            bottom: 228,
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
              fontSize: 66,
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
              fontSize: 22,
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
          <DiamondDivider progress={divP} width={300} />
          <div
            style={{
              fontFamily: cairo,
              fontSize: 33,
              fontWeight: 700,
              color: COFFEE.latte,
              textShadow: "0 6px 20px rgba(12,5,2,0.95)",
              marginBottom: 14,
            }}
          >
            شرق محطة وقود ماثيو – شمبات
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
              direction: "ltr",
              unicodeBidi: "isolate",
              fontFamily: cairo,
              fontSize: 28,
              fontWeight: 700,
              color: COFFEE.cream,
              letterSpacing: 1.5,
              textShadow: "0 4px 16px rgba(12,5,2,0.92)",
            }}
          >
            <span>0908655102</span>
            <span style={{ color: COFFEE.caramel, opacity: 0.9 }}>•</span>
            <span>0111281293</span>
          </div>
        </div>
      </AbsoluteFill>
    </FadeScene>
  );
};

export const HaboubaAdV4: React.FC = () => (
  <AbsoluteFill style={{ background: COFFEE.espresso }}>
    <Audio src={staticFile("bin-habouba/soundtrack_v4.mp3")} volume={0.96} />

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
