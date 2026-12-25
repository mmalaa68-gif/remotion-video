import asyncio, json, math, os, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
SR = 44100
DUR = 80.0
OUT_DIR = "public/math-unit7"
TMP_DIR = "tmp_math_u7_vo"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "bed.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

SEGMENTS = [
    (0.4, 5.2, "الرياضيات للصف الثاني متوسط. الوحدة السابعة: الأشكال ثلاثية الأبعاد، المجسمات."),
    (6.3, 9.2, "المجسم هو كل ما يشغل حيزاً من الفراغ، وله طول وعرض وعمق أو ارتفاع، مثل المكعب ومتوازي المستطيلات والأسطوانة والمخروط والهرم والكرة."),
    (16.3, 11.2, "متوازي المستطيلات له ثمانية رؤوس واثنا عشر حرفاً وستة أوجه مستطيلة. في مثال الكتاب: طوله خمسة، وعرضه ثلاثة، وارتفاعه تسعة، فتكون مساحته الجانبية مائة وأربعة وأربعين سنتيمتراً مربعاً."),
    (28.3, 14.0, "المكعب هو متوازي مستطيلات أبعاده الثلاثة متساوية. مساحته الجانبية أربعة في مساحة الوجه، والكلية ستة في مساحة الوجه. فإذا كان ضلعه خمسة سنتيمترات، فمساحته الكلية مائة وخمسون سنتيمتراً مربعاً."),
    (43.3, 12.2, "في الأسطوانة، المساحة الجانبية تساوي اثنين في ط في نصف القطر في الارتفاع. وفي مثال الكتاب بنصف قطر سبعة وارتفاع عشرة، تكون الجانبية أربعمائة وأربعين، والكلية سبعمائة وثمانية وأربعين سنتيمتراً مربعاً."),
    (56.3, 13.0, "المساحة الكلية للمخروط تساوي جانبيته زائد مساحة قاعدته. أما الهرم الرباعي، فمساحته الجانبية تساوي اثنين في طول ضلع القاعدة في الارتفاع الجانبي."),
    (70.3, 9.2, "تذكّر القوانين الثلاثة: كلية المكعب مائة وخمسون في مثالنا، وجانبية الأسطوانة أربعمائة وأربعون، وجانبية الهرم الرباعي اثنان في الضلع في الارتفاع الجانبي."),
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
        await edge_tts.Communicate(text, VOICE, rate="-2%", pitch="-1Hz").save(raw_mp3)
        d = ffprobe_dur(raw_mp3)
        af = f"atempo={min(1.32, d / max_dur):.4f}" if d > max_dur else "anull"
        print(f"Seg {i}: {d:.2f}s (max {max_dur:.2f}s) -> {af}")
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
            pad = 0.08 * math.sin(2 * math.pi * 130.81 * t) + 0.05 * math.sin(2 * math.pi * 196.0 * t)
            pulse = 0.03 * math.sin(2 * math.pi * 261.63 * t) * (0.5 + 0.5 * math.sin(2 * math.pi * 0.25 * t))
            env = min(1.0, t / 1.5) * min(1.0, (DUR - t) / 2.0)
            s = int(max(-0.9, min(0.9, (pad + pulse) * env)) * 32767)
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
    parts.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0,volume=1.35[vo_raw]")
    parts.append("[vo_raw]asplit=2[vo_sc][vo_out]")
    parts.append("[0:a][vo_sc]sidechaincompress=threshold=0.03:ratio=5:attack=120:release=450:makeup=1[bed_duck]")
    parts.append("[bed_duck][vo_out]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[out]")
    subprocess.run([
        "ffmpeg", "-y", *inputs, "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", str(DUR), "-codec:a", "libmp3lame", "-qscale:a", "3", FINAL_MP3
    ], check=True)
    print("Ready:", FINAL_MP3)

if __name__ == "__main__":
    build_bed()
    mix_master(asyncio.run(synth_all()))
