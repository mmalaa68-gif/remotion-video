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

// --- Brand Palette (Raqam Corporate Identity) ---
const C = {
  navy: "#0B1628",
  navyDeep: "#060D1A",
  slate: "#13243E",
  gold: "#D8B25E",
  goldSoft: "rgba(216, 178, 94, 0.22)",
  ivory: "#FAF7F0",
  muted: "#B9C3D4",
  green: "#25D366",
};

// --- Motion Tokens (inspired by remotion-motion-kit & remotion-kinetic-kit) ---
const EASE_ENTER = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_EXIT = Easing.bezier(0.7, 0, 0.84, 0);

const FontStyle: React.FC = () => (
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

const BlurRise: React.FC<{
  delay?: number;
  distance?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, distance = 42, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = Math.max(0, frame - delay);
  const p = interpolate(t, [0, 18], [0, 1], {
    easing: EASE_ENTER,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pop = spring({ frame: t, fps, config: { damping: 16, stiffness: 120 } });
  const y = interpolate(p, [0, 1], [distance, 0]);
  const blur = interpolate(p, [0, 1], [12, 0]);
  const scale = interpolate(pop, [0, 1], [0.96, 1]);

  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${y}px) scale(${scale})`,
        filter: blur > 0.2 ? `blur(${blur}px)` : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const LightSweep: React.FC<{ triggerAt?: number }> = ({ triggerAt = 0 }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame - triggerAt, [0, 26], [-130, 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_ENTER,
  });
  const opacity = interpolate(frame - triggerAt, [0, 8, 22, 26], [0, 0.28, 0.16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-20%",
          bottom: "-20%",
          width: "36%",
          left: `${x}%`,
          transform: "skewX(-22deg)",
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(216,178,94,0.65) 50%, rgba(255,255,255,0) 100%)",
        }}
      />
    </div>
  );
};

const FlashCut: React.FC<{ duration?: number }> = ({ duration = 10 }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 2, duration], [0.85, 0.35, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.gold,
        opacity: op,
        pointerEvents: "none",
        mixBlendMode: "screen",
      }}
    />
  );
};

const SafeBg: React.FC<{ photo?: string; photoOpacity?: number }> = ({
  photo,
  photoOpacity = 0.22,
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 220], [1.02, 1.12], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 20% 18%, #162B4D 0%, ${C.navy} 52%, ${C.navyDeep} 100%)`,
      }}
    >
      {photo ? (
        <Img
          src={staticFile(photo)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: photoOpacity,
            transform: `scale(${zoom})`,
            filter: "saturate(0.35) contrast(1.15)",
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(216,178,94,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(216,178,94,0.06) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          opacity: 0.5,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(6,13,26,0.72) 0%, rgba(11,22,40,0.45) 45%, rgba(6,13,26,0.88) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const TopBar: React.FC<{ step: string; label: string }> = ({ step, label }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      width: "100%",
      paddingBottom: 22,
      borderBottom: `2px solid ${C.goldSoft}`,
      direction: "rtl",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div
        style={{
          backgroundColor: C.gold,
          color: C.navyDeep,
          fontSize: 28,
          fontWeight: 900,
          padding: "6px 18px",
          borderRadius: 999,
        }}
      >
        {step}
      </div>
      <div style={{ color: C.ivory, fontSize: 32, fontWeight: 700 }}>{label}</div>
    </div>
    <div style={{ color: C.gold, fontSize: 30, fontWeight: 800, letterSpacing: 1 }}>
      مطبعة رقم
    </div>
  </div>
);

const ServiceCard: React.FC<{
  index: string;
  title: string;
  detail: string;
  delay: number;
}> = ({ index, title, detail, delay }) => (
  <BlurRise
    delay={delay}
    style={{
      position: "relative",
      overflow: "hidden",
      width: "100%",
      background: "rgba(19, 36, 62, 0.86)",
      border: `1.5px solid ${C.goldSoft}`,
      borderRight: `7px solid ${C.gold}`,
      borderRadius: 24,
      padding: "28px 34px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 24,
      direction: "rtl",
    }}
  >
    <LightSweep triggerAt={delay + 12} />
    <div style={{ flex: 1 }}>
      <div style={{ color: C.ivory, fontSize: 44, fontWeight: 800, lineHeight: 1.25 }}>
        {title}
      </div>
      <div style={{ color: C.muted, fontSize: 30, fontWeight: 500, marginTop: 8 }}>
        {detail}
      </div>
    </div>
    <div
      style={{
        color: C.gold,
        fontSize: 40,
        fontWeight: 900,
        opacity: 0.9,
        minWidth: 68,
        textAlign: "left",
      }}
    >
      {index}
    </div>
  </BlurRise>
);

// Scene 1: Hook (0..135)
const SceneHook: React.FC = () => (
  <AbsoluteFill>
    <SafeBg photo="bg_press1.jpg" photoOpacity={0.28} />
    <FlashCut duration={8} />
    <AbsoluteFill
      style={{
        padding: "160px 72px 240px",
        justifyContent: "center",
        alignItems: "center",
        direction: "rtl",
        textAlign: "center",
      }}
    >
      <BlurRise delay={0}>
        <div
          style={{
            display: "inline-block",
            padding: "10px 28px",
            borderRadius: 999,
            border: `2px solid ${C.gold}`,
            color: C.gold,
            fontSize: 32,
            fontWeight: 700,
            marginBottom: 40,
          }}
        >
          الخرطوم بحري • منذ 2001
        </div>
      </BlurRise>
      <BlurRise delay={10}>
        <div style={{ color: C.muted, fontSize: 52, fontWeight: 600, lineHeight: 1.35 }}>
          محتاج مطبعة تجمع بين
        </div>
        <div style={{ color: C.ivory, fontSize: 72, fontWeight: 900, marginTop: 8 }}>
          الدقة والالتزام؟
        </div>
      </BlurRise>
      <BlurRise delay={34} distance={60}>
        <div
          style={{
            marginTop: 58,
            padding: "28px 64px",
            borderRadius: 28,
            backgroundColor: C.gold,
            color: C.navyDeep,
            fontSize: 108,
            fontWeight: 900,
            lineHeight: 1.1,
            boxShadow: "0 24px 70px rgba(216,178,94,0.35)",
          }}
        >
          مطبعة رقم
        </div>
      </BlurRise>
      <BlurRise delay={50}>
        <div style={{ color: C.ivory, fontSize: 38, fontWeight: 600, marginTop: 34 }}>
          امتداد خبرة طارق لخدمات الطباعة
        </div>
      </BlurRise>
    </AbsoluteFill>
  </AbsoluteFill>
);

// Scene 2: Printing Services (135..345)
const ScenePrinting: React.FC = () => (
  <AbsoluteFill>
    <SafeBg photo="bg_press2.jpg" photoOpacity={0.22} />
    <FlashCut duration={8} />
    <AbsoluteFill
      style={{
        padding: "150px 72px 230px",
        direction: "rtl",
        gap: 28,
      }}
    >
      <TopBar step="01" label="خدمات الطباعة" />
      <BlurRise delay={4}>
        <div style={{ color: C.ivory, fontSize: 64, fontWeight: 900, marginTop: 12 }}>
          طباعة متكاملة لكل احتياجاتك
        </div>
      </BlurRise>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 18 }}>
        <ServiceCard index="01" title="الأوفست والديجيتال" detail="كميات تجارية وطباعة سريعة عالية الوضوح" delay={14} />
        <ServiceCard index="02" title="الكتب والمجلات والدفاتر" detail="إصدارات ومطبوعات تعليمية ومؤسسية" delay={30} />
        <ServiceCard index="03" title="الفواتير والإيصالات والترقيم" detail="مستندات تجارية مرقمة ومجهزة للاستخدام اليومي" delay={46} />
        <ServiceCard index="04" title="الأوراق الرسمية (Letterheads)" detail="مطبوعات تعكس هوية شركتك أو مؤسستك" delay={62} />
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

// Scene 3: Design & Advertising (345..555)
const SceneDesign: React.FC = () => (
  <AbsoluteFill>
    <SafeBg photo="bg_press3.jpg" photoOpacity={0.22} />
    <FlashCut duration={8} />
    <AbsoluteFill
      style={{
        padding: "150px 72px 230px",
        direction: "rtl",
        gap: 28,
      }}
    >
      <TopBar step="02" label="التصميم والإعلانات" />
      <BlurRise delay={4}>
        <div style={{ color: C.ivory, fontSize: 64, fontWeight: 900, marginTop: 12 }}>
          مطبوعات تبرز علامتك التجارية
        </div>
      </BlurRise>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 18 }}>
        <ServiceCard index="01" title="بروشورات وكتالوجات" detail="عرض احترافي للمنتجات والخدمات" delay={14} />
        <ServiceCard index="02" title="بوسترات وبنرات" detail="مواد دعائية للحملات والفعاليات" delay={30} />
        <ServiceCard index="03" title="كروت عمل ودعوات وشهادات" detail="لمسة أنيقة للتواصل الرسمي والمناسبات" delay={46} />
        <ServiceCard index="04" title="ستيكرات وملصقات" detail="تخصيص عملي للمنتجات والعبوات" delay={62} />
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

// Scene 4: Special Services & Finishing (555..765)
const SceneFinishing: React.FC = () => (
  <AbsoluteFill>
    <SafeBg photo="bg_press1.jpg" photoOpacity={0.18} />
    <FlashCut duration={8} />
    <AbsoluteFill
      style={{
        padding: "150px 72px 230px",
        direction: "rtl",
        gap: 28,
      }}
    >
      <TopBar step="03" label="التجهيزات والخدمات الخاصة" />
      <BlurRise delay={4}>
        <div style={{ color: C.ivory, fontSize: 64, fontWeight: 900, marginTop: 12 }}>
          إتقان حتى اللمسة الأخيرة
        </div>
      </BlurRise>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 18 }}>
        <ServiceCard index="01" title="الفنايل الرياضية والترقيم" detail="طباعة وترقيم للأندية والفرق والبطولات" delay={14} />
        <ServiceCard index="02" title="تصميم وتصنيع الأختام" detail="أختام رسمية وتجارية جاهزة للعمل" delay={30} />
        <ServiceCard index="03" title="الحافظات والملفات" detail="تنظيم رسمي لعروض الشركات والمستندات" delay={46} />
        <ServiceCard index="04" title="القص والتجليد والتغليف" detail="تشطيب دقيق يحفظ جودة المنتج النهائي" delay={62} />
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

// Scene 5: Sectors & Trust (765..930)
const SceneTrust: React.FC = () => {
  const frame = useCurrentFrame();
  const count = Math.round(
    interpolate(frame, [10, 58], [1, 25], {
      easing: EASE_ENTER,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const sectors = ["المصارف والتمويل", "الصحة والدواء", "التعليم والجامعات", "الصناعة والتجارة", "المنظمات والمؤسسات", "الأندية الرياضية"];
  return (
    <AbsoluteFill>
      <SafeBg photo="bg_press2.jpg" photoOpacity={0.18} />
      <FlashCut duration={8} />
      <AbsoluteFill
        style={{
          padding: "150px 72px 230px",
          direction: "rtl",
          justifyContent: "center",
          gap: 36,
        }}
      >
        <TopBar step="04" label="ثقة القطاعات" />
        <BlurRise delay={6} style={{ textAlign: "center", marginTop: 20 }}>
          <div style={{ color: C.gold, fontSize: 180, fontWeight: 900, lineHeight: 0.95 }}>
            +{count}
          </div>
          <div style={{ color: C.ivory, fontSize: 52, fontWeight: 800, marginTop: 18 }}>
            عميلاً مؤسسياً في مختلف القطاعات
          </div>
        </BlurRise>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 20,
            justifyContent: "center",
            marginTop: 24,
          }}
        >
          {sectors.map((s, i) => (
            <BlurRise key={s} delay={22 + i * 8}>
              <div
                style={{
                  padding: "20px 36px",
                  borderRadius: 20,
                  backgroundColor: "rgba(216,178,94,0.14)",
                  border: `1.5px solid ${C.gold}`,
                  color: C.ivory,
                  fontSize: 36,
                  fontWeight: 700,
                }}
              >
                {s}
              </div>
            </BlurRise>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Scene 6: CTA & Dual QR (930..1140)
const SceneCTA: React.FC = () => (
  <AbsoluteFill>
    <SafeBg photo="bg_press3.jpg" photoOpacity={0.16} />
    <FlashCut duration={10} />
    <AbsoluteFill
      style={{
        padding: "150px 64px 230px",
        direction: "rtl",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
      }}
    >
      <BlurRise delay={4} style={{ textAlign: "center" }}>
        <div style={{ color: C.gold, fontSize: 38, fontWeight: 700 }}>
          الخرطوم بحري • 2026
        </div>
        <div style={{ color: C.ivory, fontSize: 82, fontWeight: 900, marginTop: 8 }}>
          مطبعة رقم
        </div>
        <div style={{ color: C.muted, fontSize: 38, fontWeight: 600, marginTop: 8 }}>
          جاهزون لتنفيذ طلبك الآن
        </div>
      </BlurRise>

      <BlurRise delay={18} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            backgroundColor: "rgba(37, 211, 102, 0.14)",
            border: `2px solid ${C.green}`,
            borderRadius: 24,
            padding: "24px 36px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ color: C.ivory, fontSize: 36, fontWeight: 700 }}>واتساب واتصال</span>
          <span style={{ color: C.ivory, fontSize: 50, fontWeight: 900, direction: "ltr" }}>0912431693</span>
        </div>
        <div
          style={{
            backgroundColor: "rgba(216, 178, 94, 0.12)",
            border: `2px solid ${C.gold}`,
            borderRadius: 24,
            padding: "24px 36px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ color: C.ivory, fontSize: 36, fontWeight: 700 }}>اتصال فقط</span>
          <span style={{ color: C.ivory, fontSize: 50, fontWeight: 900, direction: "ltr" }}>0121212414</span>
        </div>
      </BlurRise>

      <BlurRise delay={34} style={{ display: "flex", gap: 36, justifyContent: "center", marginTop: 12 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ backgroundColor: "#FFFFFF", padding: 14, borderRadius: 20 }}>
            <Img src={staticFile("qr_whatsapp.png")} style={{ width: 220, height: 220 }} />
          </div>
          <div style={{ color: C.ivory, fontSize: 28, fontWeight: 700, marginTop: 12 }}>امسح للواتساب</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ backgroundColor: "#FFFFFF", padding: 14, borderRadius: 20 }}>
            <Img src={staticFile("qr_maps.png")} style={{ width: 220, height: 220 }} />
          </div>
          <div style={{ color: C.ivory, fontSize: 28, fontWeight: 700, marginTop: 12 }}>موقع المطبعة</div>
        </div>
      </BlurRise>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const ServicesReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.navyDeep,
        fontFamily: "'Cairo', 'Noto Naskh Arabic UI', sans-serif",
      }}
    >
      <FontStyle />
      <Sequence from={0} durationInFrames={135}><SceneHook /></Sequence>
      <Sequence from={135} durationInFrames={210}><ScenePrinting /></Sequence>
      <Sequence from={345} durationInFrames={210}><SceneDesign /></Sequence>
      <Sequence from={555} durationInFrames={210}><SceneFinishing /></Sequence>
      <Sequence from={765} durationInFrames={165}><SceneTrust /></Sequence>
      <Sequence from={930} durationInFrames={210}><SceneCTA /></Sequence>

      {/* Progress bar at top safe line */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 72,
          right: 72,
          height: 6,
          backgroundColor: "rgba(255,255,255,0.18)",
          borderRadius: 99,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress}%`,
            backgroundColor: C.gold,
          }}
        />
      </div>

      {/* Audio bed is muxed via ffmpeg in render-services.yml */}
    </AbsoluteFill>
  );
};
