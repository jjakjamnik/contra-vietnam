#!/usr/bin/env python3
"""Split ContraSheet1.gif into individual transparent sprite PNGs.

The supplied GIF is a static vertical sprite strip (24x288), not a multi-frame
animation. The known tile size for this strip is 24x32, giving nine sprites.
The source GIF is never modified.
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

for pattern in ("sprite_*.png", "frame_*.png"):
    for old in OUT.glob(pattern):
        old.unlink()

def remove_magenta(img):
    rgba = img.convert("RGBA")
    pixels = rgba.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            # Magenta key (#ff00ff), including antialiased magenta fringe.
            strength = min(r, b) - g
            if r >= 135 and b >= 135 and g <= 145 and strength >= 55:
                alpha = max(0, min(255, int((strength - 45) * 3.2)))
                if r > 220 and b > 220 and g < 45:
                    alpha = 0
                pixels[x, y] = (r, g, b, min(a, alpha))
    return rgba

gif = Image.open(SOURCE)
canvas = gif.size
tile_w, tile_h = 24, 32

if canvas == (24, 288):
    # Confirmed layout: nine 24x32 character cells stacked vertically.
    layout = "vertical-9x-24x32"
elif canvas[0] % tile_w == 0 and canvas[1] % tile_h == 0:
    layout = f"grid-{canvas[0] // tile_w}x{canvas[1] // tile_h}-24x32"
else:
    raise SystemExit(
        f"Unexpected source dimensions {canvas}; refusing to guess crop boundaries."
    )

sprites = []
for gif_index, frame in enumerate(ImageSequence.Iterator(gif), start=1):
    sheet = remove_magenta(frame.convert("RGBA"))
    cols = sheet.width // tile_w
    rows = sheet.height // tile_h
    for row in range(rows):
        for col in range(cols):
            tile = sheet.crop((
                col * tile_w, row * tile_h,
                (col + 1) * tile_w, (row + 1) * tile_h
            ))
            # Skip completely empty cells, but retain every visible sprite.
            if tile.getbbox() is None:
                continue
            number = len(sprites) + 1
            name = f"sprite_{number:03d}.png"
            tile.save(OUT / name, optimize=True)
            sprites.append({
                "file": name,
                "source_gif_frame": gif_index,
                "row": row + 1,
                "column": col + 1,
                "width": tile_w,
                "height": tile_h
            })

manifest = {
    "source": "assets/sprites/ContraSheet1.gif",
    "source_width": canvas[0],
    "source_height": canvas[1],
    "source_gif_frames": getattr(gif, "n_frames", 1),
    "layout": layout,
    "sprite_count": len(sprites),
    "sprite_size": [tile_w, tile_h],
    "background": "magenta key removed to alpha",
    "sprites": sprites,
    "notes": "Original GIF preserved. Crops are numbered in reading order (top to bottom, left to right). Gameplay pose mapping is intentionally not guessed."
}
(OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
print(f"Extracted {len(sprites)} sprites ({tile_w}x{tile_h}) from {canvas[0]}x{canvas[1]} source.")
