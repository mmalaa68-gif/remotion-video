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
  AutofocusHunt,
  BlurInArabicTitle,
  FilmFinishingStack,
  IrisReveal,
  PressLiftEnter,
  TiltShiftFocusBand,
} from "./motionPrimitives";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["400", "600", "700", "800", "900"],
  subsets: ["arabic", "latin"],
});
const { fontFamily: amiri } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

export const OPUS_DURATION = 678; // 22.6s @ 30fps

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

// 1) AUTOFOCUS-HUNT OPENING — pure hero product (0.0s - 2.6s)
const Shot1AutofocusHero: React.FC = () => {
  const frame = useCurrentFrame();
  const barH = interpolate(frame, [0, 22], [300, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const sheenX = interpolate(frame, [18, 66], [-700, 1300], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: C.espresso, overflow: "hidden" }}>
      <AutofocusHunt dur={78} baseScale={1.03}>
        <Img
          src={staticFile("bin-habouba/hero.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(1.03) contrast(1.08) saturate(1.12)",
          }}
        />
      </AutofocusHunt>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.2, pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: -200,
            left: sheenX,
            width: 340,
            height: 2400,
            transform: "rotate(20deg)",
            background: "linear-gradient(90deg, transparent, rgba(255,214,148,0.8), transparent)",
            filter: "blur(34px)",
          }}
        />
      </AbsoluteFill>
      <FilmFinishingStack intensity={0.2} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: barH, background: C.espresso }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: barH, background: C.espresso }} />
    </AbsoluteFill>
  );
};

// 2) PRESS-LIFT LIVE FOOTAGE — clip_01 + blur-in 78px line (2.6s - 4.7s)
const Shot2LivePressLift: React.FC = () => (
  <AbsoluteFill style={{ background: C.espresso }}>
    <PressLiftEnter>
      <OffthreadVideo
        src={staticFile("bin-habouba/clip_01_norm.mp4")}
        playbackRate={1.15}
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
      dur={63}
      delay={5}
      shadow={strongShadow}
    />
  </AbsoluteFill>
);

// 3) HORIZONTAL WIPE PUNCH — wa_02 pure appetite (4.7s - 6.2s)
const Shot3PunchA: React.FC = () => {
  const frame = useCurrentFrame();
  const clipRight = interpolate(frame, [0, 12], [100, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, 45], [1.05, 1.15], {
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
      <FilmFinishingStack intensity={0.16} />
    </AbsoluteFill>
  );
};

// 4) PRESS-LIFT MATCH-CUT — wa_03 + blur-in 76px line (6.2s - 7.8s)
const Shot4PunchB: React.FC = () => {
  const frame = useCurrentFrame();
  const tx = interpolate(frame, [0, 48], [-16, 16], {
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
        dur={48}
        delay={5}
        shadow={strongShadow}
      />
    </AbsoluteFill>
  );
};

// 5) IRIS APERTURE REVEAL — wa_04 cup + real GLSL steam + 84px line (7.8s - 11.4s)
const Shot5CupIris: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 108], [1.03, 1.11], {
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
        <CupSteamCanvas centerX={0.5} baseY={0.33} spread={0.13} intensity={0.8} />
        <FilmFinishingStack intensity={0.22} />
      </IrisReveal>
      <BlurInArabicTitle
        text="دفءٌ يسكن كل فنجان"
        size={84}
        fontFamily={amiri}
        color={C.latte}
        align="center"
        top={195}
        dur={108}
        delay={12}
        shadow={strongShadow}
      />
    </AbsoluteFill>
  );
};

// 6) TILT-SHIFT INTERIOR GLIDE — wa_01_sq + 74px line (11.4s - 14.0s)
const Shot6RoasteryTiltShift: React.FC = () => {
  const frame = useCurrentFrame();
  const clipLeft = interpolate(frame, [0, 14], [100, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, 78], [-80, 80], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${clipLeft}%)`, background: C.roast }}>
      <TiltShiftFocusBand dur={78}>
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
        dur={78}
        delay={8}
        shadow={strongShadow}
      />
    </AbsoluteFill>
  );
};

// 7) LOCATION FOOTAGE — clip_02 + BOLD 56px address (14.0s - 17.6s)
const Shot7LocationClear: React.FC = () => {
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

// 8) SIGNATURE END-CARD — Press-lift lockup + spaced phone numbers (17.6s - 22.6s)
const Shot8SignatureEndCard: React.FC = () => {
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

export const HaboubaOpus: React.FC = () => (
  <AbsoluteFill style={{ background: C.espresso }}>
    <Audio src={staticFile("bin-habouba/soundtrack_premium.mp3")} volume={0.96} />

    <Sequence from={0} durationInFrames={78}>
      <Shot1AutofocusHero />
    </Sequence>
    <Sequence from={78} durationInFrames={63}>
      <Shot2LivePressLift />
    </Sequence>
    <Sequence from={141} durationInFrames={45}>
      <Shot3PunchA />
    </Sequence>
    <Sequence from={186} durationInFrames={48}>
      <Shot4PunchB />
    </Sequence>
    <Sequence from={234} durationInFrames={108}>
      <Shot5CupIris />
    </Sequence>
    <Sequence from={342} durationInFrames={78}>
      <Shot6RoasteryTiltShift />
    </Sequence>
    <Sequence from={420} durationInFrames={108}>
      <Shot7LocationClear />
    </Sequence>
    <Sequence from={528} durationInFrames={150}>
      <Shot8SignatureEndCard />
    </Sequence>
  </AbsoluteFill>
);
