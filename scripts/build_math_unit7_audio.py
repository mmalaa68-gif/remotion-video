import asyncio, json, math, os, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "-12%"
PITCH = "-1Hz"
SR = 44100
DUR = 210.0
OUT_DIR = "public/math-unit7"
TMP_DIR = "tmp_math_u7_vo"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "bed.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

# Exact timings matching the 14 slides (seconds) — generous breathing pauses at end of each slide!
SEGMENTS = [
    (0.8, 8.2, "أهلاً بكم يا أبطال الثاني متوسط. اليوم نشرح الوحدة السابعة: الأشكال ثلاثية الأبعاد، أو المجسمات، بهدوء وخطوة بخطوة حتى نفهم كل قانون دون حفظ."),
    (10.8, 12.2, "تأملوا الفرق بين الورقة وبين الصندوق. الأشكال المستوية مثل المثلث والمربع لها طول وعرض فقط. أما المجسم فهو كل ما يشغل حيزاً من الفراغ، وله طول وعرض وعمق أو ارتفاع."),
    (24.8, 12.2, "حولنا في البيت مجسمات كثيرة، مثل علبة الكبريت، وحافظة المياه، والكرة، ومكعب الألعاب. وفي هذا الدرس سنتعرف على المجسمات الهندسية السبعة في الكتاب."),
    (38.8, 14.2, "لنبدأ بمتوازي المستطيلات. انظر إلى هذا المجسم وهو يدور. عنده ثمانية رؤوس في الزوايا، واثنا عشر حرفاً، وستة أوجه مستطيلة: قاعدتان، وأربعة أوجه جانبية."),
    (54.8, 16.2, "لنجرب مثال الكتاب بهدوء. طوله خمسة، وعرضه ثلاثة، وارتفاعه تسعة. أولاً نجد محيط القاعدة: اثنين في خمسة زائد ثلاثة يساوي ستة عشر. نضرب في تسعة فنحصل على مائة وأربعة وأربعين. ثم نضيف القاعدتين لتصبح الكلية مائة وأربعة وسبعين."),
    (72.8, 12.2, "الآن نسأل: متى يتحول متوازي المستطيلات إلى مكعب؟ الإجابة بسيطة: عندما تتساوى أبعاده الثلاثة. الطول يساوي العرض يساوي الارتفاع. لذا تصبح أوجهه الستة مربعات متطابقة."),
    (86.8, 14.2, "لذلك لا نحتاج أن نحفظ قوانين المكعب. مساحة الوجه المربع الواحد هي الضلع في الضلع. الجانبية لها أربعة أوجه، فنضرب في أربعة. والكلية لها ستة أوجه، فنضرب في ستة."),
    (102.8, 16.2, "مثال أول سهل: مكعب طول ضلعه خمسة سنتيمترات. نحسب أولاً مساحة وجه واحد: خمسة في خمسة تساوي خمسة وعشرين. للجانبية نضرب في أربعة فنحصل على مائة. وللكلية نضرب في ستة فنحصل على مائة وخمسين."),
    (120.8, 16.2, "مثال ثانٍ بالعكس: إذا أعطانا المساحة الجانبية مائة وستة وتسعين، ماذا نفعل؟ نقسم على أربعة فنحصل على تسعة وأربعين للوجه الواحد. ومنه يكون طول الضلع سبعة. ثم نضرب تسعة وأربعين في ستة، فتكون الكلية مائتين وأربعة وتسعين."),
    (138.8, 14.2, "الأسطوانة لها فكرة ذكية جداً. تخيّل أنك تقص غلافها الجانبي وتفرده على الطاولة. سيظهر لك مستطيل! عرضه هو ارتفاع الأسطوانة، وطوله هو محيط الدائرة. لذا نضرب المحيط في الارتفاع."),
    (154.8, 16.2, "في مثال الكتاب: نصف القطر سبعة والارتفاع عشرة. نختار ط اثنين وعشرين على سبعة ليسهل الاختصار. فتكون الجانبية أربعمائة وأربعين. ومساحة القاعدتين معاً ثلاثمائة وثمانية. وبجمعهما تكون الكلية سبعمائة وثمانية وأربعين."),
    (172.8, 12.2, "وأخيراً المجسمات ذات القمة. المخروط له قاعدة دائرية، فمساحته الكلية هي جانبيته زائد قاعدته. أما الهرم الرباعي فحوله أربعة مثلثات متطابقة، لذا جانبيته تساوي اثنين في طول الضلع في الارتفاع الجانبي."),
    (186.8, 12.2, "تذكّر القاعدة الذهبية لترتاح في الامتحان: المكعب ستة مربعات. متوازي المستطيلات والأسطوانة جانبيتهما محيط القاعدة في الارتفاع. والهرم الرباعي أربعة مثلثات متطابقة."),
    (200.8, 8.2, "خذ لحظة واختبر نفسك في الأسئلة الثلاثة أمامك. بالتوفيق في دراستكم!"),
]

def ffprobe_dur(path: str) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "json", path
    ], text=True)
    return float(json.loads(out)["format"]["duration"])

async def synth_all():
    paths = []
    for i, (start, max_dur, text) in enumerate(SEGMENTS):
        raw_mp3 = os.path.join(TMP_DIR, f"vo_{i}.mp3")
        fit_wav = os.path.join(TMP_DIR, f"vo_{i}_fit.wav")
        await edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH).save(raw_mp3)
        d = ffprobe_dur(raw_mp3)
        if d > max_dur:
            speed = min(1.12, d / max_dur)
            af = f"atempo={speed:.4f}"
            print(f"Seg {i}: {d:.2f}s > {max_dur:.2f}s -> gentle {af}")
        else:
            af = "anull"
            print(f"Seg {i}: {d:.2f}s (plenty of room in {max_dur:.2f}s)")
        subprocess.run(["ffmpeg", "-y", "-i", raw_mp3, "-af", af, "-ar", str(SR), "-ac", "2", fit_wav], check=True)
        paths.append((start, fit_wav))
    return paths

def build_bed():
    n = int(SR * DUR)
    with wave.open(BED_WAV, "w") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        buf = bytearray()
        for i in range(n):
            t = i / SR
            # Very soft warm background chord (never competes with teacher voice)
            pad = 0.045 * math.sin(2 * math.pi * 130.81 * t) + 0.025 * math.sin(2 * math.pi * 196.0 * t)
            pulse = 0.015 * math.sin(2 * math.pi * 261.63 * t) * (0.5 + 0.5 * math.sin(2 * math.pi * 0.2 * t))
            env = min(1.0, t / 2.0) * min(1.0, (DUR - t) / 2.5)
            s = int(max(-0.85, min(0.85, (pad + pulse) * env)) * 32767)
            buf += struct.pack("<hh", s, s)
        wf.writeframes(buf)

def mix_master(seg_paths):
    inputs = ["-i", BED_WAV]
    parts, labels = [], []
    for idx, (start, p) in enumerate(seg_paths, start=1):
        inputs += ["-i", p]
        ms = int(start * 1000)
        parts.append(f"[{idx}:a]adelay={ms}|{ms},apad=whole_dur={DUR}[v{idx}]")
        labels.append(f"[v{idx}]")
    parts.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0,volume=1.5[vo_raw]")
    parts.append("[vo_raw]asplit=2[vo_sc][vo_out]")
    parts.append("[0:a][vo_sc]sidechaincompress=threshold=0.02:ratio=6:attack=150:release=600:makeup=1[bed_duck]")
    parts.append("[bed_duck][vo_out]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=8[out]")
    subprocess.run([
        "ffmpeg", "-y", *inputs, "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", str(DUR), "-codec:a", "libmp3lame", "-qscale:a", "3", FINAL_MP3
    ], check=True)
    print("Ready:", FINAL_MP3)

if __name__ == "__main__":
    build_bed()
    mix_master(asyncio.run(synth_all()))
