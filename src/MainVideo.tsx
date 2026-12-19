import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
export const MainVideo = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame, fps, config: { damping: 14 } });
  const s = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 16 } });
  const w = interpolate(frame, [10, 55], [0, 320], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fade = interpolate(frame, [125, 148], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0F19", justifyContent: "center", alignItems: "center", direction: "rtl", fontFamily: "sans-serif", opacity: fade }}>
      <div style={{ fontSize: 82, fontWeight: 800, color: "#FFFFFF", transform: `translateY(${(1 - t) * 50}px)`, opacity: t, textAlign: "center", padding: "0 60px" }}>موشن جرافيكس بالكود</div>
      <div style={{ height: 6, width: w, backgroundColor: "#38BDF8", borderRadius: 4, margin: "28px 0" }} />
      <div style={{ fontSize: 42, fontWeight: 500, color: "#94A3B8", transform: `translateY(${(1 - s) * 30}px)`, opacity: s }}>Remotion + GitHub Actions</div>
    </AbsoluteFill>
  );
};
