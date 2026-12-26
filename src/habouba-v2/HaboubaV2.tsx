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
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap";

const PALETTE = {
  espresso: "#090604",
  roast: "#1B110B",
  copper: "#E2A85C",
  amber: "#C88438",
  cream: "#F8F1E7",
  soft: "#DECDB8",
};

const useCairo = () => {
  const [h] = useState(() => delayRender("load-cairo-habouba-v2"));
  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_URL;
    link.rel = "stylesheet";
    link.onload = () => continueRender(h);
    link.onerror = () => continueRender(h);
    document.head.appendChild(link);
  }, [h]);
};

const ProductPhoto: React.FC<{
  src: string;
  duration: number;
  scaleFrom?: number;
  scaleTo?: number;
  yFrom?: number;
  yTo?: number;
  opacity?: number;
  filter?: string;
}> = ({
  src,
  duration,
  scaleFrom = 1.04,
  scaleTo = 1.16,
  yFrom = 0,
  yTo = -24,
  opacity = 0.85,
  filter = "contrast(1.12) saturate(1.06) brightness(0.76)",
}) => {
  const frame = useCurrentFrame();
  const [err, setErr] = useState(false);
  if (err) {
    return (
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 45%, #3A2213 0%, #150C07 58%, #090604 100%)",
        }}
      />
    );
  }
  const t = interpolate(frame, [0, duration], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const scale = interpolate(t, [0, 1], [scaleFrom, scaleTo]);
  const ty = interpolate(t, [0, 1], [yFrom, yTo]);

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        onError={() => setErr(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translateY(${ty}px)`,
          filter,
        }}
      />
    </AbsoluteFill>
  );
};

const SteamWisps: React.FC<{ opacity?: number }> = ({ opacity = 0.35 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const x = 120 + ((i * 197) % 840);
        const y = ((1920 - ((frame * (1.2 + (i % 4) * 0.45) + i * 165) % 2100)) + 2100) % 2100 - 120;
        const r = 3 + (i % 4) * 2.2;
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(frame * 0.04 + i));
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
              background: PALETTE.copper,
              opacity: tw * 0.65,
              boxShadow: `0 0 ${r * 8}px ${PALETTE.copper}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const FadeBeat: React.FC<{ duration: number; children: React.ReactNode }> = ({
  duration,
  children,
}) => {
  const frame = useCurrentFrame();
  const opIn = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const opOut = interpolate(frame, [duration - 14, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity: Math.min(opIn, opOut) }}>{children}</AbsoluteFill>;
};

/* SCENE 1: SENSORY HOOK (0–135f / 0:00–0:04.5) */
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w1 = spring({ frame: frame - 12, fps, config: { damping: 20, stiffness: 80 } });
  const w2 = spring({ frame: frame - 36, fps, config: { damping: 22, stiffness: 75 } });

  return (
    <FadeBeat duration={135}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 44%, #382112 0%, #140B07 52%, #090604 100%)",
          fontFamily: "Cairo, sans-serif",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 76px",
          direction: "rtl",
          textAlign: "center",
        }}
      >
        <SteamWisps opacity={0.42} />
        <div
          style={{
            fontSize: 112,
            fontWeight: 900,
            color: PALETTE.copper,
            lineHeight: 1.18,
            opacity: w1,
            transform: `translateY(${(1 - w1) * 34}px)`,
            textShadow: "0 14px 48px rgba(0,0,0,0.8)",
          }}
        >
          رائحةٌ…
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: 82,
            fontWeight: 800,
            color: PALETTE.cream,
            lineHeight: 1.25,
            opacity: w2,
            transform: `translateY(${(1 - w2) * 30}px)`,
            textShadow: "0 12px 42px rgba(0,0,0,0.8)",
          }}
        >
          تستحق الانتظار
        </div>
      </AbsoluteFill>
    </FadeBeat>
  );
};

/* SCENE 2: CRAFT MACRO — ORIGINAL PHOTO 1 (135–285f / 0:04.5–0:09.5) */
const Scene2Craft: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 12, fps, config: { damping: 22, stiffness: 76 } });

  return (
    <FadeBeat duration={150}>
      <AbsoluteFill style={{ background: PALETTE.espresso, fontFamily: "Cairo, sans-serif" }}>
        <ProductPhoto
          src="habouba-v2/media/photo_1.jpg"
          duration={150}
          scaleFrom={1.08}
          scaleTo={1.22}
          yFrom={18}
          yTo={-18}
          opacity={0.86}
          filter="contrast(1.14) saturate(1.08) brightness(0.68)"
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(9,6,4,0.45) 0%, rgba(9,6,4,0.18) 38%, rgba(9,6,4,0.92) 82%, rgba(9,6,4,0.98) 100%)",
          }}
        />
        <SteamWisps opacity={0.34} />
        <div
          style={{
            position: "absolute",
            left: 68,
            right: 68,
            bottom: 240,
            direction: "rtl",
            textAlign: "center",
            opacity: sp,
            transform: `translateY(${(1 - sp) * 34}px)`,
          }}
        >
          <div style={{ fontSize: 96, fontWeight: 900, color: PALETTE.cream, lineHeight: 1.2 }}>
            تحميصٌ متقن
          </div>
          <div style={{ fontSize: 54, fontWeight: 700, color: PALETTE.copper, marginTop: 18 }}>
            يوقظ كل حاسة
          </div>
        </div>
      </AbsoluteFill>
    </FadeBeat>
  );
};

/* SCENE 3: AROMA & STEAM — ORIGINAL PHOTO 2 (285–465f / 0:09.5–0:15.5) */
const Scene3Aroma: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 14, fps, config: { damping: 22, stiffness: 74 } });

  return (
    <FadeBeat duration={180}>
      <AbsoluteFill style={{ background: PALETTE.espresso, fontFamily: "Cairo, sans-serif" }}>
        <ProductPhoto
          src="habouba-v2/media/photo_2.jpg"
          duration={180}
          scaleFrom={1.06}
          scaleTo={1.18}
          yFrom={-10}
          yTo={20}
          opacity={0.86}
          filter="contrast(1.12) saturate(1.06) brightness(0.7)"
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(9,6,4,0.88) 0%, rgba(9,6,4,0.22) 42%, rgba(9,6,4,0.92) 86%, rgba(9,6,4,0.98) 100%)",
          }}
        />
        <SteamWisps opacity={0.38} />
        <div
          style={{
            position: "absolute",
            left: 68,
            right: 68,
            top: 195,
            direction: "rtl",
            textAlign: "center",
            opacity: sp,
            transform: `translateY(${(1 - sp) * 28}px)`,
          }}
        >
          <div style={{ fontSize: 88, fontWeight: 900, color: PALETTE.copper, lineHeight: 1.22 }}>
            عبقٌ سوداني أصيل
          </div>
          <div style={{ fontSize: 54, fontWeight: 700, color: PALETTE.cream, marginTop: 14 }}>
            في كل فنجان
          </div>
        </div>
      </AbsoluteFill>
    </FadeBeat>
  );
};

/* SCENE 4: HERO PRODUCT REVEAL — ORIGINAL PHOTO 3 (465–645f / 0:15.5–0:21.5) */
const Scene4Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 12, fps, config: { damping: 22, stiffness: 74 } });

  return (
    <FadeBeat duration={180}>
      <AbsoluteFill style={{ background: PALETTE.espresso, fontFamily: "Cairo, sans-serif" }}>
        <ProductPhoto
          src="habouba-v2/media/photo_3.jpg"
          duration={180}
          scaleFrom={1.04}
          scaleTo={1.15}
          yFrom={12}
          yTo={-14}
          opacity={0.92}
          filter="contrast(1.1) saturate(1.06) brightness(0.76)"
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(9,6,4,0.3) 0%, rgba(9,6,4,0.16) 48%, rgba(9,6,4,0.9) 82%, rgba(9,6,4,0.98) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 68,
            right: 68,
            bottom: 220,
            direction: "rtl",
            textAlign: "center",
            opacity: sp,
            transform: `translateY(${(1 - sp) * 30}px)`,
          }}
        >
          <div style={{ fontSize: 94, fontWeight: 900, color: PALETTE.cream, lineHeight: 1.2 }}>
            أصالة المذاق
          </div>
          <div
            style={{
              width: 240,
              height: 4,
              background: PALETTE.copper,
              margin: "24px auto 0",
              borderRadius: 4,
            }}
          />
        </div>
      </AbsoluteFill>
    </FadeBeat>
  );
};

/* SCENE 5: BRAND POETRY (645–780f / 0:21.5–0:26.0) */
const Scene5Brand: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 10, fps, config: { damping: 20, stiffness: 72 } });
  const lineW = interpolate(frame, [26, 78], [0, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <FadeBeat duration={135}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, #2E1B0F 0%, #120B07 58%, #090604 100%)",
          fontFamily: "Cairo, sans-serif",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 64px",
          textAlign: "center",
        }}
      >
        <SteamWisps opacity={0.36} />
        <div
          style={{
            opacity: sp,
            transform: `scale(${0.92 + sp * 0.08})`,
            direction: "rtl",
          }}
        >
          <div style={{ fontSize: 96, fontWeight: 900, color: PALETTE.cream, lineHeight: 1.25 }}>
            محمصة بن حبوبة
          </div>
          <div
            style={{
              width: lineW,
              height: 3,
              background: PALETTE.copper,
              margin: "30px auto",
            }}
          />
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: 6,
              color: PALETTE.copper,
              direction: "ltr",
            }}
          >
            HABOUBA ROASTERY
          </div>
        </div>
      </AbsoluteFill>
    </FadeBeat>
  );
};

/* SCENE 6: HIGH-CONTRAST PHONE-READABLE SIGN-OFF (780–900f / 0:26.0–0:30.0) */
const Scene6Contact: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 8, fps, config: { damping: 22, stiffness: 78 } });

  return (
    <FadeBeat duration={120}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 42%, #2B1A0E 0%, #110A06 60%, #090604 100%)",
          fontFamily: "Cairo, sans-serif",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 64px",
          textAlign: "center",
        }}
      >
        <div style={{ opacity: sp, transform: `translateY(${(1 - sp) * 26}px)`, width: "100%" }}>
          <div style={{ fontSize: 78, fontWeight: 900, color: PALETTE.cream, direction: "rtl" }}>
            محمصة بن حبوبة
          </div>
          <div
            style={{
              fontSize: 40,
              fontWeight: 700,
              letterSpacing: 4,
              color: PALETTE.copper,
              marginTop: 10,
            }}
          >
            HABOUBA ROASTERY
          </div>

          <div
            style={{
              width: 320,
              height: 3,
              background: PALETTE.copper,
              margin: "48px auto",
              opacity: 0.85,
            }}
          />

          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              color: PALETTE.soft,
              direction: "rtl",
              lineHeight: 1.5,
            }}
          >
            شرق محطة وقود ماثيو – شمبات
          </div>

          <div
            style={{
              marginTop: 54,
              display: "flex",
              flexDirection: "column",
              gap: 24,
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontSize: 64,
                fontWeight: 900,
                color: PALETTE.copper,
                direction: "ltr",
                unicodeBidi: "isolate",
                letterSpacing: 3,
              }}
            >
              0908 655 102
            </div>
            <div
              style={{
                fontSize: 64,
                fontWeight: 900,
                color: PALETTE.cream,
                direction: "ltr",
                unicodeBidi: "isolate",
                letterSpacing: 3,
              }}
            >
              0111 281 293
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </FadeBeat>
  );
};

export const HaboubaV2: React.FC = () => {
  useCairo();
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.espresso }}>
      <Audio src={staticFile("habouba-v2/soundtrack.mp3")} />
      <Sequence from={0} durationInFrames={135}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={135} durationInFrames={150}>
        <Scene2Craft />
      </Sequence>
      <Sequence from={285} durationInFrames={180}>
        <Scene3Aroma />
      </Sequence>
      <Sequence from={465} durationInFrames={180}>
        <Scene4Hero />
      </Sequence>
      <Sequence from={645} durationInFrames={135}>
        <Scene5Brand />
      </Sequence>
      <Sequence from={780} durationInFrames={120}>
        <Scene6Contact />
      </Sequence>
    </AbsoluteFill>
  );
};
