import React from "react";
import {
  AbsoluteFill, useCurrentFrame, spring, interpolate, Easing, Img, staticFile, Audio,
} from "remotion";
import {
  C, SC, MONO, Chars, RedBar, HRule, ServiceRow, CountUp, RoughUnderline, RegMarks, Grain, fadeIO,
} from "./components";

/* ════════ S1 — OPENING ════════ */
const S1: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 0, 155, 5, 12);
  const yearS = spring({ frame: frame - 52, fps: 30, config: { damping: 12, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <RegMarks delay={4} />
      <HRule y={150} delay={6} />

      {/* Label */}
      <div style={{
        position: "absolute", top: 180, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 20, fontWeight: 600, color: C.greyDeep, letterSpacing: 8,
        opacity: interpolate(frame, [6, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        direction: "ltr", unicodeBidi: "isolate",
      }}>EST. 2001 — KHARTOUM</div>

      {/* Name */}
      <div style={{ position: "absolute", top: 260, width: "100%" }}>
        <Chars text="مطبعة رقم" start={14} size={100} gap={3} />
      </div>

      {/* English */}
      <div style={{
        position: "absolute", top: 400, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 28, fontWeight: 500, color: C.ink, letterSpacing: 6,
        opacity: interpolate(frame, [48, 66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        direction: "ltr", unicodeBidi: "isolate",
      }}>MATBAAT RAQAM</div>

      <RedBar x={360} y={448} w={360} delay={60} h={4} />

      {/* Giant year */}
      <div style={{
        position: "absolute", top: 500, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 180, fontWeight: 900, color: C.red,
        opacity: yearS, transform: `scale(${0.65 + yearS * 0.35})`,
        direction: "ltr", unicodeBidi: "isolate", letterSpacing: -8, lineHeight: 1,
      }}>2001</div>

      {/* Founding */}
      <div style={{
        position: "absolute", top: 760, left: 80, right: 80, textAlign: "center",
        fontFamily: SC, fontSize: 26, color: C.greyDeep, lineHeight: 1.7,
        opacity: interpolate(frame, [100, 118], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        direction: "rtl",
      }}>
        تأسست في الخرطوم · السوق العربي<br />
        باسم <span style={{ color: C.ink, fontWeight: 700 }}>طارق لخدمات الطباعة</span>
      </div>

      <HRule y={1720} delay={18} />
      <Grain />
    </AbsoluteFill>
  );
};

/* ════════ S2 — SERVICES ════════ */
const S2: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 155, 365, 8, 12);
  const local = frame - 155;
  const services = [
    "طباعة أوفست ورقمي",
    "كتب · مجلات · دفاتر",
    "فواتير وترقيم",
    "تصميم جرافيكي",
    "قص · تجليد · تغليف",
    "أطقم رياضية + أختام",
  ];

  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <RegMarks delay={158} />
      <HRule y={150} delay={160} />

      {/* Header */}
      <div style={{
        position: "absolute", top: 185, left: 72, right: 72,
        display: "flex", alignItems: "center", gap: 18, direction: "rtl",
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 6, background: C.red, color: C.white,
          fontFamily: SC, fontSize: 20, fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center",
          direction: "ltr", unicodeBidi: "isolate",
          opacity: interpolate(local, [6, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>02</div>
        <div style={{
          fontFamily: SC, fontSize: 40, fontWeight: 800, color: C.ink,
          opacity: interpolate(local, [10, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>خدماتنا المؤكدة</div>
      </div>

      <RedBar x={72} y={270} w={260} delay={175} />

      {services.map((label, i) => (
        <ServiceRow key={label} label={label} delay={185 + i * 11} y={320 + i * 88} index={i} />
      ))}

      <div style={{
        position: "absolute", bottom: 260, left: 72, right: 72, textAlign: "center",
        fontFamily: SC, fontSize: 22, color: C.greyDeep, direction: "rtl", lineHeight: 1.6,
        opacity: interpolate(local, [130, 150], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>بروشورات · كتالوجات · بوسترات · بطاقات · ملصقات · مطبوعات رسمية</div>

      <HRule y={1720} delay={175} />
      <Grain />
    </AbsoluteFill>
  );
};

/* ════════ S3 — PROOF ════════ */
const S3: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 365, 555, 8, 12);
  const local = frame - 365;
  const tags = ["حكومي", "بنوك", "صحة", "تعليم", "صناعة", "تجارة", "منظمات", "رياضة"];

  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <RegMarks delay={368} />
      <HRule y={150} delay={370} />

      <div style={{
        position: "absolute", top: 220, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 26, color: C.greyDeep, direction: "rtl", letterSpacing: 2,
        opacity: interpolate(local, [4, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>أكثر من</div>

      <div style={{ position: "absolute", top: 290, width: "100%", textAlign: "center" }}>
        <CountUp target={25} startFrame={380} duration={40} size={172} />
      </div>

      <div style={{
        position: "absolute", top: 520, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 38, fontWeight: 800, color: C.ink, direction: "rtl",
        opacity: interpolate(local, [48, 64], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>جهة ومؤسسة</div>

      <RoughUnderline x={290} y={585} w={500} delay={420} />

      <div style={{
        position: "absolute", top: 680, left: 72, right: 72,
        display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center",
        opacity: interpolate(local, [75, 95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        {tags.map((t, i) => (
          <div key={t} style={{
            padding: "14px 28px",
            background: i % 2 === 0 ? C.ink : C.red,
            color: C.white, borderRadius: 6,
            fontFamily: SC, fontSize: 24, fontWeight: 700,
          }}>{t}</div>
        ))}
      </div>

      <HRule y={1720} delay={385} />
      <Grain />
    </AbsoluteFill>
  );
};

/* ════════ S4 — RETURN + MAP ════════ */
const S4: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 555, 755, 8, 12);
  const local = frame - 555;

  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <RegMarks delay={558} />
      <HRule y={150} delay={560} />

      {/* Timeline track */}
      <div style={{
        position: "absolute", top: 200, left: 90, right: 90, height: 3, background: C.grey,
        opacity: interpolate(local, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{ position: "absolute", left: 0, top: -7, width: 17, height: 17, borderRadius: 9, background: C.greyDeep }} />
        <div style={{ position: "absolute", right: 0, top: -7, width: 17, height: 17, borderRadius: 9, background: C.red }} />
      </div>

      <div style={{
        position: "absolute", top: 240, left: 90, right: 90,
        display: "flex", justifyContent: "space-between", direction: "ltr",
      }}>
        <div style={{
          fontFamily: SC, fontSize: 20, color: C.greyDeep,
          opacity: interpolate(local, [10, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <div style={{ fontWeight: 800, fontSize: 30, color: C.ink, direction: "ltr", unicodeBidi: "isolate" }}>2023</div>
          <div style={{ direction: "rtl", marginTop: 8, lineHeight: 1.5 }}>توقّف مؤقت<br />لظروف استثنائية</div>
        </div>
        <div style={{
          fontFamily: SC, fontSize: 20, color: C.red, textAlign: "right",
          opacity: interpolate(local, [18, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <div style={{ fontWeight: 800, fontSize: 30, direction: "ltr", unicodeBidi: "isolate" }}>2026</div>
          <div style={{ direction: "rtl", marginTop: 8, lineHeight: 1.5 }}>عودة بانطلاقة<br />جديدة</div>
        </div>
      </div>

      <div style={{
        position: "absolute", top: 400, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 42, fontWeight: 800, color: C.ink, direction: "rtl",
        opacity: interpolate(local, [38, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>الخرطوم بحري</div>

      <div style={{
        position: "absolute", top: 465, width: "100%", textAlign: "center",
        fontFamily: MONO, fontSize: 22, color: C.greyDeep, direction: "ltr", unicodeBidi: "isolate",
        opacity: interpolate(local, [48, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>15.627336 · 32.532690</div>

      {/* Map */}
      <div style={{
        position: "absolute", top: 530, left: 90, right: 90, height: 500,
        borderRadius: 14, overflow: "hidden", border: `3px solid ${C.ink}`,
        boxShadow: "0 18px 48px rgba(15,15,15,0.14)",
        opacity: interpolate(local, [58, 82], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(local, [58, 82], [28, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
      }}>
        <Img src={staticFile("assets/raqam-ink/map_bahri.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{
          position: "absolute", left: "50%", top: "47%", transform: "translate(-50%, -100%)",
          width: 26, height: 26, borderRadius: 13, background: C.red,
          border: `4px solid ${C.white}`, boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
        }} />
      </div>

      <HRule y={1720} delay={575} />
      <Grain />
    </AbsoluteFill>
  );
};

/* ════════ S5 — CONTACT ════════ */
const S5: React.FC = () => {
  const frame = useCurrentFrame();
  const op = fadeIO(frame, 755, 925, 8, 12);
  const local = frame - 755;

  return (
    <AbsoluteFill style={{ opacity: op, background: C.paper }}>
      <RegMarks delay={758} />
      <HRule y={150} delay={760} />

      <div style={{
        position: "absolute", top: 185, left: 72, right: 72,
        display: "flex", alignItems: "center", gap: 18, direction: "rtl",
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 6, background: C.red, color: C.white,
          fontFamily: SC, fontSize: 20, fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center",
          direction: "ltr", unicodeBidi: "isolate",
          opacity: interpolate(local, [6, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>05</div>
        <div style={{
          fontFamily: SC, fontSize: 40, fontWeight: 800, color: C.ink,
          opacity: interpolate(local, [10, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>تواصل معنا</div>
      </div>

      <RedBar x={72} y={270} w={200} delay={175} />

      {/* Phone 1 */}
      <div style={{
        position: "absolute", top: 320, width: "100%", textAlign: "center",
        opacity: interpolate(local, [28, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{
          fontFamily: SC, fontSize: 52, fontWeight: 800, color: C.red,
          direction: "ltr", unicodeBidi: "isolate", letterSpacing: 3,
        }}>0912431693</div>
        <div style={{ fontFamily: SC, fontSize: 22, color: C.greyDeep, direction: "rtl", marginTop: 8 }}>واتساب واتصال</div>
      </div>

      {/* Phone 2 */}
      <div style={{
        position: "absolute", top: 450, width: "100%", textAlign: "center",
        opacity: interpolate(local, [42, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{
          fontFamily: SC, fontSize: 36, fontWeight: 700, color: C.ink,
          direction: "ltr", unicodeBidi: "isolate", letterSpacing: 2,
        }}>0121212414</div>
        <div style={{ fontFamily: SC, fontSize: 20, color: C.greyDeep, direction: "rtl", marginTop: 6 }}>اتصال فقط</div>
      </div>

      {/* QRs */}
      <div style={{
        position: "absolute", top: 580, left: 0, right: 0,
        display: "flex", justifyContent: "center", gap: 56,
        opacity: interpolate(local, [65, 85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        {[
          { src: "assets/raqam-ink/qr_whatsapp.png", label: "واتساب" },
          { src: "assets/raqam-ink/qr_location.png", label: "الموقع" },
        ].map((q) => (
          <div key={q.label} style={{ textAlign: "center" }}>
            <div style={{
              padding: 14, background: C.white, borderRadius: 14,
              border: `3px solid ${C.ink}`, boxShadow: "0 14px 36px rgba(15,15,15,0.1)",
            }}>
              <Img src={staticFile(q.src)} style={{ width: 196, height: 196, display: "block" }} />
            </div>
            <div style={{ marginTop: 16, fontFamily: SC, fontSize: 22, fontWeight: 700, color: C.ink, direction: "rtl" }}>{q.label}</div>
          </div>
        ))}
      </div>

      <HRule y={1720} delay={775} />
      <Grain />
    </AbsoluteFill>
  );
};

/* ════════ S6 — CLOSING ════════ */
const S6: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - 925;
  const push = interpolate(local, [0, 14], [1.16, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const blur = interpolate(local, [0, 14], [12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: C.ink, transform: `scale(\( {push})`, filter: `blur( \){blur}px)` }}>
      <div style={{
        position: "absolute", top: 460, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 84, fontWeight: 900, color: C.white, direction: "rtl",
        opacity: interpolate(local, [12, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(local, [12, 28], [28, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
      }}>مطبعة رقم</div>

      <div style={{
        position: "absolute", top: 600, left: "50%", transform: "translateX(-50%)",
        width: 100, height: 4, background: C.red,
        opacity: interpolate(local, [26, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }} />

      <div style={{
        position: "absolute", top: 640, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 28, color: C.red, letterSpacing: 5,
        direction: "ltr", unicodeBidi: "isolate",
        opacity: interpolate(local, [32, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>MATBAAT RAQAM</div>

      <div style={{
        position: "absolute", top: 740, width: "100%", textAlign: "center",
        fontFamily: SC, fontSize: 24, color: "rgba(255,255,255,0.5)", direction: "rtl",
        opacity: interpolate(local, [46, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>الخرطوم بحري · 2026</div>
    </AbsoluteFill>
  );
};

/* ════════ MAIN ════════ */
export const RaqamInkEditorial: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {frame < 155 && <S1 />}
      {frame >= 155 && frame < 365 && <S2 />}
      {frame >= 365 && frame < 555 && <S3 />}
      {frame >= 555 && frame < 755 && <S4 />}
      {frame >= 755 && frame < 925 && <S5 />}
      {frame >= 925 && <S6 />}
      <Audio src={staticFile("assets/raqam-ink/music.mp3")} volume={0.48} />
    </AbsoluteFill>
  );
};
