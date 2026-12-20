import React from "react";
import {
  AbsoluteFill, useCurrentFrame, spring, interpolate, Easing, Img, staticFile, Audio,
} from "remotion";
import {
  C, SC, MONO, Chars, RedBar, Badge, ServiceRow, RoughCircle, RoughUnderline, CountUp, HRule, Grain,
} from "./components";

const fadeIO = (f: number, a: number, b: number, inD = 8, outD = 10) =>
  Math.min(
    interpolate(f, [a, a + inD], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(f, [b - outD, b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );

const S1: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 0, 160, 6, 12);
  const yearS = spring({ frame: frame - 48, fps: 30, config: { damping: 13, stiffness: 110 } });
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <HRule y={160} delay={6} />
      <div style={{
        position: "absolute", top: 190, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 22, fontWeight: 600, color: C.greyDeep, letterSpacing: 6,
        opacity: interpolate(frame, [8, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        direction: "ltr", unicodeBidi: "isolate",
      }}>EST. 2001</div>
      <div style={{ position: "absolute", top: 280, width: "100%" }}>
        <Chars text="مطبعة رقم" start={16} size={96} gap={3} />
      </div>
      <div style={{
        position: "absolute", top: 420, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 30, fontWeight: 500, color: C.ink, letterSpacing: 4,
        opacity: interpolate(frame, [50, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        direction: "ltr", unicodeBidi: "isolate",
      }}>MATBAAT RAQAM</div>
      <RedBar x={340} y={470} w={400} delay={62} />
      <div style={{
        position: "absolute", top: 540, left: 0, right: 0, textAlign: "center",
        fontFamily: SC, fontSize: 168, fontWeight: 900, color: C.red,
        opacity: yearS, transform: `scale(${0.7 + yearS * 0.3})`,
        direction: "ltr", unicodeBidi: "isolate", letterSpacing: -6,
      }}>2001</div>
      <div style={{
        position: "absolute", top: 780, left: 90, right: 90, textAlign: "center",
        fontFamily: SC, fontSize: 28, color: C.greyDeep, lineHeight: 1.65,
        opacity: interpolate(frame, [95, 115], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        direction: "rtl",
      }}>
        تأسست في الخرطوم · السوق العربي<br />
        باسم <span style={{ color: C.ink, fontWeight: 700 }}>طارق لخدمات الطباعة</span>
      </div>
      <HRule y={1680} delay={20} />
      <Grain />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 160, 370, 8, 12);
  const services = [
    "طباعة أوفست ورقمي", "كتب · مجلات · دفاتر", "فواتير وترقيم",
    "تصميم جرافيكي", "قص · تجليد · تغليف", "أطقم رياضية + أختام",
  ];
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <HRule y={160} delay={164} />
      <div style={{
        position: "absolute", top: 200, left: 80, right: 80,
        display: "flex", alignItems: "center", gap: 20, direction: "rtl",
      }}>
        <div style={{
          width: 52, height: 52, borderRadius: 26, background: C.red, color: C.white,
          fontFamily: SC, fontSize: 22, fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center",
          direction: "ltr", unicodeBidi: "isolate",
          opacity: interpolate(frame - 160, [8, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>02</div>
        <div style={{
          fontFamily: SC, fontSize: 42, fontWeight: 800, color: C.ink,
          opacity: interpolate(frame - 160, [12, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>خدماتنا المؤكدة</div>
      </div>
      <RedBar x={80} y={290} w={280} delay={180} />
      {services.map((label, i) => (
        <ServiceRow key={label} label={label} delay={190 + i * 12} y={340 + i * 90} index={i} />
      ))}
      <div style={{
        position: "absolute", bottom: 280, left: 80, right: 80, textAlign: "center",
        fontFamily: SC, fontSize: 24, color: C.greyDeep, direction: "rtl",
        opacity: interpolate(frame - 160, [140, 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>بروشورات · كتالوجات · بوسترات · بطاقات · ملصقات · مطبوعات رسمية</div>
      <HRule y={1680} delay={180} />
      <Grain />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 370, 560, 8, 12);
  const local = frame - 370;
  const tags = ["حكومي", "بنوك", "صحة", "تعليم", "صناعة", "تجارة", "منظمات", "رياضة"];
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <HRule y={160} delay={374} />
      <div style={{
        position: "absolute", top: 220, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 28, color: C.greyDeep, direction: "rtl",
        opacity: interpolate(local, [6, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>أكثر من</div>
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center" }}>
        <CountUp target={25} startFrame={385} duration={42} size={168} />
      </div>
      <div style={{
        position: "absolute", top: 520, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 40, fontWeight: 800, color: C.ink, direction: "rtl",
        opacity: interpolate(local, [50, 68], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>جهة ومؤسسة</div>
      <RoughUnderline x={300} y={590} w={480} delay={430} />
      <div style={{
        position: "absolute", top: 680, left: 80, right: 80,
        display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center",
        opacity: interpolate(local, [80, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        {tags.map((t, i) => (
          <div key={t} style={{
            padding: "16px 32px", background: i % 2 === 0 ? C.ink : C.red,
            color: C.white, borderRadius: 8, fontFamily: SC, fontSize: 26, fontWeight: 700,
          }}>{t}</div>
        ))}
      </div>
      <HRule y={1680} delay={390} />
      <Grain />
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 560, 760, 8, 12);
  const local = frame - 560;
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <HRule y={160} delay={564} />
      <div style={{
        position: "absolute", top: 210, left: 80, right: 80, height: 4, background: C.grey,
        opacity: interpolate(local, [4, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{ position: "absolute", left: 0, top: -6, width: 16, height: 16, borderRadius: 8, background: C.greyDeep }} />
        <div style={{ position: "absolute", right: 0, top: -6, width: 16, height: 16, borderRadius: 8, background: C.red }} />
      </div>
      <div style={{
        position: "absolute", top: 250, left: 80, right: 80,
        display: "flex", justifyContent: "space-between", direction: "ltr",
      }}>
        <div style={{
          fontFamily: SC, fontSize: 22, color: C.greyDeep,
          opacity: interpolate(local, [10, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <div style={{ fontWeight: 800, fontSize: 28, color: C.ink, direction: "ltr", unicodeBidi: "isolate" }}>2023</div>
          <div style={{ direction: "rtl", marginTop: 6 }}>توقّف مؤقت<br />لظروف استثنائية</div>
        </div>
        <div style={{
          fontFamily: SC, fontSize: 22, color: C.red, textAlign: "right",
          opacity: interpolate(local, [18, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <div style={{ fontWeight: 800, fontSize: 28, direction: "ltr", unicodeBidi: "isolate" }}>2026</div>
          <div style={{ direction: "rtl", marginTop: 6 }}>عودة بانطلاقة<br />جديدة</div>
        </div>
      </div>
      <div style={{
        position: "absolute", top: 420, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 44, fontWeight: 800, color: C.ink, direction: "rtl",
        opacity: interpolate(local, [40, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>الخرطوم بحري</div>
      <div style={{
        position: "absolute", top: 490, width: "100%", textAlign: "center",
        fontFamily: MONO, fontSize: 24, color: C.greyDeep, direction: "ltr", unicodeBidi: "isolate",
        opacity: interpolate(local, [50, 66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>15.627336 · 32.532690</div>
      <div style={{
        position: "absolute", top: 560, left: 100, right: 100, height: 480,
        borderRadius: 16, overflow: "hidden", border: `3px solid ${C.ink}`,
        boxShadow: "0 20px 50px rgba(15,15,15,0.12)",
        opacity: interpolate(local, [60, 85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(local, [60, 85], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
      }}>
        <Img src={staticFile("assets/raqam-ink/map_bahri.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{
          position: "absolute", left: "50%", top: "48%", transform: "translate(-50%, -100%)",
          width: 28, height: 28, borderRadius: 14, background: C.red,
          border: `4px solid ${C.white}`, boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
        }} />
      </div>
      <HRule y={1680} delay={580} />
      <Grain />
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 760, 930, 8, 12);
  const local = frame - 760;
  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <HRule y={160} delay={764} />
      <div style={{
        position: "absolute", top: 200, left: 80, right: 80,
        display: "flex", alignItems: "center", gap: 20, direction: "rtl",
      }}>
        <div style={{
          width: 52, height: 52, borderRadius: 26, background: C.red, color: C.white,
          fontFamily: SC, fontSize: 22, fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center",
          direction: "ltr", unicodeBidi: "isolate",
          opacity: interpolate(local, [8, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>05</div>
        <div style={{
          fontFamily: SC, fontSize: 42, fontWeight: 800, color: C.ink,
          opacity: interpolate(local, [10, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>تواصل معنا</div>
      </div>
      <RedBar x={80} y={290} w={220} delay={780} />
      <div style={{
        position: "absolute", top: 340, width: "100%", textAlign: "center",
        opacity: interpolate(local, [30, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{
          fontFamily: SC, fontSize: 48, fontWeight: 800, color: C.red,
          direction: "ltr", unicodeBidi: "isolate", letterSpacing: 2,
        }}>0912431693</div>
        <div style={{ fontFamily: SC, fontSize: 24, color: C.greyDeep, direction: "rtl", marginTop: 8 }}>واتساب واتصال</div>
      </div>
      <div style={{
        position: "absolute", top: 460, width: "100%", textAlign: "center",
        opacity: interpolate(local, [44, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{
          fontFamily: SC, fontSize: 36, fontWeight: 700, color: C.ink,
          direction: "ltr", unicodeBidi: "isolate", letterSpacing: 2,
        }}>0121212414</div>
        <div style={{ fontFamily: SC, fontSize: 22, color: C.greyDeep, direction: "rtl", marginTop: 6 }}>اتصال فقط</div>
      </div>
      <div style={{
        position: "absolute", top: 600, left: 0, right: 0,
        display: "flex", justifyContent: "center", gap: 64,
        opacity: interpolate(local, [70, 90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            padding: 12, background: C.white, borderRadius: 16,
            border: `3px solid ${C.ink}`, boxShadow: "0 12px 32px rgba(15,15,15,0.1)",
          }}>
            <Img src={staticFile("assets/raqam-ink/qr_whatsapp.png")} style={{ width: 200, height: 200, display: "block" }} />
          </div>
          <div style={{ marginTop: 18, fontFamily: SC, fontSize: 24, fontWeight: 700, color: C.ink, direction: "rtl" }}>واتساب</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{
            padding: 12, background: C.white, borderRadius: 16,
            border: `3px solid ${C.ink}`, boxShadow: "0 12px 32px rgba(15,15,15,0.1)",
          }}>
            <Img src={staticFile("assets/raqam-ink/qr_location.png")} style={{ width: 200, height: 200, display: "block" }} />
          </div>
          <div style={{ marginTop: 18, fontFamily: SC, fontSize: 24, fontWeight: 700, color: C.ink, direction: "rtl" }}>الموقع</div>
        </div>
      </div>
      <HRule y={1680} delay={780} />
      <Grain />
    </AbsoluteFill>
  );
};

const S6: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - 930;
  const push = interpolate(local, [0, 16], [1.14, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const blur = interpolate(local, [0, 16], [10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: C.ink, transform: `scale(\( {push})`, filter: `blur( \){blur}px)` }}>
      <div style={{
        position: "absolute", top: 480, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 80, fontWeight: 900, color: C.white, direction: "rtl",
        opacity: interpolate(local, [14, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(local, [14, 30], [24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
      }}>مطبعة رقم</div>
      <div style={{
        position: "absolute", top: 610, left: "50%", transform: "translateX(-50%)",
        width: 120, height: 5, background: C.red,
        opacity: interpolate(local, [28, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }} />
      <div style={{
        position: "absolute", top: 650, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 30, color: C.red, letterSpacing: 4,
        direction: "ltr", unicodeBidi: "isolate",
        opacity: interpolate(local, [34, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>MATBAAT RAQAM</div>
      <div style={{
        position: "absolute", top: 760, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 26, color: "rgba(255,255,255,0.55)", direction: "rtl",
        opacity: interpolate(local, [48, 64], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>الخرطوم بحري · 2026</div>
    </AbsoluteFill>
  );
};

export const RaqamInkEditorial: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {frame < 160 && <S1 />}
      {frame >= 160 && frame < 370 && <S2 />}
      {frame >= 370 && frame < 560 && <S3 />}
      {frame >= 560 && frame < 760 && <S4 />}
      {frame >= 760 && frame < 930 && <S5 />}
      {frame >= 930 && <S6 />}
      <Audio src={staticFile("assets/raqam-ink/music.mp3")} volume={0.5} />
    </AbsoluteFill>
  );
};
