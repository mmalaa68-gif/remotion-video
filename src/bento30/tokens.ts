export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_FRAMES = 30 * FPS; // 900 frames (30s)

export const COLORS = {
  paper: "#FAF7F2",
  card: "#FFFFFF",
  ink: "#111827",
  muted: "#4B5563",
  border: "#E5DFD3",
  accent: "#D94E28", // Warm terracotta/vermilion ink
  accentSoft: "#FDECE7",
} as const;

export const ACTS = {
  a1: { from: 0, dur: 195 },   // 0-6.5s   Hero Hook
  a2: { from: 195, dur: 240 }, // 6.5-14.5 Bento Grid A (3 services)
  a3: { from: 435, dur: 225 }, // 14.5-22s Bento Grid B (2 services + 25+ proof)
  a4: { from: 660, dur: 240 }, // 22-30s   Map + Dual QR + Phones
} as const;
