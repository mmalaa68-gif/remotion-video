export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_FRAMES = 40 * FPS; // 1200 frames (40s)

export const COLORS = {
  cotton: "#F2ECE1",
  sheet: "#FFFDF9",
  charcoal: "#1C1917",
  forest: "#1E4D3B",
  brass: "#C48B3B",
  muted: "#57534E",
  border: "#DDD4C4",
} as const;

export const ACTS = {
  c1: { from: 0, dur: 270 },   // 0-9s   Tactile Hook
  c2: { from: 270, dur: 330 }, // 9-20s  Editorial Story Sheet
  c3: { from: 600, dur: 300 }, // 20-30s Stacked Print Samples + 25+
  c4: { from: 900, dur: 300 }, // 30-40s Bahri Map + QR + Phones
} as const;
