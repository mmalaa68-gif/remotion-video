import React, { useMemo } from 'react';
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
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { loadFont as loadAmiri } from '@remotion/google-fonts/Amiri';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const worldData = require('world-atlas/countries-110m.json');

export const OTTOMAN_PRO_DURATION = 4875; // 162.5s @ 30fps synced to vo.wav

const { fontFamily: AMIRI } = loadAmiri('normal', {
  weights: ['700'],
  subsets: ['arabic'],
});
const { fontFamily: CAIRO } = loadCairo('normal', {
  weights: ['600', '700', '800', '900'],
  subsets: ['arabic'],
});

interface Milestone {
  index: string;
  year: string;
  title: string;
  leader: string;
  location: string;
  eraLabel: string;
  image: string;
  accent: string;
  coords: [number, number]; // [lon, lat]
  summary: string;
  points: string[];
  examKey: string;
  startSec: number;
  endSec: number;
}

const MILESTONES: Milestone[] = [
  {
    index: '01',
    year: '1071م',
    title: 'معركة ملاذكرد',
    leader: 'ألب أرسلان السلجوقي',
    location: 'شرق الأناضول',
    eraLabel: 'التأسيس والنشأة',
    image: 'era1.jpg',
    accent: '#E5B45B',
    coords: [42.53, 39.14],
    summary: 'انتصر السلاجقة على البيزنطيين، ففتحت أبواب الأناضول أمام القبائل التركية.',
    points: [
      'أضعفت السيطرة البيزنطية في آسيا الصغرى',
      'مهّدت لظهور الإمارات التركية ومنها العثمانية',
    ],
    examKey: 'بداية الاستيطان التركي في الأناضول',
    startSec: 5.35,
    endSec: 18.73,
  },
  {
    index: '02',
    year: '1299م',
    title: 'تأسيس الدولة العثمانية',
    leader: 'عثمان بن أرطغرل',
    location: 'سكوت • غرب الأناضول',
    eraLabel: 'التأسيس والنشأة',
    image: 'era1.jpg',
    accent: '#E5B45B',
    coords: [30.18, 40.02],
    summary: 'أعلن عثمان استقلال إمارته بعد ضعف السلاجقة، لتبدأ نواة الدولة العثمانية.',
    points: [
      'استفاد من موقع إمارته على حدود البيزنطيين',
      'حمل لقب المؤسس الأول وتبعه ابنه أورخان',
    ],
    examKey: 'عام التأسيس الرسمي للدولة العثمانية',
    startSec: 18.73,
    endSec: 31.2,
  },
  {
    index: '03',
    year: '1326م',
    title: 'فتح مدينة بورصة',
    leader: 'أورخان غازي',
    location: 'شمال غرب الأناضول',
    eraLabel: 'التأسيس والنشأة',
    image: 'era1.jpg',
    accent: '#E5B45B',
    coords: [29.06, 40.18],
    summary: 'فتحها أورخان وجعلها أول عاصمة منظمة للدولة العثمانية الناشئة.',
    points: [
      'تحوّلت الإمارة من قبيلة إلى دولة مستقرة',
      'أصبحت مركزاً إدارياً وعسكرياً للتوسع غرباً',
    ],
    examKey: 'بورصة أول عاصمة عثمانية منظمة',
    startSec: 31.2,
    endSec: 42.98,
  },
  {
    index: '04',
    year: '1402م',
    title: 'معركة أنقرة',
    leader: 'بايزيد الأول × تيمورلنك',
    location: 'وسط الأناضول',
    eraLabel: 'التأسيس والنشأة',
    image: 'era1.jpg',
    accent: '#E5B45B',
    coords: [32.86, 39.93],
    summary: 'هزيمة قاسية وأسر السلطان بايزيد، فدخلت الدولة فترة ضعف مؤقتة.',
    points: [
      'أدت إلى صراع داخلي بين أبناء السلطان',
      'أخّرت فتح القسطنطينية قرابة نصف قرن',
    ],
    examKey: 'أكبر نكسة مبكرة قبل استعادة القوة',
    startSec: 42.98,
    endSec: 57.92,
  },
  {
    index: '05',
    year: '1453م',
    title: 'فتح القسطنطينية',
    leader: 'محمد الفاتح',
    location: 'البسفور • إسطنبول',
    eraLabel: 'التوسع والذروة',
    image: 'era2.jpg',
    accent: '#6EE7B7',
    coords: [28.98, 41.01],
    summary: 'فتحها محمد الفاتح واتخذها عاصمة جديدة وحوّل أيا صوفيا إلى جامع.',
    points: [
      'أسقط الدولة البيزنطية بعد أكثر من ألف عام',
      'أحكم السيطرة على ممرات البحر الأسود',
    ],
    examKey: 'بداية العصر الذهبي وانتقال العاصمة لإسطنبول',
    startSec: 57.92,
    endSec: 71.65,
  },
  {
    index: '06',
    year: '1514م',
    title: 'معركة جالديران',
    leader: 'سليم الأول × الصفويين',
    location: 'شرق الأناضول',
    eraLabel: 'المشرق والسودان',
    image: 'era3.jpg',
    accent: '#F0B46E',
    coords: [44.08, 39.09],
    summary: 'انتصر سليم الأول على الصفويين بالمدفعية والبنادق، فأمّن الحدود الشرقية.',
    points: [
      'مواجهة فاصلة لوقف التمدد الصفوي',
      'مهّدت لتوجه العثمانيين نحو الشام ومصر',
    ],
    examKey: 'تفوق السلاح الناري العثماني في جالديران',
    startSec: 71.65,
    endSec: 84.68,
  },
  {
    index: '07',
    year: '1516م',
    title: 'معركة مرج دابق',
    leader: 'سليم الأول × قنصوه الغوري',
    location: 'شمال حلب • الشام',
    eraLabel: 'المشرق والسودان',
    image: 'era3.jpg',
    accent: '#F0B46E',
    coords: [37.25, 36.57],
    summary: 'هزم العثمانيون المماليك ومات الغوري، فدخلت بلاد الشام تحت حكمهم.',
    points: [
      'تفوق الجيش العثماني على فروسية المماليك',
      'فتحت الطريق مباشرة نحو مصر',
    ],
    examKey: 'النتيجة المباشرة: ضم بلاد الشام',
    startSec: 84.68,
    endSec: 95.58,
  },
  {
    index: '08',
    year: '1517م',
    title: 'معركة الريدانية',
    leader: 'سليم الأول × طومان باي',
    location: 'القاهرة • مصر',
    eraLabel: 'المشرق والسودان',
    image: 'era3.jpg',
    accent: '#F0B46E',
    coords: [31.24, 30.04],
    summary: 'انتهت دولة المماليك، وخضعت مصر والحجاز وانتقلت الخلافة للعثمانيين.',
    points: [
      'أصبح السلطان حامي الحرمين الشريفين',
      'سيطرت الدولة على طرق التجارة بالشرق',
    ],
    examKey: 'نهاية المماليك وانتقال الخلافة للعثمانيين',
    startSec: 95.58,
    endSec: 108.68,
  },
  {
    index: '09',
    year: '1529م',
    title: 'حصار فيينا الأول',
    leader: 'سليمان القانوني',
    location: 'وسط أوروبا • فيينا',
    eraLabel: 'التوسع والذروة',
    image: 'era2.jpg',
    accent: '#6EE7B7',
    coords: [16.37, 48.21],
    summary: 'وصلت الجيوش العثمانية إلى أبواب النمسا في أقصى توسع في قلب أوروبا.',
    points: [
      'قادها سليمان القانوني في أوج القوة',
      'أجبر الشتاء وصعوبة الإمدادات على الانسحاب',
    ],
    examKey: 'ذروة التوسع العثماني داخل أوروبا',
    startSec: 108.68,
    endSec: 121.43,
  },
  {
    index: '10',
    year: '1821م',
    title: 'دخول الحكم التركي للسودان',
    leader: 'محمد علي باشا',
    location: 'وادي النيل • السودان',
    eraLabel: 'المشرق والسودان',
    image: 'era3.jpg',
    accent: '#F0B46E',
    coords: [32.56, 15.5],
    summary: 'دخلت قوات محمد علي باسم السلطان وأسست الحكم التركي المصري بالسودان.',
    points: [
      'استمر حتى قيام الثورة المهدية (1881–1885م)',
      'ربط تاريخ السودان الحديث بالتاريخ العثماني',
    ],
    examKey: 'نقطة الوصل بين الوحدة الثالثة والأولى',
    startSec: 121.43,
    endSec: 137.82,
  },
  {
    index: '11',
    year: '1923–1924م',
    title: 'لوزان وإلغاء الخلافة',
    leader: 'مصطفى كمال أتاتورك',
    location: 'سويسرا • أنقرة',
    eraLabel: 'نهاية الخلافة',
    image: 'era4.jpg',
    accent: '#F07B7B',
    coords: [6.63, 46.52],
    summary: 'وقّعت تركيا معاهدة لوزان بديلةً لسيفرز، ثم أُلغيت الخلافة عام 1924م.',
    points: [
      'تنازلت عن البلاد العربية وسيادتها الاسمية',
      'احتفظت بالأناضول وإسطنبول وشرق تراقيا',
    ],
    examKey: 'لوزان 1923م ثم إلغاء الخلافة 1924م',
    startSec: 137.82,
    endSec: 154.1,
  },
];

const MiniGeoPin: React.FC<{ coords: [number, number]; accent: string; pulse: number }> = ({
  coords,
  accent,
  pulse,
}) => {
  const mini = useMemo(() => {
    const W = 210;
    const H = 148;
    const projection = geoMercator().center([30, 33]).scale(220).translate([W * 0.54, H * 0.52]);
    const pathGen = geoPath(projection);
    const countries = (feature(worldData, worldData.objects.countries) as any).features;
    const pt = projection(coords) || [W / 2, H / 2];
    return { W, H, countries, pathGen, pt };
  }, [coords]);

  return (
    <div
      style={{
        width: mini.W,
        height: mini.H,
        borderRadius: 18,
        overflow: 'hidden',
        border: `2px solid ${accent}88`,
        backgroundColor: '#0A1C28',
        flexShrink: 0,
      }}
    >
      <svg width={mini.W} height={mini.H} viewBox={`0 0 ${mini.W} ${mini.H}`}>
        <rect width={mini.W} height={mini.H} fill="#0A1C28" />
        {mini.countries.map((f: any, idx: number) => (
          <path
            key={f.id || idx}
            d={mini.pathGen(f) || ''}
            fill="#C9BDA7"
            fillOpacity={0.85}
            stroke="#223B4C"
            strokeWidth="0.8"
          />
        ))}
        <circle
          cx={mini.pt[0]}
          cy={mini.pt[1]}
          r={11 + (pulse % 24) * 0.45}
          fill="none"
          stroke={accent}
          strokeWidth="2.4"
          opacity={Math.max(0.2, 1 - (pulse % 24) / 24)}
        />
        <circle
          cx={mini.pt[0]}
          cy={mini.pt[1]}
          r={7}
          fill={accent}
          stroke="#0A1C28"
          strokeWidth="2.5"
        />
      </svg>
    </div>
  );
};

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const scale = interpolate(frame, [0, 160], [1.0, 1.07], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: '#060F13', fontFamily: CAIRO }}>
      <Img
        src={staticFile('ottoman-bg.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`, opacity: 0.78 }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,15,19,0.88) 0%, rgba(6,15,19,0.52) 48%, rgba(6,15,19,0.94) 100%)',
        }}
      />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 72px', textAlign: 'center' }}>
        <div
          style={{
            padding: '12px 36px',
            borderRadius: 999,
            border: '2px solid #E5B45B',
            color: '#E5B45B',
            fontSize: 30,
            fontWeight: 800,
            marginBottom: 34,
            backgroundColor: 'rgba(6,15,19,0.84)',
            opacity: pop,
          }}
        >
          تاريخ الثالث ثانوي • الوحدة الثالثة
        </div>
        <div
          style={{
            fontFamily: AMIRI,
            fontSize: 112,
            fontWeight: 700,
            color: '#FFFFFF',
            lineHeight: 1.24,
            transform: `translateY(${interpolate(pop, [0, 1], [34, 0])}px)`,
            opacity: pop,
          }}
        >
          الخط الزمني
          <br />
          <span style={{ color: '#E5B45B' }}>للدولة العثمانية</span>
        </div>
        <div
          style={{
            marginTop: 34,
            fontSize: 40,
            fontWeight: 700,
            color: 'rgba(255,255,255,0.90)',
            lineHeight: 1.6,
            maxWidth: 860,
            opacity: pop,
          }}
        >
          11 محطة تاريخية بخرائطها الجغرافية الحقيقية
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: '#060F13', fontFamily: CAIRO }}>
      <Img
        src={staticFile('era4.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.56 }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,15,19,0.90) 0%, rgba(6,15,19,0.68) 50%, rgba(6,15,19,0.96) 100%)',
        }}
      />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 72px', textAlign: 'center' }}>
        <div style={{ fontFamily: AMIRI, fontSize: 78, fontWeight: 700, color: '#E5B45B', marginBottom: 28, opacity: pop }}>
          احفظ التواريخ في ذهنك
        </div>
        <div style={{ fontSize: 42, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.75, opacity: pop }}>
          1071 ملاذكرد • 1299 التأسيس • 1453 القسطنطينية
          <br />
          1516 مرج دابق • 1517 الريدانية • 1924 نهاية الخلافة
        </div>
        <div
          style={{
            marginTop: 52,
            padding: '20px 44px',
            borderRadius: 999,
            backgroundColor: '#6EE7B7',
            color: '#060F13',
            fontSize: 32,
            fontWeight: 900,
            opacity: pop,
          }}
        >
          mmalaa68-gif.github.io/ottoman-review
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const MilestoneScene: React.FC<{ item: Milestone; idx: number }> = ({ item, idx }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerEnter = spring({ frame, fps, config: { damping: 18, stiffness: 130 } });
  const cardEnter = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 18, stiffness: 115 } });
  const imgScale = interpolate(frame, [0, durationInFrames], [1.02, 1.09], { extrapolateRight: 'clamp' });
  const sceneProgress = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: 'clamp' });
  const totalProgress = ((idx + sceneProgress / 100) / MILESTONES.length) * 100;

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: '#060F13', fontFamily: CAIRO, overflow: 'hidden' }}>
      <Img
        src={staticFile(item.image)}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${imgScale})`,
          opacity: 0.86,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(6,15,19,0.88) 0%, rgba(6,15,19,0.68) 38%, rgba(6,15,19,0.72) 66%, rgba(6,15,19,0.93) 100%)',
        }}
      />

      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '84px 52px 104px 52px',
        }}
      >
        {/* Header Bar */}
        <div style={{ opacity: headerEnter }}>
          <div
            style={{
              width: '100%',
              height: 8,
              borderRadius: 99,
              backgroundColor: 'rgba(255,255,255,0.20)',
              overflow: 'hidden',
              marginBottom: 24,
            }}
          >
            <div style={{ width: `${totalProgress}%`, height: '100%', borderRadius: 99, backgroundColor: item.accent }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div
                  style={{
                    padding: '8px 24px',
                    borderRadius: 999,
                    border: `2px solid ${item.accent}`,
                    color: item.accent,
                    fontSize: 26,
                    fontWeight: 800,
                    backgroundColor: 'rgba(6,15,19,0.84)',
                  }}
                >
                  {item.eraLabel}
                </div>
                <div dir="ltr" style={{ fontSize: 28, fontWeight: 900, color: 'rgba(255,255,255,0.92)' }}>
                  {item.index} / 11
                </div>
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, color: 'rgba(255,255,255,0.88)' }}>
                {item.location}
              </div>
            </div>

            {/* Real d3-geo Mini Locator Map */}
            <MiniGeoPin coords={item.coords} accent={item.accent} pulse={frame} />
          </div>
        </div>

        {/* Center Hero + Main Card */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 34 }}>
          <div style={{ textAlign: 'right', opacity: headerEnter }}>
            <div
              style={{
                fontFamily: AMIRI,
                fontSize: item.year.length > 6 ? 112 : 144,
                fontWeight: 700,
                color: item.accent,
                lineHeight: 0.98,
                marginBottom: 8,
              }}
            >
              {item.year}
            </div>
            <div style={{ fontSize: 64, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.18 }}>
              {item.title}
            </div>
          </div>

          <div
            style={{
              backgroundColor: 'rgba(6, 15, 19, 0.90)',
              border: `2px solid ${item.accent}66`,
              borderRight: `12px solid ${item.accent}`,
              borderRadius: 34,
              padding: '48px 44px 42px 44px',
              display: 'flex',
              flexDirection: 'column',
              gap: 30,
              opacity: cardEnter,
              transform: `translateY(${interpolate(cardEnter, [0, 1], [30, 0])}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div
                style={{
                  backgroundColor: item.accent,
                  color: '#060F13',
                  padding: '10px 28px',
                  borderRadius: 16,
                  fontSize: 34,
                  fontWeight: 900,
                }}
              >
                {item.leader}
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, color: 'rgba(255,255,255,0.65)' }}>
                ملخص المحطة
              </div>
            </div>

            <div style={{ fontSize: 54, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.5 }}>
              {item.summary}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 22, borderTop: '2px solid rgba(255,255,255,0.14)' }}>
              {item.points.map((pt, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 18 }}>
                  <div style={{ width: 15, height: 15, borderRadius: 99, backgroundColor: item.accent, marginTop: 20, flexShrink: 0 }} />
                  <div style={{ fontSize: 38, fontWeight: 600, color: 'rgba(255,255,255,0.94)', lineHeight: 1.48 }}>
                    {pt}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.09)',
                border: `2px solid ${item.accent}55`,
                borderRadius: 20,
                padding: '20px 28px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <span style={{ color: item.accent, fontSize: 32, fontWeight: 900, flexShrink: 0 }}>
                للامتحان:
              </span>
              <span style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 700, lineHeight: 1.35 }}>
                {item.examKey}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom 11-dot indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
          {MILESTONES.map((m, i) => {
            const active = i === idx;
            const passed = i < idx;
            return (
              <div
                key={m.index}
                style={{
                  width: active ? 48 : 14,
                  height: 14,
                  borderRadius: 99,
                  backgroundColor: active ? item.accent : passed ? 'rgba(255,255,255,0.58)' : 'rgba(255,255,255,0.22)',
                }}
              />
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const OttomanTimelinePro: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#060F13' }}>
      <Audio src={staticFile('vo.wav')} volume={1} />

      <Sequence from={0} durationInFrames={Math.round(5.35 * fps)}>
        <IntroScene />
      </Sequence>

      {MILESTONES.map((item, idx) => {
        const from = Math.round(item.startSec * fps);
        const duration = Math.max(1, Math.round((item.endSec - item.startSec) * fps));
        return (
          <Sequence key={item.index} from={from} durationInFrames={duration}>
            <MilestoneScene item={item} idx={idx} />
          </Sequence>
        );
      })}

      <Sequence from={Math.round(154.1 * fps)} durationInFrames={Math.round((162.5 - 154.1) * fps)}>
        <OutroScene />
      </Sequence>
    </AbsoluteFill>
  );
};

export default OttomanTimelinePro;
