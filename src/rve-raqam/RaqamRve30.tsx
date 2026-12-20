import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const C = {
  bg: "#0D1F1C",
  bgDeep: "#071210",
  ivory: "#F4F1EA",
  mint: "#2AD198",
  muted: "rgba(244, 241, 234, 0.72)",
};

const FONT = `"RveAlexandria", sans-serif`;

const GridPulse: React.FC = () => {
  const frame = useCurrentFrame();
  const cols = 7;
  const rows = 12;
  return (
    <AbsoluteFill style={{ opacity: 0.24, pointerEvents: "none" }}>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          const dist = Math.hypot(c - 3, r - 5.5);
          const wave = Math.sin(frame * 0.14 - dist * 0.9);
          const s = interpolate(wave, [-1, 1], [0.55, 1.35]);
          const op = interpolate(wave, [-1, 1], [0.18, 0.85]);
          return (
            <div
              key={`${r}-${c}`}
              style={{
                position: "absolute",
                left: 85 + c * 150,
                top: 120 + r * 150,
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: C.mint,
                opacity: op,
                transform: `scale(${s})`,
              }}
            />
          );
        })
      )}
    </AbsoluteFill>
  );
};

const WhipEnter: React.FC<{ children: React.ReactNode; durationInFrames: number }> = ({
  children,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const xIn = interpolate(frame, [0, 12], [110, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const opIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const opOut = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${xIn}px)`,
        opacity: Math.min(opIn, opOut),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Header: React.FC<{ label: string; idx: string }> = ({ label, idx }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      borderBottom: "1px solid rgba(42,209,152,0.32)",
      paddingBottom: 20,
      fontSize: 25,
      fontWeight: 700,
    }}
  >
    <span style={{ color: C.mint }}>{label}</span>
    <span style={{ direction: "ltr", unicodeBidi: "isolate", color: C.muted }}>{idx}</span>
  </div>
);

const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 120 } });
  const spotR = interpolate(frame, [0, 40], [18, 72], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 44%, rgba(42,209,152,0.22) 0%, ${C.bg} ${spotR}%, ${C.bgDeep} 100%)`,
        padding: "160px 80px 230px",
        justifyContent: "space-between",
        color: C.ivory,
        direction: "rtl",
      }}
    >
      <GridPulse />
      <Header label="مطبعة رقم" idx="01 / 05" />
      <div style={{ margin: "auto 0", transform: `scale(${0.92 + 0.08 * pop})`, opacity: pop }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: C.mint, marginBottom: 20 }}>
          MATBAAT RAQAM · <span style={{ direction: "ltr", unicodeBidi: "isolate" }}>2001 – 2026</span>
        </div>
        <h1 style={{ fontSize: 108, fontWeight: 900, lineHeight: 1.42 }}>
          إتقان يُرى<br />
          <span style={{ color: C.mint }}>ويبقى.</span>
        </h1>
        <p style={{ marginTop: 28, fontSize: 33, lineHeight: 1.62, color: C.muted, maxWidth: 820 }}>
          من الخرطوم عام 2001 إلى انطلاقتنا المتجددة في الخرطوم بحري.
        </p>
      </div>
      <div style={{ fontSize: 24, color: C.muted }}>نحوّل الأفكار إلى واقع · ونترك لكل عمل بصمته</div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 6, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill
      style={{
        background: C.ivory,
        color: C.bg,
        padding: "160px 80px 230px",
        justifyContent: "space-between",
        direction: "rtl",
      }}
    >
      <Header label="السجلّ والخبرة" idx="02 / 05" />
      <div style={{ margin: "auto 0", transform: `translateY(${(1 - sp) * 40}px)`, opacity: sp }}>
        <div style={{ fontSize: 196, fontWeight: 900, color: C.bg, lineHeight: 0.96, direction: "ltr", unicodeBidi: "isolate" }}>
          2001
        </div>
        <div style={{ width: 160, height: 8, background: C.mint, margin: "24px 0" }} />
        <h2 style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.48 }}>
          بدأت باسم طارق لخدمات الطباعة<br />في السوق العربي — الخرطوم
        </h2>
        <div
          style={{
            marginTop: 34,
            padding: "26px 32px",
            background: "rgba(13,31,28,0.07)",
            borderRight: `6px solid ${C.mint}`,
            fontSize: 29,
            lineHeight: 1.6,
          }}
        >
          توقف مؤقت في <strong style={{ direction: "ltr", unicodeBidi: "isolate" }}>2023-04-15</strong> لظروف استثنائية، وعودة متجددة في <strong style={{ direction: "ltr", unicodeBidi: "isolate" }}>2026</strong>.
        </div>
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: "rgba(13,31,28,0.68)" }}>خبرة تتجاوز ربع قرن</div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, 180], [1.14, 1.02], { extrapolateRight: "clamp" });
  const pulse = 1 + 0.14 * Math.sin(frame * 0.22);
  return (
    <AbsoluteFill style={{ background: C.bgDeep, direction: "rtl", color: C.ivory }}>
      <Img
        src={staticFile("rve_assets/bahri_map.jpg")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(7,18,16,0.82) 0%, rgba(7,18,16,0.22) 45%, rgba(7,18,16,0.92) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "43%",
          width: 34,
          height: 34,
          marginLeft: -17,
          marginTop: -17,
          borderRadius: "50%",
          background: C.mint,
          border: "5px solid #FFF",
          boxShadow: "0 0 0 22px rgba(42,209,152,0.28)",
          transform: `scale(${pulse})`,
        }}
      />
      <AbsoluteFill style={{ padding: "160px 80px 230px", justifyContent: "space-between" }}>
        <Header label="الموقع الحالي · 2026" idx="03 / 05" />
        <div
          style={{
            marginTop: "auto",
            padding: "32px 36px",
            background: "rgba(7,18,16,0.88)",
            border: `2px solid ${C.mint}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 26,
          }}
        >
          <div>
            <div style={{ fontSize: 24, fontWeight: 700, color: C.mint }}>مطبعة رقم</div>
            <div style={{ fontSize: 54, fontWeight: 900, marginTop: 6 }}>الخرطوم بحري</div>
            <div style={{ fontSize: 25, color: C.muted, marginTop: 8, direction: "ltr", unicodeBidi: "isolate" }}>
              15.627336, 32.532690
            </div>
          </div>
          <div style={{ background: "#FFF", padding: 10 }}>
            <Img src={staticFile("rve_assets/qr_location.png")} style={{ width: 158, height: 158, display: "block" }} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const count = Math.min(25, Math.max(1, Math.round(interpolate(frame, [6, 38], [1, 25], { extrapolateRight: "clamp" }))));
  const items = [
    ["01", "طباعة تجارية ومؤسسية وتجليد وتغليف"],
    ["02", "تصميم جرافيكي وكتالوجات وملصقات وبطاقات"],
    ["03", "أطقم رياضية وأختام وأدواتها"],
  ];
  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        color: C.ivory,
        padding: "160px 80px 230px",
        justifyContent: "space-between",
        direction: "rtl",
      }}
    >
      <GridPulse />
      <Header label="ثقة المؤسسات" idx="04 / 05" />
      <div style={{ margin: "auto 0" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 22, marginBottom: 38 }}>
          <div style={{ fontSize: 168, fontWeight: 900, color: C.mint, lineHeight: 0.95, direction: "ltr", unicodeBidi: "isolate" }}>
            +{count}
          </div>
          <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.45 }}>
            جهة ومؤسسة<br />وثقت بعملنا
          </div>
        </div>
        {items.map(([num, label], idx) => {
          const sp = spring({ frame: frame - (14 + idx * 8), fps, config: { damping: 15 } });
          return (
            <div
              key={num}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "28px 30px",
                marginBottom: 18,
                background: "rgba(244,241,234,0.06)",
                borderRight: `6px solid ${C.mint}`,
                transform: `translateX(${(1 - sp) * 42}px)`,
                opacity: sp,
              }}
            >
              <span style={{ fontSize: 32, fontWeight: 700 }}>{label}</span>
              <span style={{ fontSize: 30, fontWeight: 900, color: C.mint, direction: "ltr", unicodeBidi: "isolate" }}>{num}</span>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 23, color: C.muted }}>حكومي · بنوك · صحة · تعليم · صناعة · منظمات · رياضة</div>
    </AbsoluteFill>
  );
};

const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 4, fps, config: { damping: 15 } });
  const zoom = 1 + 0.015 * Math.sin(frame * 0.14);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, #163832 0%, ${C.bgDeep} 76%)`,
        color: C.ivory,
        padding: "160px 80px 225px",
        justifyContent: "space-between",
        direction: "rtl",
      }}
    >
      <Header label="تواصل مباشر" idx="05 / 05" />
      <div style={{ margin: "auto 0", textAlign: "center", opacity: sp, transform: `scale(${zoom})` }}>
        <div style={{ fontSize: 25, fontWeight: 700, color: C.mint, letterSpacing: "0.22em", direction: "ltr", unicodeBidi: "isolate" }}>
          MATBAAT RAQAM
        </div>
        <h1 style={{ fontSize: 102, fontWeight: 900, lineHeight: 1.4, marginTop: 10 }}>
          مطبعة <span style={{ color: C.mint }}>رقم</span>
        </h1>
        <div
          style={{
            marginTop: 26,
            padding: "24px 32px",
            background: "rgba(244,241,234,0.07)",
            border: "1px solid rgba(42,209,152,0.35)",
            display: "flex",
            justifyContent: "space-around",
          }}
        >
          <div>
            <div style={{ fontSize: 21, color: C.mint, fontWeight: 700 }}>واتساب واتصال</div>
            <div style={{ fontSize: 44, fontWeight: 900, direction: "ltr", unicodeBidi: "isolate" }}>0912431693</div>
          </div>
          <div>
            <div style={{ fontSize: 21, color: C.mint, fontWeight: 700 }}>اتصال فقط</div>
            <div style={{ fontSize: 44, fontWeight: 900, direction: "ltr", unicodeBidi: "isolate" }}>0121212414</div>
          </div>
        </div>
        <div style={{ marginTop: 28, display: "flex", gap: 26 }}>
          <div style={{ flex: 1, background: "#FFF", padding: 16, borderTop: `6px solid ${C.mint}` }}>
            <Img src={staticFile("rve_assets/qr_whatsapp.png")} style={{ width: 214, height: 214, display: "block", margin: "0 auto" }} />
            <div style={{ fontSize: 24, fontWeight: 800, color: C.bg, marginTop: 10 }}>واتساب مباشر</div>
          </div>
          <div style={{ flex: 1, background: "#FFF", padding: 16, borderTop: `6px solid ${C.bg}` }}>
            <Img src={staticFile("rve_assets/qr_location.png")} style={{ width: 214, height: 214, display: "block", margin: "0 auto" }} />
            <div style={{ fontSize: 24, fontWeight: 800, color: C.bg, marginTop: 10 }}>موقع الخريطة</div>
          </div>
        </div>
      </div>
      <div style={{ textAlign: "center", fontSize: 24, color: C.muted }}>الخرطوم بحري · نرحب بكم دائماً</div>
    </AbsoluteFill>
  );
};

export const RaqamRve30: React.FC = () => {
  return (
    <AbsoluteFill style={{ fontFamily: FONT, background: C.bgDeep }}>
      <style>{`
        @font-face {
          font-family: "RveAlexandria";
          src: url("${staticFile("rve_assets/Alexandria.ttf")}") format("truetype");
          font-weight: 100 900;
        }
      `}</style>
      <Audio src={staticFile("rve_assets/rve_audio.mp3")} volume={0.9} />
      <Sequence from={0} durationInFrames={165}><WhipEnter durationInFrames={165}><Scene1 /></WhipEnter></Sequence>
      <Sequence from={165} durationInFrames={180}><WhipEnter durationInFrames={180}><Scene2 /></WhipEnter></Sequence>
      <Sequence from={345} durationInFrames={180}><WhipEnter durationInFrames={180}><Scene3 /></WhipEnter></Sequence>
      <Sequence from={525} durationInFrames={180}><WhipEnter durationInFrames={180}><Scene4 /></WhipEnter></Sequence>
      <Sequence from={705} durationInFrames={195}><WhipEnter durationInFrames={195}><Scene5 /></WhipEnter></Sequence>
    </AbsoluteFill>
  );
};
