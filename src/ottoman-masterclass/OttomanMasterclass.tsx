import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import { cameraPush, easeInOut, easeOut, fadeWindow, riseStyle } from "./motion";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["arabic", "latin"],
});
const { fontFamily: amiri } = loadAmiri("normal", {
  weights: ["700"],
  subsets: ["arabic", "latin"],
});

const C = {
  bg: "#050609",
  gold: "#d8a84e",
  goldBright: "#f7dc9b",
  crimson: "#9a232e",
  cream: "#f5eddd",
  muted: "#9aa6b7",
  hairline: "rgba(216,168,78,0.28)",
};

/* Deterministic ambient golden dust embers */
const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  x: ((i * 73 + 19) % 94) + 3,
  y: ((i * 41 + 11) % 90) + 5,
  size: (i % 3) * 2 + 2.5,
  speed: 0.22 + (i % 5) * 0.08,
  phase: i * 1.15,
}));

const Embers: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
    {EMBERS.map((e, idx) => {
      const top = (e.y - frame * e.speed * 0.14 + 200) % 108 - 4;
      const op = 0.12 + 0.28 * (0.5 + 0.5 * Math.sin(frame * 0.045 + e.phase));
      return (
        <div
          key={idx}
          style={{
            position: "absolute",
            left: `${e.x}%`,
            top: `${top}%`,
            width: e.size,
            height: e.size,
            borderRadius: 999,
            backgroundColor: idx % 4 === 0 ? C.crimson : C.goldBright,
            opacity: op,
            boxShadow: `0 0 ${e.size * 4}px ${idx % 4 === 0 ? C.crimson : C.gold}`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/* Subtle rotating geometric astrolabe ring */
const CompassRing: React.FC<{ frame: number; opacity?: number; size?: number }> = ({
  frame,
  opacity = 0.09,
  size = 680,
}) => (
  <div
    style={{
      position: "absolute",
      top: "50%",
      left: "50%",
      width: size,
      height: size,
      transform: `translate(-50%, -50%) rotate(${frame * 0.08}deg)`,
      opacity,
      pointerEvents: "none",
    }}
  >
    <svg viewBox="0 0 400 400" style={{ width: "100%", height: "100%" }}>
      <circle cx="200" cy="200" r="185" fill="none" stroke={C.gold} strokeWidth="1" strokeDasharray="4 10" />
      <circle cx="200" cy="200" r="145" fill="none" stroke={C.gold} strokeWidth="0.8" />
      <polygon
        points="200,25 225,175 375,200 225,225 200,375 175,225 25,200 175,175"
        fill="none"
        stroke={C.gold}
        strokeWidth="0.9"
      />
      <rect
        x="105"
        y="105"
        width="190"
        height="190"
        fill="none"
        stroke={C.gold}
        strokeWidth="0.7"
        transform="rotate(45 200 200)"
      />
    </svg>
  </div>
);

const DocStage: React.FC<{
  duration: number;
  chapter: string;
  title: string;
  page: string;
  watermark: string;
  accent?: string;
  children: React.ReactNode;
}> = ({ duration, chapter, title, page, watermark, accent = C.crimson, children }) => {
  const frame = useCurrentFrame();
  const opacity = fadeWindow(frame, duration, 18);
  const scale = cameraPush(frame, duration, 1, 1.038);
  const driftX = interpolate(frame, [0, duration], [42, -42], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeInOut,
  });
  const glowShift = interpolate(frame, [0, duration], [14, 86], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeInOut,
  });
  const progress = interpolate(frame, [0, duration], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        fontFamily: cairo,
        direction: "rtl",
        color: C.cream,
        opacity,
        overflow: "hidden",
      }}
    >
      {/* Dynamic anamorphic rim lighting */}
      <div
        style={{
          position: "absolute",
          inset: -140,
          background: `radial-gradient(circle at ${glowShift}% 18%, ${accent}38 0%, transparent 46%), radial-gradient(circle at 22% 84%, rgba(216,168,78,0.14) 0%, transparent 45%)`,
        }}
      />

      <Embers frame={frame} />

      {/* Giant drifting historical year */}
      <div
        style={{
          position: "absolute",
          top: "18%",
          left: "50%",
          transform: `translate(-50%, 0) translateX(${driftX}px)`,
          fontSize: 360,
          fontWeight: 900,
          color: "rgba(255,255,255,0.03)",
          letterSpacing: -10,
          whiteSpace: "nowrap",
          userSelect: "none",
          pointerEvents: "none",
          direction: "ltr",
        }}
      >
        {watermark}
      </div>

      {/* Subtle cinema frame vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, transparent 16%, transparent 84%, rgba(0,0,0,0.84) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Minimal top documentary bar */}
      <div
        style={{
          position: "absolute",
          top: 64,
          right: 68,
          left: 68,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${C.hairline}`,
          paddingBottom: 16,
          zIndex: 10,
        }}
      >
        <div style={{ fontSize: 25, fontWeight: 800, color: C.gold, letterSpacing: 0.3 }}>
          {chapter} — {title}
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: C.muted }}>{page}</div>
      </div>

      {/* Subtle corner marks */}
      <div style={{ position: "absolute", top: 44, right: 44, width: 22, height: 22, borderTop: `2px solid ${C.hairline}`, borderRight: `2px solid ${C.hairline}` }} />
      <div style={{ position: "absolute", top: 44, left: 44, width: 22, height: 22, borderTop: `2px solid ${C.hairline}`, borderLeft: `2px solid ${C.hairline}` }} />
      <div style={{ position: "absolute", bottom: 44, right: 44, width: 22, height: 22, borderBottom: `2px solid ${C.hairline}`, borderRight: `2px solid ${C.hairline}` }} />
      <div style={{ position: "absolute", bottom: 44, left: 44, width: 22, height: 22, borderBottom: `2px solid ${C.hairline}`, borderLeft: `2px solid ${C.hairline}` }} />

      {/* Main unboxed editorial stage */}
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          padding: "152px 76px 136px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Thin golden bottom timeline */}
      <div
        style={{
          position: "absolute",
          bottom: 58,
          right: 68,
          left: 68,
          height: 3,
          background: "rgba(255,255,255,0.1)",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${C.crimson}, ${C.goldBright})`,
            boxShadow: `0 0 12px ${C.gold}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* Free unboxed typographic beat */
const Beat: React.FC<{
  delay: number;
  label: string;
  body: React.ReactNode;
  accent?: string;
  large?: boolean;
}> = ({ delay, label, body, accent = C.gold, large = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...riseStyle(frame, fps, delay, 32),
        borderRight: `4px solid ${accent}`,
        paddingRight: 28,
        marginBottom: large ? 42 : 34,
      }}
    >
      <div
        style={{
          fontSize: large ? 38 : 31,
          fontWeight: 900,
          color: accent,
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: large ? 36 : 32,
          lineHeight: 1.56,
          fontWeight: 600,
          color: C.cream,
        }}
      >
        {body}
      </div>
    </div>
  );
};

/* Scene 0: Opening Title (0-180) */
const SceneOpening: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const barW = interpolate(frame, [20, 92], [0, 360], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        fontFamily: cairo,
        direction: "rtl",
        color: C.cream,
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: "0 72px",
        opacity: fadeWindow(frame, 180, 22),
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -100,
          background:
            "radial-gradient(circle at 50% 44%, rgba(154,35,46,0.36) 0%, rgba(216,168,78,0.1) 34%, transparent 64%)",
        }}
      />
      <Embers frame={frame} />
      <CompassRing frame={frame} opacity={0.14} size={820} />

      <div
        style={{
          ...riseStyle(frame, fps, 6, 22),
          fontSize: 27,
          fontWeight: 700,
          color: C.gold,
          letterSpacing: 1.1,
          marginBottom: 30,
        }}
      >
        وثائقي تعليمي • التاريخ للصف الثالث الثانوي
      </div>
      <div
        style={{
          ...riseStyle(frame, fps, 18, 42),
          fontFamily: amiri,
          fontSize: 126,
          lineHeight: 1.18,
          color: C.goldBright,
          textShadow: "0 12px 48px rgba(216,168,78,0.28)",
          marginBottom: 20,
        }}
      >
        الدولة العثمانية
      </div>
      <div
        style={{
          width: barW,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${C.goldBright}, transparent)`,
          boxShadow: `0 0 18px ${C.gold}`,
          marginBottom: 36,
        }}
      />
      <div
        style={{
          ...riseStyle(frame, fps, 34, 28),
          fontSize: 44,
          fontWeight: 700,
          lineHeight: 1.5,
          color: C.cream,
        }}
      >
        من الجذور الأولى في أواسط آسيا
        <br />
        حتى مواجهة تيمور لنك
      </div>
      <div
        style={{
          ...riseStyle(frame, fps, 52, 18),
          marginTop: 52,
          fontSize: 26,
          color: C.muted,
          fontWeight: 600,
        }}
      >
        الدرس الأول • المرجع الحصري ص 113 – 125
      </div>
    </AbsoluteFill>
  );
};

/* Scene 1: Origins & Manzikert 1071 (360f) — Fixed SVG + Animated Traveler */
const SceneOrigins: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame, [28, 200], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeInOut,
  });
  const draw = 1000 * (1 - t);
  // Approximate traveler dot gliding from right (790,120) -> middle (480,105) -> left (170,95)
  const dotX = interpolate(t, [0, 0.5, 1], [790, 480, 170]);
  const dotY = interpolate(t, [0, 0.25, 0.5, 0.75, 1], [120, 74, 105, 118, 95]);
  const pulse = 1 + 0.25 * Math.sin(frame * 0.14);

  return (
    <DocStage
      duration={360}
      chapter="الفصل الأول"
      title="الجذور والهجرة"
      page="ص 114"
      watermark="1071"
    >
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 80,
          color: C.goldBright,
          marginBottom: 38,
          lineHeight: 1.2,
        }}
      >
        من أواسط آسيا إلى الأناضول
      </div>

      {/* Zero-clip, zero-overlap wide SVG route map */}
      <div style={{ marginBottom: 46 }}>
        <svg viewBox="0 0 960 280" style={{ width: "100%", height: 280, overflow: "visible" }}>
          <path
            d="M 790 120 Q 635 35, 480 105 T 170 95"
            fill="none"
            stroke="rgba(216,168,78,0.22)"
            strokeWidth="5"
            strokeDasharray="8 10"
          />
          <path
            d="M 790 120 Q 635 35, 480 105 T 170 95"
            fill="none"
            stroke={C.gold}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="1000"
            strokeDashoffset={draw}
          />
          {/* Traveling golden spark */}
          <circle cx={dotX} cy={dotY} r={10 * pulse} fill="rgba(247,220,155,0.35)" />
          <circle cx={dotX} cy={dotY} r={6} fill={C.goldBright} />

          {/* Right node */}
          <circle cx="790" cy="120" r="14" fill={C.gold} />
          <rect x="650" y="160" width="280" height="46" rx="10" fill="rgba(5,6,9,0.9)" />
          <text x="790" y="192" fill={C.cream} fontSize="25" fontWeight="800" textAnchor="middle" fontFamily={cairo}>
            أواسط آسيا (القرن 9م)
          </text>

          {/* Center node */}
          <circle cx="480" cy="105" r="14" fill={C.crimson} stroke={C.goldBright} strokeWidth="4" />
          <rect x="315" y="198" width="330" height="48" rx="10" fill="rgba(5,6,9,0.92)" />
          <text x="480" y="231" fill={C.goldBright} fontSize="25" fontWeight="800" textAnchor="middle" fontFamily={cairo}>
            الهجرة واعتناق الإسلام
          </text>

          {/* Left node (Manzikert pulsing target) */}
          <circle cx="170" cy="95" r={26 * (t > 0.92 ? pulse : 0.8)} fill="rgba(216,168,78,0.18)" />
          <circle cx="170" cy="95" r="19" fill={C.goldBright} stroke={C.crimson} strokeWidth="5" />
          <text x="170" y="42" fill={C.goldBright} fontSize="30" fontWeight="900" textAnchor="middle" fontFamily={cairo}>
            ملاذكرد 1071م
          </text>
        </svg>
      </div>

      <Beat
        delay={24}
        label="القرن 9 الميلادي"
        body="رعاة من الجنس الطوراني، فرسان مهرة، كانوا وثنيين في بيئتهم الأولى."
        accent={C.crimson}
      />
      <Beat
        delay={56}
        label="القرن 10 الميلادي"
        body="هاجروا غرباً واعتنقوا الإسلام على المذهب السني، وأسسوا إمارات صغيرة في آسيا الصغرى."
        accent={C.gold}
      />
      <Beat
        delay={88}
        label="موقعة ملاذكرد 1071م"
        body="انتصار السلاجقة على البيزنطيين؛ أقام الأتراك العثمانيون في المنطقة واضعين بذور دولتهم."
        accent={C.goldBright}
      />
    </DocStage>
  );
};

/* Scene 2: Caliphate transfer (360f) — Self-drawing spine */
const SceneCaliphate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spineH = interpolate(frame, [16, 170], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const chain = [
    { t: "الخلفاء الراشدون", d: "أبو بكر ← عمر ← عثمان ← علي" },
    { t: "الدولة الأموية", d: "حتى عام 132هـ" },
    { t: "الدولة العباسية", d: "حتى الخليفة محمد بن يعقوب (المتوكل على الله)" },
    { t: "مرج دابق 1516م", d: "انتصار السلطان سليم قرب حلب (923هـ)" },
    { t: "الخلافة العثمانية 1517م", d: "البيعة للسلطان سليم في الأستانة" },
  ];

  return (
    <DocStage
      duration={360}
      chapter="الفصل الثاني"
      title="تنقل الخلافة"
      page="ص 114–115"
      watermark="1517"
      accent={C.gold}
    >
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 78,
          color: C.goldBright,
          marginBottom: 48,
        }}
      >
        سلسلة انتقال الخلافة
      </div>
      <div style={{ position: "relative", paddingRight: 44 }}>
        <div
          style={{
            position: "absolute",
            right: 12,
            top: 12,
            height: `${spineH}%`,
            maxHeight: "94%",
            width: 3,
            background: `linear-gradient(180deg, ${C.crimson}, ${C.goldBright})`,
            boxShadow: `0 0 10px ${C.gold}`,
          }}
        />
        {chain.map((c, i) => (
          <div
            key={c.t}
            style={{
              ...riseStyle(frame, fps, 18 + i * 26, 28),
              position: "relative",
              marginBottom: 42,
            }}
          >
            <div
              style={{
                position: "absolute",
                right: -41,
                top: 12,
                width: 22,
                height: 22,
                borderRadius: 999,
                background: i === chain.length - 1 ? C.goldBright : C.crimson,
                border: `3px solid ${C.bg}`,
                boxShadow: i === chain.length - 1 ? `0 0 16px ${C.goldBright}` : "none",
              }}
            />
            <div
              style={{
                fontSize: i === chain.length - 1 ? 42 : 36,
                fontWeight: 900,
                color: i === chain.length - 1 ? C.goldBright : C.cream,
              }}
            >
              {c.t}
            </div>
            <div style={{ fontSize: 30, color: C.muted, marginTop: 4 }}>{c.d}</div>
          </div>
        ))}
      </div>
    </DocStage>
  );
};

/* Scene 3: Ertugrul & 1299 Founding (360f) */
const SceneFounding: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <DocStage
      duration={360}
      chapter="الفصل الثالث"
      title="قيام السلطنة"
      page="ص 116–119"
      watermark="1299"
    >
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 80,
          color: C.goldBright,
          marginBottom: 48,
        }}
      >
        ولادة السلطنة العثمانية
      </div>
      <Beat
        delay={18}
        label="سليمان ثم أرطغرل"
        body={
          <>
            قُتل سليمان قرب حلب، وواصل ابنه <b>أرطغرل</b> خدمة الأمير السلجوقي <b>علاء الدين الثاني</b> الذي أقطعه إمارة قرب أنقرة.
          </>
        }
        accent={C.crimson}
      />
      <Beat
        delay={56}
        label="1288م — تولّي عثمان"
        body="مُنح حق ضرب العملة باسمه، وذكر اسمه في خطبة الجمعة، ولقب (بك)."
        accent={C.gold}
      />
      <Beat
        delay={94}
        label="1299م — الاستقلال التام"
        body={
          <>
            بعد غارة التتار وسقوط السلاجقة أعلن عثمان قيام السلطنة، وصار كل سلطان جديد يتقلد <b>سيف مؤسس الدولة</b>.
          </>
        }
        accent={C.goldBright}
        large
      />
    </DocStage>
  );
};

/* Scene 4: Bursa 1326, Orhan & Janissaries (390f) — Animated Gold Figure */
const SceneAsiaMinor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const goldCount = Math.round(
    interpolate(frame, [56, 125], [0, 30000], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easeOut,
    })
  );

  return (
    <DocStage
      duration={390}
      chapter="الفصل الرابع"
      title="آسيا الصغرى"
      page="ص 119–121"
      watermark="1326"
      accent={C.gold}
    >
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 76,
          color: C.goldBright,
          marginBottom: 42,
        }}
      >
        بورصة وتأسيس الإنكشارية
      </div>
      <Beat
        delay={18}
        label="عثمان (1258–1326م)"
        body="وصل يني شهر وخيّر أمراء الروم بين الإسلام أو الجزية أو الحرب، وهزم ابنه أورخان التتار."
        accent={C.crimson}
      />
      <Beat
        delay={54}
        label="1326م — سقوط بورصة"
        body={
          <>
            دون قتال مقابل{" "}
            <span style={{ color: C.goldBright, fontWeight: 900, direction: "ltr", display: "inline-block" }}>
              {goldCount.toLocaleString("en-US")}
            </span>{" "}
            من عملتهم الذهبية؛ نقل إليها أورخان عاصمة الدولة.
          </>
        }
        accent={C.gold}
      />
      <Beat
        delay={92}
        label="فرق الإنكشارية"
        body="أسسها أورخان من أسرى الحرب صغار السن؛ تربية إسلامية وتدريب عسكري صارم وولاء تام للسلطان."
        accent={C.goldBright}
      />
      <Beat
        delay={130}
        label="1331م — نيقية"
        body="سقطت دون مقاومة بعد انتصار 1328م، وتفرغ أورخان 20 عاماً للإصلاح المدني والعسكري."
        accent={C.crimson}
      />
    </DocStage>
  );
};

/* Scene 5: Europe, Murad I & Kosovo 1389 (390f) */
const SceneEurope: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <DocStage
      duration={390}
      chapter="الفصل الخامس"
      title="العبور إلى أوروبا"
      page="ص 122–123"
      watermark="1389"
    >
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 78,
          color: C.goldBright,
          marginBottom: 44,
        }}
      >
        مراد الأول والإمبراطورية
      </div>
      <Beat
        delay={18}
        label="غليبولي ← أول قاعدة أوروبية"
        body="فتحها سليمان بن أورخان، وكانت مفتاحاً للقسطنطينية."
        accent={C.gold}
      />
      <Beat
        delay={54}
        label="أدرنة 1362م"
        body="عاصمة السلطنة حتى سقوط القسطنطينية، تلتها مقدونيا وصوفيا وسالونيك."
        accent={C.crimson}
      />
      <Beat
        delay={90}
        label="سهل كوسوفو 1389م"
        body="انتصار مراد الأول على تحالف الصرب والمجر والبلغار والألبانيين ثم استشهاده طعناً غدراً."
        accent={C.goldBright}
      />
      <div
        style={{
          ...riseStyle(frame, fps, 128),
          marginTop: 28,
          paddingTop: 32,
          borderTop: `1px solid ${C.hairline}`,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 20,
          textAlign: "center",
        }}
      >
        {[
          { n: "عثمان", r: "أوجد جنساً" },
          { n: "أورخان", r: "بنى دولة" },
          { n: "مراد الأول", r: "أرسى الإمبراطورية" },
        ].map((p) => (
          <div key={p.n}>
            <div style={{ fontSize: 38, fontWeight: 900, color: C.goldBright }}>{p.n}</div>
            <div style={{ fontSize: 27, color: C.muted, marginTop: 6 }}>{p.r}</div>
          </div>
        ))}
      </div>
    </DocStage>
  );
};

/* Scene 6: Bayezid I & Timur Lang (330f) */
const SceneBayezid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <DocStage
      duration={330}
      chapter="الفصل السادس"
      title="بايزيد وتيمور لنك"
      page="ص 123–125"
      watermark="1369"
      accent={C.gold}
    >
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 78,
          color: C.goldBright,
          marginBottom: 46,
        }}
      >
        نيقوبولس وخطر الشرق
      </div>
      <Beat
        delay={18}
        label="نيقوبولس — نهر الطونة"
        body={
          <>
            هزم بايزيد الأول الجيش الصليبي بقيادة (سجسمند) ملك المجر، واتخذ لقب <b>سلطان الروم</b>.
          </>
        }
        accent={C.goldBright}
      />
      <Beat
        delay={56}
        label="صلح 10 سنوات مع الروم"
        body="30 ألف ريال • قاضٍ مسلم في القسطنطينية • بناء مسجد في القسطنطينية."
        accent={C.crimson}
      />
      <Beat
        delay={94}
        label="تيمور لنك (1369م)"
        body={
          <>
            حكم خراسان وما وراء النهر من عاصمته <b>سمرقند</b>، وامتدت جيوشه من دلهي إلى دمشق، فتحول بايزيد شرقاً.
          </>
        }
        accent={C.gold}
      />
    </DocStage>
  );
};

/* Scene 7: Summary & 3 Review Questions with Thinking Countdown */
const SceneSummary: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = frame > 155;
  const thinkProgress = interpolate(frame, [40, 155], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <DocStage
      duration={330}
      chapter="المراجعة السريعة"
      title="تثبيت الحقائق"
      page="ص 113–125"
      watermark="?"
    >
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 78,
          color: C.goldBright,
          marginBottom: 24,
        }}
      >
        اختبر فهمك من الكتاب
      </div>
      {/* Reflection countdown hairline */}
      <div
        style={{
          height: 4,
          width: "100%",
          background: "rgba(255,255,255,0.08)",
          marginBottom: 38,
          overflow: "hidden",
          opacity: reveal ? 0 : 1,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${thinkProgress}%`,
            background: C.goldBright,
          }}
        />
      </div>

      {[
        { q: "متى أعلن عثمان الاستقلال التام؟", a: "عام 1299م — ص 117" },
        { q: "من أسس فرق الإنكشارية؟", a: "السلطان أورخان بن عثمان — ص 120" },
        { q: "أين استُشهد مراد الأول بعد انتصاره؟", a: "سهل كوسوفو 1389م — ص 123" },
      ].map((item, i) => (
        <div
          key={item.q}
          style={{
            ...riseStyle(frame, fps, 18 + i * 24),
            paddingBottom: 26,
            marginBottom: 26,
            borderBottom: `1px solid ${C.hairline}`,
          }}
        >
          <div style={{ fontSize: 38, fontWeight: 800, color: C.cream }}>
            {i + 1}. {item.q}
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 900,
              color: C.goldBright,
              marginTop: 10,
              opacity: reveal ? 1 : 0,
              transform: reveal ? "translateY(0)" : "translateY(12px)",
              transition: "all 0.35s ease",
            }}
          >
            ✓ {item.a}
          </div>
        </div>
      ))}
      <div
        style={{
          ...riseStyle(frame, fps, 185),
          marginTop: 18,
          fontSize: 28,
          color: C.muted,
          textAlign: "center",
        }}
      >
        بقية الأسئلة (12 سؤالاً تفاعلياً) في ملف المراجعة المرافق
      </div>
    </DocStage>
  );
};

export const OttomanMasterclass: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Audio src={staticFile("ottoman/soundtrack.mp3")} volume={0.85} />
    <Sequence from={0} durationInFrames={180}><SceneOpening /></Sequence>
    <Sequence from={180} durationInFrames={360}><SceneOrigins /></Sequence>
    <Sequence from={540} durationInFrames={360}><SceneCaliphate /></Sequence>
    <Sequence from={900} durationInFrames={360}><SceneFounding /></Sequence>
    <Sequence from={1260} durationInFrames={390}><SceneAsiaMinor /></Sequence>
    <Sequence from={1650} durationInFrames={390}><SceneEurope /></Sequence>
    <Sequence from={2040} durationInFrames={330}><SceneBayezid /></Sequence>
    <Sequence from={2370} durationInFrames={330}><SceneSummary /></Sequence>
  </AbsoluteFill>
);
