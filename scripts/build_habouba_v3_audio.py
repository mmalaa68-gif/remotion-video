import asyncio, math, os, random, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "+12%"
PITCH = "+2Hz"
SR = 44100
DUR = 22.0
BPM = 118.0
BEAT = 60.0 / BPM
OUT_DIR = "public/habouba-v3"
TMP_DIR = "tmp_habouba_v3_audio"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "groove_v3.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

SEGMENTS = [
    (0.35, 3.0, "صباحك ما بيكتمل… إلا بمزاج صح!"),
    (4.0, 3.4, "بن حبوبة… تحميصة بتفرق من أول رشفة!"),
    (8.6, 3.6, "طعم ثابت، ريحة بتفرح البيت، وكيف على أصوله."),
    (13.6, 3.4, "محمصة بن حبوبة… مزاجك اليومي جاهز!"),
    (17.8, 3.4, "شمبات، شرق محطة وقود ماثيو. اتصل واطلب الآن!"),
]

def run(cmd):
    subprocess.run(cmd, check=True)

def build_upbeat_groove(path):
    rng = random.Random(108)
    n = int(SR * DUR)
    bass_notes = [110.0, 110.0, 130.81, 146.83, 164.81, 146.83, 130.81, 98.0]
    chord_notes = [
        (220.0, 261.63, 329.63), # Am
        (174.61, 220.0, 261.63), # F
        (196.0, 246.94, 293.66), # G
        (220.0, 261.63, 329.63), # Am
    ]
    with wave.open(path, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for i in range(n):
            t = i / SR
            env_m = min(1.0, t / 0.25) * min(1.0, (DUR - t) / 0.9)
            beat_idx = int(t / BEAT)
            bt = t % BEAT
            bar_idx = beat_idx // 4
            half_bt = t % (BEAT / 2.0)

            # Punchy modern commercial kick on every beat
            kick_f = 52.0 + 110.0 * math.exp(-bt * 28.0)
            kick = math.exp(-bt * 11.5) * math.sin(2.0 * math.pi * kick_f * bt) * 0.26

            # Crisp off-beat shaker / hi-hat
            hat = 0.0
            if (beat_idx % 2 == 1 and bt < 0.055) or (half_bt < 0.03 and bt > BEAT * 0.45):
                dt_h = bt if (beat_idx % 2 == 1 and bt < 0.055) else half_bt
                hat = rng.uniform(-1.0, 1.0) * math.exp(-dt_h * 90.0) * 0.07

            # Bright snappy clap on beats 2 & 4
            clap = 0.0
            if beat_idx % 2 == 1 and bt < 0.09:
                clap = rng.uniform(-1.0, 1.0) * math.exp(-bt * 38.0) * 0.09

            # Bouncy warm bassline
            bf = bass_notes[beat_idx % len(bass_notes)]
            bass = math.exp(-bt * 4.8) * math.sin(2.0 * math.pi * bf * t) * 0.14

            # Bright upbeat plucked synth chord stab
            ch = chord_notes[bar_idx % len(chord_notes)]
            stab = 0.0
            if bt < 0.28:
                s_env = math.exp(-bt * 10.5) * 0.055
                for f in ch:
                    stab += math.sin(2.0 * math.pi * f * t) * s_env

            # Energetic pop rise into final contact card (17.2–17.7s)
            pop = 0.0
            if 17.2 <= t <= 17.7:
                u = (t - 17.2) / 0.5
                pop = (u * u) * 0.08 * math.sin(2.0 * math.pi * (240.0 + u * 480.0) * t)

            val = (kick + hat + clap + bass + stab + pop) * env_m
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
            ratio = min(1.28, d / max_dur)
            run(["ffmpeg", "-y", "-i", raw_mp3, "-filter:a", f"atempo={ratio:.3f}", "-ar", str(SR), "-ac", "2", adj_wav])
        else:
            run(["ffmpeg", "-y", "-i", raw_mp3, "-ar", str(SR), "-ac", "2", adj_wav])
        placed.append((start, adj_wav))
        print(f"HABOUBA V3 SEG {idx+1}: start={start:.2f}s raw={d:.2f}s")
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
        "[vo_raw]highpass=f=85,"
        "equalizer=f=220:t=q:w=1.2:g=1.8,"
        "equalizer=f=3400:t=q:w=1.3:g=2.4,"
        "highshelf=f=9000:g=1.5,"
        "acompressor=threshold=-18dB:ratio=3.2:attack=10:release=140:makeup=2dB,"
        "asplit=2[vo_sc][vo_mix]"
    )
    parts.append("[0:a][vo_sc]sidechaincompress=threshold=0.035:ratio=4.5:attack=25:release=260[bed_duck]")
    parts.append("[bed_duck][vo_mix]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=8[out]")
    run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", str(DUR),
        "-ar", str(SR), "-b:a", "192k", FINAL_MP3,
    ])
    print("WROTE:", FINAL_MP3)

async def main():
    build_upbeat_groove(BED_WAV)
    placed = await synth_all()
    mix_all(placed)

if __name__ == "__main__":
    asyncio.run(main())
