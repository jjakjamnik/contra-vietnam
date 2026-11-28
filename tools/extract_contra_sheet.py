#!/usr/bin/env python3
"""Extract every displayed frame from ContraSheet1.gif as transparent PNGs.

The original GIF is kept untouched. Frames retain the source canvas size and
timing so they can be mapped to animation states later without guessing.
"""
from pathlib import Path
from PIL import Image, ImageSequence
import json

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "sprites" / "ContraSheet1.gif"
OUT = ROOT / "assets" / "sprites" / "extracted"
OUT.mkdir(parents=True, exist_ok=True)

if not SOURCE.is_file():
    raise SystemExit(f"Missing source GIF: {SOURCE}")

# Remove previous generated PNGs only; never touch source artwork.
for old in OUT.glob("frame_*.png"):
    old.unlink()

gif = Image.open(SOURCE)
canvas_size = gif.size
durations = []
frame_count = 0

def magenta_to_alpha(img):
    rgba = img.convert("RGBA")
    px = rgba.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            # The sheet uses a vivid magenta key. A soft threshold also
            # removes magenta fringe pixels while preserving character colors.
            magenta_strength = min(r, b) - g
            if r >= 135 and b >= 135 and g <= 145 and magenta_strength >= 55:
                # Fully remove clear key pixels; partially fade antialiased edge.
                distance = min(255 - g, r, b)
                alpha = max(0, min(255, int((magenta_strength - 45) * 3.2)))
                if distance > 150 and magenta_strength > 145:
                    alpha = 0
                px[x, y] = (r, g, b, min(a, alpha))
    return rgba

for index, frame in enumerate(ImageSequence.Iterator(gif), start=1):
    duration = int(frame.info.get("duration", gif.info.get("duration", 100)))
    durations.append(duration)
    # Convert each fully composited displayed frame, not raw delta rectangles.
    frame.seek(0) if False else None
    displayed = frame.convert("RGBA")
    if displayed.size != canvas_size:
        displayed = displayed.resize(canvas_size)
    clean = magenta_to_alpha(displayed)
    clean.save(OUT / f"frame_{index:03d}.png", optimize=True)
    frame_count += 1

manifest = {
    "source": "assets/sprites/ContraSheet1.gif",
    "canvas_width": canvas_size[0],
    "canvas_height": canvas_size[1],
    "frame_count": frame_count,
    "durations_ms": durations,
    "files": [f"frame_{i:03d}.png" for i in range(1, frame_count + 1)],
    "notes": "Original GIF preserved. Each displayed animation frame exported to RGBA PNG; magenta key removed. Frames intentionally not assigned gameplay meanings yet."
}
(OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
print(f"Extracted {frame_count} frames at {canvas_size[0]}x{canvas_size[1]} into {OUT}")
