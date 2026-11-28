#!/usr/bin/env python3
"""Extract separate sprites from all uploaded Contra GIF sheets."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json

ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / "assets" / "sprites"
SHEETS = ["ContraSheet1.gif", "ContraSheet3.gif", "ContraSheet4.gif", "ContraSheet8.gif"]

def extract(source: Path, out: Path):
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("sprite_*.png"):
        old.unlink()
    for old in out.glob("frame_*.png"):
        old.unlink()
    sheet = Image.open(source).convert("RGBA")
    w, h = sheet.size
    pixels = sheet.load()

    def is_bg(x, y):
        r, g, b, a = pixels[x, y]
        return a == 0 or (r > 210 and b > 210 and g < 75)

    visited = bytearray(w * h)
    components = []
    for y in range(h):
        for x in range(w):
            start = y * w + x
            if visited[start] or is_bg(x, y):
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
                        if not visited[idx] and not is_bg(nx, ny):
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

    items = []
    for i, comp in enumerate(components, 1):
        x0, y0, x1, y1 = comp["bbox"]
        box = (max(0, x0-2), max(0, y0-2), min(w, x1+2), min(h, y1+2))
        crop = rgba.crop(box)
        filename = f"sprite_{i:03d}.png"
        crop.save(out / filename, optimize=True)
        items.append({
            "file": filename, "bbox": list(box), "content_bbox": comp["bbox"],
            "width": crop.width, "height": crop.height, "opaque_pixel_area": comp["area"]
        })

    manifest = {
        "source": f"assets/sprites/{source.name}",
        "source_dimensions": [w, h],
        "method": "8-connected component detection against magenta background",
        "sprite_count": len(items),
        "sprites": items,
        "warning": "Components are numbered in reading order. Visually inspect touching or disconnected artwork before gameplay mapping."
    }
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    cols, cell_w, cell_h = 8, 72, 78
    rows = (len(items) + cols - 1) // cols
    catalog = Image.new("RGB", (cols * cell_w, rows * cell_h), (30, 32, 38))
    draw = ImageDraw.Draw(catalog)
    font = ImageFont.load_default()
    for index, item in enumerate(items):
        sprite = Image.open(out / item["file"]).convert("RGBA")
        sprite.thumbnail((60, 56), Image.Resampling.NEAREST)
        x, y = (index % cols) * cell_w, (index // cols) * cell_h
        px = x + (cell_w - sprite.width) // 2
        py = y + 3 + (56 - sprite.height) // 2
        catalog.paste(sprite, (px, py), sprite)
        draw.text((x + 25, y + 61), f"{index + 1:03d}", fill=(245, 245, 245), font=font)
    catalog.save(out / "catalog.png", optimize=True)
    print(f"{source.name}: {len(items)} sprites from {w}x{h}")

for name in SHEETS:
    source = ASSET_DIR / name
    if not source.is_file():
        if name == "ContraSheet1.gif":
            raise SystemExit(f"Required source missing: {source}")
        print(f"Skipping not-yet-uploaded sheet: {name}")
        continue
    # Keep Sheet 1 at its existing path to preserve any references.
    output = ASSET_DIR / "extracted" if name == "ContraSheet1.gif" else ASSET_DIR / "extracted" / name.removesuffix(".gif")
    extract(source, output)
