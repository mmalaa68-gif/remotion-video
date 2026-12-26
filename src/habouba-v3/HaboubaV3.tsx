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
import paletteData from "./palette.generated.json";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800;900&display=swap";

const PAL = paletteData.palette;

const useCairo = () => {
  const [h] = useState(() => delayRender("load-cairo-v3-sb"));
  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_URL;
    link.rel = "stylesheet";
    link.onload = () => continueRender(h);
    link.onerror = () => continueRender(h);
    document.head.appendChild(link);
  }, [h]);
};

/* Undistorted original product pack container (objectFit: contain — never warps labels) */
const PackFrame: React.FC<{
  src: string;
  width: number;
  height: number;
  bg?: string;
  border?: string;
  padding?: number;
}> = ({ src, width, height, bg = PAL.bgLight, border = PAL.accent, padding = 18 }) => {
  const [err, setErr] = useState(false);
  return (
    <div
      style={{
        width,
        height,
        background: bg,
        border: `6px solid ${border}`,
        padding,
        boxSizing: "border-box",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {!err ? (
        <Img
          src={staticFile(src)}
          onError={() => setErr(true)}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      ) : (
        <div style={{ fontSize: 48, fontWeight: 900, color: PAL.primary }}>بن حبوبة</div>
      )}
    </div>
  );
};

/* SCENE 01 — BRAND IMPACT (00:00–00:03 / 0–90f) */
const Scene01BrandImpact: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
  const barW = interpolate(frame, [10, 42], [0, 820], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const subOp = interpolate(frame, [26, 48], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: PAL.primary,
        fontFamily: "Cairo, sans-serif",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          transform: `translateY(${(1 - slam) * 90}px) scale(${0.86 + slam * 0.14})`,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 152,
            fontWeight: 900,
            letterSpacing: 8,
            color: PAL.textOnPrimary,
            lineHeight: 1.0,
          }}
        >
          HABOUBA
        </div>
        <div style={{ width: barW, height: 14, background: PAL.accent, margin: "28px auto" }} />
        <div
          style={{
            fontSize: 74,
            fontWeight: 900,
            color: PAL.accent,
            opacity: subOp,
            direction: "rtl",
          }}
        >
          محمصة بن حبوبة
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 02 — VISUAL IDENTITY (00:03–00:06 / 90–180f) */
const Scene02VisualIdentity: React.FC = () => {
  const frame = useCurrentFrame();
  const slideA = interpolate(frame, [0, 32], [-1080, 0], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const slideB = interpolate(frame, [10, 46], [1080, 0], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const revealClip = interpolate(frame, [38, 86], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <AbsoluteFill style={{ background: PAL.bgLight, fontFamily: "Cairo, sans-serif" }}>
      {/* Clean geometric identity bands using ONLY sign palette */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "36%",
          background: PAL.primary,
          transform: `translateX(${slideA}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: "36%",
          background: PAL.secondary,
          transform: `translateX(${slideB}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "36%",
          left: 0,
          width: "100%",
          height: 36,
          background: PAL.accent,
        }}
      />

      {/* Progressive reveal of original packaging silhouette */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          clipPath: `inset(0 ${revealClip}% 0 0)`,
        }}
      >
        <PackFrame
          src="habouba-v3/media/213951.jpg"
          width={640}
          height={760}
          bg={PAL.bgLight}
          border={PAL.accent}
          padding={20}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* SCENE 03 — PRODUCT REVEAL: 213951.jpg (00:06–00:11 / 180–330f, 4 distinct beats) */
const Scene03ProductReveal: React.FC = () => {
  const frame = useCurrentFrame();
  // Beat 1 (0–38): horizontal slide in
  const b1x = interpolate(frame, [0, 32], [-900, 0], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  // Beat 2 (38–78): crisp vertical lift & detail emphasis
  const b2y = interpolate(frame, [38, 72], [80, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Beat 3 (78–115): background panel flips to secondary + accent bar
  const flipOp = interpolate(frame, [78, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Beat 4 (115–150): locked hero headline
  const titleOp = interpolate(frame, [108, 126], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: PAL.primary, fontFamily: "Cairo, sans-serif" }}>
      <AbsoluteFill style={{ background: PAL.secondary, opacity: flipOp }} />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 220,
          background: PAL.accent,
          opacity: flipOp,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 150,
          transform: `translate(${frame < 38 ? b1x : 0}px, ${frame >= 38 && frame < 78 ? b2y : 0}px)`,
        }}
      >
        <PackFrame
          src="habouba-v3/media/213951.jpg"
          width={820}
          height={1040}
          bg={PAL.bgLight}
          border={frame >= 78 ? PAL.primary : PAL.accent}
        />
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 64,
          right: 64,
          textAlign: "center",
          direction: "rtl",
          opacity: titleOp,
        }}
      >
        <div
          style={{
            fontSize: 88,
            fontWeight: 900,
            color: frame >= 78 ? PAL.textOnSecondary : PAL.textOnPrimary,
          }}
        >
          بُنٌّ أصليٌّ بثقة
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 04 — PRODUCT SHOWCASE: 213953 + wipe + 213952 + trio (00:11–00:16 / 330–480f) */
const Scene04Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Beat 1 (0–48): 213953 vertical drop onto light canvas
  const dropY = interpolate(frame, [0, 26], [-1200, 0], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  // Beat 2 (48–62): rapid geometric wipe bar
  const wipeX = interpolate(frame, [46, 66], [-1200, 1200], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Beat 3 (62–108): 213952 horizontal slide onto primary band
  const sideX = interpolate(frame, [60, 86], [1100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  // Beat 4 (108–150): trio staggered lockup
  const trioSp = spring({ frame: frame - 106, fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ background: PAL.bgLight, fontFamily: "Cairo, sans-serif" }}>
      {frame < 58 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translateY(${dropY}px)` }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 340, background: PAL.primary }} />
          <PackFrame src="habouba-v3/media/213953.jpg" width={820} height={1060} bg={PAL.bgLight} border={PAL.secondary} />
        </AbsoluteFill>
      )}

      {frame >= 58 && frame < 108 && (
        <AbsoluteFill style={{ background: PAL.secondary, justifyContent: "center", alignItems: "center" }}>
          <div style={{ transform: `translateX(${sideX}px)` }}>
            <PackFrame src="habouba-v3/media/213952.jpg" width={840} height={1060} bg={PAL.bgLight} border={PAL.accent} />
          </div>
        </AbsoluteFill>
      )}

      {frame >= 108 && (
        <AbsoluteFill style={{ background: PAL.primary, justifyContent: "center", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 36,
              opacity: trioSp,
              transform: `translateY(${(1 - trioSp) * 60}px)`,
            }}
          >
            <div style={{ fontSize: 72, fontWeight: 900, color: PAL.accent, direction: "rtl" }}>
              جودةٌ تحافظ على ثباتها
            </div>
            <div style={{ display: "flex", gap: 24, alignItems: "flex-end" }}>
              <PackFrame src="habouba-v3/media/213951.jpg" width={300} height={460} padding={10} border={PAL.accent} />
              <PackFrame src="habouba-v3/media/213953.jpg" width={330} height={520} padding={10} border={PAL.bgLight} />
              <PackFrame src="habouba-v3/media/213952.jpg" width={300} height={460} padding={10} border={PAL.accent} />
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Wipe bar */}
      {frame >= 46 && frame <= 66 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: 340,
            background: PAL.accent,
            transform: `translateX(${wipeX}px)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/* SCENE 05 — TYPOGRAPHY MOMENT (00:16–00:21 / 480–630f) */
const Scene05Typography: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const w1 = spring({ frame: frame - 0, fps, config: { damping: 16, stiffness: 130 } });
  const w2 = spring({ frame: frame - 34, fps, config: { damping: 14, stiffness: 150 } });
  const w3 = spring({ frame: frame - 64, fps, config: { damping: 16, stiffness: 140 } });
  const w4 = spring({ frame: frame - 90, fps, config: { damping: 14, stiffness: 150 } });
  const underlineW = interpolate(frame, [104, 134], [0, 620], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: PAL.secondary,
        fontFamily: "Cairo, sans-serif",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 72px",
        direction: "rtl",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: 124,
          fontWeight: 900,
          color: PAL.textOnSecondary,
          lineHeight: 1.2,
          opacity: w1,
          transform: `translateX(${(1 - w1) * 140}px)`,
        }}
      >
        القهوة...
      </div>
      <div
        style={{
          fontSize: 138,
          fontWeight: 900,
          color: PAL.accent,
          lineHeight: 1.2,
          marginTop: 18,
          opacity: w2,
          transform: `translateY(${(1 - w2) * 80}px)`,
        }}
      >
        مزاج
      </div>
      <div
        style={{
          fontSize: 112,
          fontWeight: 800,
          color: PAL.textOnSecondary,
          lineHeight: 1.2,
          marginTop: 10,
          opacity: w3,
          transform: `scale(${0.75 + w3 * 0.25})`,
        }}
      >
        له
      </div>
      <div
        style={{
          fontSize: 142,
          fontWeight: 900,
          color: PAL.bgLight,
          lineHeight: 1.2,
          marginTop: 6,
          opacity: w4,
          transform: `translateY(${(1 - w4) * 60}px)`,
        }}
      >
        عنوان
      </div>
      <div style={{ width: underlineW, height: 14, background: PAL.accent, marginTop: 24 }} />
    </AbsoluteFill>
  );
};

/* SCENE 06 — BRAND HERO (00:21–00:25 / 630–750f) */
const Scene06BrandHero: React.FC = () => {
  const frame = useCurrentFrame();
  const titleIn = interpolate(frame, [0, 26], [0, 1], { extrapolateRight: "clamp" });
  const pushY = interpolate(frame, [0, 120], [28, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: PAL.primary,
        fontFamily: "Cairo, sans-serif",
        padding: "130px 44px",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <div style={{ textAlign: "center", opacity: titleIn, direction: "rtl" }}>
        <div style={{ fontSize: 88, fontWeight: 900, color: PAL.textOnPrimary, lineHeight: 1.2 }}>
          محمصة بن حبوبة
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 42,
            fontWeight: 800,
            letterSpacing: 5,
            color: PAL.accent,
            direction: "ltr",
          }}
        >
          HABOUBA ROASTERY
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 24,
          alignItems: "center",
          transform: `translateY(${pushY}px)`,
        }}
      >
        <PackFrame src="habouba-v3/media/213951.jpg" width={305} height={540} padding={10} border={PAL.accent} />
        <PackFrame src="habouba-v3/media/213953.jpg" width={340} height={620} padding={12} border={PAL.bgLight} />
        <PackFrame src="habouba-v3/media/213952.jpg" width={305} height={540} padding={10} border={PAL.accent} />
      </div>

      <div style={{ width: 320, height: 10, background: PAL.accent }} />
    </AbsoluteFill>
  );
};

/* SCENE 07 — CONTACT FINALE (00:25–00:30 / 750–900f, 4 sequenced beats) */
const Scene07ContactFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const b1 = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const b2 = interpolate(frame, [30, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b3 = interpolate(frame, [62, 82], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b4 = interpolate(frame, [94, 114], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: PAL.bgLight,
        fontFamily: "Cairo, sans-serif",
        padding: "105px 52px 95px",
        justifyContent: "space-between",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      {/* Beat 1: Brand name */}
      <div style={{ opacity: b1 }}>
        <div style={{ fontSize: 82, fontWeight: 900, color: PAL.primary, direction: "rtl", lineHeight: 1.18 }}>
          محمصة بن حبوبة
        </div>
        <div
          style={{
            marginTop: 10,
            fontSize: 42,
            fontWeight: 800,
            letterSpacing: 4,
            color: PAL.secondary,
          }}
        >
          HABOUBA ROASTERY
        </div>
      </div>

      {/* Beat 2 & 3: Full address + huge LTR phone numbers */}
      <div
        style={{
          width: "100%",
          background: PAL.primary,
          color: PAL.textOnPrimary,
          padding: "48px 30px",
          borderTop: `12px solid ${PAL.accent}`,
          opacity: b2,
        }}
      >
        <div style={{ fontSize: 46, fontWeight: 800, direction: "rtl", lineHeight: 1.45 }}>
          شرق محطة وقود ماثيو – شمبات
        </div>
        <div style={{ opacity: b3, marginTop: 34 }}>
          <div
            style={{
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
              marginTop: 14,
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
      </div>

      {/* Beat 4: Original three packs lockup */}
      <div style={{ display: "flex", gap: 20, opacity: b4 }}>
        <PackFrame src="habouba-v3/media/213951.jpg" width={260} height={320} padding={8} border={PAL.secondary} />
        <PackFrame src="habouba-v3/media/213953.jpg" width={280} height={340} padding={8} border={PAL.accent} />
        <PackFrame src="habouba-v3/media/213952.jpg" width={260} height={320} padding={8} border={PAL.secondary} />
      </div>
    </AbsoluteFill>
  );
};

export const HaboubaV3: React.FC = () => {
  useCairo();
  return (
    <AbsoluteFill style={{ backgroundColor: PAL.primary }}>
      <Audio src={staticFile("habouba-v3/soundtrack.mp3")} />
      <Sequence from={0} durationInFrames={90}>
        <Scene01BrandImpact />
      </Sequence>
      <Sequence from={90} durationInFrames={90}>
        <Scene02VisualIdentity />
      </Sequence>
      <Sequence from={180} durationInFrames={150}>
        <Scene03ProductReveal />
      </Sequence>
      <Sequence from={330} durationInFrames={150}>
        <Scene04Showcase />
      </Sequence>
      <Sequence from={480} durationInFrames={150}>
        <Scene05Typography />
      </Sequence>
      <Sequence from={630} durationInFrames={120}>
        <Scene06BrandHero />
      </Sequence>
      <Sequence from={750} durationInFrames={150}>
        <Scene07ContactFinale />
      </Sequence>
    </AbsoluteFill>
  );
};
