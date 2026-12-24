import type { AudioMixSpec } from "./soundManifest";

/**
 * Independent 3-stem audio cue sheet for BIN HABOUBA PREMIUM Master Cut (25.0s @ 30fps).
 * Foley slots (beans_tumble, roast_crackle, grinder_hum, coffee_pour) are intentionally
 * omitted here unless matching visual action is verified in footage.
 */
export const HABOUBA_AUDIO_SPEC: AudioMixSpec = {
  projectId: "bin-habouba-premium-master",
  fps: 30,
  totalDurationSec: 25.0,
  targetLufs: -14,
  truePeakDb: -1.2,
  duckMusicUnderVo: true,
  stems: {
    music: [
      {
        id: "bed-3act-coffee",
        stem: "music",
        src: "bin-habouba/soundtrack_master.mp3",
        hitFrame: 0,
        gainDb: -1.0,
        fadeInSec: 0.4,
        fadeOutSec: 2.0,
        note: "3-act D-minor warm coffee commercial score synced to all 7 edit markers",
      },
    ],
    sfx: [
      {
        id: "intro-3d-sub",
        stem: "sfx",
        src: "sfx/whoosh.wav",
        hitFrame: 0,
        syncMs: 120,
        gainDb: -10,
        note: "Theatre.js 3D hero stage reveal",
      },
      {
        id: "cut-press-lift-live",
        stem: "sfx",
        src: "sfx/whoosh.wav",
        hitFrame: 126,
        syncMs: 100,
        gainDb: -8,
        note: "4.2s PressLift into clip_01.mp4",
      },
      {
        id: "cut-wipe-wa02",
        stem: "sfx",
        src: "sfx/whoosh.wav",
        hitFrame: 192,
        syncMs: 90,
        gainDb: -9,
        note: "6.4s Horizontal wipe punch into wa_02.jpg",
      },
      {
        id: "cup-steam-iris",
        stem: "sfx",
        src: "bin-habouba/steam_peak_optional.wav",
        hitFrame: 294,
        syncMs: 400,
        gainDb: -11,
        durationSec: 3.8,
        note: "9.8s–13.6s Verified cup scene (wa_04.jpg) steam breath layer (optional external stem)",
      },
      {
        id: "signature-resolve",
        stem: "sfx",
        src: "sfx/whoosh.wav",
        hitFrame: 600,
        syncMs: 120,
        gainDb: -8,
        note: "20.0s Velvet espresso signature lockup",
      },
    ],
    vo: [],
  },
};
