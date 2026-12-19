import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// --- Swiss Editorial Print Palette ---
const P = {
  paper: "#F5F2EB",
  paperDeep: "#E9E3D5",
  ink: "#0A0C10",
  inkSoft: "#2E323A",
  red: "#C83E2B",
  brass: "#B8934A",
  green: "#1E9E5A",
  rule: "rgba(10, 12, 16, 0.14)",
};

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

const Fonts: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'Cairo';
      src: url('${staticFile("Cairo.ttf")}') format('truetype');
      font-weight: 200 900;
      font-style: normal;
      font-display: block;
    }
    * { box-sizing: border-box; }
  `}</style>
);

const GrainOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0.045 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      opacity,
      backgroundImage:
        "radial-gradient(rgba(10,12,16,0.9) 0.7px, transparent 0.7px)",
      backgroundSize: "5px 5px",
    }}
  />
);

// Editorial mask reveal (zero linear fade)
const MaskReveal: React.FC<{
  delay?: number;
  duration?: number;
  yFrom?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, duration = 18, yFrom = 72, style, children }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - delay);
  const p = interpolate(t, [0, duration], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ overflow: "hidden", ...style }}>
      <div
        style={{
          transform: `translateY(${interpolate(p, [0, 1], [yFrom, 0])}px)`,
          opacity: interpolate(p, [0, 0.3, 1], [0, 1, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {children}
      </div>
    </div>
  );
};

// SHOT 1: Guillotine Split Hook (0..90 = 3.0s)
const Shot1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const split = interpolate(frame, [0, 18], [50, 0], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(frame, [0, 90], [1.22, 1.04], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flash = interpolate(frame, [0, 4, 14], [0.9, 0.25, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <AbsoluteFill
        style={{
          clipPath: `inset(${split}% 0% ${split}% 0%)`,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile("bg_press1.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "grayscale(0.65) contrast(1.25) brightness(0.62)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(10,12,16,0.6) 0%, rgba(10,12,16,0.22) 48%, rgba(10,12,16,0.88) 100%)",
          }}
        />
        <AbsoluteFill
          style={{
            padding: "160px 72px 230px",
            direction: "rtl",
            justifyContent: "flex-end",
          }}
        >
          <MaskReveal delay={8} duration={16} yFrom={90}>
            <div style={{ color: P.paper, fontSize: 66, fontWeight: 700, lineHeight: 1.2 }}>
              أول انطباع…
            </div>
          </MaskReveal>
          <MaskReveal delay={20} duration={18} yFrom={120}>
            <div style={{ color: P.red, fontSize: 164, fontWeight: 900, lineHeight: 0.98 }}>
              يُطبع.
            </div>
          </MaskReveal>
          <MaskReveal delay={34} duration={14} yFrom={36}>
            <div
              style={{
                width: 140,
                height: 8,
                backgroundColor: P.brass,
                marginTop: 28,
              }}
            />
          </MaskReveal>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundColor: P.paper,
          opacity: flash,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

// SHOT 2: 2001 -> 2026 Match-Cut (90..225 = 4.5s)
const Shot2Heritage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wipe = interpolate(frame, [0, 14], [100, 0], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flipP = spring({ frame: Math.max(0, frame - 48), fps, config: { damping: 14, stiffness: 130 } });
  const oldY = interpolate(flipP, [0, 1], [0, -240]);
  const oldOp = interpolate(flipP, [0, 0.5], [1, 0], { extrapolateRight: "clamp" });
  const newY = interpolate(flipP, [0, 1], [240, 0]);
  const newOp = interpolate(flipP, [0.15, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <AbsoluteFill
        style={{
          backgroundColor: P.paper,
          clipPath: `inset(0% 0% 0% ${wipe}%)`,
          padding: "160px 72px 230px",
          direction: "rtl",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `2px solid ${P.rule}`, paddingBottom: 20 }}>
          <span style={{ color: P.ink, fontSize: 30, fontWeight: 800 }}>مسيرة ممتدة</span>
          <span style={{ color: P.red, fontSize: 30, fontWeight: 900, direction: "ltr" }}>01 / 06</span>
        </div>

        <div style={{ position: "relative", height: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              position: "absolute",
              color: P.ink,
              fontSize: 220,
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: -6,
              transform: `translateY(${oldY}px)`,
              opacity: oldOp,
              direction: "ltr",
            }}
          >
            2001
          </div>
          <div
            style={{
              position: "absolute",
              color: P.red,
              fontSize: 220,
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: -6,
              transform: `translateY(${newY}px)`,
              opacity: newOp,
              direction: "ltr",
            }}
          >
            2026
          </div>
        </div>

        <div style={{ borderTop: `2px solid ${P.ink}`, paddingTop: 28 }}>
          <MaskReveal delay={16} duration={16} yFrom={48}>
            <div style={{ color: P.inkSoft, fontSize: 38, fontWeight: 600 }}>
              طارق لخدمات الطباعة — الخرطوم
            </div>
          </MaskReveal>
          <MaskReveal delay={56} duration={18} yFrom={64}>
            <div style={{ color: P.ink, fontSize: 78, fontWeight: 900, marginTop: 8 }}>
              مطبعة رقم <span style={{ color: P.brass, fontSize: 44 }}>• بحري</span>
            </div>
          </MaskReveal>
        </div>
        <GrainOverlay />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// SHOT 3: Swiss Split Hero — Printing (225..375 = 5.0s)
const Shot3Printing: React.FC = () => {
  const frame = useCurrentFrame();
  const items = [
    "أوفست وديجيتال",
    "كتب ومجلات ودفاتر",
    "فواتير وإيصالات مرقمة",
    "أوراق رسمية",
  ];
  const activeIdx = Math.min(items.length - 1, Math.floor(interpolate(frame, [12, 128], [0, items.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const photoY = interpolate(frame, [0, 150], [-30, 30], { easing: EASE_IN_OUT });

  return (
    <AbsoluteFill style={{ backgroundColor: P.paper, flexDirection: "row" }}>
      {/* Left 38% Parallax Photo */}
      <div style={{ width: "38%", height: "100%", overflow: "hidden", position: "relative", backgroundColor: P.ink }}>
        <Img
          src={staticFile("bg_press2.jpg")}
          style={{
            width: "100%",
            height: "118%",
            objectFit: "cover",
            transform: `translateY(${photoY - 40}px)`,
            filter: "grayscale(0.35) contrast(1.15)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(10,12,16,0.35) 0%, rgba(200,62,43,0.18) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 240,
            left: 28,
            color: P.paper,
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 3,
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
          }}
        >
          OFFSET & DIGITAL
        </div>
      </div>

      {/* Right 62% Swiss Editorial Column */}
      <div
        style={{
          width: "62%",
          height: "100%",
          padding: "160px 56px 230px",
          direction: "rtl",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ color: P.red, fontSize: 30, fontWeight: 900, direction: "ltr", textAlign: "right" }}>02 / 06</div>
          <MaskReveal delay={4} duration={16} yFrom={80}>
            <div style={{ color: P.ink, fontSize: 108, fontWeight: 900, lineHeight: 1.05, marginTop: 18 }}>
              طباعة.
            </div>
          </MaskReveal>
          <div style={{ width: 96, height: 7, backgroundColor: P.red, marginTop: 18 }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
          {items.map((label, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={label}
                style={{
                  borderBottom: `2px solid ${isActive ? P.red : P.rule}`,
                  paddingBottom: 20,
                  transform: `translateX(${isActive ? -14 : 0}px)`,
                  opacity: isActive ? 1 : 0.34,
                }}
              >
                <div style={{ color: isActive ? P.ink : P.inkSoft, fontSize: isActive ? 46 : 38, fontWeight: isActive ? 900 : 600, lineHeight: 1.25 }}>
                  {label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <GrainOverlay />
    </AbsoluteFill>
  );
};

// SHOT 4: 3D Layered Paper Stack — Design & Promo (375..525 = 5.0s)
const Shot4Design: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sheets = [
    { title: "بروشورات وكتالوجات", bg: P.paper, fg: P.ink, accent: P.red, rot: -7, x: -30, y: -250 },
    { title: "بوسترات وبنرات", bg: P.red, fg: P.paper, accent: P.paper, rot: 5, x: 30, y: -90 },
    { title: "كروت وشهادات", bg: P.paperDeep, fg: P.ink, accent: P.brass, rot: -4, x: -20, y: 70 },
    { title: "ستيكرات وملصقات", bg: P.ink, fg: P.paper, accent: P.brass, rot: 3, x: 20, y: 230 },
  ];

  const sweep = interpolate(frame, [20, 125], [-140, 220], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, padding: "150px 64px 230px", direction: "rtl" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <MaskReveal delay={2} duration={16} yFrom={64}>
          <div style={{ color: P.paper, fontSize: 96, fontWeight: 900, lineHeight: 1 }}>حضور.</div>
        </MaskReveal>
        <div style={{ color: P.brass, fontSize: 30, fontWeight: 900, direction: "ltr" }}>03 / 06</div>
      </div>

      <div
        style={{
          flex: 1,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: 1200,
        }}
      >
        {sheets.map((s, i) => {
          const sp = spring({ frame: Math.max(0, frame - 8 - i * 18), fps, config: { damping: 14, stiffness: 105 } });
          const enterY = interpolate(sp, [0, 1], [600, s.y]);
          const enterRot = interpolate(sp, [0, 1], [s.rot * 2.5, s.rot]);
          const enterX = interpolate(sp, [0, 1], [0, s.x]);

          return (
            <div
              key={s.title}
              style={{
                position: "absolute",
                width: 820,
                padding: "46px 52px",
                backgroundColor: s.bg,
                color: s.fg,
                border: `2px solid ${s.accent}`,
                borderRadius: 12,
                boxShadow: "0 30px 70px rgba(0,0,0,0.48)",
                transform: `translate3d(${enterX}px, ${enterY}px, ${i * 20}px) rotate(${enterRot}deg)`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                overflow: "hidden",
              }}
            >
              <div style={{ fontSize: 54, fontWeight: 900 }}>{s.title}</div>
              <div style={{ color: s.accent, fontSize: 40, fontWeight: 900, direction: "ltr" }}>0{i + 1}</div>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  width: 140,
                  left: `${sweep}%`,
                  transform: "skewX(-24deg)",
                  background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)",
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// SHOT 5: Rapid Match-Cut Trio — Special Services (525..660 = 4.5s, 45f each)
const Shot5Trio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sub-shot A: Sports Jerseys (0..45)
  if (frame < 45) {
    const sc = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
    return (
      <AbsoluteFill style={{ backgroundColor: P.ink, alignItems: "center", justifyContent: "center", direction: "rtl" }}>
        <div
          style={{
            color: P.red,
            fontSize: 420,
            fontWeight: 900,
            lineHeight: 0.85,
            transform: `scale(${interpolate(sc, [0, 1], [1.45, 1])})`,
            direction: "ltr",
          }}
        >
          10
        </div>
        <div style={{ color: P.paper, fontSize: 54, fontWeight: 800, marginTop: 28 }}>
          طباعة وترقيم الفنايل الرياضية
        </div>
      </AbsoluteFill>
    );
  }

  // Sub-shot B: Stamps (45..90)
  if (frame < 90) {
    const lf = frame - 45;
    const slam = spring({ frame: lf, fps, config: { damping: 10, stiffness: 200 } });
    const shake = lf < 10 ? Math.sin(lf * 2.8) * (10 - lf) * 1.6 : 0;
    return (
      <AbsoluteFill
        style={{
          backgroundColor: P.paper,
          alignItems: "center",
          justifyContent: "center",
          direction: "rtl",
          transform: `translate(${shake}px, ${shake * 0.6}px)`,
        }}
      >
        <div
          style={{
            width: 390,
            height: 390,
            borderRadius: "50%",
            border: `14px solid ${P.red}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            transform: `scale(${interpolate(slam, [0, 1], [2.1, 1])}) rotate(-10deg)`,
          }}
        >
          <div style={{ color: P.red, fontSize: 82, fontWeight: 900 }}>أختام</div>
          <div style={{ color: P.red, fontSize: 30, fontWeight: 700, marginTop: 6 }}>رسمية وتجارية</div>
        </div>
        <div style={{ color: P.ink, fontSize: 50, fontWeight: 800, marginTop: 68 }}>
          تصميم وتصنيع الأختام
        </div>
        <GrainOverlay />
      </AbsoluteFill>
    );
  }

  // Sub-shot C: Files, Cutting, Binding & Packaging (90..135)
  const lf = frame - 90;
  const open = interpolate(lf, [0, 18], [0, 1], { easing: EASE_OUT, extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: P.red, alignItems: "center", justifyContent: "center", direction: "rtl", padding: "0 72px", textAlign: "center" }}>
      <div
        style={{
          color: P.paper,
          fontSize: 112,
          fontWeight: 900,
          lineHeight: 1.15,
          transform: `scale(${interpolate(open, [0, 1], [0.82, 1])})`,
        }}
      >
        تجليد وتغليف
      </div>
      <div style={{ width: interpolate(open, [0, 1], [0, 420]), height: 8, backgroundColor: P.paper, margin: "28px 0" }} />
      <div style={{ color: P.paper, fontSize: 44, fontWeight: 700 }}>
        ملفات • قص • تشطيب نهائي متقن
      </div>
    </AbsoluteFill>
  );
};

// SHOT 6: Proof Counter +25 (660..795 = 4.5s)
const Shot6Proof: React.FC = () => {
  const frame = useCurrentFrame();
  const count = Math.round(
    interpolate(frame, [6, 48], [1, 25], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const sectors = ["المصارف والتمويل", "الصحة والدواء", "التعليم والجامعات", "الصناعة والتجارة", "المنظمات", "الأندية الرياضية"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: P.paper,
        padding: "160px 72px 230px",
        direction: "rtl",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `2px solid ${P.rule}`, paddingBottom: 20 }}>
        <span style={{ color: P.ink, fontSize: 30, fontWeight: 800 }}>الثقة المؤسسية</span>
        <span style={{ color: P.red, fontSize: 30, fontWeight: 900, direction: "ltr" }}>05 / 06</span>
      </div>

      <div style={{ textAlign: "center" }}>
        <div style={{ color: P.ink, fontSize: 270, fontWeight: 900, lineHeight: 0.9, direction: "ltr" }}>
          +{count}
        </div>
        <div style={{ color: P.red, fontSize: 54, fontWeight: 900, marginTop: 18 }}>
          عميلاً مؤسسياً
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center" }}>
        {sectors.map((sec, i) => (
          <MaskReveal key={sec} delay={22 + i * 7} duration={14} yFrom={34}>
            <div
              style={{
                border: `2px solid ${P.ink}`,
                color: P.ink,
                padding: "14px 30px",
                fontSize: 32,
                fontWeight: 700,
                borderRadius: 999,
              }}
            >
              {sec}
            </div>
          </MaskReveal>
        ))}
      </div>
      <GrainOverlay />
    </AbsoluteFill>
  );
};

// SHOT 7: Real Satellite Map Dive (795..885 = 3.0s)
const Shot7Map: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 90], [1.0, 1.32], {
    easing: EASE_IN_OUT,
    extrapolateRight: "clamp",
  });
  const fadeToZoom = interpolate(frame, [24, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ringScale = interpolate(frame % 45, [0, 45], [0.6, 2.5]);
  const ringOp = interpolate(frame % 45, [0, 45], [0.95, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, overflow: "hidden" }}>
      <Img
        src={staticFile("map_wide.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom})`,
        }}
      />
      <Img
        src={staticFile("map_zoom.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: fadeToZoom,
          transform: `scale(${interpolate(frame, [24, 90], [0.95, 1.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(10,12,16,0.5) 0%, transparent 45%, rgba(10,12,16,0.88) 100%)",
        }}
      />
      {/* Target Radar Ring */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: "50%",
            border: `4px solid ${P.red}`,
            transform: `scale(${ringScale})`,
            opacity: ringOp,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 34,
            height: 34,
            borderRadius: "50%",
            backgroundColor: P.red,
            border: `5px solid ${P.paper}`,
            boxShadow: "0 0 36px rgba(200,62,43,0.9)",
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "150px 72px 240px", justifyContent: "flex-end", direction: "rtl" }}>
        <MaskReveal delay={8} duration={16} yFrom={56}>
          <div style={{ color: P.brass, fontSize: 32, fontWeight: 800 }}>موقعنا الدقيق</div>
          <div style={{ color: P.paper, fontSize: 78, fontWeight: 900, lineHeight: 1.1 }}>
            الخرطوم بحري
          </div>
          <div style={{ color: P.paperDeep, fontSize: 36, fontWeight: 600, marginTop: 8 }}>
            دقة في التنفيذ والتسليم
          </div>
        </MaskReveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// SHOT 8: Studio End-Card & Dual QR (885..1020 = 4.5s)
const Shot8CTA: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: P.paper,
      padding: "150px 64px 230px",
      direction: "rtl",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "space-between",
    }}
  >
    <div style={{ width: "100%", display: "flex", justifyContent: "space-between", borderBottom: `2px solid ${P.rule}`, paddingBottom: 18 }}>
      <span style={{ color: P.ink, fontSize: 28, fontWeight: 800 }}>اطلب الآن</span>
      <span style={{ color: P.red, fontSize: 28, fontWeight: 900, direction: "ltr" }}>06 / 06</span>
    </div>

    <div style={{ textAlign: "center" }}>
      <MaskReveal delay={2} duration={16} yFrom={80}>
        <div style={{ color: P.ink, fontSize: 112, fontWeight: 900, lineHeight: 1.05 }}>
          مطبعة رقم
        </div>
      </MaskReveal>
      <div style={{ width: 160, height: 8, backgroundColor: P.red, margin: "18px auto 0" }} />
    </div>

    <div style={{ display: "flex", gap: 40, justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ backgroundColor: "#FFFFFF", padding: 14, borderRadius: 16, border: `2px solid ${P.ink}` }}>
          <Img src={staticFile("qr_whatsapp.png")} style={{ width: 250, height: 250 }} />
        </div>
        <div style={{ color: P.ink, fontSize: 30, fontWeight: 800, marginTop: 12 }}>واتساب مباشر</div>
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ backgroundColor: "#FFFFFF", padding: 14, borderRadius: 16, border: `2px solid ${P.ink}` }}>
          <Img src={staticFile("qr_maps.png")} style={{ width: 250, height: 250 }} />
        </div>
        <div style={{ color: P.ink, fontSize: 30, fontWeight: 800, marginTop: 12 }}>خريطة الموقع</div>
      </div>
    </div>

    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
      <div
        style={{
          backgroundColor: P.ink,
          color: P.paper,
          padding: "22px 36px",
          borderRadius: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ color: P.green, fontSize: 32, fontWeight: 800 }}>واتساب واتصال</span>
        <span style={{ fontSize: 48, fontWeight: 900, direction: "ltr" }}>0912431693</span>
      </div>
      <div
        style={{
          border: `2.5px solid ${P.ink}`,
          color: P.ink,
          padding: "20px 36px",
          borderRadius: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ color: P.inkSoft, fontSize: 32, fontWeight: 700 }}>اتصال فقط</span>
        <span style={{ fontSize: 48, fontWeight: 900, direction: "ltr" }}>0121212414</span>
      </div>
    </div>
    <GrainOverlay />
  </AbsoluteFill>
);

export const DirectorReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: P.ink,
        fontFamily: "'Cairo', 'Noto Naskh Arabic UI', sans-serif",
      }}
    >
      <Fonts />
      <Sequence from={0} durationInFrames={90}><Shot1Hook /></Sequence>
      <Sequence from={90} durationInFrames={135}><Shot2Heritage /></Sequence>
      <Sequence from={225} durationInFrames={150}><Shot3Printing /></Sequence>
      <Sequence from={375} durationInFrames={150}><Shot4Design /></Sequence>
      <Sequence from={525} durationInFrames={135}><Shot5Trio /></Sequence>
      <Sequence from={660} durationInFrames={135}><Shot6Proof /></Sequence>
      <Sequence from={795} durationInFrames={90}><Shot7Map /></Sequence>
      <Sequence from={885} durationInFrames={135}><Shot8CTA /></Sequence>

      {/* Hairline progress bar */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 72,
          right: 72,
          height: 4,
          backgroundColor: "rgba(184,147,74,0.28)",
          overflow: "hidden",
        }}
      >
        <div style={{ height: "100%", width: `${progress}%`, backgroundColor: P.red }} />
      </div>
    </AbsoluteFill>
  );
};
