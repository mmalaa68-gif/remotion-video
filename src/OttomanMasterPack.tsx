import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { THEME } from './theme';

export const OTTOMAN_MASTER_DURATION = 1950; // 65s @ 30fps

const SceneShell: React.FC<{
  bgImage: string;
  opacity?: number;
  gradient?: string;
  children: React.ReactNode;
}> = ({ bgImage, opacity = 0.65, gradient, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1.02, 1.09], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        backgroundColor: THEME.colors.bg,
        fontFamily: THEME.font,
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile(bgImage)}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale})`,
          opacity,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            gradient ??
            'linear-gradient(180deg, rgba(6,15,19,0.92) 0%, rgba(6,15,19,0.68) 48%, rgba(6,15,19,0.95) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          padding: `${THEME.safe.top}px ${THEME.safe.x}px ${THEME.safe.bottom}px ${THEME.safe.x}px`,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 1) Hero Hook (0 - 6s = 180 frames) */
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const counterYear = Math.round(
    interpolate(frame, [8, 95], [1071, 1924], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  return (
    <SceneShell bgImage="era2.jpg" opacity={0.72}>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 36 }}>
        <div
          style={{
            padding: '12px 34px',
            borderRadius: 999,
            border: `2px solid ${THEME.colors.gold}`,
            color: THEME.colors.gold,
            fontSize: 30,
            fontWeight: 800,
            backgroundColor: THEME.colors.panel,
            opacity: pop,
          }}
        >
          تاريخ الثالث ثانوي • الوحدة الثالثة
        </div>

        <div
          style={{
            fontSize: 152,
            fontWeight: 900,
            color: THEME.colors.emerald,
            lineHeight: 1,
            letterSpacing: 2,
          }}
        >
          {counterYear}م
        </div>

        <div
          style={{
            fontSize: 78,
            fontWeight: 800,
            color: THEME.colors.ink,
            lineHeight: 1.25,
            opacity: pop,
            transform: `translateY(${interpolate(pop, [0, 1], [30, 0])}px)`,
          }}
        >
          الدولة العثمانية
          <br />
          <span style={{ color: THEME.colors.gold }}>في دقيقة واحدة</span>
        </div>

        <div
          style={{
            fontSize: 38,
            fontWeight: 600,
            color: THEME.colors.muted,
            maxWidth: 820,
            lineHeight: 1.55,
            opacity: pop,
          }}
        >
          خريطة التوسع • أرقام حاسمة • مقارنة سيفرز ولوزان • تحدي سريع
        </div>
      </div>
    </SceneShell>
  );
};

/* 2) Animated Route Map Scene (6 - 18s = 360 frames) — Zero SVG <text>! */
const ROUTE_STOPS = [
  { x: 300, y: 180, year: '1299م', place: 'سكوت • الأناضول', note: 'التأسيس — عثمان بن أرطغرل', color: THEME.colors.gold },
  { x: 640, y: 310, year: '1326م', place: 'بورصة', note: 'أول عاصمة منظمة', color: THEME.colors.gold },
  { x: 280, y: 470, year: '1453م', place: 'القسطنطينية', note: 'الفتح — محمد الفاتح', color: THEME.colors.emerald },
  { x: 660, y: 650, year: '1516م', place: 'مرج دابق • الشام', note: 'ضم بلاد الشام', color: THEME.colors.gold },
  { x: 300, y: 830, year: '1517م', place: 'الريدانية • مصر', note: 'نهاية المماليك وانتقال الخلافة', color: THEME.colors.emerald },
  { x: 650, y: 1020, year: '1821م', place: 'السودان', note: 'دخول محمد علي باشا', color: THEME.colors.crimson },
];

const MapRouteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pathProgress = interpolate(frame, [10, 290], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const totalLen = 2100;
  const dashOffset = totalLen * (1 - pathProgress);

  return (
    <SceneShell
      bgImage="era1.jpg"
      opacity={0.45}
      gradient="linear-gradient(180deg, rgba(6,15,19,0.94) 0%, rgba(6,15,19,0.84) 50%, rgba(6,15,19,0.96) 100%)"
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
      <div style={{ textAlign: 'right', marginBottom: 24 }}>
        <div style={{ fontSize: 28, fontWeight: 800, color: THEME.colors.gold, marginBottom: 8 }}>
          مسار التمدد الجغرافي
        </div>
        <div style={{ fontSize: 58, fontWeight: 800, color: THEME.colors.ink, lineHeight: 1.2 }}>
          من الأناضول إلى وادي النيل
        </div>
      </div>

      <div style={{ position: 'relative', flex: 1, width: '100%' }}>
        <svg
          width="976"
          height="1220"
          viewBox="0 0 976 1220"
          style={{ position: 'absolute', inset: 0 }}
        >
          <path
            d="M 300 180 C 480 200, 560 230, 640 310 C 700 390, 420 400, 280 470 C 200 540, 520 560, 660 650 C 740 720, 420 750, 300 830 C 220 910, 520 940, 650 1020"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="8"
            strokeDasharray="14 14"
          />
          <path
            d="M 300 180 C 480 200, 560 230, 640 310 C 700 390, 420 400, 280 470 C 200 540, 520 560, 660 650 C 740 720, 420 750, 300 830 C 220 910, 520 940, 650 1020"
            fill="none"
            stroke={THEME.colors.gold}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={totalLen}
            strokeDashoffset={dashOffset}
          />
          {ROUTE_STOPS.map((s, i) => {
            const appear = frame >= 18 + i * 44;
            return (
              <circle
                key={s.year}
                cx={s.x}
                cy={s.y}
                r={appear ? 18 : 0}
                fill={s.color}
                stroke={THEME.colors.bg}
                strokeWidth="6"
              />
            );
          })}
        </svg>

        {ROUTE_STOPS.map((s, i) => {
          const start = 18 + i * 44;
          const p = spring({ frame: Math.max(0, frame - start), fps, config: { damping: 16, stiffness: 120 } });
          const isLeft = i % 2 === 0;
          return (
            <div
              key={s.year}
              style={{
                position: 'absolute',
                top: s.y - 62,
                right: isLeft ? 48 : 390,
                width: 500,
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
                backgroundColor: THEME.colors.panel,
                border: `2px solid ${s.color}66`,
                borderRight: `8px solid ${s.color}`,
                borderRadius: 22,
                padding: '18px 24px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 34, fontWeight: 900, color: s.color }}>{s.year}</span>
                <span style={{ fontSize: 30, fontWeight: 800, color: THEME.colors.ink }}>{s.place}</span>
              </div>
              <div style={{ fontSize: 27, fontWeight: 600, color: THEME.colors.muted }}>{s.note}</div>
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
};

/* 3) Big Anchor Impact Numbers (18 - 30s = 360 frames -> two 6s beats) */
const BigAnchorBeat: React.FC<{
  image: string;
  accent: string;
  year: string;
  title: string;
  line: string;
  tag: string;
}> = ({ image, accent, year, title, line, tag }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 110 } });

  return (
    <SceneShell
      bgImage={image}
      opacity={0.86}
      gradient="linear-gradient(180deg, rgba(6,15,19,0.88) 0%, rgba(6,15,19,0.48) 50%, rgba(6,15,19,0.92) 100%)"
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.38} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 34 }}>
        <div
          style={{
            padding: '12px 34px',
            borderRadius: 999,
            backgroundColor: accent,
            color: THEME.colors.bg,
            fontSize: 30,
            fontWeight: 900,
            opacity: pop,
          }}
        >
          {tag}
        </div>
        <div
          style={{
            fontSize: 196,
            fontWeight: 900,
            color: accent,
            lineHeight: 0.95,
            transform: `scale(${interpolate(pop, [0, 1], [0.88, 1])})`,
          }}
        >
          {year}
        </div>
        <div style={{ fontSize: 74, fontWeight: 900, color: THEME.colors.ink, lineHeight: 1.2 }}>
          {title}
        </div>
        <div
          style={{
            fontSize: 46,
            fontWeight: 700,
            color: THEME.colors.ink,
            backgroundColor: THEME.colors.panel,
            border: `2px solid ${accent}66`,
            borderRadius: 28,
            padding: '30px 40px',
            lineHeight: 1.55,
            maxWidth: 880,
            opacity: pop,
          }}
        >
          {line}
        </div>
      </div>
    </SceneShell>
  );
};

/* 4) Split Comparison: Sevres vs Lausanne (30 - 43s = 390 frames) */
const ROWS = [
  {
    label: 'الوضع والهدف',
    sevres: 'فرضها الحلفاء لتمزيق الدولة العثمانية',
    lausanne: 'بديلة لسيفرز وقّعها مصطفى كمال أتاتورك',
  },
  {
    label: 'الأناضول وأزمير',
    sevres: 'أدرنة وأزمير لليونان وتقسيم الباقي',
    lausanne: 'بقيت إسطنبول والأناضول وأزمير لتركيا',
  },
  {
    label: 'البلاد العربية',
    sevres: 'استقلال الحجاز وحماية مصر لبريطانيا',
    lausanne: 'تنازلت تركيا عن الشام والعراق ومصر والسودان',
  },
];

const ComparisonScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <SceneShell
      bgImage="era4.jpg"
      opacity={0.42}
      gradient="linear-gradient(180deg, rgba(6,15,19,0.95) 0%, rgba(6,15,19,0.88) 50%, rgba(6,15,19,0.97) 100%)"
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.38} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 36 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: THEME.colors.gold, marginBottom: 10 }}>
            مقارنة متكررة في الامتحان
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, color: THEME.colors.ink }}>
            سيفرز 1920م × لوزان 1923م
          </div>
        </div>

        <div style={{ display: 'flex', gap: 22 }}>
          <div
            style={{
              flex: 1,
              backgroundColor: 'rgba(240, 123, 123, 0.18)',
              border: `2px solid ${THEME.colors.crimson}`,
              borderRadius: 24,
              padding: '22px 20px',
              textAlign: 'center',
              fontSize: 40,
              fontWeight: 900,
              color: THEME.colors.crimson,
            }}
          >
            سيفرز 1920م
          </div>
          <div
            style={{
              flex: 1,
              backgroundColor: 'rgba(110, 231, 183, 0.16)',
              border: `2px solid ${THEME.colors.emerald}`,
              borderRadius: 24,
              padding: '22px 20px',
              textAlign: 'center',
              fontSize: 40,
              fontWeight: 900,
              color: THEME.colors.emerald,
            }}
          >
            لوزان 1923م
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {ROWS.map((row, i) => {
            const p = spring({
              frame: Math.max(0, frame - (16 + i * 55)),
              fps,
              config: { damping: 16, stiffness: 115 },
            });
            return (
              <div
                key={row.label}
                style={{
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 800,
                    color: THEME.colors.gold,
                    textAlign: 'center',
                    marginBottom: 12,
                  }}
                >
                  {row.label}
                </div>
                <div style={{ display: 'flex', gap: 20 }}>
                  <div
                    style={{
                      flex: 1,
                      backgroundColor: THEME.colors.panel,
                      border: `1.5px solid ${THEME.colors.crimson}55`,
                      borderRadius: 24,
                      padding: '28px 24px',
                      fontSize: 36,
                      fontWeight: 700,
                      color: THEME.colors.ink,
                      lineHeight: 1.5,
                      textAlign: 'center',
                    }}
                  >
                    {row.sevres}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      backgroundColor: THEME.colors.panel,
                      border: `1.5px solid ${THEME.colors.emerald}55`,
                      borderRadius: 24,
                      padding: '28px 24px',
                      fontSize: 36,
                      fontWeight: 700,
                      color: THEME.colors.ink,
                      lineHeight: 1.5,
                      textAlign: 'center',
                    }}
                  >
                    {row.lausanne}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};

/* 5) Active Recall Quiz (43 - 56s = 390 frames) */
const QuizScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const revealFrame = 210; // 7s into scene
  const isRevealed = frame >= revealFrame;
  const countdown = Math.max(0, Math.ceil((180 - Math.max(0, frame - 30)) / 30));
  const ringProgress = interpolate(frame, [30, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const radius = 58;
  const circ = 2 * Math.PI * radius;

  const options = [
    { label: 'جالديران 1514م', correct: false },
    { label: 'مرج دابق 1516م', correct: true },
    { label: 'الريدانية 1517م', correct: false },
  ];

  return (
    <SceneShell
      bgImage="era3.jpg"
      opacity={0.45}
      gradient="linear-gradient(180deg, rgba(6,15,19,0.94) 0%, rgba(6,15,19,0.85) 50%, rgba(6,15,19,0.96) 100%)"
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
      {[30, 60, 90, 120, 150].map((t) => (
        <Sequence key={t} from={t} durationInFrames={20}>
          <Audio src={staticFile('sfx/tick.wav')} volume={0.5} />
        </Sequence>
      ))}
      <Sequence from={revealFrame} durationInFrames={45}>
        <Audio src={staticFile('sfx/correct.wav')} volume={0.6} />
      </Sequence>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div
            style={{
              padding: '12px 32px',
              borderRadius: 999,
              backgroundColor: THEME.colors.gold,
              color: THEME.colors.bg,
              fontSize: 32,
              fontWeight: 900,
            }}
          >
            تحدي الاسترجاع السريع
          </div>

          <div style={{ position: 'relative', width: 140, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="10" />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={isRevealed ? THEME.colors.emerald : THEME.colors.gold}
                strokeWidth="10"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - ringProgress)}
              />
            </svg>
            <div style={{ position: 'absolute', fontSize: 48, fontWeight: 900, color: THEME.colors.ink }}>
              {isRevealed ? '✓' : countdown}
            </div>
          </div>
        </div>

        <div
          style={{
            fontSize: 60,
            fontWeight: 900,
            color: THEME.colors.ink,
            lineHeight: 1.4,
            backgroundColor: THEME.colors.panel,
            borderRight: `12px solid ${THEME.colors.gold}`,
            borderRadius: 30,
            padding: '44px 40px',
          }}
        >
          أي معركة فتحت بلاد الشام أمام الدولة العثمانية؟
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {options.map((opt, idx) => {
            const p = spring({ frame: Math.max(0, frame - idx * 8), fps, config: { damping: 16, stiffness: 120 } });
            const bg = isRevealed
              ? opt.correct
                ? 'rgba(110, 231, 183, 0.24)'
                : 'rgba(255, 255, 255, 0.05)'
              : THEME.colors.panel;
            const borderColor = isRevealed
              ? opt.correct
                ? THEME.colors.emerald
                : 'rgba(255,255,255,0.12)'
              : THEME.colors.border;

            return (
              <div
                key={opt.label}
                style={{
                  backgroundColor: bg,
                  border: `3px solid ${borderColor}`,
                  borderRadius: 28,
                  padding: '32px 38px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  opacity: isRevealed && !opt.correct ? 0.45 : p,
                }}
              >
                <span style={{ fontSize: 48, fontWeight: 800, color: THEME.colors.ink }}>{opt.label}</span>
                {isRevealed && opt.correct && (
                  <span style={{ fontSize: 38, fontWeight: 900, color: THEME.colors.emerald }}>إجابة صحيحة ✓</span>
                )}
              </div>
            );
          })}
        </div>

        {isRevealed && (
          <div
            style={{
              textAlign: 'center',
              fontSize: 38,
              fontWeight: 700,
              color: THEME.colors.emerald,
            }}
          >
            مرج دابق 1516م (الشام) • الريدانية 1517م (مصر والخلافة)
          </div>
        )}
      </div>
    </SceneShell>
  );
};

/* 6) Cheat Sheet Poster Frame (56 - 65s = 270 frames) — Ideal for still_frame: 1800 PNG! */
const CHEAT_ITEMS = [
  { year: '1071م', text: 'ملاذكرد — دخول الأتراك الأناضول' },
  { year: '1299م', text: 'التأسيس — عثمان بن أرطغرل' },
  { year: '1326م', text: 'فتح بورصة — أول عاصمة منظمة' },
  { year: '1402م', text: 'أنقرة — هزيمة بايزيد أمام تيمورلنك' },
  { year: '1453م', text: 'فتح القسطنطينية — محمد الفاتح' },
  { year: '1514م', text: 'جالديران — وقف التمدد الصفوي' },
  { year: '1516م', text: 'مرج دابق — ضم بلاد الشام' },
  { year: '1517م', text: 'الريدانية — ضم مصر وانتقال الخلافة' },
  { year: '1529م', text: 'حصار فيينا — ذروة التمدد الأوروبي' },
  { year: '1821م', text: 'دخول محمد علي باشا السودان' },
  { year: '1923–1924م', text: 'لوزان ثم إلغاء الخلافة العثمانية' },
];

const CheatSheetScene: React.FC = () => {
  return (
    <SceneShell
      bgImage="era2.jpg"
      opacity={0.35}
      gradient="linear-gradient(180deg, rgba(6,15,19,0.96) 0%, rgba(6,15,19,0.92) 50%, rgba(6,15,19,0.98) 100%)"
    >
      <div style={{ textAlign: 'center', marginBottom: 30 }}>
        <div
          style={{
            display: 'inline-block',
            padding: '10px 30px',
            borderRadius: 999,
            border: `2px solid ${THEME.colors.emerald}`,
            color: THEME.colors.emerald,
            fontSize: 28,
            fontWeight: 800,
            marginBottom: 14,
          }}
        >
          ورقة ليلة الامتحان • احفظها في جوالك
        </div>
        <div style={{ fontSize: 60, fontWeight: 900, color: THEME.colors.ink }}>
          خريطة تواريخ الدولة العثمانية
        </div>
      </div>

      <div
        style={{
          flex: 1,
          backgroundColor: THEME.colors.panel,
          border: `2px solid ${THEME.colors.gold}55`,
          borderRadius: 32,
          padding: '28px 34px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {CHEAT_ITEMS.map((row) => (
          <div
            key={row.year}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              paddingBottom: 12,
              borderBottom: '1px solid rgba(255,255,255,0.10)',
            }}
          >
            <div
              style={{
                minWidth: 195,
                fontSize: 34,
                fontWeight: 900,
                color: THEME.colors.gold,
                textAlign: 'center',
                backgroundColor: 'rgba(229,180,91,0.12)',
                padding: '6px 14px',
                borderRadius: 14,
              }}
            >
              {row.year}
            </div>
            <div style={{ fontSize: 34, fontWeight: 700, color: THEME.colors.ink }}>{row.text}</div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 28,
          backgroundColor: THEME.colors.emerald,
          color: THEME.colors.bg,
          borderRadius: 22,
          padding: '20px 28px',
          textAlign: 'center',
          fontSize: 32,
          fontWeight: 900,
        }}
      >
        اختبر نفسك الآن: mmalaa68-gif.github.io/ottoman-review
      </div>
    </SceneShell>
  );
};

export const OttomanMasterPack: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.bg }}>
      <Sequence from={0} durationInFrames={180}>
        <HookScene />
      </Sequence>

      <Sequence from={180} durationInFrames={360}>
        <MapRouteScene />
      </Sequence>

      <Sequence from={540} durationInFrames={180}>
        <BigAnchorBeat
          image="era2.jpg"
          accent={THEME.colors.emerald}
          year="1453م"
          title="فتح القسطنطينية"
          line="فتحها محمد الفاتح، واتخذها عاصمة جديدة للدولة وحوّل أيا صوفيا إلى جامع."
          tag="نقطة التحول الكبرى"
        />
      </Sequence>

      <Sequence from={720} durationInFrames={180}>
        <BigAnchorBeat
          image="era3.jpg"
          accent={THEME.colors.gold}
          year="1517م"
          title="معركة الريدانية"
          line="انتهت دولة المماليك، وضُمّت مصر والحجاز وانتقلت الخلافة للعثمانيين."
          tag="انتقال الخلافة"
        />
      </Sequence>

      <Sequence from={900} durationInFrames={390}>
        <ComparisonScene />
      </Sequence>

      <Sequence from={1290} durationInFrames={390}>
        <QuizScene />
      </Sequence>

      <Sequence from={1680} durationInFrames={270}>
        <CheatSheetScene />
      </Sequence>
    </AbsoluteFill>
  );
};

export default OttomanMasterPack;
