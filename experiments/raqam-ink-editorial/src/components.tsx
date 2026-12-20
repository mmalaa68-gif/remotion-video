import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";

export const C = {
  paper: "#EDE7DC",
  paper2: "#F7F3EB",
  ink: "#0F0F0F",
  red: "#E03E2D",
  redDark: "#C03426",
  grey: "#D6D0C4",
  greyDeep: "#7A7468",
  white: "#FFFFFF",
};

export const SC = "'Alexandria', 'Noto Sans Arabic', sans-serif";
export const MONO = "Menlo, 'SF Mono', monospace";

export const Chars: React.FC<{
  text: string; start: number; gap?: number; size: number; weight?: number; color?: string;
}> = ({ text, start, gap = 2, size, weight = 800, color = C.ink }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{
      display: "flex", fontFamily: SC, fontSize: size, fontWeight: weight, color,
      direction: "rtl", justifyContent: "center", lineHeight: 1.1,
    }}>
      {text.split("").map((ch, i) => {
        const s = spring({ frame: frame - start - i * gap, fps: 30, config: { damping: 14, stiffness: 170 } });
        return (
          <span key={i} style={{
            display: "inline-block", opacity: s,
            transform: `translateY(${(1 - s) * 32}px)`, whiteSpace: "pre",
          }}>{ch}</span>
        );
      })}
    </div>
  );
};

export const RedBar: React.FC<{ x: number; y: number; w: number; h?: number; delay: number }> = ({ x, y, w, h = 6, delay }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <div style={{ position: "absolute", left: x, top: y, width: w * p, height: h, background: C.red, borderRadius: 2 }} />;
};

export const Badge: React.FC<{ n: string; delay: number; x: number; y: number; size?: number }> = ({ n, delay, x, y, size = 56 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 160 } });
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: size, height: size, borderRadius: size / 2,
      background: C.red, color: C.white, fontFamily: SC, fontSize: size * 0.42, fontWeight: 800,
      display: "flex", alignItems: "center", justifyContent: "center",
      opacity: s, transform: `scale(${s})`, direction: "ltr", unicodeBidi: "isolate",
    }}>{n}</div>
  );
};

export const ServiceRow: React.FC<{ label: string; delay: number; y: number; index: number }> = ({ label, delay, y, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 140 } });
  return (
    <div style={{
      position: "absolute", left: 80, right: 80, top: y, height: 78,
      display: "flex", alignItems: "center", gap: 20,
      opacity: s, transform: `translateX(${(1 - s) * 60}px)`, direction: "rtl",
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 8,
        background: index % 2 === 0 ? C.ink : C.red, color: C.white,
        fontFamily: SC, fontSize: 20, fontWeight: 700,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        direction: "ltr", unicodeBidi: "isolate",
      }}>{String(index + 1).padStart(2, "0")}</div>
      <div style={{ flex: 1, height: 1, background: C.grey }} />
      <div style={{ fontFamily: SC, fontSize: 30, fontWeight: 700, color: C.ink, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

export const RoughCircle: React.FC<{ cx: number; cy: number; rx: number; ry: number; delay: number; color?: string }> = ({ cx, cy, rx, ry, delay, color = C.red }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const len = 2 * Math.PI * ((rx + ry) / 2) * 1.06;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={5}
        strokeLinecap="round" transform={`rotate(-2 ${cx} ${cy})`}
        strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={0.9} />
    </svg>
  );
};

export const RoughUnderline: React.FC<{ x: number; y: number; w: number; delay: number; color?: string }> = ({ x, y, w, delay, color = C.red }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      <path d={`M ${x} ${y} C ${x + w * 0.25} ${y - 6}, ${x + w * 0.6} ${y + 7}, ${x + w} ${y - 2}`}
        fill="none" stroke={color} strokeWidth={6} strokeLinecap="round"
        strokeDasharray={w * 1.1} strokeDashoffset={w * 1.1 * (1 - p)} opacity={0.85} />
    </svg>
  );
};

export const CountUp: React.FC<{ target: number; startFrame: number; duration?: number; size?: number }> = ({ target, startFrame, duration = 40, size = 140 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - startFrame, [0, duration], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const value = Math.round(target * progress);
  return (
    <span style={{
      fontFamily: SC, fontSize: size, fontWeight: 900, color: C.red,
      fontVariantNumeric: "tabular-nums", direction: "ltr", unicodeBidi: "isolate", letterSpacing: -2,
    }}>+{value}</span>
  );
};

export const HRule: React.FC<{ y: number; delay: number; inset?: number }> = ({ y, delay, inset = 80 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{
      position: "absolute", left: inset, right: inset, top: y, height: 1, background: C.grey,
      transform: `scaleX(${p})`, transformOrigin: "center",
    }} />
  );
};

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.055 }) => (
  <div style={{
    position: "absolute", inset: 0, opacity, pointerEvents: "none",
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    backgroundSize: "180px 180px", mixBlendMode: "multiply",
  }} />
);
