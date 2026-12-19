export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_FRAMES = 50 * FPS; // 1500 frames (50s)

export const COLORS = {
  cobalt: "#0B46C6",
  cobaltDeep: "#072D85",
  white: "#FFFFFF",
  mist: "#EEF3FC",
  ink: "#0F172A",
  muted: "#475569",
  line: "#CBD5E1",
  accent: "#38BDF8",
} as const;

export const ACTS = {
  a1: { from: 0, dur: 240 },    // 0-8s   Hook & 2001
  a2: { from: 240, dur: 300 },  // 8-18s  Tariq 2001 -> 2023 -> Pause
  a3: { from: 540, dur: 330 },  // 18-29s Raqam 2026 + 4-step workflow
  a4: { from: 870, dur: 330 },  // 29-40s 25+ Institutions + Services
  a5: { from: 1200, dur: 300 }, // 40-50s Map Zoom + Dual QR + Phones
} as const;
