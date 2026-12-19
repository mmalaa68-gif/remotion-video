import { Easing } from "remotion";

export const EASE_ENTER = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_EXIT = Easing.bezier(0.7, 0, 0.84, 0);
export const EASE_CINEMATIC = Easing.bezier(0.65, 0, 0.35, 1);

export const SPRING_CRISP = { damping: 15, stiffness: 140, mass: 0.9 };
export const SPRING_HEAVY = { damping: 18, stiffness: 105, mass: 1.2 };

// Vertical Reels / TikTok / Shorts safe zones (1080x1920)
export const SAFE_REELS = {
  top: 150,
  bottom: 230,
  side: 68,
};

export type Palette = {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  secondary: string;
};

export type CameraMode = "dolly-in" | "dolly-out" | "pan-left" | "pan-right" | "static";
export type TransitionMode = "guillotine" | "ink-wipe" | "flash" | "none";
export type SceneLayout =
  | "hero-photo"
  | "year-match"
  | "swiss-split"
  | "layered-stack"
  | "proof-stat"
  | "cta-qr";

export type ProjectScene = {
  id: string;
  layout: SceneLayout;
  durationFrames: number;
  kicker?: string;
  title: string;
  subtitle?: string;
  fromValue?: string;
  toValue?: string;
  statTarget?: number;
  statPrefix?: string;
  items?: string[];
  media?: string;
  camera?: CameraMode;
  transition?: TransitionMode;
  voText?: string;
  sfxCue?: string;
};

export type VideoProject = {
  id: string;
  title: string;
  direction: "rtl" | "ltr";
  fps: number;
  width: number;
  height: number;
  palette: Palette;
  contacts?: {
    whatsapp?: string;
    call?: string;
    whatsappQr?: string;
    mapsQr?: string;
  };
  scenes: ProjectScene[];
};
