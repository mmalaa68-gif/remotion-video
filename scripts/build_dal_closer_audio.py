import asyncio, math, os, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "-6%"
PITCH = "-3Hz"
SR = 44100
DUR = 105.0
OUT_DIR = "public/dal-closer"
TMP_DIR = "tmp_dal_closer_vo"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "bed.wav")
VO_WAV = os.path.join(TMP_DIR, "vo_master.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

SEGMENTS = [
    (0.8, 13.6, "كل صباح في السودان... يبدأ من تفاصيل صغيرة لا نلتفت إليها. رغيف دافئ على المائدة، كوب حليب طازج، وبداية يوم جديد يحمل الأمل... لكن خلف هذه التفاصيل البسيطة، تمتد شبكة واسعة أقرب إلى حياتنا مما نتخيل."),
    (15.6, 14.8, "من الدقيق الذي يملأ المخابز، إلى الألبان التي تصل البيوت... هنا تلتقي علامات مثل سيقا وزادنا وكابو. وفي عامي ألفين وخمسة وعشرين وألفين وستة وعشرين، توسعت طاقة مجمع سيقا في بورتسودان إلى ألفي طن يومياً، وعادت خطوط الإنتاج في بحري لتواصل النبض رغم التحديات."),
    (31.6, 14.8, "وقبل أن تصل اللقمة إلى المائدة، تبدأ الرحلة من الأرض. في دوائر الري التي تصنع الحياة وسط الصحراء، وفي مبادرات أبو حمد بولاية نهر النيل: خمسة آلاف شجرة، تأهيل ألف شاب وشابة، وبذور تقاوم المناخ... لنزرع الغد، لا اليوم فقط."),
    (47.6, 14.8, "وكل موسم يحتاج إلى قوة تحميه وتبنيه. من صيانة المعدات الثقيلة وقطع الغيار عبر سوتراك، إلى خدمات السيارات في بورتسودان... كفاءات سودانية تحافظ على حركة الإنتاج بين الخرطوم والساحل، كي لا تتوقف العجلة."),
    (63.6, 14.8, "ولأن الإنسان هو قلب المنظومة... تمتد دال ميديكال اليوم بالرعاية الدوائية إلى خمس ولايات سودانية. إلى جانب إرث تعليمي بدأ مع مدرسة الخرطوم العالمية، ومسيرة تحديث مالي وحوكمة تستعد للمستقبل."),
    (79.6, 12.8, "غذاء... زراعة... هندسة... حركة... ورعاية. خمسة قطاعات، تبدو منفصلة في الظاهر، لكنها تنسج معاً حكاية واحدة بدأت منذ عام ألف وتسعمائة وإحدى وخمسين... وأصبحت جزءاً من نسيج السودان."),
    (93.8, 9.2, "مجموعة دال... أقرب مما تتخيل."),
]

def run(cmd):
    subprocess.run(cmd, check=True)

def build_cinematic_score(path):
    n = int(SR * DUR)
    # Ascending harmonic chords: D -> F -> G -> A -> Dm -> Bb -> D major resolution
    chords = [
        (0.0, 15.0, [146.83, 220.00, 293.66], 0.14),
        (15.0, 31.0, [174.61, 220.00, 261.63], 0.17),
        (31.0, 47.0, [196.00, 246.94, 293.66], 0.19),
        (47.0, 63.0, [220.00, 261.63, 329.63], 0.22),
        (63.0, 79.0, [174.61, 261.63, 349.23], 0.20),
        (79.0, 93.0, [233.08, 293.66, 349.23, 440.00], 0.25),
        (93.0, 105.0, [146.83, 220.00, 293.66, 369.99, 440.00], 0.28),
    ]
    with wave.open(path, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for i in range(n):
            t = i / SR
            env_master = min(1.0, t / 2.2) * min(1.0, (DUR - t) / 3.5)
            l_val = 0.0
            r_val = 0.0
            for t0, t1, freqs, gain in chords:
                if t0 - 1.5 <= t <= t1 + 1.5:
                    w = 1.0
                    if t < t0 + 1.5:
                        w = max(0.0, (t - (t0 - 1.5)) / 3.0)
                    elif t > t1 - 1.5:
                        w = max(0.0, ((t1 + 1.5) - t) / 3.0)
                    shimmer = 0.88 + 0.12 * math.sin(2.0 * math.pi * 0.28 * t)
                    for idx, f in enumerate(freqs):
                        det = 0.25 if idx % 2 == 0 else -0.25
                        s_l = math.sin(2.0 * math.pi * (f + det) * t)
                        s_r = math.sin(2.0 * math.pi * (f - det) * t)
                        l_val += s_l * (gain / len(freqs)) * w * shimmer
                        r_val += s_r * (gain / len(freqs)) * w * shimmer
            # Gentle cinematic pulse between 47s and 93s
            if 47.0 <= t <= 93.0:
                beat = t % 1.0
                pulse = math.exp(-beat * 9.0) * math.sin(2.0 * math.pi * 55.0 * beat) * 0.14
                l_val += pulse
                r_val += pulse
            # Subtle finale bell shimmer at 93.0s
            if t >= 93.0:
                dt = t - 93.0
                chime = math.exp(-dt * 1.1) * (
                    0.18 * math.sin(2.0 * math.pi * 587.33 * dt)
                    + 0.12 * math.sin(2.0 * math.pi * 880.00 * dt)
                )
                l_val += chime
                r_val += chime
            l_i = max(-32767, min(32767, int(l_val * env_master * 32767)))
            r_i = max(-32767, min(32767, int(r_val * env_master * 32767)))
            buf.extend(struct.pack("<hh", l_i, r_i))
        wf.writeframes(buf)

def probe_dur(p):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", p],
        text=True,
    ).strip()
    return float(out)

async def synth_all():
    placed = []
    for idx, (start, max_dur, text) in enumerate(SEGMENTS):
        raw_mp3 = os.path.join(TMP_DIR, f"seg_{idx}.mp3")
        adj_wav = os.path.join(TMP_DIR, f"seg_{idx}.wav")
        comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
        await comm.save(raw_mp3)
        d = probe_dur(raw_mp3)
        if d > max_dur:
            ratio = min(1.30, d / max_dur)
            run(["ffmpeg", "-y", "-i", raw_mp3, "-filter:a", f"atempo={ratio:.3f}", "-ar", str(SR), "-ac", "2", adj_wav])
        else:
            run(["ffmpeg", "-y", "-i", raw_mp3, "-ar", str(SR), "-ac", "2", adj_wav])
        placed.append((start, adj_wav))
        print(f"SEG {idx}: start={start}s raw={d:.2f}s max={max_dur}s")
    return placed

def mix_all(placed):
    inputs = ["-i", BED_WAV]
    filter_parts = []
    vo_labels = []
    for i, (start, wav_path) in enumerate(placed):
        inputs.extend(["-i", wav_path])
        ms = int(start * 1000)
        lbl = f"v{i}"
        filter_parts.append(f"[{i+1}:a]adelay={ms}|{ms},volume=1.18[{lbl}]")
        vo_labels.append(f"[{lbl}]")
    filter_parts.append(f"{''.join(vo_labels)}amix=inputs={len(vo_labels)}:normalize=0[vo]")
    filter_parts.append("[vo]asplit=2[vo_sc][vo_mix]")
    filter_parts.append("[0:a][vo_sc]sidechaincompress=threshold=0.04:ratio=4.5:attack=60:release=420[bed_duck]")
    filter_parts.append("[bed_duck][vo_mix]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
    run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[out]", "-t", str(DUR),
        "-ar", str(SR), "-b:a", "192k", FINAL_MP3,
    ])
    print("WROTE:", FINAL_MP3)

async def main():
    build_cinematic_score(BED_WAV)
    placed = await synth_all()
    mix_all(placed)

if __name__ == "__main__":
    asyncio.run(main())
