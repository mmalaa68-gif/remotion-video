import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Easing, Img, staticFile, Audio,
} from "remotion";
import { C, SC, SERIF, MONO, typed, Caret, FakeWindow, ServiceCard, RoughCircle, RoughUnderline, CountUp } from "./components";

const fadeIO = (f: number, a: number, b: number, inD = 8, outD = 8) =>
  Math.min(
    interpolate(f, [a, a + inD], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(f, [b - outD, b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );

const Chars: React.FC<{
  text: string; start: number; gap?: number; size: number; weight?: number; color?: string;
}> = ({ text, start, gap = 2, size, weight = 700, color = C.ink }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{
      display: "flex", fontFamily: SC, fontSize: size, fontWeight: weight, color,
      direction: "rtl", justifyContent: "center",
    }}>
      {text.split("").map((ch, i) => {
        const s = spring({ frame: frame - start - i * gap, fps: 30, config: { damping: 16, stiffness: 160 } });
        return (
          <span key={i} style={{
            display: "inline-block", opacity: s,
            transform: `translateY(${(1 - s) * 26}px)`, whiteSpace: "pre",
          }}>{ch}</span>
        );
      })}
    </div>
  );
};

/* 1. الافتتاح */
const S1: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 0, 150, 6, 10);
  const yearS = spring({ frame: frame - 40, fps: 30, config: { damping: 14, stiffness: 100 } });
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <div style={{
        position: "absolute", top: 220, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 28, color: C.greyDeep, letterSpacing: 4,
        opacity: interpolate(frame, [8, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        direction: "ltr", unicodeBidi: "isolate",
      }}>منذ 2001</div>
      <div style={{ position: "absolute", top: 320, width: "100%" }}>
        <Chars text="مطبعة رقم" start={18} size={92} gap={3} />
      </div>
      <div style={{
        position: "absolute", top: 460, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 36, fontWeight: 500, color: C.ink,
        opacity: interpolate(frame, [55, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        direction: "ltr", unicodeBidi: "isolate",
      }}>MATBAAT RAQAM</div>
      <div style={{
        position: "absolute", top: 580, left: "50%",
        transform: `translateX(-50%) scale(${yearS})`,
        fontFamily: SC, fontSize: 120, fontWeight: 800, color: C.red, opacity: yearS,
        direction: "ltr", unicodeBidi: "isolate",
      }}>2001</div>
      <div style={{
        position: "absolute", top: 780, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 32, color: C.greyDeep, lineHeight: 1.55,
        opacity: interpolate(frame, [90, 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        direction: "rtl", padding: "0 80px",
      }}>
        تأسست في الخرطوم · السوق العربي<br />باسم طارق لخدمات الطباعة
      </div>
    </AbsoluteFill>
  );
};

/* 2. الخدمات */
const S2: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 150, 340, 8, 10);
  const local = frame - 150;
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <div style={{
        position: "absolute", left: 72, right: 72, top: 180,
        fontFamily: SC, fontSize: 48, fontWeight: 700, color: C.ink,
        direction: "rtl", textAlign: "right",
      }}>خدماتنا <span style={{ color: C.red }}>المؤكدة</span></div>
      <ServiceCard label="طباعة أوفست ورقمي" delay={160} x={72} y={320} w={440} />
      <ServiceCard label="كتب · مجلات · دفاتر" delay={175} x={540} y={320} w={440} />
      <ServiceCard label="فواتير وترقيم" delay={190} x={72} y={460} w={440} />
      <ServiceCard label="تصميم جرافيكي" delay={205} x={540} y={460} w={440} />
      <ServiceCard label="قص · تجليد · تغليف" delay={220} x={72} y={600} w={440} />
      <ServiceCard label="أطقم رياضية + أختام" delay={235} x={540} y={600} w={440} />
      <div style={{
        position: "absolute", left: 72, right: 72, top: 820,
        fontFamily: SC, fontSize: 28, color: C.greyDeep, direction: "rtl", textAlign: "center", lineHeight: 1.6,
        opacity: interpolate(local, [100, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        بروشورات · كتالوجات · بوسترات · بطاقات · ملصقات<br />مطبوعات رسمية ومؤسسية
      </div>
    </AbsoluteFill>
  );
};

/* 3. الإثبات */
const S3: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 340, 520, 8, 10);
  const local = frame - 340;
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <div style={{
        position: "absolute", top: 240, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 36, color: C.greyDeep, direction: "rtl",
      }}>أكثر من</div>
      <div style={{ position: "absolute", top: 320, width: "100%", textAlign: "center" }}>
        <CountUp target={25} startFrame={355} duration={45} size={160} />
      </div>
      <div style={{
        position: "absolute", top: 520, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 42, fontWeight: 700, color: C.ink, direction: "rtl",
        opacity: interpolate(local, [50, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>جهة ومؤسسة</div>
      <RoughUnderline x={280} y={600} w={520} delay={400} />
      <div style={{
        position: "absolute", top: 680, left: 80, right: 80,
        display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center",
        opacity: interpolate(local, [80, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        {["حكومي", "بنوك", "صحة", "تعليم", "صناعة", "تجارة", "منظمات", "رياضة"].map((t, i) => (
          <div key={t} style={{
            padding: "14px 28px", background: i % 2 === 0 ? C.ink : C.red, color: "#fff",
            borderRadius: 8, fontFamily: SC, fontSize: 26, fontWeight: 600,
          }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* 4. العودة 2026 */
const S4: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 520, 720, 8, 10);
  const local = frame - 520;
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <div style={{
        position: "absolute", top: 200, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 32, color: C.greyDeep, direction: "rtl",
      }}>2023 · توقّف مؤقت لظروف استثنائية</div>
      <div style={{
        position: "absolute", top: 300, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 56, fontWeight: 800, color: C.ink, direction: "rtl",
      }}>2026 · عودة بانطلاقة جديدة</div>
      <div style={{
        position: "absolute", top: 420, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 40, fontWeight: 700, color: C.red, direction: "rtl",
      }}>الخرطوم بحري</div>
      <div style={{
        position: "absolute", top: 520, width: "100%", textAlign: "center",
        fontFamily: MONO, fontSize: 28, color: C.greyDeep, direction: "ltr", unicodeBidi: "isolate",
        opacity: interpolate(local, [40, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>15.627336, 32.532690</div>
      <div style={{
        position: "absolute", top: 640, left: 120, right: 120, height: 420,
        borderRadius: 16, overflow: "hidden", border: `3px solid ${C.ink}`,
        opacity: interpolate(local, [60, 85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <Img src={staticFile("assets/raqam-ink/map_bahri.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    </AbsoluteFill>
  );
};

/* 5. التواصل + QR */
const S5: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 720, 900, 8, 10);
  const local = frame - 720;
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <div style={{
        position: "absolute", top: 180, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 44, fontWeight: 700, color: C.ink, direction: "rtl",
      }}>تواصل معنا</div>
      <div style={{
        position: "absolute", top: 280, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 36, fontWeight: 600, color: C.red,
        direction: "ltr", unicodeBidi: "isolate",
      }}>0912431693</div>
      <div style={{
        position: "absolute", top: 340, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 24, color: C.greyDeep, direction: "rtl",
      }}>واتساب واتصال</div>
      <div style={{
        position: "absolute", top: 400, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 32, fontWeight: 600, color: C.ink,
        direction: "ltr", unicodeBidi: "isolate",
      }}>0121212414</div>
      <div style={{
        position: "absolute", top: 450, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 22, color: C.greyDeep, direction: "rtl",
      }}>اتصال فقط</div>
      <div style={{
        position: "absolute", top: 560, left: 0, right: 0,
        display: "flex", justifyContent: "center", gap: 80,
        opacity: interpolate(local, [40, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{ textAlign: "center" }}>
          <Img src={staticFile("assets/raqam-ink/qr_whatsapp.png")}
            style={{ width: 220, height: 220, border: `4px solid ${C.ink}`, borderRadius: 12 }} />
          <div style={{ marginTop: 16, fontFamily: SC, fontSize: 24, color: C.ink, direction: "rtl" }}>واتساب</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <Img src={staticFile("assets/raqam-ink/qr_location.png")}
            style={{ width: 220, height: 220, border: `4px solid ${C.ink}`, borderRadius: 12 }} />
          <div style={{ marginTop: 16, fontFamily: SC, fontSize: 24, color: C.ink, direction: "rtl" }}>الموقع</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 6. الخاتمة */
const S6: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - 900;
  const push = interpolate(local, [0, 18], [1.12, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const blur = interpolate(local, [0, 18], [8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: C.ink, transform: `scale(\( {push})`, filter: `blur( \){blur}px)` }}>
      <div style={{
        position: "absolute", top: 520, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 72, fontWeight: 800, color: "#fff", direction: "rtl",
        opacity: interpolate(local, [14, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(local, [14, 30], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
      }}>مطبعة رقم</div>
      <div style={{
        position: "absolute", top: 640, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 32, color: C.red, direction: "ltr", unicodeBidi: "isolate",
        opacity: interpolate(local, [28, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>MATBAAT RAQAM</div>
      <div style={{
        position: "absolute", top: 760, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 28, color: "rgba(255,255,255,0.7)", direction: "rtl",
        opacity: interpolate(local, [40, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>الخرطوم بحري · 2026</div>
    </AbsoluteFill>
  );
};

export const RaqamInkEditorial: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {frame < 150 && <S1 />}
      {frame >= 150 && frame < 340 && <S2 />}
      {frame >= 340 && frame < 520 && <S3 />}
      {frame >= 520 && frame < 720 && <S4 />}
      {frame >= 720 && frame < 900 && <S5 />}
      {frame >= 900 && <S6 />}
      <Audio src={staticFile("assets/raqam-ink/music.mp3")} volume={0.55} />
    </AbsoluteFill>
  );
};
