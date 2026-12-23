import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const EASE_ED = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_EXIT = Easing.bezier(0.7, 0, 0.3, 1);

const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

const C = {
  paper: '#f5f0e6',
  paperDeep: '#e8e0d0',
  ink: '#11181e',
  muted: '#4b5660',
  emerald: '#125648',
  red: '#c9432d',
  gold: '#b88b2d',
  white: '#ffffff',
};

const INTRO_F = 150;   // 5.0s
const MOVE_F = 240;    // 8.0s لكل حركة
const COMP_F = 180;    // 6.0s للمقارنة
const OUTRO_F = 150;   // 5.0s
export const LESSON7_REFORM_DURATION =
  INTRO_F + MOVE_F * 5 + COMP_F + OUTRO_F; // 1680 فريم = 56 ثانية

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800;900&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  `}</style>
);

const EditorialBg: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const line = dark ? 'rgba(255,255,255,0.06)' : 'rgba(17,24,30,0.06)';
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

const Unfold: React.FC<{ children: React.ReactNode; duration: number }> = ({ children, duration }) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 22], [0, 1], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const outP = interpolate(frame, [duration - 18, duration], [0, 1], { easing: EASE_EXIT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rotX = interpolate(inP, [0, 1], [14, 0]) + interpolate(outP, [0, 1], [0, -10]);
  return (
    <AbsoluteFill style={{ perspective: 1400, opacity: inP * (1 - outP) }}>
      <AbsoluteFill style={{ transform: `rotateX(${rotX}deg)`, transformOrigin: '50% 42%' }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const MaskWipe: React.FC<{ children: React.ReactNode; delay?: number; duration?: number }> = ({
  children, delay = 0, duration = 24,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + duration], [0, 1], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ clipPath: `inset(0% 0% 0% ${(1 - p) * 100}%)`, opacity: p > 0.01 ? 1 : 0 }}>
      {children}
    </div>
  );
};

const TopBar: React.FC<{ step: string; dark?: boolean; accent: string }> = ({ step, dark = false, accent }) => {
  const { durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', top: 64, left: 68, right: 68, direction: 'rtl' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_HEAD,
          fontSize: 27,
          fontWeight: 700,
          color: dark ? '#cbd5e1' : C.muted,
          paddingBottom: 18,
          borderBottom: `2px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(17,24,30,0.15)'}`,
        }}
      >
        <span>الوحدة الثالثة · الدرس السابع</span>
        <span style={{ color: accent, direction: 'ltr' }}>{step}</span>
      </div>
      <div style={{ width: '100%', height: 5, backgroundColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(17,24,30,0.1)', marginTop: 10 }}>
        <div style={{ width: `${Math.min(100, (frame / durationInFrames) * 100)}%`, height: '100%', backgroundColor: accent }} />
      </div>
    </div>
  );
};

interface MovementSpec {
  step: string;
  num: string;
  tag: string;
  title: string;
  figure: string;
  accent: string;
  dark: boolean;
  points: { label: string; text: string }[];
  bottomNote: string;
}

const MOVEMENTS: MovementSpec[] = [
  {
    step: '01 / 05',
    num: '01',
    tag: 'الدعوة الإصلاحية السلفية',
    title: 'الحركة الوهابية',
    figure: 'الشيخ محمد بن عبد الوهاب',
    accent: C.emerald,
    dark: false,
    points: [
      { label: 'التأسيس والانتشار', text: 'سرت في عهد عبد العزيز بن محمد بن سعود (1179–1218هـ).' },
      { label: 'الموقف العثماني', text: 'حملة إبراهيم باشا وهدم الدرعية لإنهاء الدولة السعودية الأولى.' },
      { label: 'التجدّد والعودة', text: 'استردّ الأمير عبد العزيز آل سعود نجد (1906م) ثم ضم مكة والمدينة.' },
    ],
    bottomNote: 'وُصفت في الكتاب ببذرة وعي وإصلاح في الجزيرة العربية',
  },
  {
    step: '02 / 05',
    num: '02',
    tag: 'شمال أفريقيا وليبيا',
    title: 'الحركة السنوسية',
    figure: 'محمد بن علي السنوسي (1787–1859م)',
    accent: C.gold,
    dark: true,
    points: [
      { label: 'المبادئ والمراكز', text: 'دراسة القرآن والحديث وإصلاح المجتمع عبر مراكز الجغبوب والكفرة.' },
      { label: 'المنهج السلمي', text: 'التزام السلم والتسامح وعدم مهاجمة الخلافة العثمانية رغم الخلافات.' },
      { label: 'الجهاد الوطني', text: 'مقاومة باسلة ضد الاحتلال الإيطالي لليبيا عام 1912م.' },
    ],
    bottomNote: '1202–1276هـ · نموذج الإصلاح الهادئ والجهاد الدفاعي',
  },
  {
    step: '03 / 05',
    num: '03',
    tag: 'مصر والتدخل الأجنبي',
    title: 'الثورة العرابية',
    figure: 'أحمد عرابي · محمود سامي البارودي',
    accent: C.red,
    dark: false,
    points: [
      { label: 'مظاهر التدخل', text: 'الأزمة المالية، صندوق الدين، المحاكم المختلطة، والوزارة المختلطة (نوبار باشا).' },
      { label: 'المطالب الوطنية', text: 'وقف التدخل الأجنبي وإعادة حجم الجيش المصري وتشكيل وزارة البارودي.' },
      { label: 'الاحتلال البريطاني', text: 'الهجوم عبر قناة السويس واحتلال القاهرة في سبتمبر 1882م.' },
    ],
    bottomNote: 'مواجهة مباشرة مع الأطماع الاستعمارية البريطانية في مصر',
  },
  {
    step: '04 / 05',
    num: '04',
    tag: 'الجامعة الإسلامية',
    title: 'جمال الدين الأفغاني',
    figure: 'القاهرة (1871–1879م)',
    accent: C.emerald,
    dark: true,
    points: [
      { label: 'أبرز تلاميذه', text: 'الشيخ محمد عبده، عبد الله النديم، ومحمود سامي البارودي.' },
      { label: 'تشخيص الداء', text: 'يرى أن سبب الضعف هو الاستبداد السياسي، والبعث الروحي أساس النهضة.' },
      { label: 'علاقته بالآستانة', text: 'رحل للآستانة وفترت علاقته بالسلطان عبد الحميد لرفضه أن يكون أداة سياسية.' },
    ],
    bottomNote: 'دعا لتحرير المسلمين من الاستبداد وترقية شؤونهم الداخلية',
  },
  {
    step: '05 / 05',
    num: '05',
    tag: 'محاربة الاستبداد والجمود',
    title: 'عبد الرحمن الكواكبي',
    figure: 'تلميذ الأفغاني',
    accent: C.red,
    dark: false,
    points: [
      { label: 'صدامه مع الفساد', text: 'عارض استبداد الحكام وفساد رجال الدولة ودعا للعدل والنزاهة.' },
      { label: 'رؤيته للإصلاح', text: 'تحرير المسلمين من الجمود والخرافة والعودة لبساطة الإسلام الأولى.' },
      { label: 'منهجه الفكري', text: 'الاعتماد على الاجتهاد بالرأي والإقناع بالدليل والبرهان.' },
    ],
    bottomNote: 'صاحب مشروع إصلاحي جريء في فترة تدهور الدولة العثمانية',
  },
];

const IntroScene: React.FC = () => (
  <Unfold duration={INTRO_F}>
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EditorialBg dark />
      <TopBar step="00 / 05" dark accent={C.gold} />
      <div style={{ position: 'absolute', top: 210, left: 72, right: 72, bottom: 130, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <MaskWipe delay={4}>
          <div style={{ display: 'inline-block', fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 800, color: C.ink, backgroundColor: C.gold, padding: '12px 30px', borderRadius: 10, marginBottom: 40 }}>
            إغلاق الوحدة الثالثة · ص 157–183
          </div>
        </MaskWipe>
        <MaskWipe delay={12} duration={30}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 88, fontWeight: 900, color: C.white, lineHeight: 1.24 }}>
            حركات الإصلاح
            <br />
            في <span style={{ color: C.gold }}>العالم الإسلامي</span>
          </div>
        </MaskWipe>
        <div style={{ height: 6, width: 220, backgroundColor: C.red, margin: '44px 0' }} />
        <MaskWipe delay={28} duration={26}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 42, fontWeight: 600, color: '#cbd5e1', lineHeight: 1.68 }}>
            الوهابية · السنوسية · الثورة العرابية
            <br />
            الأفغاني · الكواكبي
          </div>
        </MaskWipe>
      </div>
    </AbsoluteFill>
  </Unfold>
);

const MovementScene: React.FC<{ data: MovementSpec }> = ({ data }) => {
  const frame = useCurrentFrame();
  const fg = data.dark ? C.white : C.ink;
  const cardBg = data.dark ? 'rgba(255,255,255,0.06)' : C.white;
  const cardBorder = data.dark ? 'rgba(255,255,255,0.16)' : C.ink;

  return (
    <Unfold duration={MOVE_F}>
      <AbsoluteFill style={{ direction: 'rtl' }}>
        <EditorialBg dark={data.dark} />
        <TopBar step={data.step} dark={data.dark} accent={data.accent} />

        <div style={{ position: 'absolute', top: 175, left: 68, right: 68, bottom: 96, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {/* الرأس */}
          <div>
            <MaskWipe delay={4}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
                <span style={{ fontFamily: FONT_HEAD, fontSize: 38, fontWeight: 900, color: C.white, backgroundColor: data.accent, padding: '8px 24px', borderRadius: 12 }}>
                  {data.num}
                </span>
                <span style={{ fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 700, color: data.accent }}>
                  {data.tag}
                </span>
              </div>
            </MaskWipe>
            <MaskWipe delay={10} duration={26}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 78, fontWeight: 900, color: fg, lineHeight: 1.22 }}>
                {data.title}
              </div>
            </MaskWipe>
            <MaskWipe delay={18} duration={24}>
              <div style={{ fontFamily: FONT_BODY, fontSize: 36, fontWeight: 700, color: data.dark ? '#cbd5e1' : C.muted, marginTop: 10 }}>
                {data.figure}
              </div>
            </MaskWipe>
          </div>

          {/* 3 نقاط رئيسية واضحة وكبيرة */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            {data.points.map((pt, i) => {
              const p = interpolate(frame, [20 + i * 20, 48 + i * 20], [0, 1], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
              return (
                <div
                  key={pt.label}
                  style={{
                    backgroundColor: cardBg,
                    border: `2.5px solid ${cardBorder}`,
                    borderRight: `12px solid ${data.accent}`,
                    borderRadius: 22,
                    padding: '34px 36px',
                    opacity: p,
                    transform: `translateX(${interpolate(p, [0, 1], [42, 0])}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 800, color: data.accent, marginBottom: 12 }}>
                    {pt.label}
                  </div>
                  <div style={{ fontFamily: FONT_BODY, fontSize: 42, fontWeight: 700, color: fg, lineHeight: 1.54 }}>
                    {pt.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* شريط خلاصة سفلي */}
          <div
            style={{
              backgroundColor: data.accent,
              color: data.accent === C.gold ? C.ink : C.white,
              borderRadius: 16,
              padding: '22px 30px',
              textAlign: 'center',
              fontFamily: FONT_HEAD,
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            {data.bottomNote}
          </div>
        </div>
      </AbsoluteFill>
    </Unfold>
  );
};

const CompareScene: React.FC = () => (
  <Unfold duration={COMP_F}>
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EditorialBg dark />
      <TopBar step="مقارنة" dark accent={C.gold} />
      <div style={{ position: 'absolute', top: 185, left: 68, right: 68, bottom: 110, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <MaskWipe delay={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 72, fontWeight: 900, color: C.white, lineHeight: 1.25 }}>
            الأفغاني <span style={{ color: C.gold }}>×</span> الكواكبي
          </div>
        </MaskWipe>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <MaskWipe delay={16} duration={26}>
            <div style={{ backgroundColor: 'rgba(18,86,72,0.34)', border: `2.5px solid ${C.emerald}`, borderRight: `12px solid ${C.emerald}`, borderRadius: 24, padding: '42px 38px' }}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 40, fontWeight: 800, color: '#6ee7b7', marginBottom: 16 }}>
                جمال الدين الأفغاني (الأستاذ)
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 42, fontWeight: 700, color: C.white, lineHeight: 1.56 }}>
                ركّز على <span style={{ color: C.gold }}>الجامعة الإسلامية</span> ومقاومة التدخل الأجنبي والبعث الروحي.
              </div>
            </div>
          </MaskWipe>

          <MaskWipe delay={34} duration={26}>
            <div style={{ backgroundColor: 'rgba(201,67,45,0.28)', border: `2.5px solid ${C.red}`, borderRight: `12px solid ${C.red}`, borderRadius: 24, padding: '42px 38px' }}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 40, fontWeight: 800, color: '#fca5a5', marginBottom: 16 }}>
                عبد الرحمن الكواكبي (التلميذ)
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 42, fontWeight: 700, color: C.white, lineHeight: 1.56 }}>
                ركّز على محاربة <span style={{ color: C.gold }}>الاستبداد والفساد</span> والتحرّر من الجمود والخرافة بالاجتهاد.
              </div>
            </div>
          </MaskWipe>
        </div>

        <div style={{ borderTop: '2px solid rgba(255,255,255,0.18)', paddingTop: 28, textAlign: 'center', fontFamily: FONT_BODY, fontSize: 34, fontWeight: 700, color: '#cbd5e1' }}>
          القاسم المشترك: إصلاح الأمة في فترة تدهور الدولة العثمانية والتدخل الأجنبي
        </div>
      </div>
    </AbsoluteFill>
  </Unfold>
);

const OutroScene: React.FC = () => (
  <Unfold duration={OUTRO_F}>
    <AbsoluteFill style={{ direction: 'rtl' }}>
      <EditorialBg />
      <TopBar step="تم ✓" accent={C.emerald} />
      <div style={{ position: 'absolute', top: 200, left: 72, right: 72, bottom: 130, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <MaskWipe delay={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 36, fontWeight: 800, color: C.emerald, marginBottom: 24 }}>
            اكتملت الوحدة الثالثة بالكامل
          </div>
        </MaskWipe>
        <MaskWipe delay={14} duration={26}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 78, fontWeight: 900, color: C.ink, lineHeight: 1.3 }}>
            الدروس 1 إلى 7
            <br />
            <span style={{ color: C.red }}>جاهزة للامتحان</span>
          </div>
        </MaskWipe>
        <div style={{ width: 280, height: 6, backgroundColor: C.gold, margin: '44px 0' }} />
        <MaskWipe delay={28}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 31, fontWeight: 700, color: C.white, backgroundColor: C.ink, borderRadius: 16, padding: '22px 40px', direction: 'ltr' }}>
            mmalaa68-gif.github.io/ottoman-review
          </div>
        </MaskWipe>
      </div>
    </AbsoluteFill>
  </Unfold>
);

export const Lesson7Reform: React.FC = () => (
  <AbsoluteFill>
    <GoogleFonts />
    <Sequence from={0} durationInFrames={INTRO_F}><IntroScene /></Sequence>
    {MOVEMENTS.map((m, idx) => (
      <Sequence key={m.num} from={INTRO_F + idx * MOVE_F} durationInFrames={MOVE_F}>
        <MovementScene data={m} />
      </Sequence>
    ))}
    <Sequence from={INTRO_F + MOVEMENTS.length * MOVE_F} durationInFrames={COMP_F}>
      <CompareScene />
    </Sequence>
    <Sequence from={INTRO_F + MOVEMENTS.length * MOVE_F + COMP_F} durationInFrames={OUTRO_F}>
      <OutroScene />
    </Sequence>
  </AbsoluteFill>
);
