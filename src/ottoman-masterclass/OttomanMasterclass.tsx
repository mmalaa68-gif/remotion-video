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
  bg: "#06070a",
  gold: "#d8a84e",
  goldBright: "#f6d894",
  crimson: "#96212b",
  cream: "#f4ecdc",
  muted: "#9aa5b5",
  hairline: "rgba(216,168,78,0.28)",
};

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
  const scale = cameraPush(frame, duration, 1, 1.04);
  const driftX = interpolate(frame, [0, duration], [35, -35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeInOut,
  });
  const glowShift = interpolate(frame, [0, duration], [18, 82], {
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
      {/* Dramatic moving rim light */}
      <div
        style={{
          position: "absolute",
          inset: -120,
          background: `radial-gradient(circle at ${glowShift}% 22%, ${accent}38 0%, transparent 48%), radial-gradient(circle at 20% 85%, rgba(216,168,78,0.14) 0%, transparent 46%)`,
        }}
      />

      {/* Giant translucent historical year watermark */}
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: "50%",
          transform: `translate(-50%, 0) translateX(${driftX}px)`,
          fontSize: 340,
          fontWeight: 900,
          color: "rgba(255,255,255,0.032)",
          letterSpacing: -8,
          whiteSpace: "nowrap",
          userSelect: "none",
          pointerEvents: "none",
          fontFamily: cairo,
          direction: "ltr",
        }}
      >
        {watermark}
      </div>

      {/* Subtle cinematic vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.68) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.82) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Minimal top documentary hairline */}
      <div
        style={{
          position: "absolute",
          top: 66,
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
        <div style={{ fontSize: 25, fontWeight: 800, color: C.gold, letterSpacing: 0.4 }}>
          {chapter} — {title}
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: C.muted }}>{page}</div>
      </div>

      {/* Unboxed free-flowing editorial stage */}
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          padding: "160px 76px 140px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Thin golden bottom timeline bar */}
      <div
        style={{
          position: "absolute",
          bottom: 58,
          right: 68,
          left: 68,
          height: 3,
          background: "rgba(255,255,255,0.12)",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${C.crimson}, ${C.goldBright})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* Free typographic beat (zero box, just thin vertical accent line) */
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
          letterSpacing: 0.2,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: large ? 36 : 33,
          lineHeight: 1.55,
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
  const barW = interpolate(frame, [20, 88], [0, 320], {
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
        opacity: fadeWindow(frame, 180, 20),
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -80,
          background:
            "radial-gradient(circle at 50% 42%, rgba(150,33,43,0.34) 0%, rgba(216,168,78,0.08) 34%, transparent 64%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          fontSize: 380,
          fontWeight: 900,
          color: "rgba(255,255,255,0.025)",
          direction: "ltr",
        }}
      >
        1299
      </div>
      <div
        style={{
          ...riseStyle(frame, fps, 6, 22),
          fontSize: 28,
          fontWeight: 700,
          color: C.gold,
          letterSpacing: 1.2,
          marginBottom: 28,
        }}
      >
        وثائقي تعليمي • التاريخ للصف الثالث الثانوي
      </div>
      <div
        style={{
          ...riseStyle(frame, fps, 18, 40),
          fontFamily: amiri,
          fontSize: 122,
          lineHeight: 1.2,
          color: C.goldBright,
          marginBottom: 22,
        }}
      >
        الدولة العثمانية
      </div>
      <div
        style={{
          width: barW,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`,
          marginBottom: 34,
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
          ...riseStyle(frame, fps, 52, 20),
          marginTop: 50,
          fontSize: 26,
          color: C.muted,
          fontWeight: 600,
        }}
      >
        الدرس الأول • ص 113 – 125
      </div>
    </AbsoluteFill>
  );
};

/* Scene 1: Origins & Manzikert 1071 (360f) — Fixed SVG! */
const SceneOrigins: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [30, 190], [1000, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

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
          marginBottom: 42,
          lineHeight: 1.2,
        }}
      >
        من أواسط آسيا إلى الأناضول
      </div>

      {/* Clean unboxed SVG route map — zero clipping, zero overlap */}
      <div style={{ marginBottom: 52, padding: "10px 0" }}>
        <svg viewBox="0 0 960 270" style={{ width: "100%", height: 270, overflow: "visible" }}>
          <path
            d="M 790 120 Q 635 45, 480 110 T 170 95"
            fill="none"
            stroke="rgba(216,168,78,0.22)"
            strokeWidth="5"
            strokeDasharray="8 10"
          />
          <path
            d="M 790 120 Q 635 45, 480 110 T 170 95"
            fill="none"
            stroke={C.gold}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="1000"
            strokeDashoffset={draw}
          />
          {/* Right */}
          <circle cx="790" cy="120" r="15" fill={C.gold} />
          <text x="790" y="182" fill={C.cream} fontSize="26" fontWeight="800" textAnchor="middle" fontFamily={cairo}>
            أواسط آسيا (القرن 9م)
          </text>
          {/* Center */}
          <circle cx="480" cy="110" r="15" fill={C.crimson} stroke={C.goldBright} strokeWidth="4" />
          <rect x="315" y="192" width="330" height="48" rx="10" fill="rgba(6,7,10,0.9)" />
          <text x="480" y="225" fill={C.goldBright} fontSize="26" fontWeight="800" textAnchor="middle" fontFamily={cairo}>
            الهجرة واعتناق الإسلام
          </text>
          {/* Left */}
          <circle cx="170" cy="95" r="20" fill={C.goldBright} stroke={C.crimson} strokeWidth="5" />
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

/* Scene 2: Caliphate transfer (360f) */
const SceneCaliphate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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
        {/* Vertical timeline spine */}
        <div
          style={{
            position: "absolute",
            right: 12,
            top: 12,
            bottom: 12,
            width: 3,
            background: `linear-gradient(180deg, ${C.crimson}, ${C.goldBright})`,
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

/* Scene 4: Bursa 1326, Orhan & Janissaries (390f) */
const SceneAsiaMinor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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
          marginBottom: 46,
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
        body="دون قتال مقابل 30 ألفاً من عملتهم الذهبية؛ نقل إليها أورخان عاصمة الدولة."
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
      {/* Free horizontal 3-pillar quote */}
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

/* Scene 7: Summary & 3 Review Questions (330f) */
const SceneSummary: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = frame > 130;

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
          marginBottom: 46,
        }}
      >
        اختبر فهمك من الكتاب
      </div>
      {[
        { q: "متى أعلن عثمان الاستقلال التام؟", a: "عام 1299م — ص 117" },
        { q: "من أسس فرق الإنكشارية؟", a: "السلطان أورخان بن عثمان — ص 120" },
        { q: "أين استُشهد مراد الأول بعد انتصاره؟", a: "سهل كوسوفو 1389م — ص 123" },
      ].map((item, i) => (
        <div
          key={item.q}
          style={{
            ...riseStyle(frame, fps, 18 + i * 26),
            paddingBottom: 28,
            marginBottom: 28,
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
            {item.a}
          </div>
        </div>
      ))}
      <div
        style={{
          ...riseStyle(frame, fps, 180),
          marginTop: 22,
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
