import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { HAS_TF_VO } from './ottoman-tf-config';

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

interface QuestionItem {
  num: number;
  statement: string;
  isTrue: boolean;
  correction: string;
  from: number;
  duration: number;
  revealAt: number;
}

const INTRO_F = 290; // 0.00s -> 9.65s
const QUESTIONS: QuestionItem[] = [
  {
    num: 1,
    statement: 'انتقلت الخلافة الإسلامية والإشراف على الحرمين إلى العثمانيين بعد معركة مرج دابق عام 1516م.',
    isTrue: false,
    correction: 'بعد معركة الريدانية (يناير 1517م)، أما مرج دابق فكانت شمال حلب وخضعت بعدها الشام.',
    from: 290,
    duration: 568,
    revealAt: 273,
  },
  {
    num: 2,
    statement: 'اتخذ أورخان بن عثمان مدينة بورصة عاصمة للدولة وأسّس فيها نظام الانكشارية.',
    isTrue: true,
    correction: 'تم ذلك بعد فتح بورصة عام 1326م.',
    from: 858,
    duration: 407,
    revealAt: 274,
  },
  {
    num: 3,
    statement: 'نصّت معاهدة سيفرز على حيدة مضيقي البسفور والدردنيل وحرية المرور لكل سفن العالم.',
    isTrue: false,
    correction: 'هذا بند معاهدة لوزان (1923م)، أما سيفرز ففرضت إشراف الحلفاء ونزع السلاح.',
    from: 1265,
    duration: 608,
    revealAt: 287,
  },
  {
    num: 4,
    statement: 'تم فتح السودان عام 1821م في عهد محمد علي باشا بموافقة السلطان محمود الثاني.',
    isTrue: true,
    correction: 'تم فتح السودان باسم السلطان العثماني.',
    from: 1873,
    duration: 357,
    revealAt: 248,
  },
  {
    num: 5,
    statement: 'وقعت موقعة أنقرة والانهيار الأول للدولة العثمانية عام 1402م بين بايزيد الأول وتيمورلنك.',
    isTrue: true,
    correction: 'أُسر بايزيد الأول، لكن الدولة صمدت ونهضت من جديد.',
    from: 2230,
    duration: 484,
    revealAt: 321,
  },
  {
    num: 6,
    statement: 'أُلغيت الخلافة الإسلامية رسمياً في 3 مارس عام 1924م.',
    isTrue: true,
    correction: 'ثم صدر قانون الدولة اللا دينية عام 1928م.',
    from: 2714,
    duration: 474,
    revealAt: 230,
  },
];

const OUTRO_FROM = 3188;
const OUTRO_F = 202;
export const OTTOMAN_TF_DURATION = OUTRO_FROM + OUTRO_F; // 3390 فريم = 113 ثانية

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800;900&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  `}</style>
);

const IntroQuiz: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 150, mass: 0.8 } });
  const exitP = interpolate(frame, [INTRO_F - 18, INTRO_F], [0, 1], { easing: EASE_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0d1321',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        paddingInline: 76,
        direction: 'rtl',
        opacity: 1 - exitP,
      }}
    >
      <div style={{ display: 'flex', gap: 22, marginBottom: 44 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 40, fontWeight: 900, color: '#ffffff', backgroundColor: '#10b981', padding: '14px 36px', borderRadius: 20 }}>
          ✓ صح
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 40, fontWeight: 900, color: '#ffffff', backgroundColor: '#ef4444', padding: '14px 36px', borderRadius: 20 }}>
          ✗ خطأ
        </div>
      </div>

      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 82,
          fontWeight: 900,
          color: '#ffffff',
          lineHeight: 1.28,
          transform: `scale(${interpolate(pop, [0, 1], [1.14, 1])})`,
        }}
      >
        مراجعة امتحان
        <br />
        <span style={{ color: '#f6c453' }}>الدولة العثمانية</span>
      </div>

      <div style={{ fontFamily: FONT_BODY, fontSize: 42, fontWeight: 600, color: '#cbd5e1', marginTop: 34, lineHeight: 1.6 }}>
        6 عبارات امتحانية · اختبر نفسك قبل الإجابة
      </div>
    </AbsoluteFill>
  );
};

const QuestionScene: React.FC<{ q: QuestionItem }> = ({ q }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isRevealed = frame >= q.revealAt;

  const enterP = interpolate(frame, [0, 22], [0, 1], { easing: EASE_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const exitP = interpolate(frame, [q.duration - 16, q.duration], [0, 1], { easing: EASE_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const revealPop = isRevealed
    ? spring({ frame: frame - q.revealAt, fps, config: { damping: 12, stiffness: 190, mass: 0.65 } })
    : 0;
  const explainP = isRevealed
    ? interpolate(frame, [q.revealAt + 14, q.revealAt + 38], [0, 1], { easing: EASE_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;

  // شريط الانتظار قبل كشف الإجابة
  const thinkPct = interpolate(frame, [30, q.revealAt], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // لون الخلفية يتغير فور نطق الإجابة!
  const bg = !isRevealed ? '#0d1321' : q.isTrue ? '#064e3b' : '#7f1d1d';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        padding: '90px 70px 100px',
        direction: 'rtl',
        justifyContent: 'space-between',
        opacity: enterP * (1 - exitP),
      }}
    >
      {/* عدّاد الأسئلة العلوي */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <span style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, color: '#f6c453' }}>
            العبارة {q.num} من 6
          </span>
          <span style={{ fontFamily: FONT_BODY, fontSize: 28, fontWeight: 700, color: '#cbd5e1' }}>
            صح أم خطأ؟
          </span>
        </div>
        <div style={{ display: 'flex', gap: 14, direction: 'rtl' }}>
          {QUESTIONS.map((item) => (
            <div
              key={item.num}
              style={{
                flex: 1,
                height: 10,
                borderRadius: 999,
                backgroundColor:
                  item.num < q.num
                    ? '#f6c453'
                    : item.num === q.num
                    ? '#ffffff'
                    : 'rgba(255,255,255,0.2)',
              }}
            />
          ))}
        </div>
      </div>

      {/* نص العبارة بخط كبير جداً وواضح */}
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 60,
          fontWeight: 800,
          color: '#ffffff',
          lineHeight: 1.5,
          textAlign: 'center',
          transform: `translateY(${interpolate(enterP, [0, 1], [30, 0])}px)`,
        }}
      >
        {q.statement}
      </div>

      {/* منطقة الإجابة والانتظار */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {/* زرا صح / خطأ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div
            style={{
              padding: '38px 24px',
              borderRadius: 28,
              textAlign: 'center',
              fontFamily: FONT_HEAD,
              fontSize: 54,
              fontWeight: 900,
              backgroundColor:
                isRevealed && q.isTrue ? '#10b981' : 'rgba(255,255,255,0.1)',
              border:
                isRevealed && q.isTrue ? '5px solid #f6c453' : '2px solid rgba(255,255,255,0.25)',
              color: '#ffffff',
              opacity: isRevealed && !q.isTrue ? 0.28 : 1,
              transform: `scale(${isRevealed && q.isTrue ? interpolate(revealPop, [0, 1], [0.95, 1.05]) : 1})`,
            }}
          >
            ✓ صح
          </div>

          <div
            style={{
              padding: '38px 24px',
              borderRadius: 28,
              textAlign: 'center',
              fontFamily: FONT_HEAD,
              fontSize: 54,
              fontWeight: 900,
              backgroundColor:
                isRevealed && !q.isTrue ? '#ef4444' : 'rgba(255,255,255,0.1)',
              border:
                isRevealed && !q.isTrue ? '5px solid #f6c453' : '2px solid rgba(255,255,255,0.25)',
              color: '#ffffff',
              opacity: isRevealed && q.isTrue ? 0.28 : 1,
              transform: `scale(${isRevealed && !q.isTrue ? interpolate(revealPop, [0, 1], [0.95, 1.05]) : 1})`,
            }}
          >
            ✗ خطأ
          </div>
        </div>

        {/* شريط الانتظار أثناء التفكير أو بطاقة التصحيح بعد الكشف */}
        {!isRevealed ? (
          <div style={{ padding: '26px 0' }}>
            <div style={{ width: '100%', height: 14, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)', overflow: 'hidden' }}>
              <div style={{ width: `${thinkPct}%`, height: '100%', backgroundColor: '#f6c453', borderRadius: 999 }} />
            </div>
            <div style={{ textAlign: 'center', fontFamily: FONT_BODY, fontSize: 32, fontWeight: 700, color: '#f6c453', marginTop: 18 }}>
              فكّر في الإجابة الآن…
            </div>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: 'rgba(0,0,0,0.34)',
              borderRight: '10px solid #f6c453',
              borderRadius: 24,
              padding: '32px 36px',
              opacity: explainP,
              transform: `translateY(${interpolate(explainP, [0, 1], [24, 0])}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, color: '#f6c453', marginBottom: 12 }}>
              {q.isTrue ? 'إجابة صحيحة ✓' : 'التصحيح:'}
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 42, fontWeight: 700, color: '#ffffff', lineHeight: 1.52 }}>
              {q.correction}
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const OutroQuiz: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 22], [0, 1], { easing: EASE_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0d1321',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        paddingInline: 80,
        direction: 'rtl',
        opacity: p,
      }}
    >
      <div style={{ fontFamily: FONT_HEAD, fontSize: 92, fontWeight: 900, color: '#f6c453', marginBottom: 24 }}>
        ? / 6
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 66, fontWeight: 900, color: '#ffffff', lineHeight: 1.38 }}>
        كم درجة جبت من ستة؟
      </div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 38, fontWeight: 600, color: '#cbd5e1', marginTop: 28 }}>
        راجع الوحدة كاملة أوفلاين الآن
      </div>
      <div
        style={{
          marginTop: 58,
          fontFamily: FONT_HEAD,
          fontSize: 31,
          fontWeight: 700,
          color: '#0d1321',
          backgroundColor: '#f6c453',
          borderRadius: 999,
          padding: '22px 42px',
          direction: 'ltr',
        }}
      >
        mmalaa68-gif.github.io/ottoman-review
      </div>
    </AbsoluteFill>
  );
};

export const OttomanTrueFalse: React.FC = () => (
  <AbsoluteFill>
    <GoogleFonts />
    {HAS_TF_VO && <Audio src={staticFile('ottoman_tf_vo.wav')} volume={1} />}

    <Sequence from={0} durationInFrames={INTRO_F}>
      <IntroQuiz />
    </Sequence>

    {QUESTIONS.map((q) => (
      <Sequence key={q.num} from={q.from} durationInFrames={q.duration}>
        <QuestionScene q={q} />
      </Sequence>
    ))}

    <Sequence from={OUTRO_FROM} durationInFrames={OUTRO_F}>
      <OutroQuiz />
    </Sequence>
  </AbsoluteFill>
);
