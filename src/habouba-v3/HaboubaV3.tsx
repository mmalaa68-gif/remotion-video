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
import paletteData from "./palette.generated.json";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800;900&display=swap";

const PAL = paletteData.palette;

const useCairo = () => {
  const [h] = useState(() => delayRender("load-cairo-v3-arch"));
  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_URL;
    link.rel = "stylesheet";
    link.onload = () => continueRender(h);
    link.onerror = () => continueRender(h);
    document.head.appendChild(link);
  }, [h]);
};

/* Architectural shutter reveal (vertical wipe clip-path) */
const ShutterReveal: React.FC<{ duration: number; children: React.ReactNode }> = ({
  duration,
  children,
}) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 18], [100, 0], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const outP = interpolate(frame, [duration - 14, duration], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.55, 0, 1, 0.45),
  });
  return (
    <AbsoluteFill style={{ clipPath: `inset(${inP}% 0 ${outP}% 0)` }}>
      {children}
    </AbsoluteFill>
  );
};

/* Thin top architectural progress hairline using sign accent color */
const TopHairline: React.FC = () => {
  const frame = useCurrentFrame();
  const w = interpolate(frame, [0, 780], [0, 100], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10, background: `${PAL.inkDark}22` }}>
      <div style={{ width: `${w}%`, height: "100%", background: PAL.accent }} />
    </div>
  );
};

const SafeArchImg: React.FC<{
  src: string;
  duration: number;
  border?: string;
}> = ({ src, duration, border = PAL.accent }) => {
  const frame = useCurrentFrame();
  const [err, setErr] = useState(false);
  const scale = interpolate(frame, [0, duration], [1.0, 1.07], { extrapolateRight: "clamp" });
  if (err) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: PAL.secondary,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          color: PAL.textOnSecondary,
          fontSize: 56,
          fontWeight: 900,
        }}
      >
        محمصة بن حبوبة
      </div>
    );
  }
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        border: `5px solid ${border}`,
        boxSizing: "border-box",
      }}
    >
      <Img
        src={staticFile(src)}
        onError={() => setErr(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
        }}
      />
    </div>
  );
};

/* SCENE 1: IDENTITY OPENING (0–135f / 0–4.5s) — actual storefront sign reveal */
const Scene1Sign: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [10, 34], [0, 1], { extrapolateRight: "clamp" });
  const ty = interpolate(frame, [10, 38], [32, 0], { extrapolateRight: "clamp" });
  return (
    <ShutterReveal duration={135}>
      <AbsoluteFill
        style={{
          background: PAL.primary,
          color: PAL.textOnPrimary,
          fontFamily: "Cairo, sans-serif",
          padding: "110px 72px",
          justifyContent: "space-between",
          direction: "rtl",
        }}
      >
        <div>
          <div style={{ width: 120, height: 8, background: PAL.accent, marginBottom: 42 }} />
          <div
            style={{
              fontSize: 108,
              fontWeight: 900,
              lineHeight: 1.15,
              opacity: op,
              transform: `translateY(${ty}px)`,
            }}
          >
            محمصة
            <br />
            بن حبوبة
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 42,
              fontWeight: 700,
              letterSpacing: 5,
              color: PAL.accent,
              direction: "ltr",
              textAlign: "right",
            }}
          >
            HABOUBA ROASTERY
          </div>
        </div>

        <div style={{ width: "100%", height: 520 }}>
          <SafeArchImg src="habouba-v3/media/sign.jpg" duration={135} border={PAL.accent} />
        </div>

        <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.35, opacity: op }}>
          هويةٌ تعرف معنى الإتقان
        </div>
      </AbsoluteFill>
    </ShutterReveal>
  );
};

/* SCENE 2: ARCHITECTURAL SPLIT — PRODUCT 1 (135–290f / 4.5–9.7s) */
const Scene2Prod1: React.FC = () => {
  const frame = useCurrentFrame();
  const tx = interpolate(frame, [8, 36], [48, 0], { extrapolateRight: "clamp" });
  return (
    <ShutterReveal duration={155}>
      <AbsoluteFill style={{ background: PAL.bgLight, fontFamily: "Cairo, sans-serif" }}>
        {/* Left architectural color pillar */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 310,
            background: PAL.secondary,
          }}
        />
        {/* Clean product frame overlapping pillar */}
        <div
          style={{
            position: "absolute",
            left: 84,
            top: 250,
            width: 912,
            height: 980,
          }}
        >
          <SafeArchImg src="habouba-v3/media/213951.jpg" duration={155} border={PAL.primary} />
        </div>

        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            bottom: 185,
            direction: "rtl",
            textAlign: "right",
            transform: `translateX(${tx}px)`,
          }}
        >
          <div style={{ fontSize: 96, fontWeight: 900, color: PAL.inkDark, lineHeight: 1.15 }}>
            طعمٌ متوازن
          </div>
          <div style={{ fontSize: 54, fontWeight: 700, color: PAL.primary, marginTop: 14 }}>
            وحضورٌ لا يخطئ
          </div>
        </div>
      </AbsoluteFill>
    </ShutterReveal>
  );
};

/* SCENE 3: HORIZON GRID — PRODUCT 2 (290–450f / 9.7–15.0s) */
const Scene3Prod2: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [10, 32], [0, 1], { extrapolateRight: "clamp" });
  return (
    <ShutterReveal duration={160}>
      <AbsoluteFill style={{ background: PAL.secondary, fontFamily: "Cairo, sans-serif" }}>
        <div
          style={{
            position: "absolute",
            top: 135,
            left: 72,
            right: 72,
            direction: "rtl",
            textAlign: "right",
            color: PAL.textOnSecondary,
            opacity: op,
          }}
        >
          <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.15 }}>
            من شمبات
          </div>
          <div style={{ fontSize: 66, fontWeight: 800, color: PAL.accent, marginTop: 8 }}>
            إلى كل بيت
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 84,
            right: 84,
            top: 520,
            height: 1020,
          }}
        >
          <SafeArchImg src="habouba-v3/media/213953.jpg" duration={160} border={PAL.accent} />
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 135,
            left: 72,
            right: 72,
            borderTop: `4px solid ${PAL.accent}`,
            paddingTop: 28,
            direction: "rtl",
            textAlign: "right",
            fontSize: 52,
            fontWeight: 800,
            color: PAL.textOnSecondary,
          }}
        >
          جودةٌ تحافظ على ثباتها
        </div>
      </AbsoluteFill>
    </ShutterReveal>
  );
};

/* SCENE 4: EDITORIAL FOCUS — PRODUCT 3 (450–615f / 15.0–20.5s) */
const Scene4Prod3: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [10, 30], [0, 1], { extrapolateRight: "clamp" });
  return (
    <ShutterReveal duration={165}>
      <AbsoluteFill style={{ background: PAL.primary, fontFamily: "Cairo, sans-serif" }}>
        <div
          style={{
            position: "absolute",
            left: 84,
            right: 84,
            top: 150,
            height: 1120,
          }}
        >
          <SafeArchImg src="habouba-v3/media/213952.jpg" duration={165} border={PAL.accent} />
        </div>

        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            bottom: 190,
            direction: "rtl",
            textAlign: "center",
            opacity: op,
          }}
        >
          <div style={{ fontSize: 102, fontWeight: 900, color: PAL.textOnPrimary, lineHeight: 1.15 }}>
            مزاجك اليومي
          </div>
          <div
            style={{
              display: "inline-block",
              marginTop: 26,
              padding: "14px 48px",
              background: PAL.accent,
              color: PAL.textOnAccent,
              fontSize: 48,
              fontWeight: 900,
            }}
          >
            بأسلوب بن حبوبة
          </div>
        </div>
      </AbsoluteFill>
    </ShutterReveal>
  );
};

/* SCENE 5: ARCHITECTURAL CONTACT SIGN-OFF (615–780f / 20.5–26.0s) */
const Scene5Contact: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [10, 32], [0, 1], { extrapolateRight: "clamp" });
  return (
    <ShutterReveal duration={165}>
      <AbsoluteFill
        style={{
          background: PAL.bgLight,
          fontFamily: "Cairo, sans-serif",
          padding: "130px 68px",
          justifyContent: "space-between",
          textAlign: "center",
        }}
      >
        <div style={{ opacity: op }}>
          <div style={{ width: 140, height: 8, background: PAL.accent, margin: "0 auto 44px" }} />
          <div style={{ fontSize: 92, fontWeight: 900, color: PAL.primary, direction: "rtl", lineHeight: 1.2 }}>
            محمصة بن حبوبة
          </div>
          <div
            style={{
              fontSize: 42,
              fontWeight: 800,
              letterSpacing: 5,
              color: PAL.secondary,
              marginTop: 18,
            }}
          >
            HABOUBA ROASTERY
          </div>
        </div>

        <div
          style={{
            background: PAL.primary,
            color: PAL.textOnPrimary,
            padding: "58px 36px",
            borderTop: `12px solid ${PAL.accent}`,
            opacity: op,
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 800, direction: "rtl", lineHeight: 1.5 }}>
            شرق محطة وقود ماثيو – شمبات
          </div>
          <div
            style={{
              marginTop: 44,
              fontSize: 70,
              fontWeight: 900,
              color: PAL.accent,
              direction: "ltr",
              unicodeBidi: "isolate",
              letterSpacing: 3,
            }}
          >
            0908 655 102
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 70,
              fontWeight: 900,
              color: PAL.textOnPrimary,
              direction: "ltr",
              unicodeBidi: "isolate",
              letterSpacing: 3,
            }}
          >
            0111 281 293
          </div>
        </div>

        <div
          style={{
            fontSize: 46,
            fontWeight: 800,
            color: PAL.inkDark,
            direction: "rtl",
            opacity: op,
          }}
        >
          تواصل معنا الآن
        </div>
      </AbsoluteFill>
    </ShutterReveal>
  );
};

export const HaboubaV3: React.FC = () => {
  useCairo();
  return (
    <AbsoluteFill style={{ backgroundColor: PAL.primary }}>
      <Audio src={staticFile("habouba-v3/soundtrack.mp3")} />
      <Sequence from={0} durationInFrames={135}>
        <Scene1Sign />
      </Sequence>
      <Sequence from={135} durationInFrames={155}>
        <Scene2Prod1 />
      </Sequence>
      <Sequence from={290} durationInFrames={160}>
        <Scene3Prod2 />
      </Sequence>
      <Sequence from={450} durationInFrames={165}>
        <Scene4Prod3 />
      </Sequence>
      <Sequence from={615} durationInFrames={165}>
        <Scene5Contact />
      </Sequence>
      <TopHairline />
    </AbsoluteFill>
  );
};
