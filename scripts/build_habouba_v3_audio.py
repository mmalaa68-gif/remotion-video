import asyncio, math, os, random, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "+4%"
PITCH = "-1Hz"
SR = 44100
DUR = 30.0
BPM = 104.0
BEAT = 60.0 / BPM
OUT_DIR = "public/habouba-v3"
TMP_DIR = "tmp_habouba_v3_sb"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "sb_groove.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

SEGMENTS = [
    (0.55, 2.2, "حَبُوبَة!"),
    (6.2, 4.2, "بُنٌّ أَصْلِيٌّ، بِهُوِيَّةٍ وَاضِحَةٍ لَا تُخْطِئُ."),
    (11.3, 4.2, "حُضُورٌ قَوِيٌّ فِي كُلِّ عَبْوَةٍ، وَجَوْدَةٌ تُحَافِظُ عَلَى ثَبَاتِهَا."),
    (16.2, 4.2, "القَهْوَةُ… مِزَاجٌ لَهُ عُنْوَانٌ."),
    (21.4, 3.3, "مَحْمَصَةُ بُنِّ حَبُوبَةَ."),
    (25.2, 4.4, "شَمْبَات، شَرْقُ مَحَطَّةِ وَقُودِ مَاثِيُو. اِتَّصِلِ الآنَ."),
]

def run(cmd):
    subprocess.run(cmd, check=True)

def build_storyboard_score(path):
    rng = random.Random(104)
    n = int(SR * DUR)
    hit_times = [0.0, 3.0, 6.0, 11.0, 16.0, 21.0, 25.0]
    bass_seq = [110.0, 110.0, 146.83, 130.81, 164.81, 146.83, 130.81, 98.0]
    chords = [
        [220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66],
        [174.61, 220.0, 261.63],
        [220.0, 261.63, 329.63],
    ]
    with wave.open(path, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for i in range(n):
            t = i / SR
            env_m = min(1.0, t / 0.04) * min(1.0, (DUR - t) / 1.2)
            beat_idx = int(t / BEAT)
            bt = t % BEAT
            bar_idx = beat_idx // 4

            # Strong opening hit (0.0s) & scene accent hits
            hit = 0.0
            for ht in hit_times:
                dt = t - ht
                if 0.0 <= dt <= 0.55:
                    amp = 0.34 if ht == 0.0 else 0.22
                    hf = 58.0 + 135.0 * math.exp(-dt * 24.0)
                    hit += math.exp(-dt * 7.5) * math.sin(2.0 * math.pi * hf * dt) * amp

            # Clean rhythmic kick & subtle percussion
            kick = math.exp(-bt * 12.0) * math.sin(2.0 * math.pi * (55.0 + 80.0 * math.exp(-bt * 26.0)) * bt) * 0.17
            hat = rng.uniform(-1.0, 1.0) * math.exp(-bt * 85.0) * (0.05 if beat_idx % 2 == 1 else 0.025)

            bf = bass_seq[beat_idx % len(bass_seq)]
            bass = math.exp(-bt * 5.2) * math.sin(2.0 * math.pi * bf * t) * 0.11

            ch = chords[bar_idx % len(chords)]
            stab = 0.0
            if bt < 0.24:
                se = math.exp(-bt * 11.0) * 0.045
                for f in ch:
                    stab += math.sin(2.0 * math.pi * f * t) * se

            val = (hit + kick + hat + bass + stab) * env_m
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
            ratio = min(1.26, d / max_dur)
            run(["ffmpeg", "-y", "-i", raw_mp3, "-filter:a", f"atempo={ratio:.3f}", "-ar", str(SR), "-ac", "2", adj_wav])
        else:
            run(["ffmpeg", "-y", "-i", raw_mp3, "-ar", str(SR), "-ac", "2", adj_wav])
        placed.append((start, adj_wav))
        print(f"V3 SB SEG {idx+1}: start={start:.2f}s raw={d:.2f}s")
    return placed

def mix_all(placed):
    inputs = ["-i", BED_WAV]
    parts = []
    labels = []
    for i, (start, wav_path) in enumerate(placed):
        inputs.extend(["-i", wav_path])
        ms = int(start * 1000)
        lbl = f"v{i}"
        parts.append(f"[{i+1}:a]adelay={ms}|{ms},volume=1.24[{lbl}]")
        labels.append(f"[{lbl}]")
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0[vo_raw]")
    parts.append(
        "[vo_raw]highpass=f=80,"
        "equalizer=f=190:t=q:w=1.2:g=2.2,"
        "equalizer=f=3200:t=q:w=1.3:g=2.3,"
        "highshelf=f=9000:g=1.4,"
        "acompressor=threshold=-18dB:ratio=3.0:attack=12:release=150:makeup=2dB,"
        "asplit=2[vo_sc][vo_mix]"
    )
    parts.append("[0:a][vo_sc]sidechaincompress=threshold=0.032:ratio=4.6:attack=30:release=300[bed_duck]")
    parts.append("[bed_duck][vo_mix]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=8[out]")
    run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", str(DUR),
        "-ar", str(SR), "-b:a", "192k", FINAL_MP3,
    ])
    print("WROTE:", FINAL_MP3)

async def main():
    build_storyboard_score(BED_WAV)
    placed = await synth_all()
    mix_all(placed)

if __name__ == "__main__":
    asyncio.run(main())
