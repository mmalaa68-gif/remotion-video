import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";

export const C = {
  paper: "#EDE7DC",
  paper2: "#F8F4EC",
  ink: "#0F0F0F",
  red: "#E03E2D",
  redSoft: "rgba(224,62,45,0.12)",
  grey: "#D4CEC2",
  greyDeep: "#6E685C",
  white: "#FFFFFF",
};

export const SC = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
export const MONO = "ui-monospace, 'SF Mono', Menlo, monospace";

/* ── Character reveal ── */
export const Chars: React.FC<{
  text: string; start: number; gap?: number; size: number;
  weight?: number; color?: string; tracking?: number;
}> = ({ text, start, gap = 2, size, weight = 800, color = C.ink, tracking = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{
      display: "flex", fontFamily: SC, fontSize: size, fontWeight: weight, color,
      direction: "rtl", justifyContent: "center", lineHeight: 1.05, letterSpacing: tracking,
    }}>
      {text.split("").map((ch, i) => {
        const s = spring({ frame: frame - start - i * gap, fps: 30, config: { damping: 13, stiffness: 180, mass: 0.8 } });
        return (
          <span key={i} style={{
            display: "inline-block", opacity: s,
            transform: `translateY(\( {(1 - s) * 36}px) rotate( \){(1 - s) * -3}deg)`,
            whiteSpace: "pre",
          }}>{ch}</span>
        );
      })}
    </div>
  );
};

/* ── Growing red bar ── */
export const RedBar: React.FC<{ x: number; y: number; w: number; h?: number; delay: number }> = ({ x, y, w, h = 5, delay }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <div style={{ position: "absolute", left: x, top: y, width: w * p, height: h, background: C.red, borderRadius: 1 }} />;
};

/* ── Horizontal rule ── */
export const HRule: React.FC<{ y: number; delay: number; inset?: number; color?: string }> = ({ y, delay, inset = 72, color = C.grey }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{
      position: "absolute", left: inset, right: inset, top: y, height: 1, background: color,
      transform: `scaleX(${p})`, transformOrigin: "center",
    }} />
  );
};

/* ── Numbered service row ── */
export const ServiceRow: React.FC<{ label: string; delay: number; y: number; index: number }> = ({ label, delay, y, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 150 } });
  const num = String(index + 1).padStart(2, "0");
  return (
    <div style={{
      position: "absolute", left: 72, right: 72, top: y, height: 72,
      display: "flex", alignItems: "center", gap: 18,
      opacity: s, transform: `translateX(${(1 - s) * 48}px)`, direction: "rtl",
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 6,
        background: index % 2 === 0 ? C.ink : C.red, color: C.white,
        fontFamily: SC, fontSize: 18, fontWeight: 800,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        direction: "ltr", unicodeBidi: "isolate",
      }}>{num}</div>
      <div style={{ flex: 1, height: 1, background: C.grey }} />
      <div style={{ fontFamily: SC, fontSize: 28, fontWeight: 700, color: C.ink, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

/* ── Count up ── */
export const CountUp: React.FC<{ target: number; startFrame: number; duration?: number; size?: number }> = ({ target, startFrame, duration = 38, size = 160 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - startFrame, [0, duration], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <span style={{
      fontFamily: SC, fontSize: size, fontWeight: 900, color: C.red,
      fontVariantNumeric: "tabular-nums", direction: "ltr", unicodeBidi: "isolate", letterSpacing: -4,
    }}>+{Math.round(target * progress)}</span>
  );
};

/* ── Hand-drawn underline ── */
export const RoughUnderline: React.FC<{ x: number; y: number; w: number; delay: number }> = ({ x, y, w, delay }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      <path d={`M ${x} ${y} C ${x + w * 0.22} ${y - 5}, ${x + w * 0.55} ${y + 6}, ${x + w} ${y - 1}`}
        fill="none" stroke={C.red} strokeWidth={5} strokeLinecap="round"
        strokeDasharray={w * 1.1} strokeDashoffset={w * 1.1 * (1 - p)} opacity={0.9} />
    </svg>
  );
};

/* ── Print registration marks (Swiss print aesthetic) ── */
export const RegMarks: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame - delay, [0, 10], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mk = (x: number, y: number) => (
    <g key={`\( {x}- \){y}`} opacity={op}>
      <line x1={x - 12} y1={y} x2={x + 12} y2={y} stroke={C.ink} strokeWidth={1} />
      <line x1={x} y1={y - 12} x2={x} y2={y + 12} stroke={C.ink} strokeWidth={1} />
      <circle cx={x} cy={y} r={4} fill="none" stroke={C.ink} strokeWidth={1} />
    </g>
  );
  return (
    <svg style={{ position: "absolute", inset: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      {mk(40, 40)}{mk(1040, 40)}{mk(40, 1880)}{mk(1040, 1880)}
    </svg>
  );
};

/* ── Grain ── */
export const Grain: React.FC = () => (
  <div style={{
    position: "absolute", inset: 0, opacity: 0.045, pointerEvents: "none",
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    backgroundSize: "160px 160px", mixBlendMode: "multiply",
  }} />
);

/* ── Fade helper ── */
export const fadeIO = (f: number, a: number, b: number, inD = 7, outD = 10) =>
  Math.min(
    interpolate(f, [a, a + inD], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(f, [b - outD, b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
