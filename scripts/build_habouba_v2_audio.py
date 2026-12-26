import asyncio, math, os, random, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "-8%"
PITCH = "-3Hz"
SR = 44100
DUR = 30.0
OUT_DIR = "public/habouba-v2"
TMP_DIR = "tmp_habouba_v2_audio"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "bed_asmr.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

SEGMENTS = [
    (1.2, 4.0, "رَائِحَةٌ… تَسْتَحِقُّ الاِنْتِظَارَ."),
    (6.2, 4.8, "تَحْمِيصٌ مُتْقَنٌ… يُوقِظُ كُلَّ حَاسَّةٍ."),
    (12.0, 4.6, "عَبَقٌ سُودَانِيٌّ أَصِيلٌ… فِي كُلِّ فِنْجَانٍ."),
    (21.4, 4.2, "مَحْمَصَةُ بُنِّ حَبُوبَةَ… أَصَالَةُ المَذَاقِ."),
]

def run(cmd):
    [invalid URL](cmd, check=True)

def build_minimalist_asmr(path):
    rng = random.Random(42)
    n = int(SR * DUR)
    # Pre-schedule coffee roast "first crack" pop instants (seconds)
    cracks = [0.45, 1.35, 2.15, 2.75, 4.8, 5.45, 6.05, 6.9, 7.6, 8.35, 8.85, 10.6]
    crack_set = [(c, rng.uniform(0.65, 1.0)) for c in cracks]

    with [invalid URL](path, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        lp = 0.0
        for i in range(n):
            t = i / SR
            env_m = min(1.0, t / 1.2) * min(1.0, (DUR - t) / 1.8)

            # Warm minimalist espresso-bar drone (D minor/open fifth)
            drone = (
                0.085 * math.sin(2.0 * math.pi * 73.42 * t)
                + 0.055 * math.sin(2.0 * math.pi * 110.00 * t)
                + 0.032 * math.sin(2.0 * math.pi * 146.83 * t)
            ) * (0.88 + 0.12 * math.sin(2.0 * math.pi * 0.22 * t))

            # Subtle plucked warm notes (sparse minimalist feel)
            pluck = 0.0
            for nt, freq in [(0.8, 220.0), (5.0, 261.63), (9.5, 293.66), (15.5, 220.0), (21.2, 293.66), (25.8, 220.0)]:
                dt = t - nt
                if 0.0 <= dt <= 2.6:
                    pluck += math.exp(-dt * 2.2) * math.sin(2.0 * math.pi * freq * dt) * 0.09

            # Subtle roast crack ASMR bursts (0–11s)
            crack = 0.0
            for c_t, c_amp in crack_set:
                dt = t - c_t
                if 0.0 <= dt <= 0.028:
                    crack += (rng.uniform(-1.0, 1.0) * math.exp(-dt * 220.0) * 0.26 * c_amp)

            # Soft filtered steam / pour ASMR texture (9.5–17.0s)
            steam = 0.0
            if 9.2 <= t <= 17.2:
                s_env = min(1.0, (t - 9.2) / 1.5) * min(1.0, (17.2 - t) / 2.0)
                noise = rng.uniform(-1.0, 1.0)
                lp = lp * 0.90 + noise * 0.10
                steam = (noise - lp) * 0.048 * s_env

            # Signature warm chime on brand reveal (21.2s & 26.0s)
            chime = 0.0
            for ct in (21.2, 26.0):
                dt = t - ct
                if 0.0 <= dt <= 3.0:
                    chime += math.exp(-dt * 1.4) * (
                        0.09 * math.sin(2.0 * math.pi * 587.33 * dt)
                        + 0.05 * math.sin(2.0 * math.pi * 880.0 * dt)
                    )

            val = (drone + pluck + crack + steam + chime) * env_m
            s = max(-32767, min(32767, int(val * 32767)))
            buf.extend(struct.pack("<hh", s, s))
        wf.writeframes(buf)

def probe_dur(p):
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", p],
        text=True,
    ).strip())

async def synth_all():
    placed = []
    for idx, (start, max_dur, text) in enumerate(SEGMENTS):
        raw_mp3 = os.path.join(TMP_DIR, f"seg_{idx}.mp3")
        adj_wav = os.path.join(TMP_DIR, f"seg_{idx}.wav")
        await edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH).save(raw_mp3)
        d = probe_dur(raw_mp3)
        if d > max_dur:
            ratio = min(1.22, d / max_dur)
            run(["ffmpeg", "-y", "-i", raw_mp3, "-filter:a", f"atempo={ratio:.3f}", "-ar", str(SR), "-ac", "2", adj_wav])
        else:
            run(["ffmpeg", "-y", "-i", raw_mp3, "-ar", str(SR), "-ac", "2", adj_wav])
        placed.append((start, adj_wav))
        print(f"HABOUBA V2 SEG {idx+1}: start={start:.1f}s raw={d:.2f}s")
    return placed

def mix_all(placed):
    inputs = ["-i", BED_WAV]
    parts = []
    labels = []
    for i, (start, wav_path) in enumerate(placed):
        inputs.extend(["-i", wav_path])
        ms = int(start * 1000)
        lbl = f"v{i}"
        parts.append(f"[{i+1}:a]adelay={ms}|{ms},volume=1.22[{lbl}]")
        labels.append(f"[{lbl}]")
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0[vo_raw]")
    parts.append(
        "[vo_raw]highpass=f=80,"
        "equalizer=f=180:t=q:w=1.2:g=2.6,"
        "equalizer=f=3200:t=q:w=1.4:g=2.0,"
        "highshelf=f=9000:g=1.2,"
        "acompressor=threshold=-20dB:ratio=2.8:attack=15:release=180:makeup=2dB,"
        "asplit=2[vo_sc][vo_mix]"
    )
    parts.append("[0:a][vo_sc]sidechaincompress=threshold=0.03:ratio=4.8:attack=45:release=380[bed_duck]")
    parts.append("[bed_duck][vo_mix]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[out]")
    run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", str(DUR),
        "-ar", str(SR), "-b:a", "192k", FINAL_MP3,
    ])
    print("WROTE:", FINAL_MP3)

async def main():
    build_minimalist_asmr(BED_WAV)
    placed = await synth_all()
    mix_all(placed)

if __name__ == "__main__":
    [invalid URL](main())
