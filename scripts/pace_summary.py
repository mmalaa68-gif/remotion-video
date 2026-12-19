#!/usr/bin/env python3
"""Formats Cinetic tempo.py pace.json into a readable GitHub Actions summary."""
import json
import os
import sys


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else "out/pace.json"
    if not os.path.exists(path):
        print(f"pace file not found: {path}")
        return
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)

    lines = ["### Cinetic Tempo & Pace Audit", ""]
    if isinstance(data, dict):
        for k, v in data.items():
            if isinstance(v, (int, float, str, bool)):
                lines.append(f"- **{k}**: `{v}`")
            elif isinstance(v, list):
                lines.append(f"- **{k}**: `{len(v)}` items")
            elif isinstance(v, dict):
                compact = ", ".join(f"{sk}={sv}" for sk, sv in list(v.items())[:6])
                lines.append(f"- **{k}**: {compact}")
    summary = "\n".join(lines) + "\n"
    print(summary)
    gh_summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if gh_summary:
        with open(gh_summary, "a", encoding="utf-8") as out:
            out.write(summary)


if __name__ == "__main__":
    main()
