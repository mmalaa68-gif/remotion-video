import asyncio, math, os, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "-6%"
PITCH = "-3Hz"
SR = 44100
DUR = 90.0
OUT_DIR = "public/dal-closer"
TMP_DIR = "tmp_dal_closer_vo"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "bed.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

# Approved 7-scene human-centered script (90.0s exact), diacritized for crisp MSA articulation.
# Grounded facts only: 1951 (group origin), 1966 (SUTRAC), no unverified 2026 stats, no KICS active claim.
SEGMENTS = [
    (0.8, 13.0, "كُلُّ صَبَاحٍ فِي السُّودَانِ… يَبْدَأُ مِنْ تَفَاصِيلَ صَغِيرَةٍ قَدْ لَا نَلْتَفِتُ إِلَيْهَا. ضَوْءُ الفَجْرِ عَلَى النِّيلِ، رَغِيفٌ دَافِئٌ عَلَى المَائِدَةِ، وَبِدَايَةُ يَوْمٍ جَدِيدٍ نَتَقَاسَمُهُ مَعَ مَنْ نُحِبُّ."),
    (15.6, 13.2, "فِي مَوَائِدِنَا نَتَشَارَكُ أَكْثَرَ مِنْ مُجَرَّدِ طَعَامٍ. دَقِيقُ سِيقَا وَزَادْنَا، حَلِيبُ كَابُو، وَمَاءُ صَافِيَة النَّقِيِّ… أَسْمَاءٌ رَافَقَتْ بُيُوتاً كَثِيرَةً، وَصَارَتْ جُزْءاً مِنْ إِيقَاعِ اليَوْمِ."),
    (30.6, 11.4, "وَقَبْلَ أَنْ تَصِلَ اللُّقْمَةُ إِلَى المَائِدَةِ، تَبْدَأُ الرِّحْلَةُ مِنَ الأَرْضِ. سَوَاعِدُ المُزَارِعِينَ وَتُرْبَةُ السُّودَانِ المِعْطَاءُ… حَيْثُ يُصْنَعُ الأَثَرُ الحَقِيقِيُّ."),
    (43.6, 12.2, "وَتَمْضِي العَجَلَةُ بِعُقُولٍ وَسَوَاعِدَ تَبْنِي وَتَصُونُ. مُنْذُ تَأْسِيسِ سُوتْرَاك عَامَ أَلْفٍ وَتِسْعِمِائَةٍ وَسِتَّةٍ وَسِتِّينَ، وَعَبْرَ دَال مَوتُورْز… قُوَّةٌ هَنْدَسِيَّةٌ وَحَرَكَةٌ لَا تَتَوَقَّفُ."),
    (57.6, 11.2, "وَلِأَنَّ الإِنْسَانَ هُوَ القِيمَةُ الأَسْمَى… تَأْتِي دَال الطِّبِّيَّةُ لِتُقَرِّبَ الرِّعَايَةَ الدَّوَائِيَّةَ مِمَّنْ يَحْتَاجُهَا، بِمَسْؤُولِيَّةٍ تَضَعُ الصِّحَّةَ وَالثِّقَةَ أَوَّلاً."),
    (70.6, 10.2, "غِذَاءٌ، وَأَرْضٌ، وَهَنْدَسَةٌ، وَرِعَايَةٌ… خُيُوطٌ مُتَّصِلَةٌ تَمْتَدُّ مُنْذُ عَامِ أَلْفٍ وَتِسْعِمِائَةٍ وَإِحْدَى وَخَمْسِينَ، فِي نَسِيجِ حَيَاتِنَا اليَوْمِيَّةِ."),
    (82.4, 6.2, "مَجْمُوعَةُ دَال… أَقْرَبُ مِمَّا تَتَخَيَّلُ."),
]

def run(cmd):
    subprocess.run(cmd, check=True)

def build_score_and_sfx(path):
    n = int(SR * DUR)
    # Warm cinematic progression: Dm -> F -> G -> A -> Dm(add9) -> Bb -> D major resolution
    chords = [
        (0.0, 15.0, [146.83, 220.00, 293.66], 0.14),
        (15.0, 30.0, [174.61, 220.00, 261.63], 0.16),
        (30.0, 43.0, [196.00, 246.94, 293.66], 0.18),
        (43.0, 57.0, [220.00, 261.63, 329.63], 0.20),
        (57.0, 70.0, [174.61, 261.63, 349.23], 0.17),
        (70.0, 82.0, [233.08, 293.66, 349.23, 440.00], 0.23),
        (82.0, 90.0, [146.83, 220.00, 293.66, 369.99, 440.00], 0.26),
    ]
    cuts = [15.0, 30.0, 43.0, 57.0, 70.0, 82.0]
    with wave.open(path, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for i in range(n):
            t = i / SR
            env_m = min(1.0, t / 2.0) * min(1.0, (DUR - t) / 2.8)
            lv = rv = 0.0
            for t0, t1, freqs, gain in chords:
                if t0 - 1.4 <= t <= t1 + 1.4:
                    w = 1.0
                    if t < t0 + 1.4:
                        w = max(0.0, (t - (t0 - 1.4)) / 2.8)
                    elif t > t1 - 1.4:
                        w = max(0.0, ((t1 + 1.4) - t) / 2.8)
                    shimmer = 0.88 + 0.12 * math.sin(2.0 * math.pi * 0.24 * t)
                    for idx, f in enumerate(freqs):
                        det = 0.22 if idx % 2 == 0 else -0.22
                        lv += math.sin(2.0 * math.pi * (f + det) * t) * (gain / len(freqs)) * w * shimmer
                        rv += math.sin(2.0 * math.pi * (f - det) * t) * (gain / len(freqs)) * w * shimmer
            # Gentle cinematic heartbeat pulse during Engineering & Ecosystem acts
            if 43.0 <= t <= 82.0:
                beat = t % 1.0
                pulse = math.exp(-beat * 10.0) * math.sin(2.0 * math.pi * 55.0 * beat) * 0.13
                lv += pulse
                rv += pulse
            # Subtle soft whoosh/impact SFX on each scene cut
            for c in cuts:
                dt = t - c
                if -0.35 <= dt <= 0.65:
                    if dt < 0:
                        sfx = ((dt + 0.35) / 0.35) ** 2 * 0.06 * math.sin(2.0 * math.pi * (120.0 + (dt + 0.35) * 260.0) * t)
                    else:
                        sfx = math.exp(-dt * 6.5) * 0.10 * math.sin(2.0 * math.pi * 92.0 * dt)
                    lv += sfx
                    rv += sfx
            # Warm crystalline signature chime at 82.0s
            if t >= 82.0:
                dt = t - 82.0
                chime = math.exp(-dt * 1.15) * (
                    0.16 * math.sin(2.0 * math.pi * 587.33 * dt)
                    + 0.10 * math.sin(2.0 * math.pi * 880.00 * dt)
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
            ratio = min(1.28, d / max_dur)
            run(["ffmpeg", "-y", "-i", raw_mp3, "-filter:a", f"atempo={ratio:.3f}", "-ar", str(SR), "-ac", "2", adj_wav])
        else:
            run(["ffmpeg", "-y", "-i", raw_mp3, "-ar", str(SR), "-ac", "2", adj_wav])
        placed.append((start, adj_wav))
        print(f"SEG {idx+1}: start={start:.1f}s raw={d:.2f}s max={max_dur:.1f}s")
    return placed

def mix_all(placed):
    inputs = ["-i", BED_WAV]
    parts = []
    labels = []
    for i, (start, wav_path) in enumerate(placed):
        inputs.extend(["-i", wav_path])
        ms = int(start * 1000)
        lbl = f"v{i}"
        parts.append(f"[{i+1}:a]adelay={ms}|{ms},volume=1.18[{lbl}]")
        labels.append(f"[{lbl}]")
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0[vo_raw]")
    # Broadcast vocal EQ + soft compression
    parts.append(
        "[vo_raw]highpass=f=75,"
        "equalizer=f=180:t=q:w=1.2:g=2.5,"
        "equalizer=f=3200:t=q:w=1.4:g=2.0,"
        "highshelf=f=9000:g=1.2,"
        "acompressor=threshold=-20dB:ratio=2.8:attack=15:release=180:makeup=2dB,"
        "asplit=2[vo_sc][vo_mix]"
    )
    parts.append("[0:a][vo_sc]sidechaincompress=threshold=0.032:ratio=5:attack=50:release=420[bed_duck]")
    parts.append("[bed_duck][vo_mix]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[out]")
    run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", str(DUR),
        "-ar", str(SR), "-b:a", "192k", FINAL_MP3,
    ])
    print("WROTE:", FINAL_MP3)

async def main():
    build_score_and_sfx(BED_WAV)
    placed = await synth_all()
    mix_all(placed)

if __name__ == "__main__":
    asyncio.run(main())
