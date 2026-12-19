export const FILM = {
  fps: 30,
  width: 1080,
  height: 1920,
  durationInFrames: 2250, // 75s
  scenes: {
    s1: { from: 0, dur: 360 },     // 0-12s  THE BEGINNING
    s2: { from: 360, dur: 390 },   // 12-25s THE FIRST IDENTITY
    s3: { from: 750, dur: 420 },   // 25-39s EVOLUTION
    s4: { from: 1170, dur: 420 },  // 39-53s A NEW IDENTITY
    s5: { from: 1590, dur: 420 },  // 53-67s WHAT WE CREATE
    s6: { from: 2010, dur: 240 },  // 67-75s THE SIGNATURE
  },
  palette: {
    void: "#050608",
    obsidian: "#0C0F14",
    steel: "#1E2530",
    ivory: "#F4EFE6",
    brass: "#C8A15A",
    brassLight: "#E5C989",
    crimson: "#B8382A",
    muted: "#9AA3B2",
  },
} as const;
