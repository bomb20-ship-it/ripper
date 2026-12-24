#!/usr/bin/env python3
"""Export AMEN Audio timings only. Uses an already-installed AMEN environment.
No network or audio generation. Usage: python ripper-amen-bridge.py local.wav
AMEN upstream: https://github.com/algorithmic-music-exploration/amen (BSD-2-Clause).
"""
import argparse
import hashlib
import json
from pathlib import Path
import math

def timing_map(audio, source, kind):
    duration = float(audio.duration)
    markers = sorted({round(float(slice_.time.total_seconds()), 6)
                      for slice_ in audio.timings[kind]
                      if math.isfinite(float(slice_.time.total_seconds()))
                      and 0 <= float(slice_.time.total_seconds()) < duration})
    if not markers or len(markers) > 2048:
        raise ValueError("No useful markers or too many markers; use a shorter break.")
    return {"schema": "ripper.amen.timings.v1", "engine": "AMEN",
            "source": source.name, "sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
            "kind": kind, "duration": duration, "timings": markers}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio", type=Path)
    parser.add_argument("--kind", choices=("beats", "segments"), default="segments")
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    if not args.audio.is_file() or args.audio.stat().st_size > 64*1024*1024:
        parser.error("Choose an existing local audio file under 64 MB.")
    out = args.out or args.audio.with_suffix(".amen.json")
    if out.resolve() == args.audio.resolve():
        parser.error("Output must not overwrite your audio.")
    try:
        from amen.audio import Audio
    except ImportError as exc:
        parser.error(f"AMEN is not installed in this Python environment: {exc}. Use the existing AMEN environment or Ripper's local browser analysis.")
    data = timing_map(Audio(str(args.audio)), args.audio, args.kind)
    out.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(out)
if __name__ == "__main__":
    main()
