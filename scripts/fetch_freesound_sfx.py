#!/usr/bin/env python3
"""Lightweight CC0 SFX fetcher inspired by video-shotcraft (stdlib only, no API key)."""
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request

OUT_DIR = "public/sfx"
UA = "Mozilla/5.0 (compatible; MatbaatRaqamSFX/1.0)"

QUERIES = {
    "paper_turn": "paper page turn soft",
    "whoosh_soft": "soft air whoosh transition",
    "click_clean": "clean minimal ui click",
    "impact_subtle": "subtle low impact hit",
}


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read()


def find_first_cc0_mp3(query: str):
    q = urllib.parse.quote_plus(query)
    search_url = f"https://freesound.org/search/?q={q}&f=license%3A%22Creative+Commons+0%22&s=num_downloads+desc"
    page = fetch(search_url).decode("utf-8", errors="ignore")
    matches = re.findall(r'data-mp3="([^"]+\.mp3)"', page)
    if not matches:
        matches = re.findall(r'https://cdn\.freesound\.org/previews/[^\s"\'<>]+-hq\.mp3', page)
    if not matches:
        return None
    mp3_url = html.unescape(matches[0])
    if mp3_url.startswith("//"):
        mp3_url = "https:" + mp3_url
    return mp3_url


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    manifest = {}
    for key, query in QUERIES.items():
        print(f"[SFX] Searching Freesound CC0 for: {key} ({query})")
        try:
            url = find_first_cc0_mp3(query)
            if not url:
                print(f"  -> no preview found, skipping {key}")
                continue
            dest = os.path.join(OUT_DIR, f"{key}.mp3")
            data = fetch(url)
            with open(dest, "wb") as f:
                f.write(data)
            manifest[key] = {
                "file": dest,
                "source_url": url,
                "license": "CC0",
                "bytes": len(data),
            }
            print(f"  -> saved {dest} ({len(data)} bytes)")
        except Exception as e:
            print(f"  -> failed {key}: {e}", file=sys.stderr)

    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"[SFX] Done. Saved {len(manifest)}/{len(QUERIES)} sounds.")


if __name__ == "__main__":
    main()
