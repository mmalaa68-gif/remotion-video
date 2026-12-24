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
import { cameraPush, easeOut, fadeWindow, riseStyle } from "./motion";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["arabic", "latin"],
});
const { fontFamily: amiri } = loadAmiri("normal", {
  weights: ["700"],
  subsets: ["arabic", "latin"],
});

const C = {
  bg: "#090c11",
  bgSoft: "#141a24",
  gold: "#d7a94c",
  goldLight: "#f4d48c",
  crimson: "#8c222a",
  cream: "#f5eddc",
  muted: "#aab5c6",
  border: "rgba(215,169,76,0.38)",
};

const FrameShell: React.FC<{
  duration: number;
  tag: string;
  page: string;
  children: React.ReactNode;
}> = ({ duration, tag, page, children }) => {
  const frame = useCurrentFrame();
  const opacity = fadeWindow(frame, duration, 15);
  const scale = cameraPush(frame, duration, 1, 1.035);
  const progress = interpolate(frame, [0, duration], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 20% 15%, #1c2432 0%, ${C.bg} 62%)`,
        fontFamily: cairo,
        direction: "rtl",
        color: C.cream,
        opacity,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 80% 85%, rgba(140,34,42,0.22) 0%, transparent 55%)",
        }}
      />
      {/* Top documentary bar */}
      <div
        style={{
          position: "absolute",
          top: 56,
          right: 64,
          left: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${C.border}`,
          paddingBottom: 18,
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: C.gold,
            letterSpacing: 0.4,
          }}
        >
          {tag}
        </div>
        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: C.muted,
            background: "rgba(255,255,255,0.05)",
            padding: "6px 18px",
            borderRadius: 999,
            border: `1px solid ${C.border}`,
          }}
        >
          المرجع: {page}
        </div>
      </div>

      {/* Main animated stage */}
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          padding: "160px 68px 130px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Bottom progress line */}
      <div
        style={{
          position: "absolute",
          bottom: 54,
          right: 64,
          left: 64,
          height: 6,
          background: "rgba(255,255,255,0.1)",
          borderRadius: 99,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${C.crimson}, ${C.gold})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* Scene 0: Opening (0-180) */
const SceneOpening: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lineW = interpolate(frame, [20, 80], [0, 360], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 40%, #24191b 0%, ${C.bg} 70%)`,
        fontFamily: cairo,
        direction: "rtl",
        color: C.cream,
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: 72,
        opacity: fadeWindow(frame, 180, 18),
      }}
    >
      <div
        style={{
          ...riseStyle(frame, fps, 6, 26),
          fontSize: 30,
          fontWeight: 800,
          color: C.gold,
          background: "rgba(215,169,76,0.12)",
          border: `1px solid ${C.border}`,
          padding: "10px 28px",
          borderRadius: 999,
          marginBottom: 42,
        }}
      >
        كتاب التاريخ السوداني — الصف الثالث الثانوي
      </div>
      <div
        style={{
          ...riseStyle(frame, fps, 18, 42),
          fontFamily: amiri,
          fontSize: 112,
          lineHeight: 1.22,
          color: C.goldLight,
          marginBottom: 24,
        }}
      >
        الدولة العثمانية
      </div>
      <div
        style={{
          width: lineW,
          height: 4,
          background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`,
          marginBottom: 32,
        }}
      />
      <div
        style={{
          ...riseStyle(frame, fps, 34, 30),
          fontSize: 44,
          fontWeight: 700,
          color: C.cream,
          maxWidth: 860,
          lineHeight: 1.45,
        }}
      >
        من الجذور الأولى في أواسط آسيا
        <br />
        حتى مواجهة تيمور لنك
      </div>
      <div
        style={{
          ...riseStyle(frame, fps, 52, 20),
          marginTop: 44,
          fontSize: 28,
          color: C.muted,
          fontWeight: 600,
        }}
      >
        الدرس الأول: نشأة الدولة العثمانية (ص 113 – 125)
      </div>
    </AbsoluteFill>
  );
};

/* Scene 1: Origins & Manzikert 1071 (360f) */
const SceneOrigins: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pathDraw = interpolate(frame, [50, 220], [1000, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  return (
    <FrameShell duration={360} tag="1 • الجذور والهجرة وموقعة ملاذكرد" page="ص 114">
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 72,
          color: C.goldLight,
          marginBottom: 28,
        }}
      >
        من أواسط آسيا إلى الأناضول
      </div>

      {/* Animated SVG route diagram */}
      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          border: `1px solid ${C.border}`,
          borderRadius: 28,
          padding: "30px 26px",
          marginBottom: 36,
        }}
      >
        <svg viewBox="0 0 900 260" style={{ width: "100%", height: 260 }}>
          <path
            d="M 800 185 Q 580 65, 450 140 T 110 115"
            fill="none"
            stroke="rgba(215,169,76,0.2)"
            strokeWidth="6"
            strokeDasharray="10 10"
          />
          <path
            d="M 800 185 Q 580 65, 450 140 T 110 115"
            fill="none"
            stroke={C.gold}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="1000"
            strokeDashoffset={pathDraw}
          />
          <circle cx="800" cy="185" r="18" fill={C.gold} />
          <text x="800" y="232" fill={C.cream} fontSize="28" fontWeight="800" textAnchor="middle" fontFamily={cairo}>أواسط آسيا (القرن 9م)</text>
          <circle cx="450" cy="140" r="16" fill={C.crimson} stroke={C.gold} strokeWidth="4" />
          <text x="450" y="192" fill={C.goldLight} fontSize="28" fontWeight="800" textAnchor="middle" fontFamily={cairo}>الهجرة واعتناق الإسلام</text>
          <circle cx="110" cy="115" r="22" fill={C.goldLight} stroke={C.crimson} strokeWidth="6" />
          <text x="145" y="65" fill={C.goldLight} fontSize="30" fontWeight="900" textAnchor="middle" fontFamily={cairo}>ملاذكرد 1071م</text>
        </svg>
      </div>

      <div style={{ display: "grid", gap: 22 }}>
        {[
          { t: "القرن 9 الميلادي", d: "رعاة من الجنس الطوراني، فرسان مهرة، كانوا وثنيين في بيئتهم الأولى." },
          { t: "القرن 10 الميلادي", d: "اعتنقوا الإسلام على المذهب السني، وأسسوا إمارات صغيرة في آسيا الصغرى." },
          { t: "ملاذكرد 1071م", d: "انتصر السلاجقة على البيزنطيين، وأقام الأتراك العثمانيون في آسيا الصغرى واضعين بذور دولتهم." },
        ].map((item, i) => (
          <div
            key={item.t}
            style={{
              ...riseStyle(frame, fps, 28 + i * 24),
              background: C.bgSoft,
              borderRight: `6px solid ${i === 2 ? C.gold : C.crimson}`,
              borderRadius: 18,
              padding: "24px 30px",
            }}
          >
            <div style={{ fontSize: 34, fontWeight: 900, color: C.gold, marginBottom: 6 }}>
              {item.t}
            </div>
            <div style={{ fontSize: 32, lineHeight: 1.5, color: C.cream }}>
              {item.d}
            </div>
          </div>
        ))}
      </div>
    </FrameShell>
  );
};

/* Scene 2: Caliphate transfer (360f) */
const SceneCaliphate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps = [
    { label: "الخلفاء الراشدون", sub: "أبو بكر ← عمر ← عثمان ← علي" },
    { label: "الدولة الأموية", sub: "حتى عام 132هـ" },
    { label: "الدولة العباسية", sub: "حتى الخليفة المتوكل على الله (16)" },
    { label: "مرج دابق 1516م", sub: "انتصار السلطان سليم قرب حلب (923هـ)" },
    { label: "الخلافة العثمانية 1517م", sub: "البيعة للسلطان سليم في الأستانة" },
  ];

  return (
    <FrameShell duration={360} tag="2 • تنقل الخلافة حتى بني عثمان" page="ص 114–115">
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 70,
          color: C.goldLight,
          marginBottom: 38,
        }}
      >
        سلسلة انتقال الخلافة الإسلامية
      </div>
      <div style={{ display: "grid", gap: 22 }}>
        {steps.map((s, i) => (
          <div
            key={s.label}
            style={{
              ...riseStyle(frame, fps, 16 + i * 24, 34),
              display: "flex",
              alignItems: "center",
              gap: 24,
              background: i === steps.length - 1 ? "rgba(215,169,76,0.16)" : C.bgSoft,
              border: `1px solid ${i === steps.length - 1 ? C.gold : "rgba(255,255,255,0.1)"}`,
              borderRadius: 20,
              padding: "24px 28px",
            }}
          >
            <div
              style={{
                width: 66,
                height: 66,
                borderRadius: 999,
                background: i === steps.length - 1 ? C.gold : C.crimson,
                color: i === steps.length - 1 ? "#111" : C.cream,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              {i + 1}
            </div>
            <div>
              <div style={{ fontSize: 36, fontWeight: 900, color: i === steps.length - 1 ? C.goldLight : C.cream }}>
                {s.label}
              </div>
              <div style={{ fontSize: 29, color: C.muted, marginTop: 4 }}>{s.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </FrameShell>
  );
};

/* Scene 3: Ertugrul & 1299 Founding (360f) */
const SceneFounding: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <FrameShell duration={360} tag="3 • أرطغرل وقيام السلطنة العثمانية" page="ص 116–119">
      <div
        style={{
          ...riseStyle(frame, fps, 0),
          fontFamily: amiri,
          fontSize: 70,
          color: C.goldLight,
          marginBottom: 30,
        }}
      >
        من إمارة حدودية إلى سلطنة مستقلة
      </div>

      <div style={{ display: "grid", gap: 24 }}>
        <div style={{ ...riseStyle(frame, fps, 16), background: C.bgSoft, borderRadius: 22, padding: "28px 32px", borderRight: `6px solid ${C.crimson}` }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: C.gold }}>سليمان ثم أرطغرل بن سليمان</div>
          <div style={{ fontSize: 31, lineHeight: 1.55, marginTop: 8 }}>
            دفع المغول القبائل غرباً؛ فقُتل سليمان عند مشارف حلب، وواصل أرطغرل السير إلى خدمة الأمير السلجوقي <b>علاء الدين الثاني</b> الذي أقطعه إمارة قرب <b>أنقرة</b>.
          </div>
        </div>

        <div style={{ ...riseStyle(frame, fps, 48), background: C.bgSoft, borderRadius: 22, padding: "28px 32px", borderRight: `6px solid ${C.gold}` }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: C.goldLight }}>1288م — تولّي عثمان</div>
          <div style={{ fontSize: 31, lineHeight: 1.55, marginTop: 8 }}>
            مُنح ضرب العملة باسمه، وذكر اسمه في خطبة الجمعة، ولقب <b>(بك)</b>.
          </div>
        </div>

        <div style={{ ...riseStyle(frame, fps, 80), background: "rgba(140,34,42,0.22)", border: `2px solid ${C.gold}`, borderRadius: 22, padding: "30px 32px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.goldLight }}>1299م — الاستقلال التام</div>
          <div style={{ fontSize: 31, lineHeight: 1.55, marginTop: 8 }}>
            سقطت دولة السلاجقة بغارة التتار، فأعلن عثمان استقلاله وتأسيس السلطنة، وصار كل سلطان يتقلد <b>سيف مؤسس الدولة</b>.
          </div>
        </div>
      </div>
    </FrameShell>
  );
};

/* Scene 4: Osman, Bursa 1326, Orhan & Janissaries (390f) */
const SceneAsiaMinor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <FrameShell duration={390} tag="4 • التوسع في آسيا الصغرى والإنكشارية" page="ص 119–121">
      <div style={{ ...riseStyle(frame, fps, 0), fontFamily: amiri, fontSize: 68, color: C.goldLight, marginBottom: 28 }}>
        بورصة والإنكشارية وبناء الدولة
      </div>

      <div style={{ display: "grid", gap: 22 }}>
        {[
          { y: "عثمان (1258–1326م)", d: "وصل (يني شهر) وخيّر أمراء الروم بين الإسلام أو الجزية أو الحرب، وهزم ابنه أورخان التتار." },
          { y: "سقوط بورصة 1326م", d: "دون قتال مقابل 30 ألفاً من عملتهم الذهبية؛ ثم نقل أورخان العاصمة إليها." },
          { y: "تأسيس الإنكشارية", d: "فرق جديدة أنشأها أورخان من أسرى المسيحيين صغار السن؛ تربية إسلامية وتدريب عسكري صارم وولاء تام للسلطان." },
          { y: "نيقية 1331م", d: "سقطت دون مقاومة بعد انتصار 1328م، وقضى أورخان 20 عاماً في الإصلاح المدني والعسكري." },
        ].map((item, i) => (
          <div
            key={item.y}
            style={{
              ...riseStyle(frame, fps, 18 + i * 26),
              background: C.bgSoft,
              borderRadius: 20,
              padding: "24px 30px",
              borderRight: `6px solid ${i % 2 === 0 ? C.gold : C.crimson}`,
            }}
          >
            <div style={{ fontSize: 34, fontWeight: 900, color: C.gold }}>{item.y}</div>
            <div style={{ fontSize: 30, lineHeight: 1.5, marginTop: 6 }}>{item.d}</div>
          </div>
        ))}
      </div>
    </FrameShell>
  );
};

/* Scene 5: Europe, Murad I & Kosovo 1389 (390f) */
const SceneEurope: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <FrameShell duration={390} tag="5 • العبور إلى أوروبا ومعركة كوسوفو" page="ص 122–123">
      <div style={{ ...riseStyle(frame, fps, 0), fontFamily: amiri, fontSize: 68, color: C.goldLight, marginBottom: 28 }}>
        مراد الأول وتأسيس الإمبراطورية
      </div>

      <div style={{ display: "grid", gap: 20, marginBottom: 32 }}>
        <div style={{ ...riseStyle(frame, fps, 18), background: C.bgSoft, borderRadius: 20, padding: "24px 28px" }}>
          <div style={{ fontSize: 33, fontWeight: 900, color: C.gold }}>غليبولي ← أول قاعدة في أوروبا</div>
          <div style={{ fontSize: 29, color: C.cream, marginTop: 4 }}>فتحها سليمان بن أورخان، وكانت مفتاحاً للقسطنطينية.</div>
        </div>
        <div style={{ ...riseStyle(frame, fps, 42), background: C.bgSoft, borderRadius: 20, padding: "24px 28px" }}>
          <div style={{ fontSize: 33, fontWeight: 900, color: C.gold }}>أدرنة 1362م — عاصمة السلطنة</div>
          <div style={{ fontSize: 29, color: C.cream, marginTop: 4 }}>ثم فتح مقدونيا وصوفيا وسالونيك في عهد مراد الأول (تولى 1360م).</div>
        </div>
        <div style={{ ...riseStyle(frame, fps, 68), background: "rgba(140,34,42,0.24)", border: `2px solid ${C.crimson}`, borderRadius: 20, padding: "24px 28px" }}>
          <div style={{ fontSize: 35, fontWeight: 900, color: C.goldLight }}>سهل كوسوفو 1389م</div>
          <div style={{ fontSize: 29, color: C.cream, marginTop: 4 }}>انتصر مراد على تحالف الصرب والمجر والبلغار والألبانيين ثم طُعن غدراً فقُتل.</div>
        </div>
      </div>

      {/* Three pillars quote */}
      <div style={{ ...riseStyle(frame, fps, 98), display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {[
          { n: "عثمان", r: "أوجد جنساً" },
          { n: "أورخان", r: "بنى دولة" },
          { n: "مراد الأول", r: "أرسى قواعد الإمبراطورية" },
        ].map((p) => (
          <div
            key={p.n}
            style={{
              background: "rgba(215,169,76,0.12)",
              border: `1px solid ${C.gold}`,
              borderRadius: 18,
              padding: "22px 14px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 34, fontWeight: 900, color: C.goldLight }}>{p.n}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: C.cream, marginTop: 6 }}>{p.r}</div>
          </div>
        ))}
      </div>
    </FrameShell>
  );
};

/* Scene 6: Bayezid I & Timur Lang (330f) */
const SceneBayezid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <FrameShell duration={330} tag="6 • بايزيد الأول وتيمور لنك" page="ص 123–125">
      <div style={{ ...riseStyle(frame, fps, 0), fontFamily: amiri, fontSize: 68, color: C.goldLight, marginBottom: 30 }}>
        انتصار نيقوبولس وخطر الشرق
      </div>
      <div style={{ display: "grid", gap: 22 }}>
        <div style={{ ...riseStyle(frame, fps, 16), background: C.bgSoft, borderRadius: 20, padding: "24px 30px", borderRight: `6px solid ${C.gold}` }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: C.gold }}>معركة نيقوبولس — نهر الطونة</div>
          <div style={{ fontSize: 30, marginTop: 6 }}>هزم بايزيد الأول الجيش الصليبي بقيادة (سجسمند) ملك المجر، واتخذ لقب <b>(سلطان الروم)</b> بإقرار الخليفة العباسي بالقاهرة.</div>
        </div>
        <div style={{ ...riseStyle(frame, fps, 46), background: C.bgSoft, borderRadius: 20, padding: "24px 30px", borderRight: `6px solid ${C.crimson}` }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: C.gold }}>صلح 10 سنوات مع الروم</div>
          <div style={{ fontSize: 30, marginTop: 6 }}>30 ألف ريال • قاضٍ مسلم في القسطنطينية • مسجد في القسطنطينية.</div>
        </div>
        <div style={{ ...riseStyle(frame, fps, 76), background: "rgba(215,169,76,0.12)", border: `1px solid ${C.gold}`, borderRadius: 20, padding: "24px 30px" }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: C.goldLight }}>تيمور لنك (1369م)</div>
          <div style={{ fontSize: 30, marginTop: 6 }}>حكم خراسان وما وراء النهر من عاصمته <b>سمرقند</b>، وامتدت جيوشه من دلهي إلى دمشق، فحوّل بايزيد جيشه شرقاً.</div>
        </div>
      </div>
    </FrameShell>
  );
};

/* Scene 7: Summary & Interactive Review Preview (330f) */
const SceneSummary: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = frame > 135;

  return (
    <FrameShell duration={330} tag="7 • الخلاصة البصرية والمراجعة السريعة" page="ص 113–125">
      <div style={{ ...riseStyle(frame, fps, 0), fontFamily: amiri, fontSize: 68, color: C.goldLight, marginBottom: 28 }}>
        ثلاثة أسئلة لتثبيت الدرس
      </div>
      <div style={{ display: "grid", gap: 22 }}>
        {[
          { q: "1. متى أعلن عثمان الاستقلال التام؟", a: "عام 1299م (ص 117)" },
          { q: "2. من أسس فرق الإنكشارية؟", a: "السلطان أورخان بن عثمان (ص 120)" },
          { q: "3. أين قُتل مراد الأول بعد انتصاره؟", a: "معركة سهل كوسوفو 1389م (ص 123)" },
        ].map((item, i) => (
          <div
            key={item.q}
            style={{
              ...riseStyle(frame, fps, 16 + i * 22),
              background: C.bgSoft,
              border: `1px solid ${reveal ? C.gold : "rgba(255,255,255,0.12)"}`,
              borderRadius: 20,
              padding: "26px 30px",
            }}
          >
            <div style={{ fontSize: 34, fontWeight: 800, color: C.cream }}>{item.q}</div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: C.goldLight,
                marginTop: 10,
                opacity: reveal ? 1 : 0,
                transform: reveal ? "translateY(0)" : "translateY(10px)",
                transition: "all 0.35s ease",
              }}
            >
              ✓ {item.a}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          ...riseStyle(frame, fps, 175),
          marginTop: 36,
          textAlign: "center",
          fontSize: 30,
          fontWeight: 700,
          color: C.muted,
        }}
      >
        أكمل الاختبار التفاعلي الكامل (12 سؤالاً) في ملف المراجعة المرافق
      </div>
    </FrameShell>
  );
};

export const OttomanMasterclass: React.FC = () => {
  return (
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
};
