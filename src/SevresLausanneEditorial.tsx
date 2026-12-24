import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming, springTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';

// 180+210+210+210+180+150 - 5*15 = 1065 frames (35.5s @ 30fps)
export const SEVRES_EDITORIAL_DURATION = 1065;

const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Cairo:wght@600;700;800;900&display=swap';

const C = {
  obsidian: '#0D0B0A',
  parchment: '#F5EDE0',
  ink: '#171412',
  crimson: '#B83232',
  emerald: '#1F6F54',
  brass: '#D8AC5C',
  muted: 'rgba(245, 237, 224, 0.78)',
  serif: "'Amiri', serif",
  sans: "'Cairo', sans-serif",
};

/** Blocks render until Amiri + Cairo finish loading in headless Chromium */
const useArabicFonts = () => {
  const [handle] = useState(() => delayRender('Loading Amiri & Cairo fonts'));

  useEffect(() => {
    const id = 'sevres-editorial-gfonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = FONT_URL;
      document.head.appendChild(link);
    }

    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        continueRender(handle);
      }
    };

    const timer = setTimeout(done, 4500);
    document.fonts
      .ready
      .then(() => Promise.all([
        document.fonts.load('700 48px "Amiri"'),
        document.fonts.load('800 48px "Cairo"'),
      ]))
      .then(() => {
        clearTimeout(timer);
        done();
      })
      .catch(() => {
        clearTimeout(timer);
        done();
      });

    return () => clearTimeout(timer);
  }, [handle]);
};

/** RTL Word-by-Word clip-path wipe (preserves Arabic ligatures) */
const WordWipe: React.FC<{
  text: string;
  start?: number;
  stagger?: number;
  style?: React.CSSProperties;
}> = ({ text, start = 0, stagger = 6, style }) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div dir="rtl" style={{ display: 'flex', flexWrap: 'wrap', gap: '0 0.28em', ...style }}>
      {words.map((word, idx) => {
        const t = Math.max(0, frame - (start + idx * stagger));
        const pct = interpolate(t, [0, 12], [100, 0], { extrapolateRight: 'clamp' });
        const y = interpolate(t, [0, 12], [16, 0], { extrapolateRight: 'clamp' });
        return (
          <span
            key={`${word}-${idx}`}
            style={{
              display: 'inline-block',
              clipPath: `inset(0 0 0 ${pct}%)`,
              transform: `translateY(${y}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/** Atmospheric diplomatic plate with double brass hairline frame */
const DiplomaticFrame: React.FC<{
  image: string;
  tint: string;
  children: React.ReactNode;
}> = ({ image, tint, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1.02, 1.09], {
    extrapolateRight: 'clamp',
  });
  const panY = interpolate(frame, [0, durationInFrames], [0, -18], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: C.obsidian, fontFamily: C.sans, overflow: 'hidden' }}>
      <Img
        src={staticFile(image)}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale}) translateY(${panY}px)`,
          opacity: 0.85,
        }}
      />
      <div style={{ position: 'absolute', inset: 0, background: tint }} />
      {/* Double brass archival border */}
      <div
        style={{
          position: 'absolute',
          inset: '42px 38px',
          border: `1.5px solid rgba(216,172,92,0.52)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '54px 50px',
          border: `1px solid rgba(216,172,92,0.22)`,
          pointerEvents: 'none',
        }}
      />
      <AbsoluteFill style={{ padding: '94px 74px', display: 'flex', flexDirection: 'column' }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* Scene 1: Monumental Opening (180 frames = 6s) */
const OpeningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line = interpolate(frame, [0, 26], [0, 1], { extrapolateRight: 'clamp' });
  const seal = spring({ frame: Math.max(0, frame - 64), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <DiplomaticFrame
      image="era4.jpg"
      tint="linear-gradient(180deg, rgba(13,11,10,0.88) 0%, rgba(13,11,10,0.48) 46%, rgba(13,11,10,0.92) 100%)"
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.36} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 28, fontWeight: 700, color: C.brass }}>
        <span>الأرشيف الدبلوماسي</span>
        <span>الوحدة الثالثة • تاريخ</span>
      </div>
      <div style={{ height: 2, backgroundColor: C.brass, marginTop: 18, transformOrigin: 'right', transform: `scaleX(${line})` }} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 36 }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: C.muted, letterSpacing: 1 }}>
          وثيقتان فاصلتان في تاريخ الشرق
        </div>

        <WordWipe
          text="معاهدتان غيّرتا مصير أمة"
          start={10}
          stagger={7}
          style={{
            fontFamily: C.serif,
            fontSize: 108,
            fontWeight: 700,
            color: C.parchment,
            lineHeight: 1.25,
            justifyContent: 'center',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            marginTop: 12,
            opacity: seal,
            transform: `scale(${interpolate(seal, [0, 1], [1.15, 1])})`,
          }}
        >
          <div style={{ backgroundColor: C.crimson, color: C.parchment, padding: '14px 36px', borderRadius: 10, fontSize: 44, fontWeight: 900, border: `2px solid ${C.brass}` }}>
            سيفرز 1920م
          </div>
          <div style={{ fontFamily: C.serif, fontSize: 58, color: C.brass }}>×</div>
          <div style={{ backgroundColor: C.emerald, color: C.parchment, padding: '14px 36px', borderRadius: 10, fontSize: 44, fontWeight: 900, border: `2px solid ${C.brass}` }}>
            لوزان 1923م
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontSize: 28, fontWeight: 600, color: C.muted }}>
        من تمزيق الخلافة إلى قيام تركيا الحديثة
      </div>
    </DiplomaticFrame>
  );
};

/* Scene 2: Real-Imagery Split Aperture Slider (210 frames = 7s) */
const SplitSliderScene: React.FC = () => {
  const frame = useCurrentFrame();
  const splitPct = interpolate(frame, [0, 42, 108, 165], [16, 84, 20, 50], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: C.obsidian, fontFamily: C.sans, overflow: 'hidden' }}>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.32} />

      {/* Right / Base: Lausanne with Bosphorus plate */}
      <AbsoluteFill>
        <Img src={staticFile('era2.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.06)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,66,49,0.78) 0%, rgba(13,11,10,0.68) 55%, rgba(16,66,49,0.92) 100%)' }} />
        <AbsoluteFill style={{ padding: '132px 66px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end', textAlign: 'left' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: C.brass }}>البديل الدبلوماسي</div>
          <div>
            <div style={{ fontFamily: C.serif, fontSize: 158, fontWeight: 700, color: C.parchment, lineHeight: 0.9 }}>1923</div>
            <div style={{ fontFamily: C.serif, fontSize: 78, fontWeight: 700, color: C.brass, marginTop: 10 }}>لوزان</div>
            <div style={{ fontSize: 40, fontWeight: 700, color: C.parchment, maxWidth: 420, lineHeight: 1.5, marginTop: 22 }}>
              وقّعها مصطفى كمال أتاتورك بديلةً لسيفرز
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#9BE8C7' }}>تركيا الحديثة</div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Left / Clipped: Sevres with treaty desk plate */}
      <AbsoluteFill style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}>
        <Img src={staticFile('era4.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.08)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(122,28,28,0.82) 0%, rgba(13,11,10,0.68) 55%, rgba(122,28,28,0.94) 100%)' }} />
        <AbsoluteFill style={{ padding: '132px 66px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-start', textAlign: 'right' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: C.brass }}>المرحلة الأولى</div>
          <div>
            <div style={{ fontFamily: C.serif, fontSize: 158, fontWeight: 700, color: C.parchment, lineHeight: 0.9 }}>1920</div>
            <div style={{ fontFamily: C.serif, fontSize: 78, fontWeight: 700, color: C.brass, marginTop: 10 }}>سيفرز</div>
            <div style={{ fontSize: 40, fontWeight: 700, color: C.parchment, maxWidth: 420, lineHeight: 1.5, marginTop: 22 }}>
              وقّعت بفرنسا بعد هزيمة تركيا لتمزيق الخلافة
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#F8B4B4' }}>تقسيم الدولة</div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Brass Divider */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, right: `${splitPct}%`, width: 6, backgroundColor: C.brass, transform: 'translateX(50%)' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 74, height: 74, borderRadius: 999, backgroundColor: C.brass, color: C.obsidian, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 900 }}>
          ⇆
        </div>
      </div>

      <div style={{ position: 'absolute', top: 72, left: '50%', transform: 'translateX(-50%)', backgroundColor: C.obsidian, border: `1.5px solid ${C.brass}`, color: C.parchment, padding: '12px 36px', fontSize: 30, fontWeight: 800, whiteSpace: 'nowrap' }}>
        الظرف التاريخي والهدف
      </div>
    </AbsoluteFill>
  );
};

/* Scene 3: 3D Diplomatic Dossier Flip (210 frames = 7s) */
const DossierFlipScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flip = spring({ frame: Math.max(0, frame - 90), fps, config: { damping: 16, stiffness: 82 } });
  const rotY = interpolate(flip, [0, 1], [0, 180]);

  return (
    <DiplomaticFrame
      image="era1.jpg"
      tint="linear-gradient(180deg, rgba(13,11,10,0.92) 0%, rgba(13,11,10,0.78) 50%, rgba(13,11,10,0.95) 100%)"
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 40 }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: C.brass }}>البند الأول • الخريطة والأرض</div>
        <div style={{ fontFamily: C.serif, fontSize: 76, fontWeight: 700, color: C.parchment, textAlign: 'center', lineHeight: 1.2 }}>
          أدرنة وأزمير والأناضول
        </div>

        <div style={{ width: '100%', height: 790, perspective: 1600 }}>
          <div style={{ position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: `rotateY(${rotY}deg)` }}>
            {/* Front: Sevres */}
            <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: 'linear-gradient(155deg, rgba(138,34,34,0.96) 0%, rgba(69,14,14,0.98) 100%)', border: `2px solid ${C.brass}`, padding: '64px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 800, color: C.brass }}>
                <span>معاهدة سيفرز</span>
                <span>1920م</span>
              </div>
              <div style={{ fontSize: 60, fontWeight: 800, color: C.parchment, lineHeight: 1.48 }}>
                مُنحت أدرنة وأزمير لليونان، وقُسّمت بقية أراضي الأناضول بين الحلفاء.
              </div>
              <div style={{ borderTop: '1.5px solid rgba(216,172,92,0.45)', paddingTop: 22, fontSize: 32, fontWeight: 700, color: '#FDE6C4' }}>
                الأثر: تمزيق قلب الدولة
              </div>
            </div>

            {/* Back: Lausanne */}
            <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: 'linear-gradient(155deg, rgba(22,91,67,0.96) 0%, rgba(11,48,35,0.98) 100%)', border: `2px solid ${C.brass}`, padding: '64px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 800, color: C.brass }}>
                <span>معاهدة لوزان</span>
                <span>1923م</span>
              </div>
              <div style={{ fontSize: 60, fontWeight: 800, color: C.parchment, lineHeight: 1.48 }}>
                احتفظت تركيا بالقسطنطينية وشرق تراقيا وأزمير وكامل الأناضول.
              </div>
              <div style={{ borderTop: '1.5px solid rgba(216,172,92,0.45)', paddingTop: 22, fontSize: 32, fontWeight: 700, color: '#D1FAE5' }}>
                الأثر: استعادة السيادة الوطنية
              </div>
            </div>
          </div>
        </div>
      </div>
    </DiplomaticFrame>
  );
};

/* Scene 4: Editorial Twin Columns (Straits & Arab Lands) (210 frames = 7s) */
const EditorialColumnsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r1 = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 18, stiffness: 115 } });
  const r2 = spring({ frame: Math.max(0, frame - 68), fps, config: { damping: 18, stiffness: 115 } });

  return (
    <DiplomaticFrame
      image="era3.jpg"
      tint="linear-gradient(180deg, rgba(13,11,10,0.94) 0%, rgba(13,11,10,0.84) 50%, rgba(13,11,10,0.96) 100%)"
    >
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 48 }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: C.brass, marginBottom: 8 }}>البندان الثاني والثالث</div>
          <div style={{ fontFamily: C.serif, fontSize: 78, fontWeight: 700, color: C.parchment, lineHeight: 1.18 }}>
            المضايق والبلاد العربية
          </div>
        </div>

        {/* Row 1 */}
        <div style={{ borderTop: `2px solid ${C.brass}`, paddingTop: 30, opacity: r1, transform: `translateY(${interpolate(r1, [0, 1], [22, 0])}px)` }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: C.brass, marginBottom: 22 }}>01 • المضايق البحرية</div>
          <div style={{ display: 'flex', gap: 28 }}>
            <div style={{ flex: 1, borderRight: `5px solid ${C.crimson}`, paddingRight: 22 }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#F59E9E', marginBottom: 8 }}>سيفرز 1920م</div>
              <div style={{ fontSize: 38, fontWeight: 700, color: C.parchment, lineHeight: 1.48 }}>إشراف الحلفاء ونزع السلاح عن المضايق</div>
            </div>
            <div style={{ flex: 1, borderRight: `5px solid ${C.emerald}`, paddingRight: 22 }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#86EFAC', marginBottom: 8 }}>لوزان 1923م</div>
              <div style={{ fontSize: 38, fontWeight: 700, color: C.parchment, lineHeight: 1.48 }}>حيدة المضايق وحرية المرور للجميع</div>
            </div>
          </div>
        </div>

        {/* Row 2 */}
        <div style={{ borderTop: `1.5px solid rgba(216,172,92,0.4)`, borderBottom: `2px solid ${C.brass}`, padding: '30px 0 36px 0', opacity: r2, transform: `translateY(${interpolate(r2, [0, 1], [22, 0])}px)` }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: C.brass, marginBottom: 22 }}>02 • البلاد العربية ومصر والسودان</div>
          <div style={{ display: 'flex', gap: 28 }}>
            <div style={{ flex: 1, borderRight: `5px solid ${C.crimson}`, paddingRight: 22 }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#F59E9E', marginBottom: 8 }}>سيفرز 1920م</div>
              <div style={{ fontSize: 38, fontWeight: 700, color: C.parchment, lineHeight: 1.48 }}>استقلال الحجاز ودعم الحماية البريطانية على مصر</div>
            </div>
            <div style={{ flex: 1, borderRight: `5px solid ${C.emerald}`, paddingRight: 22 }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#86EFAC', marginBottom: 8 }}>لوزان 1923م</div>
              <div style={{ fontSize: 38, fontWeight: 700, color: C.parchment, lineHeight: 1.48 }}>تنازل تركيا عن الشام والعراق وفلسطين والجزيرة وسيادتها الاسمية بمصر والسودان</div>
            </div>
          </div>
        </div>
      </div>
    </DiplomaticFrame>
  );
};

/* Scene 5: Verdict Timeline 1920 -> 1923 -> 1924 (180 frames = 6s) */
const VerdictTimelineScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = [
    { year: '1920م', label: 'معاهدة سيفرز', sub: 'تمزيق الخلافة', color: C.crimson },
    { year: '1923م', label: 'معاهدة لوزان', sub: 'بديلة لسيفرز', color: C.emerald },
    { year: '1924م', label: 'إلغاء الخلافة', sub: 'الحدث اللاحق الحاسم', color: C.brass },
  ];

  return (
    <DiplomaticFrame
      image="era4.jpg"
      tint="linear-gradient(180deg, rgba(13,11,10,0.95) 0%, rgba(13,11,10,0.88) 50%, rgba(13,11,10,0.97) 100%)"
    >
      {[12, 42, 72].map((t) => (
        <Sequence key={t} from={t} durationInFrames={20}>
          <Audio src={staticFile('sfx/tick.wav')} volume={0.42} />
        </Sequence>
      ))}
      <Sequence from={96} durationInFrames={45}>
        <Audio src={staticFile('sfx/correct.wav')} volume={0.48} />
      </Sequence>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 44 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: C.brass, marginBottom: 8 }}>مفتاح الامتحان</div>
          <div style={{ fontFamily: C.serif, fontSize: 80, fontWeight: 700, color: C.parchment }}>
            التسلسل الزمني الصحيح
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {items.map((it, idx) => {
            const p = spring({ frame: Math.max(0, frame - (12 + idx * 30)), fps, config: { damping: 15, stiffness: 120 } });
            return (
              <div
                key={it.year}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 28,
                  backgroundColor: 'rgba(20,17,15,0.92)',
                  border: `1.5px solid rgba(216,172,92,0.35)`,
                  borderRight: `10px solid ${it.color}`,
                  padding: '30px 36px',
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [40, 0])}px)`,
                }}
              >
                <div style={{ fontFamily: C.serif, fontSize: 66, fontWeight: 700, color: it.color, minWidth: 220 }}>
                  {it.year}
                </div>
                <div>
                  <div style={{ fontSize: 44, fontWeight: 900, color: C.parchment }}>{it.label}</div>
                  <div style={{ fontSize: 30, fontWeight: 600, color: C.muted, marginTop: 4 }}>{it.sub}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ textAlign: 'center', fontSize: 42, fontWeight: 800, color: C.brass, marginTop: 8 }}>
          لوزان لم تلغِ الخلافة — إلغاؤها تمّ عام 1924م
        </div>
      </div>
    </DiplomaticFrame>
  );
};

/* Scene 6: Closing Signature (150 frames = 5s) */
const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });

  return (
    <DiplomaticFrame
      image="era2.jpg"
      tint="linear-gradient(180deg, rgba(13,11,10,0.88) 0%, rgba(13,11,10,0.72) 50%, rgba(13,11,10,0.94) 100%)"
    >
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 38, opacity: pop }}>
        <div style={{ fontFamily: C.serif, fontSize: 82, fontWeight: 700, color: C.parchment, lineHeight: 1.3 }}>
          اختبر حفظك الآن
        </div>
        <div style={{ fontSize: 38, fontWeight: 700, color: C.muted, maxWidth: 820, lineHeight: 1.6 }}>
          راجع الدرس بالكامل مع أسئلة الشهادة السودانية بدون إنترنت
        </div>
        <div style={{ backgroundColor: C.brass, color: C.obsidian, padding: '20px 44px', fontSize: 34, fontWeight: 900, borderRadius: 10 }}>
          mmalaa68-gif.github.io/ottoman-review
        </div>
      </div>
    </DiplomaticFrame>
  );
};

export const SevresLausanneEditorial: React.FC = () => {
  useArabicFonts();

  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={180}>
        <OpeningScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={wipe({ direction: 'from-left' })}
        timing={linearTiming({ durationInFrames: 15 })}
      />

      <TransitionSeries.Sequence durationInFrames={210}>
        <SplitSliderScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: 'from-bottom' })}
        timing={springTiming({ config: { damping: 18 }, durationInFrames: 15 })}
      />

      <TransitionSeries.Sequence durationInFrames={210}>
        <DossierFlipScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 15 })}
      />

      <TransitionSeries.Sequence durationInFrames={210}>
        <EditorialColumnsScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={wipe({ direction: 'from-right' })}
        timing={linearTiming({ durationInFrames: 15 })}
      />

      <TransitionSeries.Sequence durationInFrames={180}>
        <VerdictTimelineScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 15 })}
      />

      <TransitionSeries.Sequence durationInFrames={150}>
        <ClosingScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};

export default SevresLausanneEditorial;
