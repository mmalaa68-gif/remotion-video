import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const EASE_GLIDE = Easing.bezier(0.22, 1, 0.36, 1);

const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_HERITAGE = "'Amiri', 'Noto Naskh Arabic', serif";

export const OTTOMAN_CHALLENGE_DURATION = 660; // 22 ثانية @ 30fps

const OPTIONS = [
  { key: 'أ', text: 'مرج دابق (1516م)', correct: false },
  { key: 'ب', text: 'الريدانية (1517م)', correct: true },
  { key: 'ج', text: 'تشالديران (1514م)', correct: false },
  { key: 'د', text: 'أنقرة (1402م)', correct: false },
];

const GoogleFontsStyle: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800;900&family=Amiri:wght@700&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  `}</style>
);

export const OttomanChallenge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // التوقيتات (30fps)
  const COUNTDOWN_START = 210; // 7.0s
  const REVEAL_FRAME = 360; // 12.0s
  const OUTRO_FRAME = 555; // 18.5s

  // حركة الكاميرا البطيئة على الخلفية العثمانية
  const camP = interpolate(frame, [0, durationInFrames], [0, 1], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bgScale = interpolate(camP, [0, 1], [1.0, 1.12]);
  const bgY = interpolate(camP, [0, 1], [0, -24]);

  // دخول الهوك والسؤال
  const hookPop = spring({ frame, fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });
  const qProgress = interpolate(frame, [24, 56], [0, 1], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // عداد الـ 5 ثوانٍ الدائري
  const isCounting = frame >= COUNTDOWN_START && frame < REVEAL_FRAME;
  const countdownProgress = interpolate(
    frame,
    [COUNTDOWN_START, REVEAL_FRAME],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const secondsLeft = Math.max(
    1,
    Math.ceil((REVEAL_FRAME - frame) / fps),
  );
  const tickFrame = (frame - COUNTDOWN_START) % fps;
  const tickPop = isCounting
    ? spring({ frame: tickFrame, fps, config: { damping: 11, stiffness: 220, mass: 0.55 } })
    : 1;

  // كشف الإجابة الصحيحة
  const isRevealed = frame >= REVEAL_FRAME;
  const revealP = interpolate(frame, [REVEAL_FRAME, REVEAL_FRAME + 24], [0, 1], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const explainP = interpolate(frame, [REVEAL_FRAME + 14, REVEAL_FRAME + 40], [0, 1], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // شاشة الخاتمة
  const outroP = interpolate(frame, [OUTRO_FRAME, OUTRO_FRAME + 22], [0, 1], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // إعداد دائرة SVG للعدّاد
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * countdownProgress;

  return (
    <AbsoluteFill style={{ backgroundColor: '#061215', overflow: 'hidden', direction: 'rtl' }}>
      <GoogleFontsStyle />

      {/* الخلفية العثمانية بحركة كاميرا */}
      <Img
        src={staticFile('ottoman-bg.jpg')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${bgScale}) translate3d(0, ${bgY}px, 0)`,
          transformOrigin: 'center bottom',
        }}
      />

      {/* تدرج لوضوح الخط */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6,18,21,0.78) 0%, rgba(6,18,21,0.70) 56%, rgba(6,18,21,0.44) 80%, rgba(6,18,21,0.74) 100%)',
        }}
      />

      {/* شريط تقدم علوي */}
      <div
        style={{
          position: 'absolute',
          top: 70,
          left: 80,
          right: 80,
          height: 8,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.16)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(frame / durationInFrames) * 100}%`,
            borderRadius: 999,
            background: 'linear-gradient(90deg, #c89b3c, #edd082)',
          }}
        />
      </div>

      {/* محتوى التحدي */}
      {frame < OUTRO_FRAME + 20 && (
        <AbsoluteFill
          style={{
            padding: '150px 72px 120px',
            justifyContent: 'flex-start',
            opacity: interpolate(outroP, [0, 1], [1, 0]),
          }}
        >
          {/* شارة التحدي */}
          <div
            style={{
              alignSelf: 'center',
              fontFamily: FONT_HEAD,
              fontSize: 34,
              fontWeight: 800,
              color: '#091a1f',
              background: 'linear-gradient(90deg, #c89b3c, #edd082)',
              padding: '14px 38px',
              borderRadius: 999,
              marginBottom: 42,
              transform: `scale(${interpolate(hookPop, [0, 1], [1.22, 1])})`,
              boxShadow: '0 8px 28px rgba(200,155,60,0.35)',
            }}
          >
            تحدّي 5 ثوانٍ · تاريخ ثالث ثانوي
          </div>

          {/* نص السؤال */}
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 54,
              fontWeight: 800,
              color: '#f6f2e9',
              lineHeight: 1.48,
              textAlign: 'center',
              marginBottom: 48,
              textShadow: '0 4px 22px rgba(0,0,0,0.75)',
              opacity: qProgress,
              transform: `translateY(${interpolate(qProgress, [0, 1], [28, 0])}px)`,
            }}
          >
            في أي معركة انتقلت الخلافة الإسلامية والإشراف على الحرمين إلى العثمانيين؟
          </div>

          {/* الخيارات الأربعة */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {OPTIONS.map((opt, idx) => {
              const enterP = interpolate(frame, [52 + idx * 14, 80 + idx * 14], [0, 1], {
                easing: EASE_GLIDE,
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });

              const highlightCorrect = isRevealed && opt.correct;
              const dimWrong = isRevealed && !opt.correct;

              return (
                <div
                  key={opt.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 24,
                    padding: '28px 34px',
                    borderRadius: 28,
                    backgroundColor: highlightCorrect
                      ? 'rgba(63, 163, 130, 0.92)'
                      : 'rgba(12, 30, 36, 0.80)',
                    border: highlightCorrect
                      ? '3.5px solid #edd082'
                      : '2px solid rgba(200, 155, 60, 0.45)',
                    opacity: dimWrong ? interpolate(revealP, [0, 1], [1, 0.34]) : enterP,
                    transform: `translateX(${interpolate(enterP, [0, 1], [44, 0])}px) scale(${
                      highlightCorrect ? interpolate(revealP, [0, 1], [1, 1.04]) : 1
                    })`,
                    boxShadow: highlightCorrect
                      ? '0 10px 36px rgba(63,163,130,0.45)'
                      : 'none',
                  }}
                >
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 20,
                      backgroundColor: highlightCorrect ? '#edd082' : 'rgba(200,155,60,0.22)',
                      color: highlightCorrect ? '#091a1f' : '#edd082',
                      fontFamily: FONT_HEAD,
                      fontSize: 38,
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {highlightCorrect ? '✓' : opt.key}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_BODY,
                      fontSize: 44,
                      fontWeight: 700,
                      color: '#f6f2e9',
                    }}
                  >
                    {opt.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* العدّاد الدائري (يظهر أثناء الـ 5 ثوانٍ) */}
          {isCounting && (
            <div
              style={{
                marginTop: 58,
                alignSelf: 'center',
                position: 'relative',
                width: 148,
                height: 148,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width={148} height={148} style={{ transform: 'rotate(-90deg)' }}>
                <circle
                  cx={74}
                  cy={74}
                  r={radius}
                  fill="rgba(6,18,21,0.75)"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth={12}
                />
                <circle
                  cx={74}
                  cy={74}
                  r={radius}
                  fill="none"
                  stroke={secondsLeft <= 2 ? '#ff8b70' : '#edd082'}
                  strokeWidth={12}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  fontFamily: FONT_HEAD,
                  fontSize: 64,
                  fontWeight: 900,
                  color: secondsLeft <= 2 ? '#ffab98' : '#edd082',
                  transform: `scale(${interpolate(tickPop, [0, 1], [1.28, 1])})`,
                }}
              >
                {secondsLeft}
              </div>
            </div>
          )}

          {/* بطاقة التعليل بعد كشف الإجابة */}
          {isRevealed && (
            <div
              style={{
                marginTop: 48,
                backgroundColor: 'rgba(6, 18, 21, 0.84)',
                border: '2px solid rgba(134, 227, 194, 0.65)',
                borderRight: '10px solid #3fa382',
                borderRadius: 28,
                padding: '32px 36px',
                opacity: explainP,
                transform: `translateY(${interpolate(explainP, [0, 1], [28, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 38,
                  fontWeight: 700,
                  color: '#f6f2e9',
                  lineHeight: 1.62,
                }}
              >
                دخل <span style={{ color: '#edd082' }}>سليم الأول</span> القاهرة في{' '}
                <span style={{ color: '#86e3c2' }}>يناير 1517م</span> وانتقلت الخلافة، أما{' '}
                <span style={{ color: '#ffab98' }}>مرج دابق (1516م)</span> فكانت في الشام.
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* الخاتمة */}
      {frame >= OUTRO_FRAME && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingInline: 80,
            textAlign: 'center',
            opacity: outroP,
            transform: `scale(${interpolate(outroP, [0, 1], [0.94, 1])})`,
          }}
        >
          <div style={{ fontFamily: FONT_HERITAGE, fontSize: 54, color: '#edd082', marginBottom: 24 }}>
            أصبت الإجابة؟
          </div>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 58,
              fontWeight: 800,
              color: '#f6f2e9',
              lineHeight: 1.42,
              marginBottom: 46,
              textShadow: '0 4px 20px rgba(0,0,0,0.75)',
            }}
          >
            اختبر نفسك في باقي أسئلة
            <br />
            الوحدة أوفلاين الآن
          </div>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 33,
              fontWeight: 700,
              color: '#edd082',
              backgroundColor: 'rgba(6,18,21,0.82)',
              border: '2.5px solid #c89b3c',
              borderRadius: 26,
              padding: '26px 40px',
              direction: 'ltr',
            }}
          >
            mmalaa68-gif.github.io/ottoman-review
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
