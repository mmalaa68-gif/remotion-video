import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';

const { fontFamily: CAIRO } = loadCairo('normal', {
  weights: ['600', '700', '800', '900'],
  subsets: ['arabic', 'latin'],
});

export interface StudioNewsProps {
  postSrc?: string;
  mapSrc?: string;
  audioSrc?: string;
  enableAudio?: boolean;
}

const THEME = {
  navy: '#09111E',
  navyCard: 'rgba(11, 22, 38, 0.92)',
  gold: '#E0B15A',
  red: '#C82828',
  white: '#F8FAFC',
  muted: '#CBD5E1',
};

const Ticker: React.FC<{ progress: number }> = ({ progress }) => {
  const frame = useCurrentFrame();
  const shift = (frame * 3.2) % 1920;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', justifyContent: 'flex-end' }}>
      <div
        style={{
          height: 76,
          backgroundColor: THEME.navy,
          borderTop: `3px solid ${THEME.gold}`,
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          style={{
            backgroundColor: THEME.red,
            color: THEME.white,
            fontWeight: 900,
            fontSize: 28,
            padding: '0 28px',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            zIndex: 2,
            flexShrink: 0,
          }}
        >
          متابعة إخبارية
        </div>
        <div
          style={{
            color: THEME.white,
            fontSize: 28,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            transform: `translateX(${shift - 480}px)`,
            paddingInline: 32,
          }}
        >
          رحلة VAF2031 / V92031 • Il-76TD • 7Q-VAA • ارتفاع 29,950 قدم • سرعة 330 عقدة • المغادرة والوصول N/A • متابعة منشور @AfriMEOSINT
        </div>
      </div>
      <div
        style={{
          height: 5,
          width: `${Math.min(100, Math.max(0, progress * 100))}%`,
          backgroundColor: THEME.gold,
        }}
      />
    </AbsoluteFill>
  );
};

const SceneSplitOverview: React.FC<StudioNewsProps> = ({ postSrc, mapSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18 } });
  const zoom = interpolate(frame, [0, 300], [1, 1.04], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: THEME.navy }}>
      <div style={{ display: 'flex', width: '100%', height: 'calc(100% - 81px)', gap: 18, padding: 24 }}>
        <div style={{ flex: 1, backgroundColor: THEME.navyCard, border: `1px solid ${THEME.gold}`, overflow: 'hidden', position: 'relative' }}>
          <Img
            src={staticFile(postSrc || 'news/post.jpg')}
            style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${zoom})` }}
          />
        </div>
        <div style={{ flex: 1, backgroundColor: THEME.navyCard, border: `1px solid ${THEME.gold}`, overflow: 'hidden', position: 'relative' }}>
          <Img
            src={staticFile(mapSrc || 'news/map.jpg')}
            style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${zoom})` }}
          />
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 44,
          right: 48,
          opacity: enter,
          backgroundColor: THEME.navyCard,
          borderRight: `6px solid ${THEME.red}`,
          padding: '14px 28px',
        }}
      >
        <div style={{ color: THEME.gold, fontSize: 22, fontWeight: 800 }}>رصد تتبع جوي • استوديو</div>
        <div style={{ color: THEME.white, fontSize: 38, fontWeight: 900 }}>
          رحلة شحن Il-76TD (7Q-VAA) — VAF2031 / V92031
        </div>
      </div>

      <Ticker progress={frame / 900} />
    </AbsoluteFill>
  );
};

const SceneMapFocus: React.FC<{ mapSrc?: string }> = ({ mapSrc }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 300], [1.02, 1.1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: THEME.navy }}>
      <div style={{ display: 'flex', width: '100%', height: 'calc(100% - 81px)', padding: 28, gap: 28 }}>
        <div style={{ flex: 1.45, border: `1px solid ${THEME.gold}`, overflow: 'hidden', backgroundColor: '#0E1B2E' }}>
          <Img
            src={staticFile(mapSrc || 'news/map.jpg')}
            style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${scale})` }}
          />
        </div>
        <div
          style={{
            width: 470,
            backgroundColor: THEME.navyCard,
            border: `2px solid ${THEME.gold}`,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 20,
          }}
        >
          <div style={{ color: THEME.gold, fontSize: 26, fontWeight: 800 }}>بطاقة التتبع الظاهرة</div>
          <div style={{ color: THEME.white, fontSize: 32, fontWeight: 900 }}>النداء: VAF2031 / V92031</div>
          <div style={{ color: THEME.muted, fontSize: 28, fontWeight: 700 }}>الطراز: Ilyushin Il-76TD</div>
          <div style={{ color: THEME.muted, fontSize: 28, fontWeight: 700 }}>التسجيل: 7Q-VAA</div>
          <div style={{ color: THEME.muted, fontSize: 28, fontWeight: 700 }}>المشغل: Vise Air</div>
          <div style={{ color: THEME.gold, fontSize: 28, fontWeight: 800 }}>الارتفاع: 29,950 ft</div>
          <div style={{ color: THEME.gold, fontSize: 28, fontWeight: 800 }}>السرعة: 330 kts</div>
          <div style={{ color: THEME.muted, fontSize: 24, fontWeight: 700 }}>المغادرة / الوصول: N/A</div>
        </div>
      </div>
      <Ticker progress={(285 + frame) / 900} />
    </AbsoluteFill>
  );
};

const ScenePostBrief: React.FC<{ postSrc?: string }> = ({ postSrc }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: THEME.navy }}>
      <div style={{ display: 'flex', width: '100%', height: 'calc(100% - 81px)', padding: 28, gap: 28 }}>
        <div
          style={{
            flex: 1.25,
            backgroundColor: THEME.navyCard,
            border: `2px solid ${THEME.gold}`,
            padding: 44,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 24,
          }}
        >
          <div style={{ color: THEME.gold, fontSize: 26, fontWeight: 800 }}>نص المتابعة المنشور (@AfriMEOSINT)</div>
          <div style={{ color: THEME.white, fontSize: 34, fontWeight: 800, lineHeight: 1.65 }}>
            إشارة إلى استمرار رحلات شحن مرتبطة بالحكومة الإماراتية إلى إثيوبيا رغم نفي رئيس الوزراء الإثيوبي استخدام الأراضي الإثيوبية لهجمات قوات الدعم السريع على السودان، مع ذكر إقلاع الطائرة 7Q-VAA من العين.
          </div>
          <div style={{ color: THEME.muted, fontSize: 24, fontWeight: 700 }}>
            تنويه إخراجي: عرض للمحتوى واللقطات كما وردت في المنشور.
          </div>
        </div>
        <div style={{ flex: 1, border: `1px solid ${THEME.gold}`, overflow: 'hidden', backgroundColor: '#0E1B2E' }}>
          <Img
            src={staticFile(postSrc || 'news/post.jpg')}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
      </div>
      <Ticker progress={(570 + frame) / 900} />
    </AbsoluteFill>
  );
};

export const StudioNewsBroadcast: React.FC<StudioNewsProps> = ({
  postSrc = 'news/post.jpg',
  mapSrc = 'news/map.jpg',
  audioSrc = 'news/voiceover.mp3',
  enableAudio = true,
}) => {
  const timing = linearTiming({ durationInFrames: 15 });
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.navy }}>
      {enableAudio && audioSrc ? <Audio src={staticFile(audioSrc)} volume={0.85} /> : null}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={300}>
          <SceneSplitOverview postSrc={postSrc} mapSrc={mapSrc} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={timing} />
        <TransitionSeries.Sequence durationInFrames={300}>
          <SceneMapFocus mapSrc={mapSrc} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={timing} />
        <TransitionSeries.Sequence durationInFrames={330}>
          <ScenePostBrief postSrc={postSrc} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
