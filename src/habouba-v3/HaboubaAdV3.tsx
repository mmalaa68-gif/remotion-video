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
import { COFFEE, coffeeTextGradient } from "./palette";
import { CoffeeBeansCanvas } from "./CoffeeBeansCanvas";
import { CremaFluidCanvas, SteamShaderCanvas } from "./CoffeeShadersCanvas";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["600", "700", "900"],
  subsets: ["arabic", "latin"],
});
const { fontFamily: amiri } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

const Envelope: React.FC<{ dur: number; fadeIn?: number; fadeOut?: number; children: React.ReactNode }> = ({
  dur,
  fadeIn = 10,
  fadeOut = 10,
  children,
}) => {
  const frame = useCurrentFrame();
  const inO = interpolate(frame, [0, fadeIn], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const outO = interpolate(frame, [dur - fadeOut, dur], [1, 0], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
  });
  return <AbsoluteFill style={{ opacity: Math.min(inO, outO) }}>{children}</AbsoluteFill>;
};

// Scene 1: Procedural GLSL liquid crema swirl + 3D roasted Arabica beans (ZERO text)
const Scene1BeanVortex: React.FC = () => (
  <Envelope dur={114} fadeIn={8} fadeOut={12}>
    <AbsoluteFill style={{ background: COFFEE.espresso }}>
      <CremaFluidCanvas opacity={0.96} />
      <CoffeeBeansCanvas layer="hero" count={34} seed={42} />
      <SteamShaderCanvas intensity={0.34} />
    </AbsoluteFill>
  </Envelope>
);

// Scene 2: 3D Sandwich around real hero product cutout
const Scene2Hero3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 111], [1.14, 1.02], {
    easing: Easing.out(Easing.cubic),
  });
  const wordIn = spring({ frame: frame - 24, fps, config: { damping: 18, stiffness: 82 } });
  return (
    <Envelope dur={111} fadeIn={12} fadeOut={12}>
      <AbsoluteFill style={{ background: COFFEE.darkRoast, overflow: "hidden" }}>
        <CremaFluidCanvas opacity={0.48} />
        <CoffeeBeansCanvas layer="back" count={22} seed={19} opacity={0.85} />
        {/* Real Habouba Roastery packaging hero cutout (100% preserved logo & text) */}
        <Img
          src={staticFile("bin-habouba/hero_cutout.png")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "contrast(1.06) saturate(1.1) drop-shadow(0 30px 70px rgba(15,6,2,0.85))",
          }}
        />
        <SteamShaderCanvas intensity={0.42} />
        <CoffeeBeansCanvas layer="front" count={10} seed={77} opacity={0.95} />
        <div
          style={{
            position: "absolute",
            bottom: 245,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: wordIn,
            transform: `translateY(${(1 - wordIn) * 24}px)`,
            direction: "rtl",
          }}
        >
          <span
            style={{
              ...coffeeTextGradient,
              fontFamily: amiri,
              fontSize: 64,
              fontWeight: 700,
              filter: "drop-shadow(0 10px 26px rgba(18,7,2,0.92))",
            }}
          >
            بن حبوبة
          </span>
        </div>
      </AbsoluteFill>
    </Envelope>
  );
};

// Scene 3: Live footage clip_01 full-bleed with subtle GLSL steam
const Scene3LiveCraft: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 96], [1.02, 1.1], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <Envelope dur={96} fadeIn={12} fadeOut={12}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <OffthreadVideo
          src={staticFile("bin-habouba/clip_01_norm.mp4")}
          playbackRate={0.9}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "contrast(1.08) saturate(1.12) sepia(0.06)",
          }}
        />
        <SteamShaderCanvas intensity={0.32} />
      </AbsoluteFill>
    </Envelope>
  );
};

// Scene 4: Full-bleed wa_02 + foreground 3D beans drift
const Scene4RoastProduct: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 102], [1.04, 1.16], {
    easing: Easing.out(Easing.cubic),
  });
  const textO = interpolate(frame, [14, 34], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Envelope dur={102} fadeIn={12} fadeOut={12}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_02.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: "contrast(1.08) saturate(1.14)",
          }}
        />
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, transparent 58%, rgba(26,13,7,0.78) 100%)",
          }}
        />
        <CoffeeBeansCanvas layer="front" count={8} seed={305} opacity={0.85} />
        <div
          style={{
            position: "absolute",
            bottom: 255,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: textO,
            direction: "rtl",
          }}
        >
          <span
            style={{
              ...coffeeTextGradient,
              fontFamily: amiri,
              fontSize: 62,
              fontWeight: 700,
              filter: "drop-shadow(0 8px 24px rgba(18,7,2,0.9))",
            }}
          >
            تحميص متقن
          </span>
        </div>
      </AbsoluteFill>
    </Envelope>
  );
};

// Scene 5: Crema-bridged dual full-bleed wa_03 -> wa_04 with continuous GLSL steam
const Scene5AromaCup: React.FC = () => {
  const frame = useCurrentFrame();
  const mix = interpolate(frame, [38, 60], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s1 = interpolate(frame, [0, 62], [1.05, 1.14], { easing: Easing.out(Easing.cubic) });
  const s2 = interpolate(frame, [38, 102], [1.14, 1.03], { easing: Easing.out(Easing.cubic) });
  const textO = interpolate(frame, [44, 66], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Envelope dur={102} fadeIn={12} fadeOut={12}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_03.jpg")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 1 - mix,
            transform: `scale(${s1})`,
          }}
        />
        <Img
          src={staticFile("bin-habouba/wa_04.jpg")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: mix,
            transform: `scale(${s2})`,
          }}
        />
        <SteamShaderCanvas intensity={0.54} />
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, transparent 60%, rgba(26,13,7,0.75) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 255,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: textO,
            direction: "rtl",
          }}
        >
          <span
            style={{
              ...coffeeTextGradient,
              fontFamily: amiri,
              fontSize: 60,
              fontWeight: 700,
              filter: "drop-shadow(0 8px 24px rgba(18,7,2,0.9))",
            }}
          >
            عبق يسبق الكلام
          </span>
        </div>
      </AbsoluteFill>
    </Envelope>
  );
};

// Scene 6: Full-bleed architectural pan inside the roastery (wa_01_sq.jpg)
const Scene6Roastery: React.FC = () => {
  const frame = useCurrentFrame();
  const panX = interpolate(frame, [0, 102], [-100, 100], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <Envelope dur={102} fadeIn={12} fadeOut={12}>
      <AbsoluteFill style={{ background: COFFEE.espresso, overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_01_sq.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(1.25) translateX(${panX}px)`,
            filter: "contrast(1.06) saturate(1.1) sepia(0.05)",
          }}
        />
        <CoffeeBeansCanvas layer="front" count={6} seed={512} opacity={0.55} />
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 45%, transparent 32%, rgba(26,13,7,0.58) 100%)",
          }}
        />
      </AbsoluteFill>
    </Envelope>
  );
};

// Scene 7: Location footage clip_02 + 3D beans periphery + coffee-gradient signature
const Scene7FinaleLocation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 162], [1.0, 1.09], {
    easing: Easing.out(Easing.cubic),
  });
  const reveal = spring({ frame: frame - 12, fps, config: { damping: 16, stiffness: 86 } });
  const ruleW = interpolate(frame, [10, 48], [0, 340], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Envelope dur={162} fadeIn={12} fadeOut={18}>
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
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(26,13,7,0.22) 0%, transparent 36%, rgba(34,15,7,0.88) 78%, rgba(22,10,5,0.97) 100%)",
          }}
        />
        <CoffeeBeansCanvas layer="front" count={8} seed={909} opacity={0.78} />
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            bottom: 240,
            textAlign: "center",
            direction: "rtl",
            transform: `translateY(${(1 - reveal) * 32}px)`,
            opacity: reveal,
          }}
        >
          <div
            style={{
              ...coffeeTextGradient,
              fontFamily: cairo,
              fontSize: 78,
              fontWeight: 900,
              lineHeight: 1.12,
              filter: "drop-shadow(0 12px 32px rgba(14,6,2,0.92))",
            }}
          >
            محمصة بن حبوبة
          </div>
          <div
            style={{
              fontFamily: cairo,
              fontSize: 25,
              fontWeight: 700,
              color: COFFEE.copper,
              letterSpacing: 7,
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
              background: `linear-gradient(90deg, transparent, ${COFFEE.caramel}, ${COFFEE.cream}, ${COFFEE.caramel}, transparent)`,
              margin: "20px auto",
            }}
          />
          <div
            style={{
              fontFamily: cairo,
              fontSize: 38,
              fontWeight: 700,
              color: COFFEE.cream,
              textShadow: "0 8px 22px rgba(14,6,2,0.92)",
            }}
          >
            شرق محطة وقود ماثيو – شمبات
          </div>
        </div>
      </AbsoluteFill>
    </Envelope>
  );
};

export const HaboubaAdV3: React.FC = () => (
  <AbsoluteFill style={{ background: COFFEE.espresso }}>
    <Audio src={staticFile("bin-habouba/soundtrack_v2.mp3")} volume={0.96} />

    <Sequence from={0} durationInFrames={114}>
      <Scene1BeanVortex />
    </Sequence>
    <Sequence from={105} durationInFrames={111}>
      <Scene2Hero3D />
    </Sequence>
    <Sequence from={204} durationInFrames={96}>
      <Scene3LiveCraft />
    </Sequence>
    <Sequence from={288} durationInFrames={102}>
      <Scene4RoastProduct />
    </Sequence>
    <Sequence from={378} durationInFrames={102}>
      <Scene5AromaCup />
    </Sequence>
    <Sequence from={468} durationInFrames={102}>
      <Scene6Roastery />
    </Sequence>
    <Sequence from={558} durationInFrames={162}>
      <Scene7FinaleLocation />
    </Sequence>
  </AbsoluteFill>
);
