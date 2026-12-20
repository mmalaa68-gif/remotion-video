import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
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
import { ACTS, COLORS } from "./tokens";

const FONT_FAMILY = "AlexandriaProof";
const EASE_OUT = Easing.out(Easing.cubic);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

const Ltr: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{ direction: "ltr", unicodeBidi: "isolate", display: "inline-block", fontFamily: "monospace", ...style }}>
    {children}
  </span>
);

const PressFrameOverlay: React.FC<{ sheetLabel: string }> = ({ sheetLabel }) => {
  const frame = useCurrentFrame();
  const shift = interpolate(frame % 120, [0, 120], [0, 12], { easing: EASE_IN_OUT });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Crop marks at safe corners */}
      <div style={{ position: "absolute", top: 118, left: 42, width: 32, height: 2, backgroundColor: COLORS.carbon }} />
      <div style={{ position: "absolute", top: 102, left: 58, width: 2, height: 32, backgroundColor: COLORS.carbon }} />
      <div style={{ position: "absolute", top: 118, right: 42, width: 32, height: 2, backgroundColor: COLORS.carbon }} />
      <div style={{ position: "absolute", top: 102, right: 58, width: 2, height: 32, backgroundColor: COLORS.carbon }} />
      <div style={{ position: "absolute", bottom: 178, left: 42, width: 32, height: 2, backgroundColor: COLORS.carbon }} />
      <div style={{ position: "absolute", bottom: 162, left: 58, width: 2, height: 32, backgroundColor: COLORS.carbon }} />
      <div style={{ position: "absolute", bottom: 178, right: 42, width: 32, height: 2, backgroundColor: COLORS.carbon }} />
      <div style={{ position: "absolute", bottom: 162, right: 58, width: 2, height: 32, backgroundColor: COLORS.carbon }} />

      {/* Animated CMYK calibration strip */}
      <div
        style={{
          position: "absolute",
          top: 108,
          left: "50%",
          transform: `translateX(calc(-50% + ${shift - 6}px))`,
          display: "flex",
          gap: 6,
          alignItems: "center",
        }}
      >
        {[COLORS.cyan, COLORS.magenta, COLORS.yellow, COLORS.carbon, COLORS.red].map((c) => (
          <div key={c} style={{ width: 26, height: 14, backgroundColor: c }} />
        ))}
        <Ltr style={{ fontSize: 16, fontWeight: 700, color: COLORS.gray, marginLeft: 8 }}>{sheetLabel}</Ltr>
      </div>

      {/* Micro-grain static tile */}
      <AbsoluteFill
        style={{
          opacity: 0.045,
          mixBlendMode: "overlay",
          backgroundImage: `url(${staticFile("proof/grain.png")})`,
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px",
        }}
      />
    </AbsoluteFill>
  );
};

const Act1Proof: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const zoom = interpolate(frame, [0, 225], [1.08, 1.0], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [204, 225], [1, 0], { easing: EASE_IN_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.white,
        padding: "160px 66px 228px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `2px solid ${COLORS.carbon}`, paddingBottom: 16 }}>
        <span style={{ color: COLORS.carbon, fontSize: 25, fontWeight: 800 }}>ورقة فحص المطبعة</span>
        <Ltr style={{ fontSize: 22, fontWeight: 700, color: COLORS.red }}>PROOF-2026-001 · 01/04</Ltr>
      </div>

      <div style={{ transform: `translateY(${(1 - enter) * 44}px)`, opacity: enter }}>
        <div style={{ color: COLORS.red, fontSize: 30, fontWeight: 800, marginBottom: 12 }}>
          دقة تنفيذ · <Ltr style={{ fontFamily: FONT_FAMILY, color: COLORS.red }}>2001 — 2026</Ltr>
        </div>
        <div style={{ color: COLORS.carbon, fontSize: 122, fontWeight: 900, lineHeight: 1.15 }}>
          مطبعة رقم
        </div>
        <Ltr style={{ fontSize: 28, fontWeight: 700, color: COLORS.gray, letterSpacing: 4, marginTop: 10 }}>
          MATBAAT RAQAM / OFFSET &amp; DIGITAL
        </Ltr>
      </div>

      <div style={{ border: `2px solid ${COLORS.carbon}`, padding: 10, backgroundColor: COLORS.off }}>
        <div style={{ height: 610, overflow: "hidden", position: "relative" }}>
          <Img src={staticFile("proof/press_hero.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
          <div style={{ position: "absolute", bottom: 16, right: 16, backgroundColor: COLORS.red, color: COLORS.white, padding: "6px 16px", fontSize: 22, fontWeight: 700 }}>
            الخرطوم بحري
          </div>
        </div>
      </div>

      <PressFrameOverlay sheetLabel="CMYK / K100" />
    </AbsoluteFill>
  );
};

const Act2Timeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [248, 270], [1, 0], { easing: EASE_IN_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bar = interpolate(frame, [24, 145], [0, 100], { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 270], [1.06, 1.0], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const cardIn = spring({ frame: frame - 10, fps, config: { damping: 18, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.white,
        padding: "160px 66px 228px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeIn * fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `2px solid ${COLORS.carbon}`, paddingBottom: 16 }}>
        <span style={{ color: COLORS.carbon, fontSize: 25, fontWeight: 800 }}>سجل التأسيس</span>
        <Ltr style={{ fontSize: 22, fontWeight: 700, color: COLORS.red }}>HIST-LOG · 02/04</Ltr>
      </div>

      <div style={{ border: `2px solid ${COLORS.carbon}`, padding: 10, backgroundColor: COLORS.off }}>
        <div style={{ height: 500, overflow: "hidden" }}>
          <Img src={staticFile("proof/cmyk_check.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
        </div>
      </div>

      <div style={{ border: `2px solid ${COLORS.carbon}`, padding: "36px 38px", backgroundColor: COLORS.off, transform: `translateY(${(1 - cardIn) * 36}px)`, opacity: cardIn }}>
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${COLORS.rule}`, paddingBottom: 20, marginBottom: 24 }}>
          <div>
            <Ltr style={{ fontSize: 48, fontWeight: 900, color: COLORS.carbon }}>2001</Ltr>
            <div style={{ fontSize: 22, color: COLORS.gray, fontWeight: 600 }}>طارق لخدمات الطباعة</div>
          </div>
          <div>
            <Ltr style={{ fontSize: 48, fontWeight: 900, color: COLORS.red }}>2023</Ltr>
            <div style={{ fontSize: 22, color: COLORS.gray, fontWeight: 600 }}>توقف مؤقت</div>
          </div>
          <div>
            <Ltr style={{ fontSize: 48, fontWeight: 900, color: COLORS.carbon }}>2026</Ltr>
            <div style={{ fontSize: 22, color: COLORS.gray, fontWeight: 600 }}>مطبعة رقم</div>
          </div>
        </div>
        <div style={{ width: "100%", height: 14, backgroundColor: COLORS.rule, overflow: "hidden", marginBottom: 22 }}>
          <div style={{ width: `${bar}%`, height: "100%", backgroundColor: COLORS.red }} />
        </div>
        <div style={{ fontSize: 29, fontWeight: 700, color: COLORS.carbon, lineHeight: 1.48 }}>
          انطلاقة أولى في الخرطوم… وتوقف مؤقت بسبب ظروف استثنائية، ثم عودة قوية في الخرطوم بحري.
        </div>
      </div>

      <PressFrameOverlay sheetLabel="REG-OK / 300DPI" />
    </AbsoluteFill>
  );
};

const SPECS = [
  { code: "SPEC-01", name: "طباعة تجارية ومؤسسية", note: "أوفست · رقمي · كتب · فواتير" },
  { code: "SPEC-02", name: "التصميم الجرافيكي", note: "بروشورات · كتالوجات · بوسترات" },
  { code: "SPEC-03", name: "التشطيب والتغليف", note: "قص · تجليد · حافظات وملفات" },
  { code: "SPEC-04", name: "الأطقم الرياضية والترقيم", note: "طباعة احترافية واضحة" },
  { code: "SPEC-05", name: "تصميم وإنتاج الأختام", note: "مع الأدوات المرتبطة بها" },
];

const Act3Specs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [263, 285], [1, 0], { easing: EASE_IN_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const count = Math.round(interpolate(frame, [14, 82], [0, 25], { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.white,
        padding: "160px 66px 228px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeIn * fadeOut,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `2px solid ${COLORS.carbon}`, paddingBottom: 16 }}>
        <span style={{ color: COLORS.carbon, fontSize: 25, fontWeight: 800 }}>جدول المواصفات والخدمات</span>
        <Ltr style={{ fontSize: 22, fontWeight: 700, color: COLORS.red }}>SPEC-TBL · 03/04</Ltr>
      </div>

      <div style={{ backgroundColor: COLORS.carbon, color: COLORS.white, padding: "26px 34px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <Ltr style={{ fontSize: 78, fontWeight: 900, color: COLORS.yellow, lineHeight: 1 }}>+{count}</Ltr>
          <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>جهة ومؤسسة نخدمها</div>
        </div>
        <div style={{ fontSize: 21, color: "#D4D4D4", maxWidth: 330, lineHeight: 1.55, textAlign: "left" }}>
          حكومي · مصرفي · صحي · تعليمي · صناعي · إنشائي · منظمات · ضيافة · رياضي
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {SPECS.map((sp, idx) => {
          const p = spring({ frame: frame - (28 + idx * 12), fps, config: { damping: 18, stiffness: 125 } });
          return (
            <div
              key={sp.code}
              style={{
                border: `2px solid ${COLORS.carbon}`,
                borderRight: `10px solid ${idx % 2 === 0 ? COLORS.red : COLORS.carbon}`,
                padding: "20px 26px",
                backgroundColor: COLORS.off,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transform: `translateX(${(1 - p) * 44}px)`,
                opacity: p,
              }}
            >
              <div>
                <div style={{ fontSize: 31, fontWeight: 800, color: COLORS.carbon }}>{sp.name}</div>
                <div style={{ fontSize: 22, fontWeight: 500, color: COLORS.gray, marginTop: 4 }}>{sp.note}</div>
              </div>
              <Ltr style={{ fontSize: 20, fontWeight: 700, color: COLORS.red }}>{sp.code}</Ltr>
            </div>
          );
        })}
      </div>

      <PressFrameOverlay sheetLabel="PASS / QC-OK" />
    </AbsoluteFill>
  );
};

const Act4Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 130], [1.22, 1.0], { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cardIn = spring({ frame: frame - 14, fps, config: { damping: 16, stiffness: 115 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.white,
        padding: "160px 66px 228px",
        justifyContent: "space-between",
        direction: "rtl",
        opacity: fadeIn,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `2px solid ${COLORS.carbon}`, paddingBottom: 16 }}>
        <span style={{ color: COLORS.carbon, fontSize: 25, fontWeight: 800 }}>الموقع والتواصل المباشر</span>
        <Ltr style={{ fontSize: 22, fontWeight: 700, color: COLORS.red }}>LOC-QR · 04/04</Ltr>
      </div>

      <div style={{ border: `2px solid ${COLORS.carbon}`, padding: 8, backgroundColor: COLORS.off }}>
        <div style={{ position: "relative", height: 470, overflow: "hidden" }}>
          <Img src={staticFile("proof/bahri_map.png")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
          <div style={{ position: "absolute", top: 18, right: 18, backgroundColor: COLORS.red, color: COLORS.white, padding: "7px 20px", fontSize: 23, fontWeight: 700 }}>
            الخرطوم بحري
          </div>
        </div>
      </div>

      <div style={{ border: `2px solid ${COLORS.carbon}`, padding: "26px 24px", backgroundColor: COLORS.off, display: "flex", justifyContent: "space-around", alignItems: "center", transform: `translateY(${(1 - cardIn) * 32}px)`, opacity: cardIn }}>
        <div style={{ textAlign: "center" }}>
          <Img src={staticFile("proof/qr_wa.png")} style={{ width: 196, height: 196 }} />
          <div style={{ color: COLORS.carbon, fontSize: 24, fontWeight: 800, marginTop: 10 }}>واتساب مباشر</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <Img src={staticFile("proof/qr_map.png")} style={{ width: 196, height: 196 }} />
          <div style={{ color: COLORS.carbon, fontSize: 24, fontWeight: 800, marginTop: 10 }}>موقع المطبعة</div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ backgroundColor: COLORS.red, color: COLORS.white, padding: "18px 30px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 33, fontWeight: 800 }}>
          <span>واتساب واتصال</span>
          <Ltr style={{ letterSpacing: 1 }}>0912431693</Ltr>
        </div>
        <div style={{ backgroundColor: COLORS.carbon, color: COLORS.white, padding: "18px 30px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 33, fontWeight: 800 }}>
          <span>اتصال فقط</span>
          <Ltr style={{ letterSpacing: 1 }}>0121212414</Ltr>
        </div>
      </div>

      <PressFrameOverlay sheetLabel="APPROVED / FINAL" />
    </AbsoluteFill>
  );
};

export const ProofSheet35: React.FC = () => {
  const [fontHandle] = useState(() => delayRender("Loading Alexandria font"));

  useEffect(() => {
    const face = new FontFace(FONT_FAMILY, `url(${staticFile("Alexandria.ttf")})`, { weight: "100 900" });
    face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        continueRender(fontHandle);
      })
      .catch(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ fontFamily: `${FONT_FAMILY}, sans-serif`, backgroundColor: COLORS.white }}>
      <Sequence from={ACTS.p1.from} durationInFrames={ACTS.p1.dur}>
        <Act1Proof />
      </Sequence>
      <Sequence from={ACTS.p2.from} durationInFrames={ACTS.p2.dur}>
        <Act2Timeline />
      </Sequence>
      <Sequence from={ACTS.p3.from} durationInFrames={ACTS.p3.dur}>
        <Act3Specs />
      </Sequence>
      <Sequence from={ACTS.p4.from} durationInFrames={ACTS.p4.dur}>
        <Act4Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
