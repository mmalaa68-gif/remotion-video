import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { geoMercator, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import { getLength, getPointAtLength, getTangentAtLength } from '@remotion/paths';
import { loadFont as loadAmiri } from '@remotion/google-fonts/Amiri';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const worldData = require('world-atlas/countries-110m.json');

export const OTTOMAN_GEO_DURATION = 1050; // 35s @ 30fps

const { fontFamily: AMIRI } = loadAmiri('normal', {
  weights: ['700'],
  subsets: ['arabic'],
});
const { fontFamily: CAIRO } = loadCairo('normal', {
  weights: ['600', '700', '800', '900'],
  subsets: ['arabic'],
});

const A = {
  sea: '#0B1D29',
  seaDeep: '#06121A',
  land: '#DDD1BC',
  landStroke: '#294254',
  graticule: 'rgba(217, 164, 65, 0.12)',
  brass: '#D9A441',
  gold: '#E7B963',
  vermilion: '#C84337',
  teal: '#1F8A70',
  ink: '#0E161E',
  parchment: '#F7F1E6',
  cardBg: 'rgba(6, 18, 26, 0.92)',
};

type BranchId = 'origin' | 'east' | 'levant' | 'europe';

interface Stop {
  id: string;
  year: string;
  city: string;
  region: string;
  title: string;
  leader: string;
  note: string;
  coords: [number, number];
  color: string;
  branch: BranchId;
  zoom: number;
  inMarmaraCluster?: boolean;
  showInOutro?: boolean;
  labelOffset: { dx: number; dy: number; anchor: 'left' | 'right' };
}

const STOPS: Stop[] = [
  {
    id: 'sogut',
    year: '1299م',
    city: 'سكوت',
    region: 'غرب الأناضول',
    title: 'تأسيس الدولة',
    leader: 'عثمان بن أرطغرل',
    note: 'إعلان قيام الإمارة العثمانية على تخوم الدولة البيزنطية.',
    coords: [30.18, 40.02],
    color: A.brass,
    branch: 'origin',
    zoom: 2.05,
    inMarmaraCluster: true,
    showInOutro: false,
    labelOffset: { dx: 22, dy: -22, anchor: 'left' },
  },
  {
    id: 'bursa',
    year: '1326م',
    city: 'بورصة',
    region: 'شمال غرب الأناضول',
    title: 'أول عاصمة منظمة',
    leader: 'أورخان غازي',
    note: 'تحوّلت الإمارة إلى دولة مستقرة ذات إدارة وجيش منظمين.',
    coords: [29.06, 40.18],
    color: A.brass,
    branch: 'origin',
    zoom: 2.05,
    inMarmaraCluster: true,
    showInOutro: false,
    labelOffset: { dx: -24, dy: 26, anchor: 'right' },
  },
  {
    id: 'constantinople',
    year: '1453م',
    city: 'القسطنطينية',
    region: 'مضيق البسفور',
    title: 'الفتح العظيم',
    leader: 'محمد الفاتح',
    note: 'سقوط الإمبراطورية البيزنطية واتخاذ المدينة عاصمة للخلافة.',
    coords: [28.98, 41.01],
    color: A.teal,
    branch: 'origin',
    zoom: 1.9,
    inMarmaraCluster: true,
    showInOutro: true,
    labelOffset: { dx: -22, dy: -56, anchor: 'right' },
  },
  {
    id: 'chaldiran',
    year: '1514م',
    city: 'جالديران',
    region: 'شرق الأناضول',
    title: 'معركة جالديران',
    leader: 'سليم الأول',
    note: 'تفوق المدفعية العثمانية ووقف التمدد الصفوي شرقاً.',
    coords: [44.08, 39.09],
    color: A.gold,
    branch: 'east',
    zoom: 1.7,
    showInOutro: true,
    labelOffset: { dx: 22, dy: -22, anchor: 'left' },
  },
  {
    id: 'marj',
    year: '1516م',
    city: 'مرج دابق',
    region: 'شمال حلب • الشام',
    title: 'ضم بلاد الشام',
    leader: 'سليم الأول',
    note: 'انتصار حاسم على المماليك فتح الطريق مباشرة نحو مصر.',
    coords: [37.25, 36.57],
    color: A.teal,
    branch: 'levant',
    zoom: 1.72,
    showInOutro: false,
    labelOffset: { dx: 22, dy: -16, anchor: 'left' },
  },
  {
    id: 'raydaniyya',
    year: '1517م',
    city: 'الريدانية',
    region: 'القاهرة • مصر',
    title: 'انتقال الخلافة',
    leader: 'سليم الأول',
    note: 'نهاية دولة المماليك وخضوع مصر والحجاز للدولة العثمانية.',
    coords: [31.24, 30.04],
    color: A.teal,
    branch: 'levant',
    zoom: 1.62,
    showInOutro: true,
    labelOffset: { dx: -24, dy: -18, anchor: 'right' },
  },
  {
    id: 'vienna',
    year: '1529م',
    city: 'فيينا',
    region: 'قلب أوروبا',
    title: 'حصار فيينا الأول',
    leader: 'سليمان القانوني',
    note: 'أقصى امتداد للجيوش العثمانية في القارة الأوروبية.',
    coords: [16.37, 48.21],
    color: A.vermilion,
    branch: 'europe',
    zoom: 1.62,
    showInOutro: true,
    labelOffset: { dx: -24, dy: -48, anchor: 'right' },
  },
  {
    id: 'sudan',
    year: '1821م',
    city: 'السودان',
    region: 'وادي النيل',
    title: 'دخول الحكم التركي المصري',
    leader: 'محمد علي باشا',
    note: 'ربط تاريخ السودان الحديث بالتطورات العثمانية في المنطقة.',
    coords: [32.56, 15.5],
    color: A.vermilion,
    branch: 'levant',
    zoom: 1.52,
    showInOutro: true,
    labelOffset: { dx: 24, dy: -22, anchor: 'left' },
  },
];

function quadCurve(p1: { x: number; y: number }, p2: { x: number; y: number }, bend: number) {
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
}

const INTRO_END = 90;  // 0 - 3s
const PER_STOP = 100;  // 8 * 100 = 800 frames (3 - 29.7s)
const OUTRO_START = INTRO_END + STOPS.length * PER_STOP; // 890 (29.7 - 35s)

export const OttomanGeoAtlas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const map = useMemo(() => {
    const projection = geoMercator()
      .center([30.2, 32.8])
      .scale(1050)
      .translate([width * 0.5, height * 0.44]);

    const pathGen = geoPath(projection);
    const countries = (feature(worldData, worldData.objects.countries) as any).features;
    const graticule = pathGen(geoGraticule10()) || '';

    const pts = STOPS.map((s) => {
      const xy = projection(s.coords) || [width / 2, height / 2];
      return { ...s, x: xy[0], y: xy[1] };
    });

    const byId = Object.fromEntries(pts.map((p) => [p.id, p]));

    const segments = [
      { id: 's1', toStop: 1, color: A.brass, d: quadCurve(byId.sogut, byId.bursa, -18) },
      { id: 's2', toStop: 2, color: A.brass, d: quadCurve(byId.bursa, byId.constantinople, -20) },
      { id: 's3', toStop: 3, color: A.gold, d: quadCurve(byId.constantinople, byId.chaldiran, -58) },
      { id: 's4', toStop: 4, color: A.teal, d: quadCurve(byId.constantinople, byId.marj, 40) },
      { id: 's5', toStop: 5, color: A.teal, d: quadCurve(byId.marj, byId.raydaniyya, 28) },
      { id: 's6', toStop: 6, color: A.vermilion, d: quadCurve(byId.constantinople, byId.vienna, -44) },
      { id: 's7', toStop: 7, color: A.vermilion, d: quadCurve(byId.raydaniyya, byId.sudan, 46) },
    ].map((seg) => ({ ...seg, length: getLength(seg.d) }));

    return { countries, pathGen, graticule, pts, segments };
  }, [width, height]);

  const isIntro = frame < INTRO_END;
  const isOutro = frame >= OUTRO_START;

  const activeIdx = Math.min(STOPS.length - 1, Math.max(0, Math.floor((frame - INTRO_END) / PER_STOP)));
  const activeStop = map.pts[activeIdx];
  const localFrame = Math.max(0, frame - (INTRO_END + activeIdx * PER_STOP));

  // Smooth cinematic camera with mid-flight pull-out on long geographic leaps
  const camera = useMemo(() => {
    const centerX = width * 0.5;
    const centerY = height * 0.42;

    if (isIntro) {
      return {
        x: centerX,
        y: centerY,
        zoom: interpolate(frame, [0, INTRO_END], [0.96, 1.04], {
          easing: Easing.out(Easing.cubic),
          extrapolateRight: 'clamp',
        }),
      };
    }

    if (isOutro) {
      const prev = map.pts[STOPS.length - 1];
      const t = interpolate(frame, [OUTRO_START, OUTRO_START + 62], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return {
        x: interpolate(t, [0, 1], [prev.x, centerX]),
        y: interpolate(t, [0, 1], [prev.y, centerY]),
        zoom: interpolate(t, [0, 1], [prev.zoom, 0.98]),
      };
    }

    const fromPt = activeIdx === 0 ? { x: centerX, y: centerY, zoom: 1.04 } : map.pts[activeIdx - 1];
    const toPt = map.pts[activeIdx];
    const glide = interpolate(localFrame, [0, 46], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const dist = Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y);
    const zoomDip = dist > 220 ? Math.sin(glide * Math.PI) * 0.28 : 0;

    return {
      x: interpolate(glide, [0, 1], [fromPt.x, toPt.x]),
      y: interpolate(glide, [0, 1], [fromPt.y, toPt.y]),
      zoom: Math.max(0.95, interpolate(glide, [0, 1], [fromPt.zoom, toPt.zoom]) - zoomDip),
    };
  }, [frame, isIntro, isOutro, activeIdx, localFrame, map.pts, width, height]);

  const labelScale = 1 / Math.pow(camera.zoom, 0.74);
  const camTx = width * 0.5 - camera.x * camera.zoom;
  const camTy = height * 0.42 - camera.y * camera.zoom;

  const introPop = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const cardPop = spring({ frame: Math.max(0, localFrame - 24), fps, config: { damping: 17, stiffness: 115 } });
  const outroPop = spring({ frame: Math.max(0, frame - OUTRO_START - 24), fps, config: { damping: 16, stiffness: 105 } });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: A.sea, fontFamily: CAIRO, overflow: 'hidden' }}>
      {/* Audio Cues */}
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.32} />
      {STOPS.map((_, i) => (
        <Sequence key={`tk-${i}`} from={INTRO_END + i * PER_STOP + 26} durationInFrames={16}>
          <Audio src={staticFile('sfx/tick.wav')} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={OUTRO_START + 18} durationInFrames={45}>
        <Audio src={staticFile('sfx/correct.wav')} volume={0.44} />
      </Sequence>

      {/* Dynamic Camera Rig */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width,
          height,
          transformOrigin: '0 0',
          transform: `translate(${camTx}px, ${camTy}px) scale(${camera.zoom})`,
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <radialGradient id="oceanV3" cx="50%" cy="42%" r="72%">
              <stop offset="0%" stopColor="#14364A" />
              <stop offset="100%" stopColor={A.seaDeep} />
            </radialGradient>
          </defs>
          <rect x={-700} y={-700} width={width + 1400} height={height + 1400} fill="url(#oceanV3)" />
          <path d={map.graticule} fill="none" stroke={A.graticule} strokeWidth={1.1 / camera.zoom + 0.45} />

          {map.countries.map((f: any, idx: number) => (
            <path
              key={f.id || idx}
              d={map.pathGen(f) || ''}
              fill={A.land}
              fillOpacity={0.93}
              stroke={A.landStroke}
              strokeWidth={1.3 / Math.sqrt(camera.zoom)}
            />
          ))}

          {/* Progressive Curved Campaign Arcs synced with camera flight */}
          {map.segments.map((seg) => {
            const segStart = INTRO_END + seg.toStop * PER_STOP - 6;
            const visible = isOutro || (!isIntro && frame >= segStart);
            if (!visible) return null;

            const isCurrent = !isOutro && activeIdx === seg.toStop;
            const drawPct = isOutro
              ? 1
              : interpolate(frame, [segStart, segStart + 48], [0, 1], {
                  easing: Easing.inOut(Easing.cubic),
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
            const drawnLen = Math.max(0.01, seg.length * drawPct);
            const pt = getPointAtLength(seg.d, drawnLen);
            const tan = getTangentAtLength(seg.d, drawnLen);
            const angle = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;

            return (
              <g key={seg.id} opacity={isCurrent || isOutro ? 1 : 0.45}>
                <path
                  d={seg.d}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={(isCurrent ? 6.5 : 4.2) / Math.sqrt(camera.zoom)}
                  strokeLinecap="round"
                  strokeDasharray={seg.length}
                  strokeDashoffset={seg.length - drawnLen}
                />
                {isCurrent && (
                  <g transform={`translate(${pt.x}, ${pt.y}) rotate(${angle}) scale(${1 / Math.sqrt(camera.zoom)})`}>
                    <polygon points="16,0 -11,-9 -5,0 -11,9" fill={A.brass} stroke={A.ink} strokeWidth="2.2" />
                  </g>
                )}
              </g>
            );
          })}

          {/* City Pins + Arrival Pulse */}
          {map.pts.map((p, i) => {
            const arrival = INTRO_END + i * PER_STOP + 24;
            const reached = isOutro || (!isIntro && frame >= arrival - 22);
            const isActive = !isIntro && !isOutro && i === activeIdx;
            if (!reached) return null;

            const inv = 1 / Math.sqrt(camera.zoom);
            const pulse = ((localFrame + 8) % 34) / 34;

            return (
              <g key={p.id}>
                {isActive && (
                  <>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={(16 + pulse * 32) * inv}
                      fill="none"
                      stroke={p.color}
                      strokeWidth={3.4 * inv}
                      opacity={Math.max(0.08, 1 - pulse)}
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={(11 + ((pulse + 0.5) % 1) * 24) * inv}
                      fill="none"
                      stroke={A.parchment}
                      strokeWidth={1.6 * inv}
                      opacity={Math.max(0.08, 0.7 - ((pulse + 0.5) % 1) * 0.7)}
                    />
                  </>
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={(isActive ? 12 : isOutro && p.showInOutro ? 8.5 : 6.2) * inv}
                  fill={isActive ? p.color : isOutro && p.showInOutro ? p.color : A.ink}
                  stroke={A.parchment}
                  strokeWidth={(isActive ? 3.2 : 2.1) * inv}
                />
              </g>
            );
          })}
        </svg>

        {/* Smart De-cluttered Map Labels (Zero overlap around Constantinople!) */}
        {!isIntro &&
          map.pts.map((p, i) => {
            const reached = isOutro || frame >= INTRO_END + i * PER_STOP + 18;
            const isActive = !isOutro && i === activeIdx;
            if (!reached) return null;

            // Hide crowded Marmara neighbor labels when zooming inside Marmara cluster or in Outro
            if (isOutro && !p.showInOutro) return null;
            if (!isOutro && !isActive && p.inMarmaraCluster && activeStop.inMarmaraCluster) return null;

            const showFull = isActive || isOutro;
            const lblPop = isActive
              ? spring({ frame: Math.max(0, localFrame - 20), fps, config: { damping: 16, stiffness: 130 } })
              : 1;

            return (
              <div
                key={`lbl-${p.id}`}
                style={{
                  position: 'absolute',
                  left: p.labelOffset.anchor === 'left' ? p.x + p.labelOffset.dx : undefined,
                  right: p.labelOffset.anchor === 'right' ? width - p.x - p.labelOffset.dx : undefined,
                  top: p.y + p.labelOffset.dy,
                  transform: `scale(${labelScale * (isActive ? interpolate(lblPop, [0, 1], [0.82, 1]) : 1)})`,
                  transformOrigin: p.labelOffset.anchor === 'left' ? 'left center' : 'right center',
                  backgroundColor: isActive ? p.color : 'rgba(6, 18, 26, 0.90)',
                  color: isActive ? A.ink : A.parchment,
                  border: `1.5px solid ${isActive ? A.ink : 'rgba(217,164,65,0.68)'}`,
                  borderRadius: 10,
                  padding: showFull ? '6px 14px' : '4px 10px',
                  fontSize: showFull ? 22 : 16,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  opacity: isActive ? lblPop : isOutro ? 0.92 : 0.50,
                  lineHeight: 1.2,
                }}
              >
                {showFull ? `${p.year} • ${p.city}` : p.city}
              </div>
            );
          })}
      </div>

      {/* Vignette + Brass Atlas Border */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 42%, transparent 48%, rgba(6,18,26,0.56) 100%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '36px 32px',
          border: '1.8px solid rgba(217, 164, 65, 0.5)',
          pointerEvents: 'none',
        }}
      />

      {/* Top HUD */}
      <div
        style={{
          position: 'absolute',
          top: 64,
          right: 56,
          left: 56,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: A.cardBg,
            border: `1.5px solid ${A.brass}`,
            borderRadius: 12,
            padding: '10px 26px',
            color: A.brass,
            fontSize: 25,
            fontWeight: 800,
          }}
        >
          أطلس التمدد العثماني
        </div>
        {!isIntro && !isOutro && (
          <div
            style={{
              backgroundColor: A.cardBg,
              border: `1.5px solid ${activeStop.color}99`,
              borderRadius: 12,
              padding: '10px 22px',
              color: A.parchment,
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            {activeStop.region}
          </div>
        )}
      </div>

      {/* Intro Overlay */}
      {isIntro && (
        <AbsoluteFill
          style={{
            background: 'linear-gradient(180deg, rgba(6,18,26,0.52) 0%, rgba(6,18,26,0.82) 100%)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 72px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color: A.brass, marginBottom: 18, opacity: introPop }}>
            الوحدة الثالثة • تاريخ الثالث ثانوي
          </div>
          <div
            style={{
              fontFamily: AMIRI,
              fontSize: 112,
              fontWeight: 700,
              color: A.parchment,
              lineHeight: 1.24,
              opacity: introPop,
              transform: `translateY(${interpolate(introPop, [0, 1], [28, 0])}px)`,
            }}
          >
            أطلس الدولة العثمانية
          </div>
          <div style={{ fontSize: 38, fontWeight: 700, color: '#D7E2E9', marginTop: 24, opacity: introPop }}>
            8 محطات جغرافية من سكوت حتى فيينا والسودان
          </div>
        </AbsoluteFill>
      )}

      {/* Lower Dossier Card */}
      {!isIntro && !isOutro && (
        <div
          style={{
            position: 'absolute',
            bottom: 84,
            right: 52,
            left: 52,
            backgroundColor: A.cardBg,
            border: `1.5px solid ${activeStop.color}88`,
            borderRight: `10px solid ${activeStop.color}`,
            borderRadius: 22,
            overflow: 'hidden',
            opacity: cardPop,
            transform: `translateY(${interpolate(cardPop, [0, 1], [26, 0])}px)`,
          }}
        >
          <div style={{ padding: '28px 34px 24px 34px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                <span style={{ fontFamily: AMIRI, fontSize: 64, fontWeight: 700, color: activeStop.color, lineHeight: 1 }}>
                  {activeStop.year}
                </span>
                <span style={{ fontSize: 40, fontWeight: 900, color: A.parchment }}>
                  {activeStop.title}
                </span>
              </div>
              <div
                style={{
                  backgroundColor: activeStop.color,
                  color: A.ink,
                  padding: '7px 20px',
                  borderRadius: 10,
                  fontSize: 25,
                  fontWeight: 900,
                }}
              >
                {activeStop.leader}
              </div>
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#E8EFF3', lineHeight: 1.48 }}>
              {activeStop.note}
            </div>
          </div>
          <div style={{ height: 6, width: '100%', backgroundColor: 'rgba(255,255,255,0.12)' }}>
            <div
              style={{
                height: '100%',
                width: `${((activeIdx + Math.min(1, localFrame / PER_STOP)) / STOPS.length) * 100}%`,
                backgroundColor: activeStop.color,
              }}
            />
          </div>
        </div>
      )}

      {/* Integrated Outro Gradient Horizon Bar (keeps 75% of the map open!) */}
      {isOutro && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            padding: '110px 56px 76px 56px',
            background: 'linear-gradient(180deg, rgba(6,18,26,0) 0%, rgba(6,18,26,0.88) 42%, rgba(6,18,26,0.98) 100%)',
            textAlign: 'center',
            opacity: outroPop,
            transform: `translateY(${interpolate(outroPop, [0, 1], [22, 0])}px)`,
          }}
        >
          <div style={{ fontFamily: AMIRI, fontSize: 64, fontWeight: 700, color: A.brass, marginBottom: 18 }}>
            أربع جبهات على خريطة واحدة
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 18,
              marginBottom: 24,
            }}
          >
            {[
              { c: A.brass, t: 'التأسيس' },
              { c: A.gold, t: 'الجبهة الشرقية' },
              { c: A.teal, t: 'المشرق ومصر' },
              { c: A.vermilion, t: 'أوروبا والسودان' },
            ].map((lg) => (
              <div
                key={lg.t}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  borderRadius: 999,
                  padding: '7px 18px',
                  fontSize: 23,
                  fontWeight: 800,
                  color: A.parchment,
                }}
              >
                <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: lg.c, display: 'inline-block' }} />
                <span>{lg.t}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'inline-block',
              backgroundColor: A.teal,
              color: A.parchment,
              padding: '12px 34px',
              borderRadius: 999,
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            mmalaa68-gif.github.io/ottoman-review
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export default OttomanGeoAtlas;
