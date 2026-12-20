import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, Composition, Easing, Img, Sequence, continueRender,
  delayRender, interpolate, registerRoot, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';

const C = {cobalt: '#1B2CC1', cream: '#F4EFE3', yellow: '#FFD23F', ink: '#0E0E12'};
const FONT = "'AlexandriaRQ','Alexandria','Noto Sans Arabic',sans-serif";
const BEAT = 18; // 100 BPM @ 30fps
const outCubic = Easing.out(Easing.cubic);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pulse = (f: number, amt = 0.035) => 1 + amt * Math.exp(-(f % BEAT) / 3.5);

const LTR: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', ...style}}>{children}</span>
);

const useHit = (at: number, damping = 13) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at) return 0;
  return spring({frame: f - at, fps, config: {damping, stiffness: 210, mass: 0.55}});
};

const Slam: React.FC<{at: number; dy?: number; s0?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, dy = 140, s0 = 0.82, style, children}) => {
  const f = useCurrentFrame();
  const p = useHit(at);
  return (
    <div style={{opacity: f >= at ? 1 : 0, transform: `translateY(${(1 - p) * dy}px) scale(${s0 + (1 - s0) * p})`, ...style}}>
      {children}
    </div>
  );
};

const MaskLine: React.FC<{at: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, style, children}) => {
  const p = useHit(at, 20);
  return (
    <div style={{overflow: 'hidden', padding: '0.08em 0', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 115}%)`}}>{children}</div>
    </div>
  );
};

const Scene: React.FC<{bg: string; fg: string; idx: number; first?: boolean; children: React.ReactNode}> = ({bg, fg, idx, first, children}) => {
  const f = useCurrentFrame();
  const p = first ? 1 : interpolate(f, [0, 10], [0, 1], {easing: outCubic, ...clamp});
  const c = 1 + 0.06 * Math.exp(-(f % BEAT) / 4);
  return (
    <AbsoluteFill style={{background: bg, color: fg, fontFamily: FONT, direction: 'rtl', clipPath: `inset(${(1 - p) * 100}% 0 0 0)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', width: 900, height: 900, borderRadius: '50%', background: fg, opacity: 0.07, top: -330, right: -330, transform: `scale(${c})`}} />
      <div style={{position: 'absolute', width: 700, height: 700, borderRadius: '50%', background: fg, opacity: 0.05, bottom: -260, left: -300, transform: `scale(${c})`}} />
      <div style={{position: 'absolute', top: 150, left: 80, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center', direction: 'ltr'}}>
        <LTR style={{fontSize: 28, letterSpacing: 8, fontWeight: 700}}>MATBAAT RAQAM</LTR>
        <LTR style={{fontSize: 28, fontWeight: 700}}>{`0${idx + 1} / 05`}</LTR>
      </div>
      <div style={{position: 'absolute', top: 204, left: 80, right: 80, display: 'flex', gap: 10, direction: 'ltr'}}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{flex: 1, height: 6, background: fg, opacity: i <= idx ? 1 : 0.22}} />
        ))}
      </div>
      <div style={{position: 'absolute', top: 250, bottom: 230, left: 80, right: 80, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 1) Hook: كلمات تضرب على الإيقاع ثم الاسم ---------- */
const WORDS = ['طباعة', 'تصميم', 'تجليد', 'أختام'];
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(3, Math.floor(f / BEAT));
  if (f < 72) {
    return (
      <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
        <Slam key={i} at={i * BEAT} dy={0} s0={1.5}
          style={{fontSize: 300, fontWeight: 900, lineHeight: 1.44, whiteSpace: 'nowrap', color: i % 2 ? C.yellow : C.cream}}>
          {WORDS[i]}
        </Slam>
      </div>
    );
  }
  return (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', transform: `scale(${pulse(f, 0.025)})`}}>
      <Slam at={72} dy={0} s0={1.4} style={{fontSize: 300, fontWeight: 900, lineHeight: 1.3}}>مطبعة</Slam>
      <Slam at={78} dy={0} s0={1.4} style={{fontSize: 300, fontWeight: 900, lineHeight: 1.3, color: C.yellow}}>رقم</Slam>
      <Slam at={86} dy={40} style={{marginTop: 30}}>
        <LTR style={{fontSize: 62, letterSpacing: 12, fontWeight: 700}}>MATBAAT RAQAM</LTR>
      </Slam>
      <Slam at={94} dy={40} style={{fontSize: 46, marginTop: 16, opacity: 0.85}}>
        الخرطوم بحري · <LTR>2026</LTR>
      </Slam>
    </div>
  );
};

/* ---------- 2) المسار: سنوات عملاقة ---------- */
type Y = {y: string; from: number; title: string; sub: React.ReactNode; extra?: string; outline?: boolean};
const YEARS: Y[] = [
  {y: '2001', from: 0, title: 'التأسيس في الخرطوم', sub: 'السوق العربي — «طارق لخدمات الطباعة»'},
  {y: '2023', from: 54, title: 'توقّف مؤقت', sub: 'لظروف استثنائية', extra: '2023-04-15', outline: true},
  {y: '2026', from: 108, title: 'عودة بانطلاقة جديدة', sub: <>الخرطوم بحري — «مطبعة رقم / <LTR>MATBAAT RAQAM</LTR>»</>},
];

const YearBlock: React.FC<{o: Y}> = ({o}) => (
  <div>
    <div style={{display: 'flex', direction: 'ltr', justifyContent: 'center'}}>
      {Array.from(o.y).map((d, k) => (
        <Slam key={k} at={o.from + k * 3} dy={-140}
          style={{fontSize: 320, fontWeight: 900, lineHeight: 1.1,
            color: o.outline ? 'transparent' : C.cobalt,
            WebkitTextStroke: o.outline ? `7px ${C.ink}` : undefined}}>
          {d}
        </Slam>
      ))}
    </div>
    <MaskLine at={o.from + 14} style={{fontSize: 84, fontWeight: 800, lineHeight: 1.44, marginTop: 20}}>{o.title}</MaskLine>
    <MaskLine at={o.from + 22} style={{fontSize: 44, lineHeight: 1.5, opacity: 0.75}}>{o.sub}</MaskLine>
    {o.extra && (
      <Slam at={o.from + 28} dy={30} style={{marginTop: 8}}>
        <LTR style={{fontSize: 42, fontWeight: 800, color: C.cobalt}}>{o.extra}</LTR>
      </Slam>
    )}
  </div>
);

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const ai = YEARS.reduce((a, o, i) => (f >= o.from ? i : a), 0);
  return (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <Slam at={2} dy={40} style={{fontSize: 40, fontWeight: 700, color: C.cobalt, marginBottom: 10}}>المسار</Slam>
      <YearBlock key={ai} o={YEARS[ai]} />
      <div style={{display: 'flex', direction: 'ltr', alignItems: 'center', marginTop: 70}}>
        {YEARS.map((o, i) => (
          <React.Fragment key={i}>
            <div style={{width: 34, height: 34, borderRadius: '50%', border: `5px solid ${C.cobalt}`, background: i <= ai ? C.cobalt : 'transparent'}} />
            {i < 2 && <div style={{flex: 1, height: 5, background: C.cobalt, opacity: i < ai ? 1 : 0.22}} />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/* ---------- 3) الخدمات: سطر جديد على كل إيقاع ---------- */
const SERV: {t: string; s?: string}[] = [
  {t: 'طباعة تجارية ومؤسسية'},
  {t: 'كتب ومجلات ودفاتر'},
  {t: 'فواتير وترقيم'},
  {t: 'مطبوعات رسمية'},
  {t: 'تصميم جرافيكي', s: 'بروشورات · كتالوجات · بوسترات · بطاقات · ملصقات'},
  {t: 'قص وتجليد وتغليف'},
  {t: 'طباعة وترقيم أطقم رياضية'},
  {t: 'تصميم وتنفيذ الأختام وأدواتها'},
];
const S3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{flex: 1}}>
      <Slam at={0} dy={60} style={{fontSize: 130, fontWeight: 900, lineHeight: 1.3, marginBottom: 20}}>خدماتنا</Slam>
      {SERV.map((o, i) => {
        const at = 12 + i * BEAT;
        const hot = f >= at && f < at + BEAT;
        return (
          <Slam key={i} at={at} dy={60} s0={0.95}
            style={{display: 'flex', alignItems: 'center', gap: 28, padding: '10px 20px', borderTop: `3px solid ${C.ink}`,
              background: hot ? C.ink : 'transparent', color: hot ? C.yellow : C.ink}}>
            <LTR style={{fontSize: 44, fontWeight: 900, minWidth: 76}}>{`0${i + 1}`}</LTR>
            <div style={{flex: 1}}>
              <div style={{fontSize: 68, fontWeight: 800, lineHeight: 1.44}}>{o.t}</div>
              {o.s && <div style={{fontSize: 34, lineHeight: 1.5, opacity: 0.8}}>{o.s}</div>}
            </div>
          </Slam>
        );
      })}
    </div>
  );
};

/* ---------- 4) الإثبات ---------- */
const SECTORS = ['حكومي', 'بنوك', 'صحة', 'تعليم', 'صناعة وتجارة', 'منظمات', 'رياضة'];
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(25 * interpolate(f, [6, 42], [0, 1], {easing: outCubic, ...clamp}));
  return (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <Slam at={0} dy={40} style={{fontSize: 44, fontWeight: 700, color: C.yellow}}>الإثبات</Slam>
      <Slam at={4} dy={40} style={{fontSize: 64, fontWeight: 600}}>أكثر من</Slam>
      <div style={{textAlign: 'center', transform: `scale(${pulse(f, 0.04)})`}}>
        <LTR style={{fontSize: 440, fontWeight: 900, lineHeight: 1.15, color: C.yellow}}>{`+${n}`}</LTR>
      </div>
      <Slam at={36} dy={60} style={{fontSize: 110, fontWeight: 900, lineHeight: 1.44}}>جهة ومؤسسة</Slam>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 44}}>
        {SECTORS.map((s, i) => (
          <Slam key={i} at={54 + i * 5} dy={30} style={{border: `3px solid ${C.yellow}`, color: C.yellow, padding: '6px 28px', fontSize: 42, lineHeight: 1.5}}>{s}</Slam>
        ))}
      </div>
    </div>
  );
};

/* ---------- 5) التواصل ---------- */
const QR: React.FC<{src: string; label: string; at: number}> = ({src, label, at}) => (
  <Slam at={at} dy={80} style={{width: 430, textAlign: 'center'}}>
    <div style={{background: '#FFFFFF', padding: 20}}>
      <Img src={staticFile(src)} style={{width: 390, height: 390, display: 'block'}} />
    </div>
    <div style={{fontSize: 38, fontWeight: 700, marginTop: 16, lineHeight: 1.5}}>{label}</div>
  </Slam>
);
const Phone: React.FC<{at: number; num: string; label: string}> = ({at, num, label}) => (
  <Slam at={at} dy={40} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `3px solid ${C.cream}`, padding: '20px 0'}}>
    <div style={{fontSize: 42, lineHeight: 1.5, opacity: 0.85}}>{label}</div>
    <LTR style={{fontSize: 76, fontWeight: 900, color: C.yellow}}>{num}</LTR>
  </Slam>
);
const S5: React.FC = () => (
  <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 44}}>
    <Slam at={0} dy={60} style={{fontSize: 130, fontWeight: 900, lineHeight: 1.44}}>تواصل معنا</Slam>
    <div style={{display: 'flex', justifyContent: 'space-between'}}>
      <QR src="rve-kinetic/qr_whatsapp.png" label="واتساب" at={14} />
      <QR src="rve-kinetic/qr_location.png" label="الموقع — الخرطوم بحري" at={24} />
    </div>
    <div>
      <Phone at={40} num="0912431693" label="واتساب واتصال" />
      <Phone at={50} num="0121212414" label="اتصال فقط" />
    </div>
  </div>
);

/* ---------- التجميع: كل المشاهد تبدأ على إيقاع ---------- */
const SC = [
  {from: 0, dur: 144, bg: C.cobalt, fg: C.cream, el: <S1 />},
  {from: 144, dur: 198, bg: C.cream, fg: C.ink, el: <S2 />},
  {from: 342, dur: 198, bg: C.yellow, fg: C.ink, el: <S3 />},
  {from: 540, dur: 144, bg: C.ink, fg: C.cream, el: <S4 />},
  {from: 684, dur: 216, bg: C.cobalt, fg: C.cream, el: <S5 />},
];

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender('alexandria-font'));
  useEffect(() => {
    const ff = new FontFace('AlexandriaRQ', `url(${staticFile('rve-kinetic/Alexandria.ttf')})`, {weight: '100 900'});
    ff.load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const jx = ((f * 53) % 17) - 8;
  const jy = ((f * 29) % 13) - 6;
  return (
    <AbsoluteFill style={{background: C.cobalt}}>
      {SC.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur + (i < SC.length - 1 ? 10 : 0)}>
          <Scene bg={s.bg} fg={s.fg} idx={i} first={i === 0}>{s.el}</Scene>
        </Sequence>
      ))}
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: 0.45}}>
        <Img src={staticFile('rve-kinetic/grain.png')} style={{position: 'absolute', left: -20, top: -20, width: 1120, height: 1960, transform: `translate(${jx}px,${jy}px)`}} />
      </AbsoluteFill>
      <Audio src={staticFile('rve-kinetic/music.wav')} />
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <Composition id="RaqamKinetic" component={Film} durationInFrames={900} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
