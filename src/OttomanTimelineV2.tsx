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

type EraKey = 'era1' | 'era2' | 'era3' | 'era4';

interface Milestone {
  index: string;
  year: string;
  title: string;
  leader: string;
  location: string;
  eraLabel: string;
  eraKey: EraKey;
  image: string;
  accent: string;
  summary: string;
  points: string[];
  examKey: string;
  startSec: number;
  endSec: number;
}

const ERA_STYLES: Record<EraKey, { accent: string; image: string; label: string }> = {
  era1: { accent: '#E5B45B', image: 'era1.jpg', label: 'التأسيس والنشأة' },
  era2: { accent: '#6EE7B7', image: 'era2.jpg', label: 'التوسع والذروة' },
  era3: { accent: '#F0B46E', image: 'era3.jpg', label: 'المشرق والسودان' },
  era4: { accent: '#E87979', image: 'era4.jpg', label: 'المعاهدات ونهاية الخلافة' },
};

const MILESTONES: Milestone[] = [
  {
    index: '01',
    year: '1071م',
    title: 'معركة ملاذكرد',
    leader: 'ألب أرسلان السلجوقي',
    location: 'شرق الأناضول',
    eraLabel: ERA_STYLES.era1.label,
    eraKey: 'era1',
    image: ERA_STYLES.era1.image,
    accent: ERA_STYLES.era1.accent,
    summary: 'انتصر السلاجقة على البيزنطيين، ففتحت أبواب الأناضول أمام القبائل التركية.',
    points: [
      'أضعفت السيطرة البيزنطية في آسيا الصغرى',
      'مهّدت لظهور الإمارات التركية ومنها العثمانية',
    ],
    examKey: 'بداية الاستيطان التركي الإسلامي في الأناضول',
    startSec: 5.35,
    endSec: 18.73,
  },
  {
    index: '02',
    year: '1299م',
    title: 'تأسيس الدولة العثمانية',
    leader: 'عثمان بن أرطغرل',
    location: 'سكوت • غرب الأناضول',
    eraLabel: ERA_STYLES.era1.label,
    eraKey: 'era1',
    image: ERA_STYLES.era1.image,
    accent: ERA_STYLES.era1.accent,
    summary: 'أعلن عثمان استقلال إمارته بعد ضعف دولة السلاجقة، لتبدأ نواة الدولة العثمانية.',
    points: [
      'استفاد من موقع إمارته على حدود الدولة البيزنطية',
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
    eraLabel: ERA_STYLES.era1.label,
    eraKey: 'era1',
    image: ERA_STYLES.era1.image,
    accent: ERA_STYLES.era1.accent,
    summary: 'فتحها أورخان وجعلها أول عاصمة منظمة للدولة العثمانية الناشئة.',
    points: [
      'تحولت الإمارة من قبيلة متنقلة إلى دولة مستقرة',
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
    eraLabel: ERA_STYLES.era1.label,
    eraKey: 'era1',
    image: ERA_STYLES.era1.image,
    accent: ERA_STYLES.era1.accent,
    summary: 'هزيمة قاسية للعثمانيين وأسر السلطان بايزيد، فدخلت الدولة فترة ضعف مؤقتة.',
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
    location: 'البسفور • القسطنطينية',
    eraLabel: ERA_STYLES.era2.label,
    eraKey: 'era2',
    image: ERA_STYLES.era2.image,
    accent: ERA_STYLES.era2.accent,
    summary: 'فتحها محمد الفاتح واتخذها عاصمة جديدة للدولة وحوّل أيا صوفيا إلى جامع.',
    points: [
      'أسقط الدولة البيزنطية بعد أكثر من ألف عام',
      'أحكم العثمانيون السيطرة على ممرات البحر الأسود',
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
    eraLabel: ERA_STYLES.era3.label,
    eraKey: 'era3',
    image: ERA_STYLES.era3.image,
    accent: ERA_STYLES.era3.accent,
    summary: 'انتصر سليم الأول على الدولة الصفوية بفضل المدفعية والبنادق، فأمّن الحدود الشرقية.',
    points: [
      'كانت المواجهة الفاصلة لوقف التمدد الصفوي',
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
    eraLabel: ERA_STYLES.era3.label,
    eraKey: 'era3',
    image: ERA_STYLES.era3.image,
    accent: ERA_STYLES.era3.accent,
    summary: 'هزم العثمانيون المماليك ومات السلطان الغوري، فدخلت بلاد الشام تحت حكمهم.',
    points: [
      'كشفت تفوق الجيش العثماني على فروسية المماليك',
      'فتحت الطريق مباشرة نحو مصر',
    ],
    examKey: 'نتيجتها المباشرة: ضم بلاد الشام للعثمانيين',
    startSec: 84.68,
    endSec: 95.58,
  },
  {
    index: '08',
    year: '1517م',
    title: 'معركة الريدانية',
    leader: 'سليم الأول × طومان باي',
    location: 'القاهرة • مصر',
    eraLabel: ERA_STYLES.era3.label,
    eraKey: 'era3',
    image: ERA_STYLES.era3.image,
    accent: ERA_STYLES.era3.accent,
    summary: 'انتهت دولة المماليك، وخضعت مصر والحجاز للدولة العثمانية وانتقلت الخلافة إليها.',
    points: [
      'أصبح السلطان العثماني حامي الحرمين الشريفين',
      'سيطرت الدولة على طرق التجارة في الشرق',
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
    eraLabel: ERA_STYLES.era2.label,
    eraKey: 'era2',
    image: ERA_STYLES.era2.image,
    accent: ERA_STYLES.era2.accent,
    summary: 'وصلت الجيوش العثمانية إلى أبواب النمسا في أقصى توسع لها في قلب أوروبا.',
    points: [
      'قادها السلطان سليمان القانوني في أوج القوة',
      'أجبر الشتاء وصعوبة الإمدادات الجيش على الانسحاب',
    ],
    examKey: 'ذروة التوسع العثماني داخل القارة الأوروبية',
    startSec: 108.68,
    endSec: 121.43,
  },
  {
    index: '10',
    year: '1821م',
    title: 'دخول الحكم التركي للسودان',
    leader: 'محمد علي باشا',
    location: 'وادي النيل • السودان',
    eraLabel: ERA_STYLES.era3.label,
    eraKey: 'era3',
    image: ERA_STYLES.era3.image,
    accent: ERA_STYLES.era3.accent,
    summary: 'دخلت قوات محمد علي باشا باسم السلطان العثماني وأسست الحكم التركي المصري بالسودان.',
    points: [
      'استمر حتى قيام الثورة المهدية عام 1881–1885م',
      'ربط تاريخ السودان الحديث بالتطورات العثمانية',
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
    eraLabel: ERA_STYLES.era4.label,
    eraKey: 'era4',
    image: ERA_STYLES.era4.image,
    accent: ERA_STYLES.era4.accent,
    summary: 'وقّعت تركيا معاهدة لوزان بديلةً لسيفرز، ثم أُلغيت الخلافة العثمانية عام 1924م.',
    points: [
      'تنازلت تركيا عن البلاد العربية وسيادتها الاسمية',
      'احتفظت بالأناضول وإسطنبول وشرق تراقيا',
    ],
    examKey: 'لوزان 1923م ثم إلغاء الخلافة رسمياً 1924م',
    startSec: 137.82,
    endSec: 154.1,
  },
];

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const scale = interpolate(frame, [0, 160], [1.0, 1.07], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: '#060F13', fontFamily: "'Alexandria', 'IBM Plex Sans Arabic', sans-serif" }}>
      <Img
        src={staticFile('era2.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale})`,
          opacity: 0.72,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,15,19,0.92) 0%, rgba(6,15,19,0.45) 45%, rgba(6,15,19,0.94) 100%)',
        }}
      />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 72px', textAlign: 'center' }}>
        <div
          style={{
            padding: '14px 34px',
            borderRadius: 999,
            border: '2px solid #6EE7B7',
            color: '#6EE7B7',
            fontSize: 30,
            fontWeight: 700,
            marginBottom: 40,
            backgroundColor: 'rgba(6,15,19,0.82)',
            opacity: pop,
          }}
        >
          تاريخ الثالث ثانوي • الوحدة الثالثة
        </div>
        <div
          style={{
            fontSize: 94,
            fontWeight: 800,
            color: '#FFFFFF',
            lineHeight: 1.22,
            transform: `translateY(${interpolate(pop, [0, 1], [36, 0])}px)`,
            opacity: pop,
          }}
        >
          الخط الزمني
          <br />
          <span style={{ color: '#E5B45B' }}>للدولة العثمانية</span>
        </div>
        <div
          style={{
            marginTop: 38,
            fontSize: 38,
            color: 'rgba(255,255,255,0.88)',
            lineHeight: 1.6,
            maxWidth: 820,
            opacity: pop,
          }}
        >
          11 محطة فاصلة من التأسيس في الأناضول حتى معاهدة لوزان وإلغاء الخلافة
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
    <AbsoluteFill dir="rtl" style={{ backgroundColor: '#060F13', fontFamily: "'Alexandria', 'IBM Plex Sans Arabic', sans-serif" }}>
      <Img
        src={staticFile('era4.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.55 }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,15,19,0.90) 0%, rgba(6,15,19,0.68) 50%, rgba(6,15,19,0.96) 100%)',
        }}
      />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 72px', textAlign: 'center' }}>
        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            color: '#E5B45B',
            marginBottom: 28,
            opacity: pop,
          }}
        >
          احفظ التواريخ في ذهنك
        </div>
        <div
          style={{
            fontSize: 40,
            color: '#FFFFFF',
            lineHeight: 1.7,
            opacity: pop,
          }}
        >
          1071 ملاذكرد • 1299 التأسيس • 1453 القسطنطينية
          <br />
          1516 مرج دابق • 1517 الريدانية • 1924 نهاية الخلافة
        </div>
        <div
          style={{
            marginTop: 52,
            padding: '18px 42px',
            borderRadius: 999,
            backgroundColor: '#6EE7B7',
            color: '#060F13',
            fontSize: 32,
            fontWeight: 800,
            opacity: pop,
          }}
        >
          راجع الدرس تفاعلياً قبل الامتحان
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

  const isEraChange = idx === 0 || MILESTONES[idx - 1].eraKey !== item.eraKey;

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        backgroundColor: '#060F13',
        fontFamily: "'Alexandria', 'IBM Plex Sans Arabic', sans-serif",
        overflow: 'hidden',
      }}
    >
      {isEraChange && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />}

      {/* خلفية سينمائية نظيفة */}
      <Img
        src={staticFile(item.image)}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${imgScale})`,
          opacity: 0.92,
        }}
      />

      {/* تدرّج ذكي: داكن بالأعلى والأسفل، ومفتوح بالمنتصف لإظهار الصورة */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(6,15,19,0.92) 0%, rgba(6,15,19,0.78) 28%, rgba(6,15,19,0.20) 48%, rgba(6,15,19,0.76) 63%, rgba(6,15,19,0.95) 82%, rgba(6,15,19,0.98) 100%)',
        }}
      />

      {/* شبكة توزيع عمودية متوازنة تملأ كامل الشاشة */}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '88px 56px 128px 56px',
        }}
      >
        {/* المنطقة الأولى (الأعلى): شريط التقدم + الشارات + السنة + العنوان */}
        <div
          style={{
            opacity: headerEnter,
            transform: `translateY(${interpolate(headerEnter, [0, 1], [-18, 0])}px)`,
          }}
        >
          {/* شريط التقدم الكلي */}
          <div
            style={{
              width: '100%',
              height: 8,
              borderRadius: 99,
              backgroundColor: 'rgba(255,255,255,0.18)',
              overflow: 'hidden',
              marginBottom: 28,
            }}
          >
            <div
              style={{
                width: `${totalProgress}%`,
                height: '100%',
                borderRadius: 99,
                backgroundColor: item.accent,
              }}
            />
          </div>

          {/* شارات الحقبة والموقع والرقم */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 34,
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div
                style={{
                  padding: '10px 26px',
                  borderRadius: 999,
                  border: `2px solid ${item.accent}`,
                  color: item.accent,
                  fontSize: 27,
                  fontWeight: 700,
                  backgroundColor: 'rgba(6,15,19,0.82)',
                }}
              >
                {item.eraLabel}
              </div>
              <div
                style={{
                  padding: '10px 24px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  color: '#FFFFFF',
                  fontSize: 26,
                  fontWeight: 600,
                }}
              >
                {item.location}
              </div>
            </div>
            <div
              dir="ltr"
              style={{
                fontSize: 30,
                fontWeight: 800,
                color: 'rgba(255,255,255,0.9)',
                letterSpacing: 1,
              }}
            >
              {item.index} / 11
            </div>
          </div>

          {/* السنة والعنوان */}
          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                fontSize: item.year.length > 6 ? 102 : 128,
                fontWeight: 800,
                color: item.accent,
                lineHeight: 1.05,
                marginBottom: 14,
              }}
            >
              {item.year}
            </div>
            <div
              style={{
                fontSize: 60,
                fontWeight: 800,
                color: '#FFFFFF',
                lineHeight: 1.2,
              }}
            >
              {item.title}
            </div>
            <div
              style={{
                width: 110,
                height: 7,
                borderRadius: 99,
                backgroundColor: item.accent,
                marginTop: 22,
              }}
            />
          </div>
        </div>

        {/* المنطقة الوسطى (تلقائية): نافذة تنفس نظيفة تظهر جمال الصورة التاريخية */}

        {/* المنطقة الثالثة (الأسفل): لوحة الشرح الغنية المريحة لعين الطالب */}
        <div
          style={{
            opacity: cardEnter,
            transform: `translateY(${interpolate(cardEnter, [0, 1], [34, 0])}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(6, 15, 19, 0.90)',
              border: `2px solid ${item.accent}55`,
              borderRight: `12px solid ${item.accent}`,
              borderRadius: 32,
              padding: '42px 42px 36px 42px',
              display: 'flex',
              flexDirection: 'column',
              gap: 28,
            }}
          >
            {/* شارة القائد */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div
                style={{
                  backgroundColor: item.accent,
                  color: '#060F13',
                  padding: '10px 28px',
                  borderRadius: 16,
                  fontSize: 30,
                  fontWeight: 800,
                }}
              >
                {item.leader}
              </div>
              <div style={{ fontSize: 25, fontWeight: 700, color: 'rgba(255,255,255,0.60)' }}>
                ملخص المحطة
              </div>
            </div>

            {/* الشرح الأساسي */}
            <div
              style={{
                fontFamily: "'IBM Plex Sans Arabic', 'Alexandria', sans-serif",
                fontSize: 44,
                fontWeight: 700,
                color: '#FFFFFF',
                lineHeight: 1.58,
              }}
            >
              {item.summary}
            </div>

            {/* نقطتا تركيز سريعتان تملآن الفراغ بفائدة بصرية وتعليمية */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                paddingTop: 22,
                borderTop: '1px solid rgba(255,255,255,0.14)',
              }}
            >
              {item.points.map((pt, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 18,
                  }}
                >
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 99,
                      backgroundColor: item.accent,
                      marginTop: 18,
                      flexShrink: 0,
                    }}
                  />
                  <div
                    style={{
                      fontFamily: "'IBM Plex Sans Arabic', 'Alexandria', sans-serif",
                      fontSize: 34,
                      fontWeight: 500,
                      color: 'rgba(255,255,255,0.92)',
                      lineHeight: 1.5,
                    }}
                  >
                    {pt}
                  </div>
                </div>
              ))}
            </div>

            {/* شريط مفتاح الحفظ للامتحان */}
            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                border: `1.5px solid ${item.accent}44`,
                borderRadius: 20,
                padding: '18px 26px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <span
                style={{
                  color: item.accent,
                  fontSize: 27,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                للامتحان:
              </span>
              <span
                style={{
                  color: '#FFFFFF',
                  fontSize: 30,
                  fontWeight: 600,
                  lineHeight: 1.35,
                }}
              >
                {item.examKey}
              </span>
            </div>
          </div>

          {/* شريط المحطات الـ11 السفلي */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 14,
              marginTop: 28,
            }}
          >
            {MILESTONES.map((m, i) => {
              const active = i === idx;
              const passed = i < idx;
              return (
                <div
                  key={m.index}
                  style={{
                    width: active ? 46 : 14,
                    height: 14,
                    borderRadius: 99,
                    backgroundColor: active
                      ? item.accent
                      : passed
                      ? 'rgba(255,255,255,0.55)'
                      : 'rgba(255,255,255,0.20)',
                  }}
                />
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const OttomanTimelineV2: React.FC = () => {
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

export default OttomanTimelineV2;

export const OTTOMAN_V2_DURATION = 4875;
