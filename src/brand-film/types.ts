export const FILM = {
  fps: 30,
  width: 1080,
  height: 1920,
  durationInFrames: 2250, // 75s
  scenes: {
    s1: { from: 0, dur: 360 },
    s2: { from: 360, dur: 390 },
    s3: { from: 750, dur: 420 },
    s4: { from: 1170, dur: 420 },
    s5: { from: 1590, dur: 420 },
    s6: { from: 2010, dur: 240 },
  },
  palette: {
    cobalt: "#0B46C6",
    cobaltDeep: "#072D85",
    white: "#FFFFFF",
    mist: "#E8EEF8",
    slate: "#0F172A",
    muted: "#475569",
    green: "#16A34A",
  },
} as const;
