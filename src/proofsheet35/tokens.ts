export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_FRAMES = 35 * FPS; // 1050 frames (35s)

export const COLORS = {
  white: "#FFFFFF",
  off: "#F7F7F5",
  carbon: "#0D0D0D",
  gray: "#525252",
  rule: "#D4D4D4",
  red: "#D72638",
  cyan: "#00AEEF",
  magenta: "#EC008C",
  yellow: "#FFD400",
} as const;

export const ACTS = {
  p1: { from: 0, dur: 225 },   // 0-7.5s
  p2: { from: 225, dur: 270 }, // 7.5-16.5s
  p3: { from: 495, dur: 285 }, // 16.5-26s
  p4: { from: 780, dur: 270 }, // 26-35s
} as const;
