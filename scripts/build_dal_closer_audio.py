import asyncio, math, os, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "-8%"
PITCH = "-3Hz"
SR = 44100
DUR = 90.0
OUT_DIR = "public/dal-closer"
TMP_DIR = "tmp_dal_closer_v2"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "bed_v2.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

# Poetic, restrained documentary pacing with real breathing room between beats (90.0s exact).
SEGMENTS = [
    (2.2, 11.2, "قَبْلَ أَنْ يَستَيقِظَ الصَّخَبُ… يَبْدَأُ يَومٌ سُودَانِيٌّ آخَرُ. ضَوْءٌ هَادِئٌ عَلَى النِّيلِ… وَلَحظَةٌ صَادِقَةٌ حَولَ مَائِدَةٍ دَافِئَةٍ."),
    (16.2, 12.2, "فِي الخُبزِ الَّذِي نَتَقَاسَمُهُ… وَفِي تَفَاصِيلِ البَيتِ اليَومِيَّةِ… أَسْمَاءٌ مَأْلُوفَةٌ صَارَتْ جُزْءاً مِنَ الحَيَاةِ: سِيقَا، زَادْنَا، كَابُو، وَصَافِيَة."),
    (31.2, 10.6, "لَكِنَّ الحِكَايَةَ أَعْمَقُ مِمَّا نَرَى… تَبْدَأُ مِنَ الأَرْضِ، وَمِنْ يَدٍ تَزْرَعُ الأَمَلَ كُلَّ مَوْسِمٍ."),
    (44.2, 11.4, "تَمْضِي بِعُقُولٍ تَبْنِي وَتَصُونُ. سُوتْرَاك مُنْذُ عَامِ أَلْفٍ وَتِسْعِمِائَةٍ وَسِتَّةٍ وَسِتِّينَ… وَحَرَكَةٌ تَحْمِلُ النَّاسَ وَالمُسْتَقْبَلَ مَعَ دَال مَوتُورْز."),
    (58.4, 9.8, "وَعِنْدَمَا يَتَعَلَّقُ الأَمْرُ بِالإِنْسَانِ… تَضَعُ دَال الطِّبِّيَّةُ الصِّحَّةَ وَالثِّقَةَ فِي قَلْبِ كُلِّ خُطْوَةٍ."),
    (71.4, 9.2, "مُنْذُ عَامِ أَلْفٍ وَتِسْعِمِائَةٍ وَإِحْدَى وَخَمْسِينَ… خُيُوطٌ كَثِيرَةٌ تَنْسِجُ حَيَاةً وَاحِدَةً."),
    (82.4, 5.8, "مَجْمُوعَةُ دَال… أَقْرَبُ مِمَّا تَتَخَيَّلُ."),
]

def run(cmd):
    subprocess.run(cmd, check=True)

def build_cinema_score(path):
    n = int(SR * DUR)
    chords = [
        (0.0, 15.0, [73.42, 146.83, 220.00], 0.16),          # warm low dawn drone (D)
        (15.0, 30.0, [87.31, 174.61, 220.00, 261.63], 0.18), # intimate F major
        (30.0, 43.0, [98.00, 196.00, 246.94, 293.66], 0.20), # earthy G open
        (43.0, 57.0, [110.00, 164.81, 220.00, 329.63], 0.23),# driving A power
        (57.0, 70.0, [87.31, 174.61, 261.63, 349.23], 0.19), # human serene Fmaj9
        (70.0, 82.0, [116.54, 174.61, 233.08, 349.23, 440.0], 0.26), # swelling montage Bb
        (82.0, 90.0, [73.42, 146.83, 220.00, 293.66, 369.99], 0.28), # luminous D major resolve
    ]
    swells = [15.0, 30.0, 43.0, 57.0, 70.0, 81.8]
    with wave.open(path, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for i in range(n):
            t = i / SR
            env_m = min(1.0, t / 2.8) * min(1.0, (DUR - t) / 3.0)
            lv = rv = 0.0
            for t0, t1, freqs, gain in chords:
                if t0 - 1.8 <= t <= t1 + 1.8:
                    w = 1.0
                    if t < t0 + 1.8:
                        w = max(0.0, (t - (t0 - 1.8)) / 3.6)
                    elif t > t1 - 1.8:
                        w = max(0.0, ((t1 + 1.8) - t) / 3.6)
                    breath = 0.86 + 0.14 * math.sin(2.0 * math.pi * 0.19 * t)
                    for idx, f in enumerate(freqs):
                        det = 0.18 if idx % 2 == 0 else -0.18
                        lv += math.sin(2.0 * math.pi * (f + det) * t) * (gain / len(freqs)) * w * breath
                        rv += math.sin(2.0 * math.pi * (f - det) * t) * (gain / len(freqs)) * w * breath
            # Subtle warm cinematic sub-pulse during engineering & memory montage
            if 43.0 <= t <= 81.2:
                beat = t % (0.8 if t >= 70.0 else 1.2)
                amp = 0.16 if t >= 70.0 else 0.11
                pulse = math.exp(-beat * 9.5) * math.sin(2.0 * math.pi * 52.0 * beat) * amp
                lv += pulse
                rv += pulse
            # Airy riser + soft bass bloom at key chapter turns
            for s in swells:
                dt = t - s
                if -0.45 <= dt <= 0.7:
                    if dt < 0:
                        u = (dt + 0.45) / 0.45
                        riser = (u * u) * 0.055 * math.sin(2.0 * math.pi * (140.0 + u * 280.0) * t)
                        lv += riser
                        rv += riser
                    else:
                        bloom = math.exp(-dt * 5.2) * 0.12 * math.sin(2.0 * math.pi * 78.0 * dt)
                        lv += bloom
                        rv += bloom
            # Warm crystal resolution chime on ivory logo reveal
            if t >= 81.8:
                dt = t - 81.8
                chime = math.exp(-dt * 0.95) * (
                    0.15 * math.sin(2.0 * math.pi * 587.33 * dt)
                    + 0.09 * math.sin(2.0 * math.pi * 880.00 * dt)
                    + 0.06 * math.sin(2.0 * math.pi * 1174.66 * dt)
                )
                lv += chime
                rv += chime
            li = max(-32767, min(32767, int(lv * env_m * 32767)))
            ri = max(-32767, min(32767, int(rv * env_m * 32767)))
            buf.extend(struct.pack("<hh", li, ri))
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
        print(f"V2 SEG {idx+1}: start={start:.1f}s raw={d:.2f}s max={max_dur:.1f}s")
    return placed

def mix_all(placed):
    inputs = ["-i", BED_WAV]
    parts = []
    labels = []
    for i, (start, wav_path) in enumerate(placed):
        inputs.extend(["-i", wav_path])
        ms = int(start * 1000)
        lbl = f"v{i}"
        parts.append(f"[{i+1}:a]adelay={ms}|{ms},volume=1.2[{lbl}]")
        labels.append(f"[{lbl}]")
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0[vo_raw]")
    parts.append(
        "[vo_raw]highpass=f=75,"
        "equalizer=f=175:t=q:w=1.2:g=2.8,"
        "equalizer=f=3100:t=q:w=1.4:g=2.1,"
        "highshelf=f=9000:g=1.4,"
        "acompressor=threshold=-20dB:ratio=2.8:attack=15:release=180:makeup=2dB,"
        "asplit=2[vo_sc][vo_mix]"
    )
    parts.append("[0:a][vo_sc]sidechaincompress=threshold=0.028:ratio=5.2:attack=50:release=450[bed_duck]")
    parts.append("[bed_duck][vo_mix]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[out]")
    run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", str(DUR),
        "-ar", str(SR), "-b:a", "192k", FINAL_MP3,
    ])
    print("WROTE V2:", FINAL_MP3)

async def main():
    build_cinema_score(BED_WAV)
    placed = await synth_all()
    mix_all(placed)

if __name__ == "__main__":
    asyncio.run(main())
