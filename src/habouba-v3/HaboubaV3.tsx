import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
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

/* Bright Editorial Bold Palette — completely distinct from V2's black & gold */
const P = {
  cream: "#FBF4E8",
  coral: "#E05A2B",
  mint: "#2E8B63",
  yellow: "#F2B705",
  ink: "#1F140E",
  white: "#FFFFFF",
};

const useCairo = () => {
  const [h] = useState(() => delayRender("load-cairo-habouba-v3"));
  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_URL;
    link.rel = "stylesheet";
    link.onload = () => continueRender(h);
    link.onerror = () => continueRender(h);
    document.head.appendChild(link);
  }, [h]);
};

const KineticRibbon: React.FC<{
  text: string;
  bg: string;
  color: string;
  top?: number;
  bottom?: number;
  rotate?: number;
  speed?: number;
}> = ({ text, bg, color, top, bottom, rotate = -3, speed = 7 }) => {
  const frame = useCurrentFrame();
  const tx = -((frame * speed) % 620);
  return (
    <div
      style={{
        position: "absolute",
        left: -120,
        right: -120,
        top,
        bottom,
        background: bg,
        color,
        padding: "16px 0",
        transform: `rotate(${rotate}deg)`,
        overflow: "hidden",
        whiteSpace: "nowrap",
        fontSize: 44,
        fontWeight: 900,
        letterSpacing: 2,
        boxShadow: "0 12px 28px rgba(31,20,14,0.16)",
      }}
    >
      <div style={{ display: "inline-block", transform: `translateX(${tx}px)` }}>
        {`${text}   •   `.repeat(8)}
      </div>
    </div>
  );
};

const ProductCard: React.FC<{
  src: string;
  width: number;
  height: number;
  tilt?: number;
  borderColor?: string;
}> = ({ src, width, height, tilt = 0, borderColor = P.ink }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [err, setErr] = useState(false);
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const scale = interpolate(pop, [0, 1], [0.78, 1]);

  if (err) {
    return (
      <div
        style={{
          width,
          height,
          borderRadius: 40,
          background: P.coral,
          border: `10px solid ${borderColor}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 54,
          fontWeight: 900,
          color: P.cream,
          transform: `scale(${scale}) rotate(${tilt}deg)`,
        }}
      >
        بن حبوبة
      </div>
    );
  }
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 42,
        overflow: "hidden",
        background: P.white,
        border: `10px solid ${borderColor}`,
        boxShadow: "20px 24px 0px rgba(31,20,14,0.92)",
        transform: `scale(${scale}) rotate(${tilt}deg)`,
      }}
    >
      <Img
        src={staticFile(src)}
        onError={() => setErr(true)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
  );
};

/* BEAT 1: PUNCHY HOOK (0–75f / 0–2.5s) */
const Beat1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  return (
    <AbsoluteFill
      style={{
        background: P.yellow,
        fontFamily: "Cairo, sans-serif",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 56px",
        direction: "rtl",
        textAlign: "center",
      }}
    >
      <KineticRibbon text="HABOUBA MOOD" bg={P.ink} color={P.yellow} top={140} rotate={-4} speed={9} />
      <div style={{ transform: `scale(${0.75 + p * 0.25})` }}>
        <div style={{ fontSize: 136, fontWeight: 900, color: P.ink, lineHeight: 1.05 }}>
          صباحك
        </div>
        <div style={{ fontSize: 112, fontWeight: 900, color: P.coral, lineHeight: 1.15 }}>
          بمزاج صح!
        </div>
      </div>
      <KineticRibbon text="بن حبوبة • طاقة اليوم" bg={P.coral} color={P.cream} bottom={165} rotate={3} speed={8} />
    </AbsoluteFill>
  );
};

/* BEAT 2: FAST SPLIT PRODUCT 1 (75–145f / 2.5–4.8s) */
const Beat2Product1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  return (
    <AbsoluteFill style={{ background: P.cream, fontFamily: "Cairo, sans-serif" }}>
      <div style={{ position: "absolute", inset: "0 0 52% 0", background: P.coral }} />
      <div
        style={{
          position: "absolute",
          top: 130,
          left: 60,
          right: 60,
          textAlign: "center",
          fontSize: 96,
          fontWeight: 900,
          color: P.cream,
          direction: "rtl",
          transform: `translateY(${(1 - s) * -50}px)`,
        }}
      >
        من أول رشفة!
      </div>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingTop: 180 }}>
        <ProductCard src="habouba-v3/media/213951.jpg" width={720} height={900} tilt={-3} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* BEAT 3: BOLD STATEMENT (145–210f / 4.8–7.0s) */
const Beat3Bold: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
  return (
    <AbsoluteFill
      style={{
        background: P.mint,
        fontFamily: "Cairo, sans-serif",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 60px",
        direction: "rtl",
        textAlign: "center",
      }}
    >
      <div style={{ transform: `scale(${0.8 + pop * 0.2})` }}>
        <div style={{ fontSize: 124, fontWeight: 900, color: P.yellow, lineHeight: 1.1 }}>
          تحميصة
        </div>
        <div style={{ fontSize: 110, fontWeight: 900, color: P.cream, lineHeight: 1.15 }}>
          بتفرق معاك!
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* BEAT 4: EDITORIAL PRODUCT 2 (210–295f / 7.0–9.8s) */
const Beat4Product2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 14, stiffness: 135 } });
  return (
    <AbsoluteFill style={{ background: P.cream, fontFamily: "Cairo, sans-serif" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "42%", background: P.yellow }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 150 }}>
        <ProductCard src="habouba-v3/media/213953.jpg" width={720} height={880} tilt={3} borderColor={P.coral} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          bottom: 185,
          left: 56,
          right: 56,
          textAlign: "center",
          direction: "rtl",
          opacity: sp,
        }}
      >
        <div style={{ fontSize: 88, fontWeight: 900, color: P.ink, lineHeight: 1.15 }}>
          طعم ثابت
        </div>
        <div style={{ fontSize: 64, fontWeight: 800, color: P.coral, marginTop: 10 }}>
          وريحة بتفرح البيت
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* BEAT 5: RAPID TYPO FLASH (295–350f / 9.8–11.7s) */
const Beat5Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const words = ["كيف", "مزاج", "أصالة"];
  const idx = Math.min(2, Math.floor(frame / 18));
  const bgs = [P.coral, P.ink, P.yellow];
  const fgs = [P.cream, P.yellow, P.ink];
  return (
    <AbsoluteFill
      style={{
        background: bgs[idx],
        fontFamily: "Cairo, sans-serif",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ fontSize: 168, fontWeight: 900, color: fgs[idx] }}>{words[idx]}</div>
    </AbsoluteFill>
  );
};

/* BEAT 6: EDITORIAL PRODUCT 3 (350–440f / 11.7–14.7s) */
const Beat6Product3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 14, stiffness: 135 } });
  return (
    <AbsoluteFill style={{ background: P.coral, fontFamily: "Cairo, sans-serif" }}>
      <KineticRibbon text="FRESH ROAST" bg={P.yellow} color={P.ink} top={95} rotate={2} speed={10} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 265 }}>
        <ProductCard src="habouba-v3/media/213952.jpg" width={740} height={900} tilt={-2} borderColor={P.ink} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          bottom: 160,
          left: 56,
          right: 56,
          textAlign: "center",
          direction: "rtl",
          opacity: sp,
        }}
      >
        <div style={{ fontSize: 92, fontWeight: 900, color: P.cream }}>
          كيف على أصوله
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* BEAT 7: TRIPLE COLLAGE (440–515f / 14.7–17.2s) */
const Beat7Collage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ background: P.cream, fontFamily: "Cairo, sans-serif" }}>
      <div
        style={{
          position: "absolute",
          top: 135,
          left: 56,
          right: 56,
          textAlign: "center",
          direction: "rtl",
          fontSize: 90,
          fontWeight: 900,
          color: P.ink,
          opacity: sp,
        }}
      >
        محمصة بن حبوبة
      </div>
      <div
        style={{
          position: "absolute",
          top: 315,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 28,
        }}
      >
        <ProductCard src="habouba-v3/media/213951.jpg" width={295} height={420} tilt={-6} borderColor={P.coral} />
        <ProductCard src="habouba-v3/media/213953.jpg" width={315} height={450} tilt={0} borderColor={P.ink} />
        <ProductCard src="habouba-v3/media/213952.jpg" width={295} height={420} tilt={6} borderColor={P.mint} />
      </div>
      <KineticRibbon text="HABOUBA ROASTERY" bg={P.mint} color={P.cream} bottom={260} rotate={-2} speed={8} />
      <div
        style={{
          position: "absolute",
          bottom: 120,
          left: 56,
          right: 56,
          textAlign: "center",
          fontSize: 64,
          fontWeight: 900,
          color: P.coral,
          direction: "rtl",
        }}
      >
        مزاجك اليومي جاهز!
      </div>
    </AbsoluteFill>
  );
};

/* BEAT 8: HIGH-CONTRAST BRIGHT CONTACT POSTER (515–660f / 17.2–22.0s) */
const Beat8Contact: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  return (
    <AbsoluteFill
      style={{
        background: P.ink,
        fontFamily: "Cairo, sans-serif",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 56px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 22,
          background: P.yellow,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 22,
          background: P.coral,
        }}
      />
      <div style={{ width: "100%", opacity: sp, transform: `scale(${0.92 + sp * 0.08})` }}>
        <div
          style={{
            display: "inline-block",
            background: P.yellow,
            color: P.ink,
            padding: "12px 44px",
            borderRadius: 999,
            fontSize: 42,
            fontWeight: 900,
            marginBottom: 38,
          }}
        >
          اطلب الآن
        </div>
        <div style={{ fontSize: 84, fontWeight: 900, color: P.cream, direction: "rtl", lineHeight: 1.2 }}>
          محمصة بن حبوبة
        </div>
        <div
          style={{
            fontSize: 42,
            fontWeight: 800,
            letterSpacing: 4,
            color: P.coral,
            marginTop: 12,
          }}
        >
          HABOUBA ROASTERY
        </div>

        <div
          style={{
            marginTop: 52,
            background: P.cream,
            color: P.ink,
            borderRadius: 32,
            padding: "36px 28px",
            border: `6px solid ${P.yellow}`,
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 800, direction: "rtl", lineHeight: 1.45 }}>
            شرق محطة وقود ماثيو – شمبات
          </div>
          <div
            style={{
              marginTop: 32,
              fontSize: 68,
              fontWeight: 900,
              color: P.coral,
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
              fontSize: 68,
              fontWeight: 900,
              color: P.ink,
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
  );
};

export const HaboubaV3: React.FC = () => {
  useCairo();
  return (
    <AbsoluteFill style={{ backgroundColor: P.cream }}>
      <Audio src={staticFile("habouba-v3/soundtrack.mp3")} />
      <Sequence from={0} durationInFrames={75}>
        <Beat1Hook />
      </Sequence>
      <Sequence from={75} durationInFrames={70}>
        <Beat2Product1 />
      </Sequence>
      <Sequence from={145} durationInFrames={65}>
        <Beat3Bold />
      </Sequence>
      <Sequence from={210} durationInFrames={85}>
        <Beat4Product2 />
      </Sequence>
      <Sequence from={295} durationInFrames={55}>
        <Beat5Flash />
      </Sequence>
      <Sequence from={350} durationInFrames={90}>
        <Beat6Product3 />
      </Sequence>
      <Sequence from={440} durationInFrames={75}>
        <Beat7Collage />
      </Sequence>
      <Sequence from={515} durationInFrames={145}>
        <Beat8Contact />
      </Sequence>
    </AbsoluteFill>
  );
};
