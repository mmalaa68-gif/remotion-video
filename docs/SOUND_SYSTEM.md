# Studio Cinematic Sound System

Zero paid API dependency — reusable across Educational, Commercial (RAQAM PRINT / Habouba), and Documentary productions.

- **Stem Separation:** `music` / `sfx` / `vo` (modeled in `src/audio-engine/soundManifest.ts`).
- **Frame-Accurate Sync:** `hitStartFrame(hitFrame, syncMs, fps)` aligns audio peaks to exact cut frames.
- **Mastering Chain (`scripts/mix_stems.py`):** high-pass cleanup -> optional VO `sidechaincompress` ducking -> `alimiter` (-1.2 dBTP) -> `loudnorm` (-14 LUFS).
- **Approved Free Asset Source:** `soundza/soundkit` (MIT code, CC0 1.0 audio — no API key required for the 250 video sounds).
  - Example single-asset fetch: `npx shadcn add https://soundza.com/r/air-whoosh.json`
- **Rejected as Core Dependency:** `sanity-labs/resound` (requires paid `ELEVENLABS_API_KEY`).
