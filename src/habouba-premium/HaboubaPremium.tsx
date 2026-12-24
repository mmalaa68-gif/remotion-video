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

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["400", "600", "700", "900"],
  subsets: ["arabic", "latin"],
});
const { fontFamily: amiri } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

export const PREMIUM_DURATION = 660; // 22.0s @ 30fps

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

// Off-axis refined editorial micro-label (NOT a giant bottom flyer block)
const MicroCue: React.FC<{
  text: string;
  align: "right" | "left";
  top?: number;
  bottom?: number;
  delay?: number;
  dur: number;
}> = ({ text, align, top, bottom, delay = 8, dur }) => {
  const frame = useCurrentFrame();
  const inO = interpolate(frame, [delay, delay + 16], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outO = interpolate(frame, [dur - 12, dur], [1, 0], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shift = interpolate(frame, [delay, delay + 18], [align === "right" ? 26 : -26, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        bottom,
        right: align === "right" ? 68 : undefined,
        left: align === "left" ? 68 : undefined,
        display: "flex",
        alignItems: "center",
        gap: 14,
        direction: "rtl",
        opacity: Math.min(inO, outO),
        transform: `translateX(${shift}px)`,
      }}
    >
      <div
        style={{
          width: 34,
          height: 1.5,
          background: C.copper,
          boxShadow: "0 2px 8px rgba(0,0,0,0.6)",
        }}
      />
      <span
        style={{
          fontFamily: amiri,
          fontSize: 42,
          fontWeight: 700,
          color: C.latte,
          textShadow: "0 6px 20px rgba(14,6,2,0.88)",
        }}
      >
        {text}
      </span>
    </div>
  );
};

// 1) CINEMA CURTAIN REVEAL — Pure hero product, ZERO text (0.0s - 2.6s)
const Shot1CurtainHero: React.FC = () => {
  const frame = useCurrentFrame();
  const barH = interpolate(frame, [0, 26], [360, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, 78], [1.18, 1.04], {
    easing: Easing.out(Easing.cubic),
  });
  const sheenX = interpolate(frame, [16, 68], [-700, 1300], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: C.espresso, overflow: "hidden" }}>
      <Img
        src={staticFile("bin-habouba/hero.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "brightness(1.03) contrast(1.08) saturate(1.12)",
        }}
      />
      {/* Delicate metallic foil sheen across packaging */}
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
      {/* Opening cinema matte curtains */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: barH, background: C.espresso }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: barH, background: C.espresso }} />
    </AbsoluteFill>
  );
};

// 2) HARD-CUT LIVE FOOTAGE — Energetic clip_01 with quiet off-axis cue (2.6s - 4.7s)
const Shot2LiveCut: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 63], [1.02, 1.08], {
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ background: C.espresso, overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile("bin-habouba/clip_01_norm.mp4")}
        playbackRate={1.15}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "brightness(1.04) contrast(1.09) saturate(1.12)",
        }}
      />
      <MicroCue text="تحميص طازج" align="right" top={190} dur={63} delay={6} />
    </AbsoluteFill>
  );
};

// 3) FAST HORIZONTAL WIPE PUNCH — wa_02 pure appetite, ZERO text (4.7s - 6.2s)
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
    <AbsoluteFill
      style={{
        clipPath: `inset(0 ${clipRight}% 0 0)`,
        overflow: "hidden",
        background: C.roast,
      }}
    >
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
    </AbsoluteFill>
  );
};

// 4) UPWARD PUSH MATCH-CUT — wa_03 with crisp off-axis label (6.2s - 7.8s)
const Shot4PunchB: React.FC = () => {
  const frame = useCurrentFrame();
  const slideY = interpolate(frame, [0, 12], [90, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const tx = interpolate(frame, [0, 48], [-16, 16], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill
      style={{
        transform: `translateY(${slideY}px)`,
        overflow: "hidden",
        background: C.roast,
      }}
    >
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
      <MicroCue text="تغليف يحفظ العبق" align="left" bottom={275} dur={48} delay={6} />
    </AbsoluteFill>
  );
};

// 5) THE HERO BREATH — wa_04 cup + realistic GLSL steam rising cleanly (7.8s - 11.4s)
const Shot5CupBreath: React.FC = () => {
  const frame = useCurrentFrame();
  const inO = interpolate(frame, [0, 12], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, 108], [1.03, 1.11], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ opacity: inO, background: C.espresso, overflow: "hidden" }}>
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
      <CupSteamCanvas centerX={0.5} baseY={0.33} spread={0.13} intensity={0.76} />
      <MicroCue text="دفء الفنجان" align="right" top={215} dur={108} delay={14} />
    </AbsoluteFill>
  );
};

// 6) ARCHITECTURAL VERTICAL WIPE — wa_01_sq shop interior glide (11.4s - 14.0s)
const Shot6RoasteryGlide: React.FC = () => {
  const frame = useCurrentFrame();
  const clipLeft = interpolate(frame, [0, 14], [100, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, 78], [-82, 82], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill
      style={{
        clipPath: `inset(0 0 0 ${clipLeft}%)`,
        overflow: "hidden",
        background: C.roast,
      }}
    >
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
      <MicroCue text="أصالة المكان" align="right" bottom={265} dur={78} delay={10} />
    </AbsoluteFill>
  );
};

// 7) LOCATION FOOTAGE — clip_02.mp4 clean & luminous + floating address (14.0s - 17.6s)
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
      {/* Gentle bottom fade only for crisp address legibility */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, transparent 58%, rgba(24,12,6,0.72) 86%, rgba(24,12,6,0.88) 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          bottom: 245,
          textAlign: "center",
          direction: "rtl",
          opacity: p,
          transform: `translateY(${(1 - p) * 20}px)`,
        }}
      >
        <div
          style={{
            fontFamily: cairo,
            fontSize: 22,
            fontWeight: 700,
            color: C.copper,
            letterSpacing: 1,
            marginBottom: 8,
            textShadow: "0 4px 12px rgba(0,0,0,0.8)",
          }}
        >
          تفضلوا بزيارتنا
        </div>
        <div
          style={{
            fontFamily: cairo,
            fontSize: 38,
            fontWeight: 800,
            color: C.latte,
            textShadow: "0 6px 22px rgba(0,0,0,0.92)",
          }}
        >
          شرق محطة وقود ماثيو – شمبات
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 8) SIGNATURE LUXURY END-CARD — Dedicated velvet espresso canvas (17.6s - 22.0s)
const Shot8SignatureEndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inO = interpolate(frame, [0, 18], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const outO = interpolate(frame, [114, 132], [1, 0], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
  });
  const titleP = spring({ frame: frame - 8, fps, config: { damping: 20, stiffness: 80 } });
  const ruleP = interpolate(frame, [16, 48], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const contactO = interpolate(frame, [26, 46], [0, 1], {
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
      {/* Subtle warm halo behind the wordmark */}
      <div
        style={{
          position: "absolute",
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(212,136,78,0.18) 0%, transparent 66%)",
        }}
      />

      <div
        style={{
          textAlign: "center",
          direction: "rtl",
          padding: "0 64px",
          opacity: titleP,
          transform: `translateY(${(1 - titleP) * 26}px)`,
        }}
      >
        {/* Minimal Sudanese pouch-inspired 3-diamond crest */}
        <svg width={88} height={22} viewBox="0 0 88 22" style={{ marginBottom: 22 }}>
          <polygon points="22,4 29,11 22,18 15,11" fill="none" stroke={C.copper} strokeWidth={1.5} />
          <polygon points="44,2 53,11 44,20 35,11" fill={C.cream} />
          <polygon points="66,4 73,11 66,18 59,11" fill="none" stroke={C.copper} strokeWidth={1.5} />
        </svg>

        <div
          style={{
            ...goldText,
            fontFamily: cairo,
            fontSize: 74,
            fontWeight: 900,
            lineHeight: 1.16,
            filter: "drop-shadow(0 14px 36px rgba(0,0,0,0.65))",
          }}
        >
          محمصة بن حبوبة
        </div>

        <div
          style={{
            fontFamily: cairo,
            fontSize: 23,
            fontWeight: 700,
            color: C.copper,
            letterSpacing: 7,
            marginTop: 10,
            direction: "ltr",
            unicodeBidi: "isolate",
          }}
        >
          HABOUBA ROASTERY
        </div>

        {/* Breathing copper rule */}
        <div
          style={{
            width: 280 * ruleP,
            height: 1.8,
            margin: "28px auto",
            background: `linear-gradient(90deg, transparent, ${C.caramel}, ${C.latte}, ${C.caramel}, transparent)`,
          }}
        />

        <div style={{ opacity: contactO }}>
          <div
            style={{
              fontFamily: cairo,
              fontSize: 32,
              fontWeight: 700,
              color: C.latte,
              marginBottom: 16,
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
              color: C.cream,
              letterSpacing: 1.8,
            }}
          >
            <span>0908655102</span>
            <span style={{ color: C.caramel }}>•</span>
            <span>0111281293</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HaboubaPremium: React.FC = () => (
  <AbsoluteFill style={{ background: C.espresso }}>
    <Audio src={staticFile("bin-habouba/soundtrack_premium.mp3")} volume={0.96} />

    <Sequence from={0} durationInFrames={78}>
      <Shot1CurtainHero />
    </Sequence>
    <Sequence from={78} durationInFrames={63}>
      <Shot2LiveCut />
    </Sequence>
    <Sequence from={141} durationInFrames={45}>
      <Shot3PunchA />
    </Sequence>
    <Sequence from={186} durationInFrames={48}>
      <Shot4PunchB />
    </Sequence>
    <Sequence from={234} durationInFrames={108}>
      <Shot5CupBreath />
    </Sequence>
    <Sequence from={342} durationInFrames={78}>
      <Shot6RoasteryGlide />
    </Sequence>
    <Sequence from={420} durationInFrames={108}>
      <Shot7LocationClear />
    </Sequence>
    <Sequence from={528} durationInFrames={132}>
      <Shot8SignatureEndCard />
    </Sequence>
  </AbsoluteFill>
);
