# Cinematic Post-Processing (`pmndrs/postprocessing`)

- **License:** Zlib (commercial-safe).
- **Compatibility:** Zero React dependency — integrates directly with vanilla `THREE.WebGLRenderer` in Remotion `4.0.290` (`--gl=swangle`). Avoid `@react-three/postprocessing` to prevent React 18 peer conflicts.
- **Deterministic Rendering Rules:**
  1. `new WebGLRenderer({ antialias: false, stencil: false, depth: false, preserveDrawingBuffer: true })`
  2. `renderer.toneMapping = THREE.NoToneMapping` (put `ToneMappingEffect(ACES_FILMIC)` last in `EffectPass`).
  3. `new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType })`.
  4. Always call `composer.render(1 / fps)` inside `useLayoutEffect` keyed to `frame`.
- **Installation (only in CI workflows that actually use it):**
  `npm install --no-save three @types/three postprocessing`
- **Reusable Presets:** `src/postprocessing/presets.ts` (`COFFEE_LUXURY_PRESET`, `PRINT_COMMERCIAL_PRESET`).
