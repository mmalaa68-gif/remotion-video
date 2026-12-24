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
import { HABOUBA } from "./tokens";
import {
  ActCounter,
  BrandChip,
  DiamondBorder,
  GoldEmbers,
  SteamWisps,
  WarmFade,
} from "./components";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["400", "600", "700", "900"],
  subsets: ["arabic", "latin"],
});
const { fontFamily: amiri } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

const HeroAct: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 135], [1.14, 1.02], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const panY = interpolate(frame, [0, 135], [24, -18], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const titleSpring = spring({ frame: frame - 10, fps, config: { damping: 16, stiffness: 90 } });
  const borderP = interpolate(frame, [8, 55], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <WarmFade dur={135} fadeIn={12} fadeOut={18}>
      <AbsoluteFill style={{ background: HABOUBA.colors.espresso, overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/hero.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom}) translateY(${panY}px)`,
            filter: "contrast(1.06) saturate(1.08)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(30,12,7,0.55) 0%, rgba(30,12,7,0.08) 38%, rgba(30,12,7,0.18) 60%, rgba(38,8,11,0.92) 100%)",
          }}
        />
        <SteamWisps intensity={0.42} />
        <GoldEmbers />
        <ActCounter index="01" />
        <div
          style={{
            position: "absolute",
            left: HABOUBA.safe.side,
            right: HABOUBA.safe.side,
            bottom: HABOUBA.safe.bottom + 20,
            textAlign: "center",
            direction: "rtl",
            transform: `translateY(${(1 - titleSpring) * 44}px)`,
            opacity: titleSpring,
          }}
        >
          <div
            style={{
              fontFamily: cairo,
              fontSize: 82,
              fontWeight: 900,
              color: HABOUBA.colors.cream,
              textShadow: "0 10px 32px rgba(0,0,0,0.65)",
              lineHeight: 1.12,
            }}
          >
            {HABOUBA.copy.brandAr}
          </div>
          <div
            style={{
              fontFamily: cairo,
              fontSize: 28,
              fontWeight: 700,
              color: HABOUBA.colors.goldBright,
              letterSpacing: 6,
              marginTop: 10,
              direction: "ltr",
              unicodeBidi: "isolate",
            }}
          >
            {HABOUBA.copy.brandEn}
          </div>
          <div
            style={{
              fontFamily: amiri,
              fontSize: 40,
              color: HABOUBA.colors.creamSoft,
              marginTop: 16,
            }}
          >
            {HABOUBA.copy.heroTag}
          </div>
        </div>
        <DiamondBorder progress={borderP} y={HABOUBA.height - HABOUBA.safe.bottom + 28} />
      </AbsoluteFill>
    </WarmFade>
  );
};

const MotionAct: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 135], [1.02, 1.09], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const textO = interpolate(frame, [14, 38], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textY = interpolate(frame, [14, 38], [30, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <WarmFade dur={135} fadeIn={15} fadeOut={18}>
      <AbsoluteFill style={{ background: HABOUBA.colors.espresso, overflow: "hidden" }}>
        <OffthreadVideo
          src={staticFile("bin-habouba/clip_01_norm.mp4")}
          playbackRate={0.62}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "contrast(1.06) saturate(1.1)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(30,12,7,0.45) 0%, transparent 32%, transparent 62%, rgba(61,10,14,0.88) 100%)",
          }}
        />
        <ActCounter index="02" />
        <BrandChip />
        <div
          style={{
            position: "absolute",
            left: HABOUBA.safe.side,
            right: HABOUBA.safe.side,
            bottom: HABOUBA.safe.bottom + 24,
            direction: "rtl",
            textAlign: "right",
            opacity: textO,
            transform: `translateY(${textY}px)`,
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "14px 28px",
              borderRadius: 18,
              background: "rgba(61,10,14,0.78)",
              borderRight: `6px solid ${HABOUBA.colors.gold}`,
              fontFamily: cairo,
              fontSize: 44,
              fontWeight: 800,
              color: HABOUBA.colors.cream,
              boxShadow: "0 14px 36px rgba(0,0,0,0.4)",
            }}
          >
            {HABOUBA.copy.motionTag}
          </div>
        </div>
      </AbsoluteFill>
    </WarmFade>
  );
};

const PackagingAct: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leftIn = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 85 } });
  const rightIn = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 85 } });
  const drift = interpolate(frame, [0, 150], [-14, 14], {
    easing: Easing.inOut(Easing.cubic),
  });
  const borderP = interpolate(frame, [10, 52], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <WarmFade dur={150} fadeIn={15} fadeOut={18}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 35%, ${HABOUBA.colors.maroonLight} 0%, ${HABOUBA.colors.maroonDeep} 62%, ${HABOUBA.colors.espresso} 100%)`,
          overflow: "hidden",
        }}
      >
        <GoldEmbers />
        <ActCounter index="03" />
        <BrandChip />

        {/* Layered cinema frames to keep 607x1080 WA photos razor sharp */}
        <div
          style={{
            position: "absolute",
            top: 265,
            left: 72,
            width: 470,
            height: 836,
            borderRadius: 28,
            overflow: "hidden",
            border: `2px solid rgba(217,164,58,0.65)`,
            boxShadow: "0 28px 64px rgba(0,0,0,0.55)",
            transform: `translateY(${(1 - leftIn) * 80 + drift * 0.6}px) rotate(-2.4deg)`,
            opacity: leftIn,
          }}
        >
          <Img
            src={staticFile("bin-habouba/wa_02.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>

        <div
          style={{
            position: "absolute",
            top: 410,
            right: 72,
            width: 470,
            height: 836,
            borderRadius: 28,
            overflow: "hidden",
            border: `2px solid rgba(242,201,107,0.85)`,
            boxShadow: "0 32px 72px rgba(0,0,0,0.65)",
            transform: `translateY(${(1 - rightIn) * 100 - drift * 0.8}px) rotate(2.1deg)`,
            opacity: rightIn,
          }}
        >
          <Img
            src={staticFile("bin-habouba/wa_03.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>

        <DiamondBorder progress={borderP} y={HABOUBA.height - HABOUBA.safe.bottom - 195} />
        <div
          style={{
            position: "absolute",
            left: HABOUBA.safe.side,
            right: HABOUBA.safe.side,
            bottom: HABOUBA.safe.bottom + 14,
            direction: "rtl",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: cairo,
              fontSize: 52,
              fontWeight: 900,
              color: HABOUBA.colors.cream,
              textShadow: "0 8px 24px rgba(0,0,0,0.5)",
            }}
          >
            {HABOUBA.copy.packTitle}
          </div>
          <div
            style={{
              fontFamily: amiri,
              fontSize: 36,
              color: HABOUBA.colors.goldBright,
              marginTop: 8,
            }}
          >
            {HABOUBA.copy.packSub}
          </div>
        </div>
      </AbsoluteFill>
    </WarmFade>
  );
};

const CupAct: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame, fps, config: { damping: 18, stiffness: 80 } });
  const pan = interpolate(frame, [0, 150], [1.0, 1.07], {
    easing: Easing.out(Easing.cubic),
  });

  return (
    <WarmFade dur={150} fadeIn={15} fadeOut={18}>
      <AbsoluteFill style={{ background: HABOUBA.colors.espresso, overflow: "hidden" }}>
        {/* Blurred warm background echo */}
        <Img
          src={staticFile("bin-habouba/hero.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(34px) brightness(0.45) saturate(1.2)",
            transform: "scale(1.15)",
          }}
        />
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 44%, transparent 10%, rgba(30,12,7,0.72) 100%)",
          }}
        />
        {/* Crisp centered portrait frame for wa_04.jpg */}
        <div
          style={{
            position: "absolute",
            top: 255,
            left: "50%",
            width: 680,
            height: 1180,
            marginLeft: -340,
            borderRadius: 36,
            overflow: "hidden",
            border: `2.5px solid rgba(217,164,58,0.75)`,
            boxShadow: "0 36px 88px rgba(0,0,0,0.68)",
            transform: `scale(${0.92 + cardIn * 0.08})`,
            opacity: cardIn,
          }}
        >
          <Img
            src={staticFile("bin-habouba/wa_04.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${pan})`,
            }}
          />
          <SteamWisps intensity={0.48} />
        </div>
        <ActCounter index="04" />
        <BrandChip />
        <div
          style={{
            position: "absolute",
            left: HABOUBA.safe.side,
            right: HABOUBA.safe.side,
            bottom: HABOUBA.safe.bottom + 14,
            textAlign: "center",
            direction: "rtl",
          }}
        >
          <div
            style={{
              fontFamily: amiri,
              fontSize: 54,
              fontWeight: 700,
              color: HABOUBA.colors.goldBright,
              textShadow: "0 8px 24px rgba(0,0,0,0.65)",
            }}
          >
            {HABOUBA.copy.cupTitle}
          </div>
        </div>
      </AbsoluteFill>
    </WarmFade>
  );
};

const ShopAct: React.FC = () => {
  const frame = useCurrentFrame();
  const panX = interpolate(frame, [0, 120], [-28, 28], {
    easing: Easing.inOut(Easing.cubic),
  });
  const borderP = interpolate(frame, [5, 45], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <WarmFade dur={120} fadeIn={15} fadeOut={18}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${HABOUBA.colors.maroonDeep} 0%, #2C0A0C 60%, ${HABOUBA.colors.espresso} 100%)`,
          overflow: "hidden",
        }}
      >
        <GoldEmbers />
        <ActCounter index="05" />
        <BrandChip />
        <div
          style={{
            position: "absolute",
            top: 320,
            left: 56,
            right: 56,
            height: 968,
            borderRadius: 34,
            overflow: "hidden",
            border: `2.5px solid ${HABOUBA.colors.gold}`,
            boxShadow: "0 30px 76px rgba(0,0,0,0.65)",
          }}
        >
          <Img
            src={staticFile("bin-habouba/wa_01_sq.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(1.08) translateX(${panX}px)`,
            }}
          />
        </div>
        <DiamondBorder progress={borderP} y={1360} />
        <div
          style={{
            position: "absolute",
            left: HABOUBA.safe.side,
            right: HABOUBA.safe.side,
            bottom: HABOUBA.safe.bottom + 36,
            textAlign: "center",
            direction: "rtl",
          }}
        >
          <div
            style={{
              fontFamily: cairo,
              fontSize: 50,
              fontWeight: 900,
              color: HABOUBA.colors.cream,
            }}
          >
            {HABOUBA.copy.shopTitle}
          </div>
        </div>
      </AbsoluteFill>
    </WarmFade>
  );
};

const FinaleLocationAct: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: frame - 12, fps, config: { damping: 16, stiffness: 90 } });
  const borderP = interpolate(frame, [10, 60], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(frame, [0, 165], [1.0, 1.08], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });

  return (
    <WarmFade dur={165} fadeIn={15} fadeOut={20}>
      <AbsoluteFill style={{ background: HABOUBA.colors.espresso, overflow: "hidden" }}>
        {/* Dedicated location clip: VID_20261224_171927.mp4 */}
        <OffthreadVideo
          src={staticFile("bin-habouba/clip_02_norm.mp4")}
          playbackRate={0.32}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "contrast(1.06) brightness(0.92)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(30,12,7,0.48) 0%, rgba(30,12,7,0.12) 40%, rgba(52,9,13,0.94) 84%, rgba(30,12,7,0.98) 100%)",
          }}
        />
        <ActCounter index="06" />
        <div
          style={{
            position: "absolute",
            left: HABOUBA.safe.side,
            right: HABOUBA.safe.side,
            bottom: HABOUBA.safe.bottom + 10,
            padding: "30px 32px",
            borderRadius: 28,
            background: "rgba(61, 10, 14, 0.86)",
            border: `2px solid rgba(217,164,58,0.8)`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
            textAlign: "center",
            direction: "rtl",
            transform: `translateY(${(1 - cardIn) * 50}px)`,
            opacity: cardIn,
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "6px 18px",
              borderRadius: 999,
              background: HABOUBA.colors.gold,
              color: HABOUBA.colors.espresso,
              fontFamily: cairo,
              fontSize: 24,
              fontWeight: 900,
              marginBottom: 14,
            }}
          >
            {HABOUBA.copy.addressLabel}
          </div>
          <div
            style={{
              fontFamily: cairo,
              fontSize: 44,
              fontWeight: 900,
              color: HABOUBA.colors.cream,
              lineHeight: 1.3,
            }}
          >
            {HABOUBA.copy.address}
          </div>
          <div
            style={{
              height: 2,
              background: "rgba(217,164,58,0.4)",
              margin: "20px auto",
              width: "70%",
            }}
          />
          <div
            style={{
              fontFamily: cairo,
              fontSize: 52,
              fontWeight: 900,
              color: HABOUBA.colors.goldBright,
              lineHeight: 1.15,
            }}
          >
            {HABOUBA.copy.brandAr}
          </div>
          <div
            style={{
              fontFamily: cairo,
              fontSize: 22,
              fontWeight: 700,
              color: HABOUBA.colors.creamSoft,
              letterSpacing: 5,
              marginTop: 6,
              direction: "ltr",
              unicodeBidi: "isolate",
            }}
          >
            {HABOUBA.copy.brandEn}
          </div>
        </div>
        <DiamondBorder progress={borderP} y={HABOUBA.height - HABOUBA.safe.bottom + 24} />
      </AbsoluteFill>
    </WarmFade>
  );
};

export const HaboubaAd: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: HABOUBA.colors.espresso, fontFamily: cairo }}>
      <Audio src={staticFile("bin-habouba/soundtrack.mp3")} volume={0.95} />

      <Sequence from={HABOUBA.acts.hero.from} durationInFrames={HABOUBA.acts.hero.dur}>
        <HeroAct />
      </Sequence>
      <Sequence from={HABOUBA.acts.motion.from} durationInFrames={HABOUBA.acts.motion.dur}>
        <MotionAct />
      </Sequence>
      <Sequence from={HABOUBA.acts.pack.from} durationInFrames={HABOUBA.acts.pack.dur}>
        <PackagingAct />
      </Sequence>
      <Sequence from={HABOUBA.acts.cup.from} durationInFrames={HABOUBA.acts.cup.dur}>
        <CupAct />
      </Sequence>
      <Sequence from={HABOUBA.acts.shop.from} durationInFrames={HABOUBA.acts.shop.dur}>
        <ShopAct />
      </Sequence>
      <Sequence from={HABOUBA.acts.finale.from} durationInFrames={HABOUBA.acts.finale.dur}>
        <FinaleLocationAct />
      </Sequence>

      {/* Static PNG film grain tile overlay */}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("bin-habouba/grain.png")})`,
          backgroundRepeat: "repeat",
          mixBlendMode: "overlay",
          opacity: 0.45,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
