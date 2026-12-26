import asyncio, math, os, random, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "+2%"
PITCH = "-1Hz"
SR = 44100
DUR = 26.0
BPM = 98.0
BEAT = 60.0 / BPM
OUT_DIR = "public/habouba-v3"
TMP_DIR = "tmp_habouba_v3_rev"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "groove_98.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

SEGMENTS = [
    (0.6, 3.6, "مَحْمَصَةُ بُنِّ حَبُوبَةَ… هُوِيَّةٌ تَعْرِفُ مَعْنَى الإِتْقَانِ."),
    (5.2, 4.2, "بُنٌّ حَقِيقِيٌّ، بِطَعْمٍ مُتَوَازِنٍ وَحُضُورٍ لَا يُخْطِئُ."),
    (10.6, 4.2, "مِنْ شَمْبَات إِلَى كُلِّ بَيْتٍ… جَوْدَةٌ تُحَافِظُ عَلَى ثَبَاتِهَا."),
    (16.0, 4.0, "مِزَاجُكَ اليَوْمِيُّ… بِأُسْلُوبِ بُنِّ حَبُوبَةَ."),
    (21.0, 4.2, "شَمْبَات، شَرْقُ مَحَطَّةِ وَقُودِ مَاثِيُو. تَوَاصَلْ مَعَنَا الآنَ."),
]

def run(cmd):
    subprocess.run(cmd, check=True)

def build_neosoul_groove(path):
    rng = random.Random(98)
    n = int(SR * DUR)
    # Warm 98 BPM boutique chord progression (Dm7 -> Gm7 -> C9 -> Fmaj7)
    chords = [
        [146.83, 174.61, 220.00, 261.63],
        [196.00, 233.08, 293.66, 349.23],
        [130.81, 164.81, 196.00, 293.66],
        [174.61, 220.00, 261.63, 329.63],
    ]
    with wave.open(path, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for i in range(n):
            t = i / SR
            env_m = min(1.0, t / 0.8) * min(1.0, (DUR - t) / 1.4)
            beat_idx = int(t / BEAT)
            bt = t % BEAT
            bar_idx = beat_idx // 4
            bar_t = t % (BEAT * 4.0)

            # Soft deep rim-style kick on beats 1 and 3
            kick = 0.0
            if beat_idx % 2 == 0 and bt < 0.25:
                kf = 54.0 + 68.0 * math.exp(-bt * 24.0)
                kick = math.exp(-bt * 12.0) * math.sin(2.0 * math.pi * kf * bt) * 0.20

            # Gentle brushed shaker
            shaker = 0.0
            if bt < 0.045:
                shaker = rng.uniform(-1.0, 1.0) * math.exp(-bt * 75.0) * 0.032

            # Warm Rhodes-like sustained chord pad
            ch = chords[bar_idx % len(chords)]
            pad = 0.0
            pad_env = min(1.0, bar_t / 0.25) * math.exp(-bar_t * 0.45)
            for f in ch:
                pad += math.sin(2.0 * math.pi * f * t) * 0.036 * pad_env

            # Subtle signature note at contact card (20.6s)
            chime = 0.0
            dt = t - 20.6
            if 0.0 <= dt <= 2.4:
                chime = math.exp(-dt * 1.6) * (
                    0.07 * math.sin(2.0 * math.pi * 523.25 * dt)
                    + 0.04 * math.sin(2.0 * math.pi * 659.25 * dt)
                )

            val = (kick + shaker + pad + chime) * env_m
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
            ratio = min(1.24, d / max_dur)
            run(["ffmpeg", "-y", "-i", raw_mp3, "-filter:a", f"atempo={ratio:.3f}", "-ar", str(SR), "-ac", "2", adj_wav])
        else:
            run(["ffmpeg", "-y", "-i", raw_mp3, "-ar", str(SR), "-ac", "2", adj_wav])
        placed.append((start, adj_wav))
        print(f"V3 REV SEG {idx+1}: start={start:.1f}s raw={d:.2f}s")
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
        "equalizer=f=200:t=q:w=1.2:g=2.2,"
        "equalizer=f=3200:t=q:w=1.3:g=2.2,"
        "highshelf=f=9000:g=1.4,"
        "acompressor=threshold=-19dB:ratio=3.0:attack=12:release=160:makeup=2dB,"
        "asplit=2[vo_sc][vo_mix]"
    )
    parts.append("[0:a][vo_sc]sidechaincompress=threshold=0.03:ratio=4.6:attack=35:release=320[bed_duck]")
    parts.append("[bed_duck][vo_mix]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[out]")
    run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", str(DUR),
        "-ar", str(SR), "-b:a", "192k", FINAL_MP3,
    ])
    print("WROTE:", FINAL_MP3)

async def main():
    build_neosoul_groove(BED_WAV)
    placed = await synth_all()
    mix_all(placed)

if __name__ == "__main__":
    asyncio.run(main())
