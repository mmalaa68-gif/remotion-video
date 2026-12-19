import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const particles = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 173 + 97) % 1080,
  y: (i * 293 + 61) % 1920,
  r: 2 + (i % 4) * 1.4,
  speed: 0.4 + (i % 5) * 0.25,
  phase: i * 1.1,
  color: i % 3 === 0 ? "#38BDF8" : i % 3 === 1 ? "#818CF8" : "#34D399",
}));

const AmbientBackground: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const gridY = (frame * 1.6) % 90;
  const orb1X = Math.sin(frame / 70) * 120;
  const orb1Y = Math.cos(frame / 90) * 90;
  const orb2X = Math.cos(frame / 65) * 140;
  const orb2Y = Math.sin(frame / 80) * 110;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #050811 0%, #0A1020 55%, #070B16 100%)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}33 0%, transparent 68%)`,
          top: 200 + orb1Y,
          left: -180 + orb1X,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: "radial-gradient(circle, #6366F12E 0%, transparent 70%)",
          bottom: 180 + orb2Y,
          right: -160 + orb2X,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.14 }}>
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={`v-${i}`} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke="#38BDF8" strokeWidth={1} />
        ))}
        {Array.from({ length: 24 }).map((_, i) => (
          <line
            key={`h-${i}`}
            x1={0}
            y1={i * 90 + gridY - 90}
            x2={1080}
            y2={i * 90 + gridY - 90}
            stroke="#38BDF8"
            strokeWidth={1}
          />
        ))}
      </svg>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {particles.map((p, i) => {
          const py = (p.y - frame * p.speed * 1.8 + 1920 * 4) % 1920;
          const op = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(frame / 18 + p.phase));
          return <circle key={i} cx={p.x} cy={py} r={p.r} fill={p.color} opacity={op} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 110 } });
  const textIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 14 } });
  const subIn = spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 16 } });
  const rot = frame * 1.1;
  const outOp = interpolate(frame, [120, 148], [1, 0], clamp);
  const outScale = interpolate(frame, [120, 148], [1, 1.08], clamp);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: outOp, transform: `scale(${outScale})` }}>
      <svg width={560} height={560} viewBox="0 0 560 560" style={{ position: "absolute", top: 430, opacity: pop }}>
        <g transform={`rotate(${rot} 280 280)`}>
          <circle cx={280} cy={280} r={220} fill="none" stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="120 40 30 40" opacity={0.75} />
          <circle cx={280} cy={60} r={10} fill="#38BDF8" />
        </g>
        <g transform={`rotate(${-rot * 1.4} 280 280)`}>
          <circle cx={280} cy={280} r={160} fill="none" stroke="#818CF8" strokeWidth={2} strokeDasharray="70 30" opacity={0.8} />
          <circle cx={440} cy={280} r={7} fill="#34D399" />
        </g>
        <circle cx={280} cy={280} r={54 * pop} fill="#0F172A" stroke="#38BDF8" strokeWidth={3} />
        <polygon points="268,258 304,280 268,302" fill="#38BDF8" />
      </svg>

      <div style={{ marginTop: 420, textAlign: "center", direction: "rtl", padding: "0 60px" }}>
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              fontSize: 88,
              fontWeight: 900,
              color: "#FFFFFF",
              transform: `translateY(${(1 - textIn) * 110}px)`,
              lineHeight: 1.25,
            }}
          >
            قوة الموشن جرافيكس
          </div>
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            background: "linear-gradient(90deg, #38BDF8, #818CF8, #34D399)",
            WebkitBackgroundClip: "text",
            color: "transparent",
            marginTop: 8,
            opacity: subIn,
            transform: `translateY(${(1 - subIn) * 30}px)`,
          }}
        >
          المبني بالكود بالكامل
        </div>
        <div
          style={{
            marginTop: 34,
            display: "inline-block",
            padding: "12px 32px",
            borderRadius: 999,
            border: "1.5px solid #38BDF866",
            backgroundColor: "#0F172ACC",
            color: "#CBD5E1",
            fontSize: 30,
            opacity: subIn,
            direction: "ltr",
          }}
        >
          30s • 1080×1920 • 30fps • 900 Frames
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneKPIs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = spring({ frame, fps, config: { damping: 14 } });
  const outOp = interpolate(frame, [135, 160], [1, 0], clamp);

  const cards = [
    { label: "إطار عالي الدقة", val: 900, suffix: "", pct: 1, color: "#38BDF8" },
    { label: "مشاهد متكاملة", val: 6, suffix: "", pct: 0.92, color: "#818CF8" },
    { label: "جودة التصدير", val: 100, suffix: "%", pct: 1, color: "#34D399" },
    { label: "برامج مدفوعة", val: 0, suffix: "$", pct: 0.12, color: "#F59E0B" },
  ];

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 64px", opacity: outOp, direction: "rtl" }}>
      <div
        style={{
          fontSize: 64,
          fontWeight: 800,
          color: "#FFFFFF",
          marginBottom: 60,
          opacity: head,
          transform: `translateY(${(1 - head) * 40}px)`,
        }}
      >
        أداء هندسي بالأرقام
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, justifyContent: "center", width: "100%" }}>
        {cards.map((c, idx) => {
          const enter = spring({ frame: Math.max(0, frame - idx * 10 - 10), fps, config: { damping: 14 } });
          const num = Math.round(interpolate(frame, [idx * 10 + 12, idx * 10 + 70], [0, c.val], clamp));
          const r = 46;
          const circ = 2 * Math.PI * r;
          const offset = circ * (1 - c.pct * interpolate(frame, [idx * 10 + 12, idx * 10 + 75], [0, 1], clamp));

          return (
            <div
              key={idx}
              style={{
                width: 440,
                padding: "36px 28px",
                borderRadius: 28,
                backgroundColor: "rgba(15, 23, 42, 0.78)",
                border: `1.5px solid ${c.color}55`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 18,
                opacity: enter,
                transform: `translateY(${(1 - enter) * 60}px) scale(${0.92 + enter * 0.08})`,
                boxShadow: `0 20px 50px ${c.color}18`,
              }}
            >
              <svg width={116} height={116} viewBox="0 0 116 116">
                <circle cx={58} cy={58} r={r} fill="none" stroke="#1E293B" strokeWidth={10} />
                <circle
                  cx={58}
                  cy={58}
                  r={r}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={10}
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  transform="rotate(-90 58 58)"
                />
              </svg>
              <div style={{ fontSize: 66, fontWeight: 900, color: "#FFFFFF", direction: "ltr" }}>
                {num}
                <span style={{ color: c.color }}>{c.suffix}</span>
              </div>
              <div style={{ fontSize: 32, color: "#CBD5E1", fontWeight: 600 }}>{c.label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SceneSignals: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = spring({ frame, fps, config: { damping: 14 } });
  const draw = interpolate(frame, [15, 115], [0, 1], clamp);
  const outOp = interpolate(frame, [135, 160], [1, 0], clamp);

  const barCount = 26;
  const pts = [
    [0, 310],
    [130, 265],
    [260, 285],
    [390, 180],
    [520, 210],
    [650, 115],
    [780, 140],
    [910, 52],
  ];
  const poly = pts.map(([x, y]) => `${x},${y}`).join(" ");
  const activeIdx = Math.min(pts.length - 1, Math.floor(draw * (pts.length - 1)));
  const dot = pts[activeIdx];

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 64px", opacity: outOp, direction: "rtl" }}>
      <div style={{ fontSize: 62, fontWeight: 800, color: "#FFFFFF", marginBottom: 18, opacity: head }}>
        رسوم بيانية وإشارات حية
      </div>
      <div style={{ fontSize: 32, color: "#94A3B8", marginBottom: 56, opacity: head }}>
        حركة رياضية متزامنة مع كل إطار
      </div>

      <div
        style={{
          width: "100%",
          padding: 36,
          borderRadius: 28,
          backgroundColor: "rgba(15, 23, 42, 0.8)",
          border: "1.5px solid #38BDF844",
          marginBottom: 42,
        }}
      >
        <svg width="100%" height={360} viewBox="0 0 910 360">
          <defs>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
          </defs>
          {[80, 160, 240, 320].map((y) => (
            <line key={y} x1={0} y1={y} x2={910} y2={y} stroke="#1E293B" strokeWidth={2} strokeDasharray="8 8" />
          ))}
          <polyline
            points={poly}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={1400}
            strokeDashoffset={1400 * (1 - draw)}
          />
          <circle cx={dot[0]} cy={dot[1]} r={16} fill="#34D399" opacity={0.35} />
          <circle cx={dot[0]} cy={dot[1]} r={9} fill="#FFFFFF" stroke="#34D399" strokeWidth={4} />
        </svg>
      </div>

      <div
        style={{
          width: "100%",
          height: 220,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          padding: "24px 32px",
          borderRadius: 28,
          backgroundColor: "rgba(15, 23, 42, 0.8)",
          border: "1.5px solid #818CF844",
          direction: "ltr",
        }}
      >
        {Array.from({ length: barCount }).map((_, i) => {
          const wave = 0.25 + 0.75 * Math.abs(Math.sin(frame / 6.5 + i * 0.48) * Math.cos(frame / 11 + i * 0.22));
          const h = 24 + wave * 140;
          const color = i % 3 === 0 ? "#38BDF8" : i % 3 === 1 ? "#818CF8" : "#34D399";
          return (
            <div
              key={i}
              style={{
                width: 22,
                height: h,
                borderRadius: 10,
                background: `linear-gradient(180deg, ${color}, ${color}55)`,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SceneCode3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14 } });
  const rotY = Math.sin(frame / 28) * 14;
  const rotX = Math.cos(frame / 36) * 8;
  const outOp = interpolate(frame, [135, 160], [1, 0], clamp);

  const lines = [
    "const frame = useCurrentFrame();",
    "const scale = spring({ frame, fps });",
    "return (",
    "  <MotionLayer",
    "    transform={`scale(${scale})`}",
    "    easing=\"cubic-bezier\"",
    "  />",
    ");",
  ];
  const visibleChars = Math.floor(interpolate(frame, [10, 110], [0, 220], clamp));
  let budget = visibleChars;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 60px", opacity: outOp }}>
      <div style={{ fontSize: 62, fontWeight: 800, color: "#FFFFFF", marginBottom: 18, direction: "rtl", opacity: enter }}>
        كل إطار يُحسب رياضياً
      </div>
      <div style={{ fontSize: 32, color: "#94A3B8", marginBottom: 56, direction: "rtl", opacity: enter }}>
        دقة كاملة وقابلية تعديل فورية
      </div>

      <div
        style={{
          width: "100%",
          perspective: 1200,
          opacity: enter,
          transform: `scale(${0.86 + enter * 0.14})`,
        }}
      >
        <div
          style={{
            backgroundColor: "#0F172A",
            borderRadius: 28,
            border: "2px solid #38BDF866",
            padding: 36,
            boxShadow: "0 35px 80px rgba(0, 0, 0, 0.55)",
            transform: `rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          }}
        >
          <div style={{ display: "flex", gap: 12, marginBottom: 28 }}>
            <div style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#EF4444" }} />
            <div style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#F59E0B" }} />
            <div style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#10B981" }} />
            <span style={{ color: "#64748B", fontSize: 22, marginLeft: 12, fontFamily: "monospace" }}>MainVideo.tsx</span>
          </div>
          <div style={{ fontFamily: "monospace", fontSize: 29, lineHeight: 1.75, color: "#E2E8F0", direction: "ltr" }}>
            {lines.map((line, i) => {
              const show = Math.max(0, Math.min(line.length, budget));
              budget -= line.length;
              const txt = line.slice(0, show);
              const color = i === 0 || i === 1 ? "#38BDF8" : i === 3 ? "#34D399" : i === 4 || i === 5 ? "#A78BFA" : "#E2E8F0";
              return (
                <div key={i} style={{ color, minHeight: 50, whiteSpace: "pre" }}>
                  {txt}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneKinetic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = [
    { text: "سرعة.", sub: "رندر سحابي بدون إجهاد الهاتف", color: "#38BDF8", start: 0 },
    { text: "دقة.", sub: "تناسق تام على كل إطار", color: "#818CF8", start: 52 },
    { text: "تحكم كامل.", sub: "أنت المبرمج والمصمم معاً", color: "#34D399", start: 104 },
  ];
  const current = frame < 52 ? words[0] : frame < 104 ? words[1] : words[2];
  const local = frame - current.start;
  const slam = spring({ frame: local, fps, config: { damping: 10, stiffness: 150 } });
  const barW = interpolate(local, [0, 36], [0, 480], clamp);
  const outOp = interpolate(frame, [145, 165], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", opacity: outOp }}>
      <div
        style={{
          fontSize: 132,
          fontWeight: 900,
          color: current.color,
          transform: `scale(${0.65 + slam * 0.35})`,
          opacity: Math.min(1, local / 6),
          textAlign: "center",
          textShadow: `0 0 40px ${current.color}55`,
        }}
      >
        {current.text}
      </div>
      <div style={{ width: barW, height: 8, borderRadius: 4, backgroundColor: current.color, margin: "28px 0" }} />
      <div style={{ fontSize: 40, color: "#E2E8F0", fontWeight: 600, opacity: slam, textAlign: "center", padding: "0 60px" }}>
        {current.sub}
      </div>
    </AbsoluteFill>
  );
};

const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12 } });
  const fade = interpolate(frame, [130, 162], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", opacity: fade }}>
      <svg width={760} height={760} viewBox="0 0 760 760" style={{ position: "absolute", opacity: 0.35 * pop }}>
        <circle cx={380} cy={380} r={140 + frame * 1.4} fill="none" stroke="#38BDF8" strokeWidth={2} />
        <circle cx={380} cy={380} r={90 + frame * 1.0} fill="none" stroke="#34D399" strokeWidth={2} />
      </svg>

      <div
        style={{
          textAlign: "center",
          padding: "56px 64px",
          borderRadius: 36,
          backgroundColor: "rgba(15, 23, 42, 0.85)",
          border: "2px solid #38BDF866",
          transform: `scale(${0.88 + pop * 0.12})`,
          opacity: pop,
          maxWidth: 920,
        }}
      >
        <div style={{ fontSize: 66, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}>
          جاهز لإنتاج
          <br />
          فيديوهاتك الاحترافية
        </div>
        <div
          style={{
            marginTop: 32,
            display: "inline-block",
            padding: "16px 38px",
            borderRadius: 999,
            background: "linear-gradient(90deg, #38BDF8, #6366F1)",
            color: "#FFFFFF",
            fontSize: 30,
            fontWeight: 700,
            direction: "ltr",
          }}
        >
          Remotion • GitHub Actions • Termux
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const progress = (frame / (durationInFrames - 1)) * 100;
  const accent =
    frame < 150 ? "#38BDF8" : frame < 300 ? "#818CF8" : frame < 450 ? "#34D399" : frame < 600 ? "#38BDF8" : frame < 750 ? "#6366F1" : "#34D399";

  const secs = (frame / fps).toFixed(2).padStart(5, "0");

  return (
    <AbsoluteFill style={{ fontFamily: "sans-serif", backgroundColor: "#050811" }}>
      <AmbientBackground accent={accent} />

      <Sequence from={0} durationInFrames={150}>
        <SceneIntro />
      </Sequence>
      <Sequence from={135} durationInFrames={165}>
        <SceneKPIs />
      </Sequence>
      <Sequence from={285} durationInFrames={165}>
        <SceneSignals />
      </Sequence>
      <Sequence from={435} durationInFrames={165}>
        <SceneCode3D />
      </Sequence>
      <Sequence from={585} durationInFrames={165}>
        <SceneKinetic />
      </Sequence>
      <Sequence from={735} durationInFrames={165}>
        <SceneOutro />
      </Sequence>

      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 10, backgroundColor: "#1E293B" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: "linear-gradient(90deg, #38BDF8, #818CF8, #34D399)" }} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 42,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "space-between",
          color: "#94A3B8",
          fontFamily: "monospace",
          fontSize: 24,
          direction: "ltr",
        }}
      >
        <span>FRAME {String(frame + 1).padStart(3, "0")} / {durationInFrames}</span>
        <span>00:{secs}</span>
      </div>
    </AbsoluteFill>
  );
};
