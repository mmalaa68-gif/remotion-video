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
  "https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800;900&display=swap";

/* Calibrated directly from attached 213977.png / sign.jpg */
const BRAND = {
  burgundy: "#5B3533",   // Deep wine-brown (calibrated from #5F403F)
  mahogany: "#3A1F1E",   // Shadow depth for contrast
  ivory: "#E9D6C3",      // Sandy ivory lettering & ornaments
  sand: "#C7A58F",       // Warm taupe sand accents
  rawBurgundy: "#5F403F",
  white: "#F7EFE5",
};

const useCairo = () => {
  const [h] = useState(() => delayRender("load-cairo-habouba-heritage"));
  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_URL;
    link.rel = "stylesheet";
    link.onload = () => continueRender(h);
    link.onerror = () => continueRender(h);
    document.head.appendChild(link);
  }, [h]);
};

/* Animated Sudanese geometric diamond + stepped-square band inspired directly by sign.jpg */
const SudaneseDiamondBand: React.FC<{
  y?: number;
  bottom?: number;
  speed?: number;
  color?: string;
  bg?: string;
  height?: number;
}> = ({ y, bottom, speed = 2.6, color = BRAND.ivory, bg = BRAND.mahogany, height = 84 }) => {
  const frame = useCurrentFrame();
  const offset = -((frame * speed) % 96);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        bottom,
        height,
        background: bg,
        borderTop: `3px solid ${BRAND.sand}66`,
        borderBottom: `3px solid ${BRAND.sand}66`,
        overflow: "hidden",
      }}
    >
      <svg
        width="1300"
        height={height}
        viewBox={`0 0 1300 ${height}`}
        style={{ transform: `translateX(${offset}px)` }}
      >
        {Array.from({ length: 15 }).map((_, i) => {
          const cx = i * 96 + 48;
          const cy = height / 2;
          return (
            <g key={i} transform={`translate(${cx}, ${cy})`}>
              {/* Outer diamond */}
              <polygon
                points="0,-28 28,0 0,28 -28,0"
                fill="none"
                stroke={color}
                strokeWidth="3.2"
              />
              {/* Inner stepped diamond */}
              <polygon
                points="0,-15 15,0 0,15 -15,0"
                fill="none"
                stroke={BRAND.sand}
                strokeWidth="2.4"
              />
              <circle r="4.5" fill={color} />
              {/* Flanking chevron triangles matching sign border */}
              <polygon points="-44,0 -36,-7 -36,7" fill={BRAND.sand} opacity="0.8" />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* Clean undistorted original pack container */
const PackFrame: React.FC<{
  src: string;
  width: number;
  height: number;
  border?: string;
  bg?: string;
  padding?: number;
}> = ({ src, width, height, border = BRAND.sand, bg = BRAND.white, padding = 14 }) => {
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
        boxShadow: "0 24px 60px rgba(20,8,8,0.55)",
      }}
    >
      {!err ? (
        <Img
          src={staticFile(src)}
          onError={() => setErr(true)}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      ) : (
        <div style={{ fontSize: 48, fontWeight: 900, color: BRAND.burgundy }}>بن حبوبة</div>
      )}
    </div>
  );
};

const SignPhoto: React.FC<{
  duration: number;
  scaleFrom?: number;
  scaleTo?: number;
  objectPosition?: string;
  opacity?: number;
}> = ({ duration, scaleFrom = 1.05, scaleTo = 1.15, objectPosition = "42% 34%", opacity = 1 }) => {
  const frame = useCurrentFrame();
  const [err, setErr] = useState(false);
  const scale = interpolate(frame, [0, duration], [scaleFrom, scaleTo], { extrapolateRight: "clamp" });
  if (err) return null;
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <Img
        src={staticFile("habouba-v3/media/sign.jpg")}
        onError={() => setErr(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale})`,
          filter: "contrast(1.1) brightness(0.88) saturate(1.04)",
        }}
      />
    </AbsoluteFill>
  );
};

/* SCENE 01 — REAL SIGN & BRAND IMPACT (00:00–00:04 / 0–120f) */
const Scene01Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame, fps, config: { damping: 15, stiffness: 150 } });
  const barW = interpolate(frame, [10, 48], [0, 780], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: BRAND.mahogany, fontFamily: "Cairo, sans-serif" }}>
      {/* Real storefront sign blurred/darkened edge behind heritage title */}
      <SignPhoto duration={120} scaleFrom={1.08} scaleTo={1.18} objectPosition="35% 32%" opacity={0.34} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(58,31,30,0.68) 0%, rgba(91,53,51,0.52) 48%, rgba(58,31,30,0.92) 100%)",
        }}
      />

      <SudaneseDiamondBand y={0} speed={3.2} />
      <SudaneseDiamondBand bottom={0} speed={-3.2} />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 60px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            transform: `translateY(${(1 - slam) * 70}px) scale(${0.88 + slam * 0.12})`,
          }}
        >
          <div
            style={{
              fontSize: 122,
              fontWeight: 900,
              color: BRAND.ivory,
              lineHeight: 1.15,
              direction: "rtl",
              textShadow: "0 12px 40px rgba(0,0,0,0.55)",
            }}
          >
            محمصة بن حبوبة
          </div>
          <div style={{ width: barW, height: 8, background: BRAND.sand, margin: "28px auto" }} />
          <div
            style={{
              fontSize: 52,
              fontWeight: 800,
              letterSpacing: 6,
              color: BRAND.sand,
            }}
          >
            HABOUBA ROASTERY
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* SCENE 02 — HERITAGE SIGN ILLUSTRATION & MOTIF (00:04–00:08 / 120–240f) */
const Scene02Heritage: React.FC = () => {
  const frame = useCurrentFrame();
  const clipP = interpolate(frame, [0, 32], [100, 0], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const txtOp = interpolate(frame, [24, 52], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: BRAND.burgundy, fontFamily: "Cairo, sans-serif" }}>
      {/* Clean showcase of real storefront sign focused on the habouba illustration & geometric border */}
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          top: 150,
          height: 1120,
          border: `6px solid ${BRAND.ivory}`,
          overflow: "hidden",
          clipPath: `inset(${clipP}% 0 0 0)`,
          boxShadow: "0 28px 70px rgba(20,8,8,0.6)",
        }}
      >
        <SignPhoto duration={120} scaleFrom={1.16} scaleTo={1.26} objectPosition="54% 40%" opacity={1} />
      </div>

      <SudaneseDiamondBand bottom={260} speed={2.2} height={74} />

      <div
        style={{
          position: "absolute",
          bottom: 110,
          left: 60,
          right: 60,
          textAlign: "center",
          direction: "rtl",
          opacity: txtOp,
        }}
      >
        <div style={{ fontSize: 74, fontWeight: 900, color: BRAND.ivory }}>
          تراثٌ سودانيٌّ أصيل
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 03 — PRODUCT 1 REVEAL: 213951.jpg (00:08–00:13 / 240–390f) */
const Scene03Product1: React.FC = () => {
  const frame = useCurrentFrame();
  const slideX = interpolate(frame, [0, 34], [-980, 0], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const txtOp = interpolate(frame, [28, 52], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: BRAND.mahogany, fontFamily: "Cairo, sans-serif" }}>
      <SudaneseDiamondBand y={0} speed={2.4} height={72} />

      {/* Offset burgundy panel for modern architectural depth */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 72,
          bottom: 0,
          width: 460,
          background: BRAND.burgundy,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 170,
          transform: `translateX(${slideX}px)`,
        }}
      >
        <PackFrame src="habouba-v3/media/213951.jpg" width={820} height={1040} border={BRAND.ivory} />
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          bottom: 135,
          left: 60,
          right: 60,
          textAlign: "center",
          direction: "rtl",
          opacity: txtOp,
        }}
      >
        <div style={{ fontSize: 88, fontWeight: 900, color: BRAND.ivory }}>
          بُنٌّ أصليٌّ بثقة
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 04 — PRODUCTS 2 & 3 SHOWCASE (00:13–00:18 / 390–540f) */
const Scene04Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const dropY = interpolate(frame, [0, 26], [-1200, 0], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const wipeX = interpolate(frame, [66, 86], [-1200, 1200], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sideX = interpolate(frame, [74, 102], [1100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <AbsoluteFill style={{ background: BRAND.burgundy, fontFamily: "Cairo, sans-serif" }}>
      {frame < 76 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translateY(${dropY}px)` }}>
          <PackFrame src="habouba-v3/media/213953.jpg" width={840} height={1080} border={BRAND.sand} />
        </AbsoluteFill>
      )}
      {frame >= 76 && (
        <AbsoluteFill style={{ background: BRAND.mahogany, justifyContent: "center", alignItems: "center" }}>
          <div style={{ transform: `translateX(${sideX}px)` }}>
            <PackFrame src="habouba-v3/media/213952.jpg" width={840} height={1080} border={BRAND.ivory} />
          </div>
        </AbsoluteFill>
      )}

      {/* Heritage geometric transition wipe bar */}
      {frame >= 66 && frame <= 86 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: 320,
            background: BRAND.ivory,
            borderLeft: `14px solid ${BRAND.burgundy}`,
            borderRight: `14px solid ${BRAND.burgundy}`,
            transform: `translateX(${wipeX}px)`,
          }}
        />
      )}

      <SudaneseDiamondBand bottom={0} speed={-2.8} height={74} />
    </AbsoluteFill>
  );
};

/* SCENE 05 — KINETIC TYPOGRAPHY (00:18–00:22 / 540–660f) */
const Scene05Typography: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w1 = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const w2 = spring({ frame: frame - 26, fps, config: { damping: 14, stiffness: 150 } });
  const w3 = spring({ frame: frame - 52, fps, config: { damping: 15, stiffness: 145 } });
  const w4 = spring({ frame: frame - 74, fps, config: { damping: 14, stiffness: 155 } });

  return (
    <AbsoluteFill
      style={{
        background: BRAND.burgundy,
        fontFamily: "Cairo, sans-serif",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 64px",
        direction: "rtl",
        textAlign: "center",
      }}
    >
      <SudaneseDiamondBand y={0} speed={2.6} height={74} />
      <SudaneseDiamondBand bottom={0} speed={-2.6} height={74} />

      <div style={{ fontSize: 122, fontWeight: 900, color: BRAND.ivory, opacity: w1, transform: `translateX(${(1 - w1) * 120}px)` }}>
        القهوة...
      </div>
      <div style={{ fontSize: 138, fontWeight: 900, color: BRAND.sand, opacity: w2, marginTop: 14, transform: `translateY(${(1 - w2) * 70}px)` }}>
        مزاج
      </div>
      <div style={{ fontSize: 112, fontWeight: 800, color: BRAND.ivory, opacity: w3, marginTop: 6, transform: `scale(${0.75 + w3 * 0.25})` }}>
        له
      </div>
      <div style={{ fontSize: 142, fontWeight: 900, color: BRAND.white, opacity: w4, marginTop: 4, transform: `translateY(${(1 - w4) * 55}px)` }}>
        عنوان
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 06 — BRAND HERO TRIO (00:22–00:26 / 660–780f) */
const Scene06BrandHero: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 26], [0, 1], { extrapolateRight: "clamp" });
  const lift = interpolate(frame, [0, 120], [26, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: BRAND.mahogany,
        fontFamily: "Cairo, sans-serif",
        padding: "135px 40px 140px",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <SudaneseDiamondBand y={0} speed={2.2} height={72} />
      <SudaneseDiamondBand bottom={0} speed={-2.2} height={72} />

      <div style={{ textAlign: "center", opacity: op, direction: "rtl" }}>
        <div style={{ fontSize: 88, fontWeight: 900, color: BRAND.ivory }}>
          محمصة بن حبوبة
        </div>
        <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: 5, color: BRAND.sand, marginTop: 10 }}>
          HABOUBA ROASTERY
        </div>
      </div>

      <div style={{ display: "flex", gap: 22, alignItems: "center", transform: `translateY(${lift}px)` }}>
        <PackFrame src="habouba-v3/media/213951.jpg" width={305} height={540} padding={8} border={BRAND.sand} />
        <PackFrame src="habouba-v3/media/213953.jpg" width={340} height={620} padding={10} border={BRAND.ivory} />
        <PackFrame src="habouba-v3/media/213952.jpg" width={305} height={540} padding={8} border={BRAND.sand} />
      </div>

      <div style={{ fontSize: 50, fontWeight: 800, color: BRAND.sand, direction: "rtl" }}>
        جودةٌ تُحافظ على ثباتها
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 07 — CONTACT FINALE (00:26–00:30 / 780–900f) */
const Scene07Contact: React.FC = () => {
  const frame = useCurrentFrame();
  const b1 = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const b2 = interpolate(frame, [22, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b3 = interpolate(frame, [46, 66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: BRAND.burgundy,
        fontFamily: "Cairo, sans-serif",
        padding: "110px 52px 115px",
        justifyContent: "space-between",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <SudaneseDiamondBand y={0} speed={2.0} height={66} />
      <SudaneseDiamondBand bottom={0} speed={-2.0} height={66} />

      <div style={{ opacity: b1 }}>
        <div style={{ fontSize: 82, fontWeight: 900, color: BRAND.ivory, direction: "rtl", lineHeight: 1.18 }}>
          محمصة بن حبوبة
        </div>
        <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: 4, color: BRAND.sand, marginTop: 8 }}>
          HABOUBA ROASTERY
        </div>
      </div>

      <div
        style={{
          width: "100%",
          background: BRAND.mahogany,
          padding: "46px 28px",
          borderTop: `8px solid ${BRAND.ivory}`,
          borderBottom: `8px solid ${BRAND.ivory}`,
          opacity: b2,
        }}
      >
        <div style={{ fontSize: 46, fontWeight: 800, color: BRAND.ivory, direction: "rtl", lineHeight: 1.45 }}>
          شرق محطة وقود ماثيو – شمبات
        </div>
        <div style={{ opacity: b3, marginTop: 30 }}>
          <div
            style={{
              fontSize: 70,
              fontWeight: 900,
              color: BRAND.ivory,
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
              color: BRAND.sand,
              direction: "ltr",
              unicodeBidi: "isolate",
              letterSpacing: 3,
            }}
          >
            0111 281 293
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, opacity: b3 }}>
        <PackFrame src="habouba-v3/media/213951.jpg" width={260} height={310} padding={8} border={BRAND.sand} />
        <PackFrame src="habouba-v3/media/213953.jpg" width={280} height={330} padding={8} border={BRAND.ivory} />
        <PackFrame src="habouba-v3/media/213952.jpg" width={260} height={310} padding={8} border={BRAND.sand} />
      </div>
    </AbsoluteFill>
  );
};

export const HaboubaV3: React.FC = () => {
  useCairo();
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.mahogany }}>
      <Audio src={staticFile("habouba-v3/soundtrack.mp3")} />
      <Sequence from={0} durationInFrames={120}>
        <Scene01Opening />
      </Sequence>
      <Sequence from={120} durationInFrames={120}>
        <Scene02Heritage />
      </Sequence>
      <Sequence from={240} durationInFrames={150}>
        <Scene03Product1 />
      </Sequence>
      <Sequence from={390} durationInFrames={150}>
        <Scene04Showcase />
      </Sequence>
      <Sequence from={540} durationInFrames={120}>
        <Scene05Typography />
      </Sequence>
      <Sequence from={660} durationInFrames={120}>
        <Scene06BrandHero />
      </Sequence>
      <Sequence from={780} durationInFrames={120}>
        <Scene07Contact />
      </Sequence>
    </AbsoluteFill>
  );
};
