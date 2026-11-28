#!/usr/bin/env python3
"""Extract isolated character sprites and build a numbered visual catalog."""
from pathlib import Path
from PIL import Image, ImageDraw
import json

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "sprites" / "ContraSheet1.gif"
OUT = ROOT / "assets" / "sprites" / "extracted"
OUT.mkdir(parents=True, exist_ok=True)
if not SOURCE.is_file():
    raise SystemExit(f"Missing source GIF: {SOURCE}")

for old in OUT.glob("sprite_*.png"):
    old.unlink()
for old in OUT.glob("frame_*.png"):
    old.unlink()

sheet = Image.open(SOURCE).convert("RGBA")
w, h = sheet.size
pixels = sheet.load()

def is_background(x, y):
    r, g, b, a = pixels[x, y]
    return a == 0 or (r > 210 and b > 210 and g < 75)

visited = bytearray(w * h)
components = []
for y in range(h):
    for x in range(w):
        start = y * w + x
        if visited[start] or is_background(x, y):
            continue
        visited[start] = 1
        stack = [(x, y)]
        min_x = max_x = x
        min_y = max_y = y
        area = 0
        while stack:
            px, py = stack.pop()
            area += 1
            min_x = min(min_x, px); max_x = max(max_x, px)
            min_y = min(min_y, py); max_y = max(max_y, py)
            for ny in range(max(0, py - 1), min(h, py + 2)):
                for nx in range(max(0, px - 1), min(w, px + 2)):
                    idx = ny * w + nx
                    if not visited[idx] and not is_background(nx, ny):
                        visited[idx] = 1
                        stack.append((nx, ny))
        if area >= 5:
            components.append({"bbox": [min_x, min_y, max_x + 1, max_y + 1], "area": area})

components.sort(key=lambda c: (c["bbox"][1], c["bbox"][0]))

rgba = sheet.copy()
p = rgba.load()
for y in range(h):
    for x in range(w):
        r, g, b, a = p[x, y]
        if a == 0:
            continue
        strength = min(r, b) - g
        if r > 210 and b > 210 and g < 75:
            p[x, y] = (r, g, b, 0)
        elif r > 150 and b > 150 and g < 115 and strength > 80:
            alpha = max(0, min(255, int((strength - 60) * 2.8)))
            p[x, y] = (r, g, b, min(a, alpha))

manifest_items = []
for i, comp in enumerate(components, start=1):
    x0, y0, x1, y1 = comp["bbox"]
    pad = 2
    crop_box = (max(0, x0-pad), max(0, y0-pad), min(w, x1+pad), min(h, y1+pad))
    crop = rgba.crop(crop_box)
    filename = f"sprite_{i:03d}.png"
    crop.save(OUT / filename, optimize=True)
    manifest_items.append({
        "file": filename, "bbox": list(crop_box), "content_bbox": comp["bbox"],
        "width": crop.width, "height": crop.height, "opaque_pixel_area": comp["area"]
    })

manifest = {
    "source": "assets/sprites/ContraSheet1.gif",
    "source_dimensions": [w, h],
    "method": "8-connected component detection against magenta background",
    "sprite_count": len(manifest_items),
    "sprites": manifest_items,
    "warning": "Components are numbered in reading order. Verify visual pose grouping before gameplay mapping."
}
(OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

cols, cell_w, cell_h = 8, 72, 78
rows = (len(manifest_items) + cols - 1) // cols
catalog = Image.new("RGB", (cols * cell_w, rows * cell_h), (30, 32, 38))
draw = ImageDraw.Draw(catalog)
font = ImageFont.load_default()
for index, item in enumerate(manifest_items):
    sprite = Image.open(OUT / item["file"]).convert("RGBA")
    sprite.thumbnail((60, 56), Image.Resampling.NEAREST)
    x, y = (index % cols) * cell_w, (index // cols) * cell_h
    px = x + (cell_w - sprite.width) // 2
    py = y + 3 + (56 - sprite.height) // 2
    catalog.paste(sprite, (px, py), sprite)
    draw.text((x + 25, y + 61), f"{index + 1:03d}", fill=(245, 245, 245), font=font)
catalog.save(OUT / "catalog.png", optimize=True)
print(f"Extracted {len(manifest_items)} components from {w}x{h}; wrote numbered catalog.")
