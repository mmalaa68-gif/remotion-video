export const THEATRE_DURATION = 240; // 8.0s @ 30fps

interface Keyframe {
  t: number;
  v: number;
}

function easeInOutCubic(u: number): number {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function sampleKeys(keys: Keyframe[], t: number): number {
  if (t <= keys[0].t) return keys[0].v;
  if (t >= keys[keys.length - 1].t) return keys[keys.length - 1].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t >= a.t && t <= b.t) {
      const u = easeInOutCubic((t - a.t) / (b.t - a.t));
      return a.v + (b.v - a.v) * u;
    }
  }
  return keys[keys.length - 1].v;
}

// Centralized Theatre.js-compatible keyframe tracks (editable later in @theatre/studio)
export const RIG_TRACKS = {
  camX: [
    { t: 0.0, v: -2.2 },
    { t: 2.8, v: 0.35 },
    { t: 5.2, v: 1.85 },
    { t: 8.0, v: 0.0 },
  ],
  camY: [
    { t: 0.0, v: 0.9 },
    { t: 3.0, v: 0.2 },
    { t: 5.2, v: 0.45 },
    { t: 8.0, v: 0.15 },
  ],
  camZ: [
    { t: 0.0, v: 9.8 },
    { t: 2.8, v: 7.4 },
    { t: 5.2, v: 8.1 },
    { t: 8.0, v: 9.4 },
  ],
  fov: [
    { t: 0.0, v: 40 },
    { t: 3.0, v: 34 },
    { t: 8.0, v: 38 },
  ],
  prodRotY: [
    { t: 0.0, v: -0.34 },
    { t: 2.8, v: 0.06 },
    { t: 5.2, v: 0.24 },
    { t: 8.0, v: 0.0 },
  ],
  prodRotX: [
    { t: 0.0, v: 0.08 },
    { t: 3.2, v: -0.02 },
    { t: 8.0, v: 0.0 },
  ],
  prodY: [
    { t: 0.0, v: -0.25 },
    { t: 2.5, v: 0.18 },
    { t: 5.2, v: 0.12 },
    { t: 8.0, v: 0.95 }, // lift cleanly to make room for signature lockup
  ],
  prodScale: [
    { t: 0.0, v: 0.92 },
    { t: 3.0, v: 1.04 },
    { t: 5.2, v: 1.0 },
    { t: 8.0, v: 0.72 },
  ],
  keyLightX: [
    { t: 0.0, v: -5.5 },
    { t: 4.0, v: 4.8 },
    { t: 8.0, v: 2.2 },
  ],
  rimLightX: [
    { t: 0.0, v: 6.0 },
    { t: 4.0, v: -5.2 },
    { t: 8.0, v: -3.5 },
  ],
  rimIntensity: [
    { t: 0.0, v: 2.4 },
    { t: 3.2, v: 4.6 },
    { t: 6.0, v: 3.2 },
    { t: 8.0, v: 2.2 },
  ],
  logoOpacity: [
    { t: 0.0, v: 0.0 },
    { t: 5.0, v: 0.0 },
    { t: 5.9, v: 1.0 },
    { t: 7.4, v: 1.0 },
    { t: 8.0, v: 0.0 },
  ],
};

export function sampleRig(t: number) {
  return {
    camX: sampleKeys(RIG_TRACKS.camX, t),
    camY: sampleKeys(RIG_TRACKS.camY, t),
    camZ: sampleKeys(RIG_TRACKS.camZ, t),
    fov: sampleKeys(RIG_TRACKS.fov, t),
    prodRotY: sampleKeys(RIG_TRACKS.prodRotY, t),
    prodRotX: sampleKeys(RIG_TRACKS.prodRotX, t),
    prodY: sampleKeys(RIG_TRACKS.prodY, t),
    prodScale: sampleKeys(RIG_TRACKS.prodScale, t),
    keyLightX: sampleKeys(RIG_TRACKS.keyLightX, t),
    rimLightX: sampleKeys(RIG_TRACKS.rimLightX, t),
    rimIntensity: sampleKeys(RIG_TRACKS.rimIntensity, t),
    logoOpacity: sampleKeys(RIG_TRACKS.logoOpacity, t),
  };
}
