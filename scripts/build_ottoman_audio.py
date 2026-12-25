import asyncio, json, math, os, struct, subprocess, wave
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "-3%"
PITCH = "-1Hz"
SR = 44100
DUR = 90.0
OUT_DIR = "public/ottoman"
TMP_DIR = "tmp_ottoman_vo"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

BED_WAV = os.path.join(TMP_DIR, "bed.wav")
VO_WAV = os.path.join(TMP_DIR, "vo_master.wav")
FINAL_MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

# Exact scene timings matching OttomanMasterclass.tsx (seconds)
SEGMENTS = [
    (0.4, 5.4, "الدولة العثمانية... من الجذور الأولى في أواسط آسيا، حتى مواجهة تيمور لنك."),
    (6.3, 11.2, "في القرن التاسع الميلادي ظهر الأتراك في أواسط آسيا، ثم هاجروا غرباً واعتنقوا الإسلام على المذهب السني. وبعد موقعة ملاذكرد عام ألف وإحدى وسبعين، أقام العثمانيون في آسيا الصغرى واضعين بذور دولتهم."),
    (18.3, 11.2, "توالى انتقال الخلافة من الراشدين إلى الأمويين فالعباسيين، حتى آخر خلفائهم المتوكل على الله. وبعد معركة مرج دابق عام ألف وخمسمائة وستة عشر، بويع السلطان سليم العثماني عام ألف وخمسمائة وسبعة عشر."),
    (30.3, 11.2, "قاد أرطغرل بن سليمان عشيرته لخدمة الأمير علاء الدين الثاني قرب أنقرة. وفي عام ألف ومائتين وثمانية وثمانين تولى ابنه عثمان، ثم أعلن الاستقلال التام عام ألف ومائتين وتسعة وتسعين مؤسساً السلطنة."),
    (42.3, 12.2, "توسع عثمان نحو يني شهر وبورصة، فسقطت بورصة عام ألف وثلاثمائة وستة وعشرين مقابل ثلاثين ألفاً من العملة الذهبية. ونقل أورخان العاصمة إليها وأسس فرق الإنكشارية، ثم فتح نيقية عام ألف وثلاثمائة وإحدى وثلاثين."),
    (55.3, 12.2, "فتح سليمان بن أورخان غليبولي كأول قاعدة في أوروبا، ثم اتخذ مراد الأول أدرنة عاصمة عام ألف وثلاثمائة واثنين وستين. وانتصر في سهل كوسوفو عام ألف وثلاثمائة وتسعة وثمانين، ثم استشهد طعناً غدراً."),
    (68.3, 10.2, "هزم بايزيد الأول الصليبيين في نيقوبولس واتخذ لقب سلطان الروم، وعقد صلحاً لعشر سنوات مع القسطنطينية. لكنه تحول شرقاً مع صعود تيمور لنك في سمرقند عام ألف وثلاثمائة وتسعة وستين."),
    (79.3, 10.2, "اختبر فهمك من الكتاب: متى أعلن عثمان الاستقلال التام؟ ومن أسس الإنكشارية؟ وأين استشهد مراد الأول؟ أكمل الأسئلة الاثني عشر في ملف المراجعة التفاعلي المرافق."),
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
        comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
        await comm.save(raw_mp3)
        d = ffprobe_dur(raw_mp3)
        if d > max_dur:
            speed = min(1.32, d / max_dur)
            af = f"atempo={speed:.4f}"
            print(f"Segment {i}: {d:.2f}s > {max_dur:.2f}s, applying {af}")
        else:
            af = "anull"
            print(f"Segment {i}: {d:.2f}s (fits in {max_dur:.2f}s)")
        subprocess.run([
            "ffmpeg", "-y", "-i", raw_mp3, "-af", af,
            "-ar", str(SR), "-ac", "2", fit_wav
        ], check=True)
        paths.append((start, fit_wav))
    return paths

def build_bed():
    cuts = [0.0, 6.0, 18.0, 30.0, 42.0, 55.0, 68.0, 79.0]
    n_samples = int(SR * DUR)
    with wave.open(BED_WAV, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for i in range(n_samples):
            t = i / SR
            drone = 0.12 * math.sin(2 * math.pi * 73.42 * t) + 0.07 * math.sin(2 * math.pi * 110.0 * t)
            pad = 0.045 * math.sin(2 * math.pi * 146.83 * t) * (0.55 + 0.45 * math.sin(2 * math.pi * 0.12 * t))
            pad += 0.025 * math.sin(2 * math.pi * 220.0 * t) * (0.5 + 0.5 * math.cos(2 * math.pi * 0.09 * t))
            beat = t % 1.25
            drum = 0.075 * math.exp(-beat * 18.0) * math.sin(2 * math.pi * 58.0 * beat)
            swell = 0.0
            for c in cuts:
                d = abs(t - c)
                if d < 0.7:
                    swell += 0.11 * math.exp(-d * 4.5) * math.sin(2 * math.pi * 293.66 * t)
            env = min(1.0, t / 1.8) * min(1.0, (DUR - t) / 2.2)
            sig = max(-0.92, min(0.92, (drone + pad + drum + swell) * env))
            s = int(sig * 32767)
            buf += struct.pack("<hh", s, s)
        wf.writeframes(buf)

def mix_master(seg_paths):
    inputs = ["-i", BED_WAV]
    filter_parts = []
    vo_labels = []
    for idx, (start, p) in enumerate(seg_paths, start=1):
        inputs += ["-i", p]
        ms = int(start * 1000)
        lbl = f"v{idx}"
        filter_parts.append(f"[{idx}:a]adelay={ms}|{ms},apad=whole_dur={DUR}[{lbl}]")
        vo_labels.append(f"[{lbl}]")

    # Mix all VO segments into a single voice stem
    filter_parts.append(
        "".join(vo_labels) + f"amix=inputs={len(vo_labels)}:normalize=0,volume=1.35[vo_raw]"
    )
    # Split VO for sidechain ducking + final mix
    filter_parts.append("[vo_raw]asplit=2[vo_sc][vo_out]")
    # Duck music bed softly when narrator speaks
    filter_parts.append(
        "[0:a][vo_sc]sidechaincompress=threshold=0.03:ratio=5:attack=120:release=450:makeup=1[bed_duck]"
    )
    filter_parts.append(
        "[bed_duck][vo_out]amix=inputs=2:duration=first:normalize=0,"
        "loudnorm=I=-14:TP=-1.5:LRA=9[out]"
    )

    cmd = [
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[out]",
        "-t", str(DUR),
        "-codec:a", "libmp3lame", "-qscale:a", "3",
        FINAL_MP3,
    ]
    subprocess.run(cmd, check=True)
    print("Master audio ready:", FINAL_MP3)

def main():
    build_bed()
    seg_paths = asyncio.run(synth_all())
    mix_master(seg_paths)

if __name__ == "__main__":
    main()
