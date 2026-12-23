import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const EASE_ED = Easing.bezier(0.16, 1, 0.3, 1);
const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

const C = {
  paper: '#f4efe4',
  paperDeep: '#e7dfd0',
  ink: '#11161b',
  muted: '#4d5861',
  red: '#d1402e',
  emerald: '#125648',
  gold: '#c49533',
  white: '#ffffff',
};

const CUT = 120; // 4 ثوانٍ لكل لقطة @ 30fps
export const STICK_HISTORY_DURATION = CUT * 6; // 24 ثانية

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@500;700;800;900&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  `}</style>
);

// خلفية تحريرية بخطوط شبكة خفيفة (بدون فراغ ميت)
const EditorialGrid: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const line = dark ? 'rgba(255,255,255,0.06)' : 'rgba(17,22,27,0.06)';
  return (
    <AbsoluteFill
      style={{
        backgroundColor: dark ? C.ink : C.paper,
        backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
        backgroundSize: '90px 90px',
      }}
    />
  );
};

// شريط علوي ثابت بأسلوب المجلات والوثائقيات
const TopMeta: React.FC<{ step: string; dark?: boolean }> = ({ step, dark = false }) => {
  const fg = dark ? '#cbd5e1' : C.muted;
  const accent = dark ? C.gold : C.red;
  return (
    <div
      style={{
        position: 'absolute',
        top: 68,
        left: 72,
        right: 72,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: `2px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(17,22,27,0.16)'}`,
        paddingBottom: 20,
        direction: 'rtl',
        fontFamily: FONT_HEAD,
        fontSize: 28,
        fontWeight: 700,
        color: fg,
      }}
    >
      <span>دولة الخلافة العثمانية · تاريخ ثالث ثانوي</span>
      <span style={{ color: accent, direction: 'ltr' }}>{step} / 06</span>
    </div>
  );
};

const MaskLine: React.FC<{ children: React.ReactNode; delay?: number; duration?: number }> = ({
  children,
  delay = 0,
  duration = 24,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + duration], [0, 1], {
    easing: EASE_ED,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div style={{ clipPath: `inset(0% 0% 0% ${(1 - p) * 100}%)`, opacity: p > 0.01 ? 1 : 0 }}>
      {children}
    </div>
  );
};

// ============ CUT 1: HOOK (625 years vs 4 years) ============
const Cut1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bar625 = interpolate(frame, [8, 52], [0, 100], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bar4 = interpolate(frame, [38, 72], [0, 100], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const numPop = spring({ frame, fps, config: { damping: 16, stiffness: 180, mass: 0.7 } });

  return (
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EditorialGrid />
      <TopMeta step="01" />

      <div style={{ position: 'absolute', top: 190, left: 72, right: 72, bottom: 120, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <MaskLine delay={4}>
            <div style={{ display: 'inline-block', fontFamily: FONT_HEAD, fontSize: 30, fontWeight: 800, color: C.white, backgroundColor: C.red, padding: '10px 26px', borderRadius: 8, marginBottom: 34 }}>
              ملخّص تحريري · 24 ثانية
            </div>
          </MaskLine>
          <MaskLine delay={10} duration={28}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 78, fontWeight: 900, color: C.ink, lineHeight: 1.24 }}>
              كيف سقطت خلافة
              <br />
              استمرت <span style={{ color: C.emerald }}>625 عاماً</span>
              <br />
              في <span style={{ color: C.red }}>4 سنوات</span> فقط؟
            </div>
          </MaskLine>
        </div>

        {/* مقارنة بصرية بمقياس زمني نظيف داخل HTML */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 36, backgroundColor: C.white, border: `3px solid ${C.ink}`, padding: '48px 44px', borderRadius: 20 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, marginBottom: 16, color: C.ink }}>
              <span>عمر الدولة العثمانية</span>
              <span style={{ color: C.emerald }}>625 عاماً</span>
            </div>
            <div style={{ width: '100%', height: 54, backgroundColor: C.paperDeep, borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ width: `${bar625}%`, height: '100%', backgroundColor: C.emerald }} />
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 28, fontWeight: 600, color: C.muted, marginTop: 10, direction: 'ltr', textAlign: 'right' }}>
              1299 — 1924
            </div>
          </div>

          <div style={{ borderTop: '2px solid rgba(17,22,27,0.1)', paddingTop: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, marginBottom: 16, color: C.ink }}>
              <span>مرحلة السقوط الحاسم</span>
              <span style={{ color: C.red }}>4 سنوات</span>
            </div>
            <div style={{ width: '100%', height: 54, backgroundColor: C.paperDeep, borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ width: `${bar4 * 0.16}%`, minWidth: frame > 42 ? 22 : 0, height: '100%', backgroundColor: C.red }} />
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 28, fontWeight: 600, color: C.muted, marginTop: 10, direction: 'ltr', textAlign: 'right' }}>
              1920 — 1924
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT_HEAD, fontSize: 30, fontWeight: 700, color: C.ink, transform: `scale(${interpolate(numPop, [0, 1], [0.96, 1])})` }}>
          <span>التاريخ: ثالث ثانوي</span>
          <span style={{ color: C.red }}>◄ 1920 — 1924</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============ CUT 2: WWI & Central Powers ============
const Cut2WWI: React.FC = () => {
  const frame = useCurrentFrame();
  const powers = [
    { name: 'ألمانيا', role: 'دول الوسط', bg: C.white, fg: C.ink },
    { name: 'النمسا', role: 'دول الوسط', bg: C.white, fg: C.ink },
    { name: 'الدولة العثمانية', role: 'انضمت إلى المحور', bg: C.red, fg: C.white },
  ];

  return (
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EditorialGrid dark />
      <TopMeta step="02" dark />

      <div style={{ position: 'absolute', top: 190, left: 72, right: 72, bottom: 130, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <MaskLine delay={4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, color: C.gold, marginBottom: 18 }}>
              السبب الأول · 1914–1918م
            </div>
          </MaskLine>
          <MaskLine delay={10} duration={28}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 76, fontWeight: 900, color: C.white, lineHeight: 1.28 }}>
              دخول الحرب العالمية الأولى
              <br />
              بجانب <span style={{ color: C.red }}>دول الوسط</span>
            </div>
          </MaskLine>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {powers.map((pw, idx) => {
            const p = interpolate(frame, [16 + idx * 14, 42 + idx * 14], [0, 1], {
              easing: EASE_ED,
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <div
                key={pw.name}
                style={{
                  backgroundColor: pw.bg,
                  color: pw.fg,
                  borderRadius: 20,
                  padding: '38px 42px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: `3px solid ${pw.bg === C.red ? C.gold : 'rgba(255,255,255,0.2)'}`,
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [60, 0])}px)`,
                }}
              >
                <span style={{ fontFamily: FONT_HEAD, fontSize: 52, fontWeight: 900 }}>{pw.name}</span>
                <span style={{ fontFamily: FONT_BODY, fontSize: 32, fontWeight: 700, opacity: 0.85 }}>{pw.role}</span>
              </div>
            );
          })}
        </div>

        <MaskLine delay={56}>
          <div style={{ backgroundColor: 'rgba(209,64,46,0.2)', borderRight: `10px solid ${C.red}`, padding: '30px 36px', borderRadius: 16 }}>
            <div style={{ fontFamily: FONT_BODY, fontSize: 40, fontWeight: 700, color: C.white, lineHeight: 1.5 }}>
              النتيجة: هزيمة دول الوسط فتحت الباب أمام الحلفاء للعمل على إنهاء دولة الخلافة على مرحلتين.
            </div>
          </div>
        </MaskLine>
      </div>
    </AbsoluteFill>
  );
};

// ============ CUT 3: Treaty of Sèvres (August 1920) ============
const Cut3Sevres: React.FC = () => {
  const frame = useCurrentFrame();
  const split = interpolate(frame, [16, 56], [0, 20], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cards = [
    { title: 'أدرنة وأزمير', desc: 'إعطاؤهما لليونان وتقسيم الباقي مناطق نفوذ', bg: C.red, fg: C.white },
    { title: 'مضيق البسفور والدردنيل', desc: 'إشراف دول الحلفاء ونزع السلاح منهما', bg: C.ink, fg: C.white },
    { title: 'البلاد العربية', desc: 'استقلال الحجاز ودعم الحماية البريطانية على مصر', bg: C.gold, fg: C.ink },
    { title: 'الهدف الحقيقي', desc: 'المرحلة الأولى لتمزيق دولة الخلافة العثمانية', bg: C.emerald, fg: C.white },
  ];

  return (
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EditorialGrid />
      <TopMeta step="03" />

      <div style={{ position: 'absolute', top: 190, left: 72, right: 72, bottom: 130, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <MaskLine delay={4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, color: C.red, marginBottom: 14 }}>
              المرحلة الأولى · أغسطس 1920م
            </div>
          </MaskLine>
          <MaskLine delay={10} duration={28}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 82, fontWeight: 900, color: C.ink, lineHeight: 1.2 }}>
              معاهدة سيفرز
            </div>
          </MaskLine>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 + split * 0.7 }}>
          {cards.map((card, i) => {
            const p = interpolate(frame, [14 + i * 10, 38 + i * 10], [0, 1], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return (
              <div
                key={card.title}
                style={{
                  backgroundColor: card.bg,
                  color: card.fg,
                  borderRadius: 22,
                  padding: '44px 32px',
                  minHeight: 330,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [28, 0])}px)`,
                }}
              >
                <div style={{ fontFamily: FONT_HEAD, fontSize: 38, fontWeight: 900, lineHeight: 1.3 }}>{card.title}</div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 31, fontWeight: 600, lineHeight: 1.55, opacity: 0.94 }}>{card.desc}</div>
              </div>
            );
          })}
        </div>

        <div style={{ fontFamily: FONT_BODY, fontSize: 32, fontWeight: 700, color: C.muted, textAlign: 'center' }}>
          عُقدت في فرنسا بعد هزيمة تركيا في الحرب العالمية الأولى
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============ CUT 4: Rise of Mustafa Kemal Ataturk ============
const Cut4Ataturk: React.FC = () => {
  const frame = useCurrentFrame();
  const barP = interpolate(frame, [16, 62], [0, 100], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const steps = [
    { year: '1881م', text: 'وُلد مصطفى كمال أتاتورك في سالونيك' },
    { year: '1908–1909م', text: 'انقلاب الاتحاد والترقي وعزل عبد الحميد الثاني' },
    { year: '1920–1923م', text: 'حروبه ضد اليونان وبروزه بديلاً سياسياً' },
  ];

  return (
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EditorialGrid dark />
      <TopMeta step="04" dark />

      <div style={{ position: 'absolute', top: 190, left: 72, right: 72, bottom: 130, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <MaskLine delay={4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, color: C.gold, marginBottom: 14 }}>
              نقطة التحوّل
            </div>
          </MaskLine>
          <MaskLine delay={10} duration={28}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 78, fontWeight: 900, color: C.white, lineHeight: 1.24 }}>
              صعود <span style={{ color: C.gold }}>مصطفى كمال</span>
              <br />
              أتاتورك
            </div>
          </MaskLine>
        </div>

        <div style={{ position: 'relative', paddingRight: 44, display: 'flex', flexDirection: 'column', gap: 42 }}>
          <div style={{ position: 'absolute', right: 0, top: 8, width: 6, height: `${barP}%`, backgroundColor: C.gold, borderRadius: 999 }} />
          {steps.map((st, idx) => {
            const p = interpolate(frame, [16 + idx * 16, 42 + idx * 16], [0, 1], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return (
              <div key={st.year} style={{ opacity: p, transform: `translateX(${interpolate(p, [0, 1], [36, 0])}px)` }}>
                <div style={{ fontFamily: FONT_HEAD, fontSize: 44, fontWeight: 900, color: C.gold, marginBottom: 10 }}>{st.year}</div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 42, fontWeight: 700, color: C.white, lineHeight: 1.48 }}>{st.text}</div>
              </div>
            );
          })}
        </div>

        <div style={{ backgroundColor: C.emerald, borderRadius: 18, padding: '30px 36px', fontFamily: FONT_BODY, fontSize: 36, fontWeight: 700, color: C.white }}>
          أصبحت الساحة مهيأة لعقد معاهدة بديلة لسيفرز تُرفع فيها مكانته.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============ CUT 5: Treaty of Lausanne (1923) ============
const Cut5Lausanne: React.FC = () => {
  const frame = useCurrentFrame();
  const rows = [
    { label: 'الأراضي التركية', sevres: 'تقسيم ومنح أدرنة وأزمير', lausanne: 'الاحتفاظ بالأناضول وأزمير' },
    { label: 'المضايق البحرية', sevres: 'إشراف دولي ونزع سلاح', lausanne: 'حيدة المضايق وحرية المرور' },
    { label: 'البلاد العربية', sevres: 'استقلال الحجاز ومصر', lausanne: 'تنازل عن الشام والعراق ومصر والسودان' },
  ];

  return (
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EditorialGrid />
      <TopMeta step="05" />

      <div style={{ position: 'absolute', top: 190, left: 72, right: 72, bottom: 130, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <MaskLine delay={4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, color: C.emerald, marginBottom: 14 }}>
              المعاهدة البديلة · 1923م
            </div>
          </MaskLine>
          <MaskLine delay={10} duration={28}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 80, fontWeight: 900, color: C.ink, lineHeight: 1.2 }}>
              معاهدة لوزان
            </div>
          </MaskLine>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {rows.map((r, i) => {
            const p = interpolate(frame, [14 + i * 14, 38 + i * 14], [0, 1], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return (
              <div key={r.label} style={{ backgroundColor: C.white, border: `3px solid ${C.ink}`, borderRadius: 20, padding: '30px 34px', opacity: p, transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)` }}>
                <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 900, color: C.ink, marginBottom: 18 }}>{r.label}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                  <div style={{ backgroundColor: 'rgba(209,64,46,0.12)', padding: '16px 20px', borderRadius: 12, fontFamily: FONT_BODY, fontSize: 28, fontWeight: 700, color: '#8f2216' }}>
                    سيفرز: {r.sevres}
                  </div>
                  <div style={{ backgroundColor: 'rgba(18,86,72,0.12)', padding: '16px 20px', borderRadius: 12, fontFamily: FONT_BODY, fontSize: 28, fontWeight: 700, color: C.emerald }}>
                    لوزان: {r.lausanne}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ fontFamily: FONT_BODY, fontSize: 30, fontWeight: 700, color: C.muted, textAlign: 'center' }}>
          التمهيد المباشر لإلغاء الخلافة في العام التالي
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============ CUT 6: Abolition of the Caliphate (3 March 1924) ============
const Cut6End: React.FC = () => {
  const frame = useCurrentFrame();
  const lineW = interpolate(frame, [10, 44], [0, 100], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EditorialGrid dark />
      <TopMeta step="06" dark />

      <div style={{ position: 'absolute', top: 200, left: 72, right: 72, bottom: 130, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <MaskLine delay={4}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 36, fontWeight: 700, color: C.red, marginBottom: 22 }}>
            نهاية دولة الخلافة العثمانية
          </div>
        </MaskLine>
        <MaskLine delay={10} duration={28}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 108, fontWeight: 900, color: C.gold, lineHeight: 1.15 }}>
            3 مارس 1924م
          </div>
        </MaskLine>

        <div style={{ width: `${lineW}%`, maxWidth: 680, height: 6, backgroundColor: C.red, margin: '44px 0' }} />

        <MaskLine delay={22} duration={28}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 64, fontWeight: 900, color: C.white, lineHeight: 1.38 }}>
            إلغاء الخلافة الإسلامية رسمياً
          </div>
        </MaskLine>
        <MaskLine delay={34} duration={28}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 40, fontWeight: 600, color: '#cbd5e1', marginTop: 26 }}>
            ثم قانون الدولة اللا دينية (1928م)
          </div>
        </MaskLine>

        <MaskLine delay={48}>
          <div
            style={{
              marginTop: 90,
              fontFamily: FONT_HEAD,
              fontSize: 32,
              fontWeight: 700,
              color: C.ink,
              backgroundColor: C.gold,
              borderRadius: 14,
              padding: '22px 42px',
              direction: 'ltr',
            }}
          >
            mmalaa68-gif.github.io/ottoman-review
          </div>
        </MaskLine>
      </div>
    </AbsoluteFill>
  );
};

export const StickHistoryOttoman: React.FC = () => (
  <AbsoluteFill>
    <GoogleFonts />
    <Sequence from={0} durationInFrames={CUT}><Cut1Hook /></Sequence>
    <Sequence from={CUT} durationInFrames={CUT}><Cut2WWI /></Sequence>
    <Sequence from={CUT * 2} durationInFrames={CUT}><Cut3Sevres /></Sequence>
    <Sequence from={CUT * 3} durationInFrames={CUT}><Cut4Ataturk /></Sequence>
    <Sequence from={CUT * 4} durationInFrames={CUT}><Cut5Lausanne /></Sequence>
    <Sequence from={CUT * 5} durationInFrames={CUT}><Cut6End /></Sequence>
  </AbsoluteFill>
);
