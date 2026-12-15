"""Generate original cover art for every game in the catalogue.

Nothing here is traced, sampled or derived from a real game's artwork: each
cover is a gradient, a geometric composition and the game's own title set in
Inter Display. The palette comes from the game's first genre and the composition
from a hash of its slug, so a game always gets the same cover.
"""

import hashlib
import json
import os
import sys
import textwrap

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 600, 900
MARGIN = 48

FONT_DIR = "/usr/share/fonts/opentype/inter"
F_TITLE = f"{FONT_DIR}/InterDisplay-Black.otf"
F_LABEL = f"{FONT_DIR}/Inter-Bold.otf"
F_META = f"{FONT_DIR}/Inter-SemiBold.otf"

# Each genre gets a deep base, a lighter partner for the gradient, and an accent
# used for the rule and the genre label.
PALETTES = {
    "Action":       ((18, 22, 38), (122, 32, 44), (255, 138, 92)),
    "RPG":          ((20, 16, 40), (74, 38, 120), (186, 148, 255)),
    "Shooter":      ((14, 20, 26), (36, 72, 96), (120, 208, 255)),
    "Strategy":     ((12, 24, 28), (24, 84, 84), (104, 226, 206)),
    "Simulation":   ((16, 24, 32), (40, 80, 118), (140, 196, 255)),
    "Adventure":    ((14, 26, 24), (34, 92, 74), (126, 226, 160)),
    "Horror":       ((10, 10, 12), (54, 14, 22), (226, 72, 72)),
    "Survival":     ((18, 20, 14), (72, 68, 26), (214, 196, 96)),
    "Puzzle":       ((16, 20, 34), (52, 54, 128), (150, 160, 255)),
    "Roguelike":    ((20, 14, 26), (88, 32, 96), (224, 134, 240)),
    "Platformer":   ((14, 22, 34), (28, 86, 130), (118, 212, 255)),
    "Racing":       ((16, 16, 18), (104, 54, 14), (255, 170, 72)),
    "Metroidvania": ((12, 18, 30), (36, 54, 118), (134, 166, 255)),
    "Deckbuilder":  ((22, 16, 20), (96, 44, 60), (255, 150, 170)),
    "Fighting":     ((20, 12, 12), (118, 36, 28), (255, 136, 96)),
    "Party":        ((22, 18, 14), (118, 72, 24), (255, 198, 110)),
    "Visual Novel": ((20, 16, 26), (82, 46, 106), (214, 160, 255)),
    "Sandbox":      ((14, 22, 20), (44, 86, 62), (146, 220, 158)),
    "Sports":       ((12, 20, 26), (28, 76, 108), (122, 198, 255)),
    "Rhythm":       ((18, 14, 28), (96, 36, 110), (238, 142, 255)),
}
FALLBACK = ((16, 20, 28), (56, 64, 92), (160, 184, 230))


def hash_of(text):
    return int(hashlib.md5(text.encode()).hexdigest(), 16)


def gradient(top, bottom, tilt):
    """A diagonal gradient between two colours."""
    ys = np.linspace(0.0, 1.0, H)[:, None]
    xs = np.linspace(0.0, 1.0, W)[None, :]
    ramp = np.clip(ys * (1.0 - tilt) + xs * tilt, 0.0, 1.0)[:, :, None]
    base = np.array(top, dtype=np.float32)[None, None, :]
    far = np.array(bottom, dtype=np.float32)[None, None, :]
    return base + (far - base) * ramp


def add_glow(pixels, accent, cx, cy, radius, strength):
    ys = np.arange(H)[:, None]
    xs = np.arange(W)[None, :]
    distance = np.sqrt((xs - cx) ** 2 + (ys - cy) ** 2)
    falloff = np.clip(1.0 - distance / radius, 0.0, 1.0) ** 2
    tint = np.array(accent, dtype=np.float32)[None, None, :]
    return pixels + tint * falloff[:, :, None] * strength


def composition(draw, variant, accent, seed):
    """One of five geometric treatments, drawn semi-transparently."""
    soft = (*accent, 34)
    firm = (*accent, 62)

    if variant == 0:  # concentric rings, pushed off a corner
        cx, cy = W * 0.78, H * 0.26
        for i in range(7):
            r = 90 + i * 78
            draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=soft, width=3)

    elif variant == 1:  # layered ridges
        for i in range(4):
            top = H * (0.44 + i * 0.09)
            peak = W * (0.18 + ((seed >> (i * 3)) % 7) * 0.11)
            draw.polygon(
                [(-40, H), (peak, top), (W * 0.55 + i * 120, H)],
                fill=(*accent, 16 + i * 7),
            )

    elif variant == 2:  # diagonal bands
        for i in range(-6, 16):
            x = i * 72
            draw.polygon([(x, 0), (x + 26, 0), (x + 26 - H, H), (x - H, H)], fill=soft)

    elif variant == 3:  # one large disc and two satellites
        r = 260
        draw.ellipse((W - r - 30, -r * 0.35, W + r - 30, r * 1.65), fill=soft)
        draw.ellipse((60, H * 0.52, 60 + 150, H * 0.52 + 150), outline=firm, width=4)
        draw.ellipse((W * 0.52, H * 0.34, W * 0.52 + 66, H * 0.34 + 66), fill=firm)

    else:  # measured dot field
        for row in range(11):
            for col in range(7):
                x = 56 + col * 82
                y = 70 + row * 62
                size = 5 + ((seed >> ((row + col) % 12)) % 4) * 2
                draw.ellipse((x, y, x + size, y + size), fill=firm)


def scrim():
    """Darkens the bottom of the cover so the title always reads."""
    ys = np.linspace(0.0, 1.0, H)[:, None]
    alpha = np.clip((ys - 0.38) / 0.62, 0.0, 1.0) ** 1.35 * 232
    layer = np.zeros((H, W, 4), dtype=np.uint8)
    layer[:, :, 3] = np.repeat(alpha.astype(np.uint8), W, axis=1)
    return Image.fromarray(layer, "RGBA")


def vignette():
    ys = np.linspace(-1.0, 1.0, H)[:, None]
    xs = np.linspace(-1.0, 1.0, W)[None, :]
    radius = np.sqrt(xs**2 + ys**2) / 1.42
    alpha = (np.clip(radius - 0.55, 0.0, 1.0) ** 1.6 * 150).astype(np.uint8)
    layer = np.zeros((H, W, 4), dtype=np.uint8)
    layer[:, :, 3] = alpha
    return Image.fromarray(layer, "RGBA")


def tracked_text(draw, xy, text, font, fill, tracking):
    x, y = xy
    for character in text:
        draw.text((x, y), character, font=font, fill=fill)
        x += draw.textlength(character, font=font) + tracking
    return x


def build(game, out_path, rng):
    base, far, accent = PALETTES.get(game["genres"][0], FALLBACK)
    seed = hash_of(game["slug"])

    pixels = gradient(base, far, ((seed >> 5) % 100) / 220.0)
    pixels = add_glow(
        pixels,
        accent,
        cx=W * (0.2 + ((seed >> 9) % 60) / 100.0),
        cy=H * (0.08 + ((seed >> 13) % 30) / 100.0),
        radius=W * 1.15,
        strength=0.30,
    )

    # Film grain, so the flat areas are not perfectly smooth.
    grain = rng.normal(0.0, 4.2, (H, W, 1))
    pixels = np.clip(pixels + grain, 0, 255).astype(np.uint8)

    cover = Image.fromarray(pixels, "RGB").convert("RGBA")

    shapes = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    composition(ImageDraw.Draw(shapes), seed % 5, accent, seed)
    shapes = shapes.filter(ImageFilter.GaussianBlur(0.4))
    cover = Image.alpha_composite(cover, shapes)
    cover = Image.alpha_composite(cover, vignette())
    cover = Image.alpha_composite(cover, scrim())

    draw = ImageDraw.Draw(cover)

    # Title: as large as fits in at most four lines.
    title = game["title"]
    for size, width in ((62, 15), (54, 18), (46, 22), (40, 26)):
        font = ImageFont.truetype(F_TITLE, size)
        lines = textwrap.wrap(title, width)
        if len(lines) <= 4 and max(draw.textlength(ln, font=font) for ln in lines) <= W - MARGIN * 2:
            break
    leading = int(size * 1.02)

    bottom = H - MARGIN - 34
    y = bottom - leading * len(lines)
    for line in lines:
        draw.text((MARGIN, y), line, font=font, fill=(248, 249, 252))
        y += leading

    # Genre label and rule, above the title.
    label_font = ImageFont.truetype(F_LABEL, 19)
    label_y = y - leading * len(lines) - 58
    draw.line((MARGIN, label_y - 16, MARGIN + 46, label_y - 16), fill=(*accent, 255), width=3)
    tracked_text(
        draw,
        (MARGIN, label_y),
        game["genres"][0].upper(),
        label_font,
        (*accent, 255),
        2.6,
    )

    # Year, bottom right.
    meta_font = ImageFont.truetype(F_META, 20)
    year = str(game["year"])
    draw.text(
        (W - MARGIN - draw.textlength(year, font=meta_font), bottom + 2),
        year,
        font=meta_font,
        fill=(168, 176, 190),
    )

    cover.convert("RGB").save(out_path, quality=82, optimize=True, progressive=True)


def main():
    games = json.load(open("seed-tools/games.json"))
    only = sys.argv[1:] or None
    out_dir = "seed-tools/covers"
    os.makedirs(out_dir, exist_ok=True)
    rng = np.random.default_rng(7)
    made = 0
    for game in games:
        if only and game["slug"] not in only:
            continue
        build(game, f"{out_dir}/{game['slug']}.jpg", rng)
        made += 1
    print("covers written:", made)


if __name__ == "__main__":
    main()
