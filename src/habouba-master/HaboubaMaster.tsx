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
import { CupSteamCanvas } from "../habouba-v4/CupSteamCanvas";
import {
  BlurInArabicTitle,
  FilmFinishingStack,
  IrisReveal,
  PressLiftEnter,
  TiltShiftFocusBand,
} from "../habouba-opus/motionPrimitives";
import { TheatreHeroIntro } from "./TheatreHeroIntro";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["arabic", "latin"],
});
const { fontFamily: amiri } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

export const MASTER_DURATION = 750; // 25.0s @ 30fps

const C = {
  espresso: "#180C06",
  roast: "#2A140A",
  caramel: "#BC7131",
  copper: "#D4884E",
  cream: "#EED9BC",
  latte: "#F7EBDA",
};

const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg, #F7EBDA 0%, #E0AB72 58%, #B86B2B 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  color: C.cream,
};

const strongShadow = "0 6px 26px rgba(10,4,1,0.95), 0 2px 10px rgba(0,0,0,0.9)";

// 2) Press-Lift live craft (4.2s - 6.4s)
const Shot2LiveCraft: React.FC = () => (
  <AbsoluteFill style={{ background: C.espresso }}>
    <PressLiftEnter>
      <OffthreadVideo
        src={staticFile("bin-habouba/clip_01_norm.mp4")}
        playbackRate={1.1}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(1.03) contrast(1.09) saturate(1.12)",
        }}
      />
    </PressLiftEnter>
    <FilmFinishingStack intensity={0.14} />
    <BlurInArabicTitle
      text="رائحة تصنع صباحك"
      size={78}
      fontFamily={amiri}
      color={C.latte}
      align="right"
      top={185}
      dur={66}
      delay={5}
      shadow={strongShadow}
    />
  </AbsoluteFill>
);

// 3) Fast horizontal wipe punch — wa_02 (6.4s - 8.0s)
const Shot3PunchA: React.FC = () => {
  const frame = useCurrentFrame();
  const clipRight = interpolate(frame, [0, 12], [100, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, 48], [1.05, 1.14], {
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 ${clipRight}% 0 0)`, background: C.roast, overflow: "hidden" }}>
      <Img
        src={staticFile("bin-habouba/wa_02.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "brightness(1.03) contrast(1.09) saturate(1.14)",
        }}
      />
      <FilmFinishingStack intensity={0.15} />
    </AbsoluteFill>
  );
};

// 4) Press-Lift match-cut — wa_03 (8.0s - 9.8s)
const Shot4PunchB: React.FC = () => {
  const frame = useCurrentFrame();
  const tx = interpolate(frame, [0, 54], [-18, 18], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ background: C.roast }}>
      <PressLiftEnter>
        <Img
          src={staticFile("bin-habouba/wa_03.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(1.1) translateX(${tx}px)`,
            filter: "brightness(1.03) contrast(1.09) saturate(1.14)",
          }}
        />
      </PressLiftEnter>
      <FilmFinishingStack intensity={0.15} />
      <BlurInArabicTitle
        text="نكهة تبقى في الذاكرة"
        size={76}
        fontFamily={amiri}
        color={C.latte}
        align="center"
        bottom={255}
        dur={54}
        delay={5}
        shadow={strongShadow}
      />
    </AbsoluteFill>
  );
};

// 5) Iris reveal — wa_04 cup + GLSL steam (9.8s - 13.6s)
const Shot5CupIris: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 114], [1.03, 1.11], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ background: C.espresso }}>
      <IrisReveal duration={18} cx="50%" cy="54%">
        <Img
          src={staticFile("bin-habouba/wa_04.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: "brightness(1.02) contrast(1.08) saturate(1.14)",
          }}
        />
        <CupSteamCanvas centerX={0.5} baseY={0.33} spread={0.13} intensity={0.82} />
        <FilmFinishingStack intensity={0.22} />
      </IrisReveal>
      <BlurInArabicTitle
        text="دفءٌ يسكن كل فنجان"
        size={84}
        fontFamily={amiri}
        color={C.latte}
        align="center"
        top={195}
        dur={114}
        delay={12}
        shadow={strongShadow}
      />
    </AbsoluteFill>
  );
};

// 6) Tilt-shift interior glide — wa_01_sq (13.6s - 16.4s)
const Shot6Roastery: React.FC = () => {
  const frame = useCurrentFrame();
  const clipLeft = interpolate(frame, [0, 14], [100, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, 84], [-80, 80], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${clipLeft}%)`, background: C.roast }}>
      <TiltShiftFocusBand dur={84}>
        <Img
          src={staticFile("bin-habouba/wa_01_sq.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(1.22) translateX(${panX}px)`,
            filter: "brightness(1.02) contrast(1.07) saturate(1.1)",
          }}
        />
      </TiltShiftFocusBand>
      <FilmFinishingStack intensity={0.16} />
      <BlurInArabicTitle
        text="أصالة القهوة.. وحفاوة المكان"
        size={74}
        fontFamily={amiri}
        color={C.latte}
        align="center"
        bottom={250}
        dur={84}
        delay={8}
        shadow={strongShadow}
      />
    </AbsoluteFill>
  );
};

// 7) Dedicated location footage — clip_02 (16.4s - 20.0s)
const Shot7Location: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 108], [1.0, 1.07], {
    easing: Easing.out(Easing.cubic),
  });
  const p = spring({ frame: frame - 8, fps, config: { damping: 18, stiffness: 90 } });
  const inO = interpolate(frame, [0, 10], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: inO, background: C.espresso, overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile("bin-habouba/clip_02_norm.mp4")}
        playbackRate={0.36}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom})`,
          filter: "brightness(1.02) contrast(1.07) saturate(1.08)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, transparent 54%, rgba(24,12,6,0.74) 84%, rgba(24,12,6,0.92) 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          bottom: 240,
          textAlign: "center",
          direction: "rtl",
          opacity: p,
          transform: `translateY(${(1 - p) * 20}px)`,
        }}
      >
        <div
          style={{
            fontFamily: cairo,
            fontSize: 38,
            fontWeight: 700,
            color: C.copper,
            marginBottom: 10,
            textShadow: strongShadow,
          }}
        >
          زورونا الآن
        </div>
        <div
          style={{
            fontFamily: cairo,
            fontSize: 56,
            fontWeight: 900,
            lineHeight: 1.25,
            color: C.latte,
            textShadow: strongShadow,
          }}
        >
          شرق محطة وقود ماثيو – شمبات
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 8) Signature luxury end-card (20.0s - 25.0s)
const Shot8EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inO = interpolate(frame, [0, 16], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const outO = interpolate(frame, [132, 150], [1, 0], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
  });
  const titleP = spring({ frame: frame - 8, fps, config: { damping: 20, stiffness: 82 } });
  const ruleP = interpolate(frame, [14, 46], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const contactO = interpolate(frame, [24, 44], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(inO, outO),
        background: `radial-gradient(circle at 50% 44%, #3D1D0D 0%, ${C.roast} 42%, ${C.espresso} 100%)`,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 780,
          height: 780,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(212,136,78,0.22) 0%, transparent 66%)",
        }}
      />
      <div
        style={{
          textAlign: "center",
          direction: "rtl",
          padding: "0 36px",
          opacity: titleP,
          transform: `translateY(${(1 - titleP) * 26}px) scale(${0.95 + titleP * 0.05})`,
        }}
      >
        <svg width={96} height={24} viewBox="0 0 88 22" style={{ marginBottom: 24 }}>
          <polygon points="22,4 29,11 22,18 15,11" fill="none" stroke={C.copper} strokeWidth={1.6} />
          <polygon points="44,2 53,11 44,20 35,11" fill={C.cream} />
          <polygon points="66,4 73,11 66,18 59,11" fill="none" stroke={C.copper} strokeWidth={1.6} />
        </svg>
        <div
          style={{
            ...goldText,
            fontFamily: cairo,
            fontSize: 102,
            fontWeight: 900,
            lineHeight: 1.14,
            filter: "drop-shadow(0 14px 36px rgba(0,0,0,0.72))",
          }}
        >
          محمصة بن حبوبة
        </div>
        <div
          style={{
            fontFamily: cairo,
            fontSize: 32,
            fontWeight: 700,
            color: C.copper,
            letterSpacing: 8,
            marginTop: 12,
            direction: "ltr",
            unicodeBidi: "isolate",
          }}
        >
          HABOUBA ROASTERY
        </div>
        <div
          style={{
            width: 340 * ruleP,
            height: 2,
            margin: "32px auto",
            background: `linear-gradient(90deg, transparent, ${C.caramel}, ${C.latte}, ${C.caramel}, transparent)`,
          }}
        />
        <div style={{ opacity: contactO }}>
          <div
            style={{
              fontFamily: cairo,
              fontSize: 50,
              fontWeight: 800,
              color: C.latte,
              lineHeight: 1.3,
              marginBottom: 24,
              textShadow: strongShadow,
            }}
          >
            شرق محطة وقود ماثيو – شمبات
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              direction: "ltr",
              unicodeBidi: "isolate",
              fontFamily: cairo,
              fontSize: 48,
              fontWeight: 800,
              color: C.cream,
              letterSpacing: 2,
              textShadow: strongShadow,
            }}
          >
            <span>0908 655 102</span>
            <span>0111 281 293</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HaboubaMaster: React.FC = () => (
  <AbsoluteFill style={{ background: C.espresso }}>
    <Audio src={staticFile("bin-habouba/soundtrack_master.mp3")} volume={0.96} />

    <Sequence from={0} durationInFrames={126}>
      <TheatreHeroIntro />
    </Sequence>
    <Sequence from={126} durationInFrames={66}>
      <Shot2LiveCraft />
    </Sequence>
    <Sequence from={192} durationInFrames={48}>
      <Shot3PunchA />
    </Sequence>
    <Sequence from={240} durationInFrames={54}>
      <Shot4PunchB />
    </Sequence>
    <Sequence from={294} durationInFrames={114}>
      <Shot5CupIris />
    </Sequence>
    <Sequence from={408} durationInFrames={84}>
      <Shot6Roastery />
    </Sequence>
    <Sequence from={492} durationInFrames={108}>
      <Shot7Location />
    </Sequence>
    <Sequence from={600} durationInFrames={150}>
      <Shot8EndCard />
    </Sequence>
  </AbsoluteFill>
);
