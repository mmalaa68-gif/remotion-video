import asyncio
import os
import edge_tts

os.makedirs("public/vo", exist_ok=True)
VOICE = "ar-SA-HamedNeural"
RATE = "-6%"

SEGMENTS = [
    (1, "كل أثرٍ باقٍ، يبدأ بسطرٍ واحد. في عام ألفين وواحد، في الخرطوم، بدأت حكاية طارق لخدمات الطباعة."),
    (2, "عاماً بعد عام، بُنيت الخبرة بالإتقان والاستمرارية، وتشكّلت ثقة العملاء مع كل عملٍ مطبوع."),
    (3, "تغيّرت الظروف، لكن ما يُبنى على خبرةٍ حقيقية، لا يبدأ من الصفر."),
    (4, "وفي عام ألفين وستة وعشرين، كانت النقلة الجديدة إلى الخرطوم بحري، بهويةٍ متجددة."),
    (5, "مطبعة رقم. فصلٌ جديد في الطباعة، والتصميم، والتجهيزات الطباعية."),
    (6, "مطبعة رقم. خبرة منذ ألفين وواحد، ورؤيةُ مستقبل."),
]

async def main():
    for idx, text in SEGMENTS:
        out_path = f"public/vo/vo_{idx}.mp3"
        try:
            comm = edge_tts.Communicate(text, VOICE, rate=RATE)
            await comm.save(out_path)
            size = os.path.getsize(out_path)
            print(f"Generated {out_path} ({size} bytes)")
        except Exception as e:
            print(f"VO WARN segment {idx}: {e}")

asyncio.run(main())
