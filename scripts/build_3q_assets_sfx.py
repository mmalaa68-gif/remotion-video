#!/usr/bin/env python3
"""Generate crisp WhatsApp QR + 20s silent-speech SFX-only track (real Freesound CC0 cues)."""
import os
import subprocess
import qrcode

OUT = "experiments/givemotion-3questions/assets"
TOTAL_SEC = 20

SFX_EVENTS = [
    ("impact_subtle.mp3", 120, 0.55),   # Hook slam
    ("whoosh_soft.mp3", 3400, 0.40),    # Transition -> Q1
    ("click_clean.mp3", 3900, 0.50),    # 01 badge
    ("paper_turn.mp3", 4800, 0.42),     # Paper tip
    ("whoosh_soft.mp3", 7850, 0.40),    # Transition -> Q2
    ("click_clean.mp3", 8300, 0.50),    # 02 badge
    ("click_clean.mp3", 9200, 0.34),    # Quantity tick
    ("whoosh_soft.mp3", 12050, 0.40),   # Transition -> Q3
    ("click_clean.mp3", 12500, 0.50),   # 03 badge
    ("paper_turn.mp3", 13400, 0.42),    # Finishing tip
    ("whoosh_soft.mp3", 15900, 0.42),   # Transition -> CTA
    ("impact_subtle.mp3", 16300, 0.52), # CTA lock
    ("click_clean.mp3", 17400, 0.38),   # QR settle
]


def main():
    os.makedirs(OUT, exist_ok=True)
    qr = qrcode.QRCode(version=2, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
    qr.add_data("https://wa.me/249912431693")
    qr.make(fit=True)
    qr.make_image(fill_color="#0A0A0A", back_color="#FFE135").convert("RGB").save(os.path.join(OUT, "qr_wa.png"))

    usable = []
    for fn, ms, vol in SFX_EVENTS:
        p = os.path.join("public/sfx", fn)
        if os.path.isfile(p) and os.path.getsize(p) > 1000:
            usable.append((p, ms, vol))

    if not usable:
        subprocess.check_call(
            ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(TOTAL_SEC), "public/gm3q_sfx.wav"]
        )
        print("[3q-sfx] No Freesound SFX found; using silent track.")
        return

    inputs, filters, labels = [], [], []
    for i, (p, ms, vol) in enumerate(usable):
        inputs.extend(["-i", p])
        filters.append(f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,atrim=0:1.6,adelay={ms}|{ms},volume={vol}[s{i}]")
        labels.append(f"[s{i}]")

    fc = (
        ";".join(filters)
        + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,"
        + f"apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC},"
        + "loudnorm=I=-16:TP=-1.5:LRA=11[sout]"
    )
    subprocess.check_call(
        ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[sout]", "-ar", "48000", "-ac", "2", "public/gm3q_sfx.wav"]
    )
    print(f"[3q-sfx] Built 20s SFX-only track from {len(usable)} real Freesound cues.")


if __name__ == "__main__":
    main()
