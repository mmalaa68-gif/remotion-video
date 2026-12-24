export type StemKind = "music" | "sfx" | "vo";

export interface SoundCue {
  id: string;
  stem: StemKind;
  src: string;           // relative path under public/
  hitFrame: number;      // exact Remotion frame where acoustic peak should land
  syncMs?: number;       // peak offset inside the audio file (SoundKit convention)
  gainDb?: number;       // nominal track gain before mastering
  durationSec?: number;  // optional explicit trim
  fadeInSec?: number;
  fadeOutSec?: number;
  note?: string;
}

export interface AudioMixSpec {
  projectId: string;
  fps: number;
  totalDurationSec: number;
  targetLufs: number;
  truePeakDb: number;
  duckMusicUnderVo: boolean;
  stems: {
    music: SoundCue[];
    sfx: SoundCue[];
    vo: SoundCue[];
  };
}

/**
 * Computes the exact frame to start playing an audio clip so its acoustic peak
 * (syncMs) lands precisely on hitFrame. Adapted from SoundKit's frame-sync pattern (MIT).
 */
export function hitStartFrame(hitFrame: number, syncMs = 0, fps = 30): number {
  const leadFrames = Math.round((syncMs / 1000) * fps);
  return Math.max(0, hitFrame - leadFrames);
}

export function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}
