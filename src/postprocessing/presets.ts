/**
 * Reusable restrained cinematic post-processing presets for pmndrs/postprocessing + Three.js.
 * Zero runtime dependency in this config file — import only when installing `postprocessing` in CI.
 * Always use renderer.toneMapping = THREE.NoToneMapping and call composer.render(1 / fps).
 */

export interface CinematicPostPreset {
  id: string;
  description: string;
  halfFloat: boolean;
  toneMapping: "ACES_FILMIC";
  bloom: {
    enabled: boolean;
    luminanceThreshold: number;
    intensity: number;
    mipmapBlur: boolean;
  };
  vignette: {
    enabled: boolean;
    offset: number;
    darkness: number;
  };
  colorGrade: {
    contrast: number;
    brightness: number;
    saturation: number;
  };
  depthOfField: {
    enabled: boolean;
    bokehScale: number;
  };
  ssao: {
    enabled: boolean;
  };
}

export const COFFEE_LUXURY_PRESET: CinematicPostPreset = {
  id: "coffee-luxury-product",
  description: "Warm selective copper highlight bloom with clean espresso shadows (Habouba Roastery).",
  halfFloat: true,
  toneMapping: "ACES_FILMIC",
  bloom: {
    enabled: true,
    luminanceThreshold: 0.92,
    intensity: 0.30,
    mipmapBlur: true,
  },
  vignette: {
    enabled: true,
    offset: 0.34,
    darkness: 0.42,
  },
  colorGrade: {
    contrast: 0.05,
    brightness: 0.01,
    saturation: 0.06,
  },
  depthOfField: {
    enabled: false,
    bokehScale: 2.0,
  },
  ssao: {
    enabled: false,
  },
};

export const PRINT_COMMERCIAL_PRESET: CinematicPostPreset = {
  id: "print-sharp-commercial",
  description: "Crisp neutral editorial finishing for paper, foil, and typography showcases (RAQAM PRINT).",
  halfFloat: true,
  toneMapping: "ACES_FILMIC",
  bloom: {
    enabled: true,
    luminanceThreshold: 0.96,
    intensity: 0.18,
    mipmapBlur: true,
  },
  vignette: {
    enabled: true,
    offset: 0.38,
    darkness: 0.28,
  },
  colorGrade: {
    contrast: 0.06,
    brightness: 0.0,
    saturation: 0.02,
  },
  depthOfField: {
    enabled: false,
    bokehScale: 1.5,
  },
  ssao: {
    enabled: false,
  },
};
